import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  Scope,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import {
  TeachingEvidence,
  EvidenceType,
} from '../entities/teaching-evidence.entity';
import { Supervision, SupervisionStatus } from '../entities/supervision.entity';
import { CreateTeachingEvidenceDto } from '../dto/teaching-evidence/create-teaching-evidence.dto';
import { UpdateTeachingEvidenceDto } from '../dto/teaching-evidence/update-teaching-evidence.dto';
import { InjectTenantRepository } from '../../multi-tenant/decorators';
import { StorageService } from '../../storage/storage.service';
import { extractYouTubeVideoId } from '../utils/youtube-validator';
import { validatePhotoFile } from '../utils/photo-validator';
import { AcademicYearContextService } from '../../academic-year/services/academic-year-context.service';
import { randomUUID } from 'crypto';

/**
 * TeachingEvidenceService - Tenant-aware service for teaching evidence
 *
 * This service manages teaching evidence (YouTube videos and photos) for supervisions.
 * All queries are automatically scoped to the current tenant's database.
 */
@Injectable({ scope: Scope.REQUEST })
export class TeachingEvidenceService {
  constructor(
    @InjectTenantRepository(TeachingEvidence)
    private readonly evidenceRepository: Repository<TeachingEvidence>,
    @InjectTenantRepository(Supervision)
    private readonly supervisionRepository: Repository<Supervision>,
    private readonly storageService: StorageService,
  ) {}

  /**
   * Create a new teaching evidence item (video)
   * @param supervisionId - The supervision ID to attach evidence to
   * @param dto - The evidence creation data
   * @param userId - The authenticated user ID
   * @returns The created teaching evidence
   */
  async create(
    supervisionId: string,
    dto: CreateTeachingEvidenceDto,
    userId: string,
  ): Promise<TeachingEvidence> {
    // Validate teacher ownership and supervision status
    const supervision = await this.validateTeacherOwnership(
      supervisionId,
      userId,
    );
    await this.validateSupervisionStatus(supervision);

    // Validate evidence count (max 10)
    await this.validateEvidenceCount(supervisionId, true);

    // Extract video ID for YouTube videos
    let videoId: string | undefined;
    if (dto.evidenceType === EvidenceType.VIDEO && dto.url) {
      videoId = extractYouTubeVideoId(dto.url) || undefined;
    }

    // Create evidence record
    const evidence = this.evidenceRepository.create({
      supervisionId,
      evidenceType: dto.evidenceType,
      url: dto.url || '',
      videoId,
      description: dto.description,
    });

    return await this.evidenceRepository.save(evidence);
  }

  /**
   * Find all evidence items for a supervision, ordered by creation date
   * @param supervisionId - The supervision ID
   * @returns Array of teaching evidence items
   */
  async findAllBySupervision(
    supervisionId: string,
  ): Promise<TeachingEvidence[]> {
    return await this.evidenceRepository.find({
      where: { supervisionId },
      order: { createdAt: 'ASC' },
    });
  }

  /**
   * Update an evidence item's description
   * @param id - The evidence ID
   * @param dto - The update data
   * @param userId - The authenticated user ID
   * @returns The updated teaching evidence
   */
  async update(
    id: string,
    dto: UpdateTeachingEvidenceDto,
    userId: string,
  ): Promise<TeachingEvidence> {
    // Find evidence
    const evidence = await this.evidenceRepository.findOne({
      where: { id },
      relations: ['supervision'],
    });

    if (!evidence) {
      throw new NotFoundException(
        `Teaching evidence with ID "${id}" not found`,
      );
    }

    // Validate teacher ownership and supervision status
    await this.validateTeacherOwnership(evidence.supervisionId, userId);
    await this.validateSupervisionStatus(evidence.supervision);

    // Update description if provided
    if (dto.description !== undefined) {
      evidence.description = dto.description;
    }

    return await this.evidenceRepository.save(evidence);
  }

  /**
   * Remove an evidence item and cleanup storage if it's a photo
   * @param id - The evidence ID
   * @param userId - The authenticated user ID
   */
  async remove(id: string, userId: string): Promise<void> {
    // Find evidence
    const evidence = await this.evidenceRepository.findOne({
      where: { id },
      relations: ['supervision'],
    });

    if (!evidence) {
      throw new NotFoundException(
        `Teaching evidence with ID "${id}" not found`,
      );
    }

    // Validate teacher ownership and supervision status
    await this.validateTeacherOwnership(evidence.supervisionId, userId);
    await this.validateSupervisionStatus(evidence.supervision);

    // Validate evidence count (min 1 if required)
    await this.validateEvidenceCount(evidence.supervisionId, false);

    // Delete photo from storage if it's a photo
    if (evidence.evidenceType === EvidenceType.PHOTO) {
      await this.deletePhotoFromStorage(evidence.url);
    }

    // Remove evidence record
    await this.evidenceRepository.remove(evidence);
  }

  /**
   * Validate that the supervision belongs to the teacher
   * @param supervisionId - The supervision ID
   * @param userId - The authenticated user ID
   * @returns The supervision entity
   * @throws ForbiddenException if ownership check fails
   * @throws NotFoundException if supervision not found
   */
  private async validateTeacherOwnership(
    supervisionId: string,
    userId: string,
  ): Promise<Supervision> {
    const supervision = await this.supervisionRepository.findOne({
      where: { id: supervisionId },
      relations: ['teacher'],
    });

    if (!supervision) {
      throw new NotFoundException(
        `Supervision with ID "${supervisionId}" not found`,
      );
    }

    // Check if the user owns this supervision through the teacher relationship
    if (supervision.teacher?.id !== userId && supervision.teacher_id !== userId) {
      throw new ForbiddenException(
        'You can only manage evidence for your own supervisions',
      );
    }

    return supervision;
  }

  /**
   * Validate that the supervision status allows evidence editing
   * @param supervision - The supervision entity
   * @throws BadRequestException if status is COMPLETED
   */
  private async validateSupervisionStatus(
    supervision: Supervision,
  ): Promise<void> {
    if (supervision.status === SupervisionStatus.COMPLETED) {
      throw new BadRequestException(
        'Cannot modify evidence after supervision is completed',
      );
    }
  }

  /**
   * Validate evidence count constraints (1-10)
   * @param supervisionId - The supervision ID
   * @param isAdding - Whether we're adding (true) or removing (false) evidence
   * @throws BadRequestException if count constraints are violated
   */
  private async validateEvidenceCount(
    supervisionId: string,
    isAdding: boolean,
  ): Promise<void> {
    const count = await this.evidenceRepository.count({
      where: { supervisionId },
    });

    if (isAdding && count >= 10) {
      throw new BadRequestException(
        'Maximum 10 evidence items allowed per supervision',
      );
    }

    if (!isAdding && count <= 1) {
      // Check if evidence is required
      const supervision = await this.supervisionRepository.findOne({
        where: { id: supervisionId },
        relations: ['template'],
      });

      if (supervision?.template?.evidenceRequired) {
        throw new BadRequestException(
          'Cannot delete evidence: at least 1 evidence item is required',
        );
      }
    }
  }

  /**
   * Upload a photo as teaching evidence
   * @param supervisionId - The supervision ID to attach evidence to
   * @param file - The uploaded file from multer
   * @param description - The evidence description
   * @param userId - The authenticated user ID
   * @returns The created teaching evidence
   */
  async uploadPhoto(
    supervisionId: string,
    file: Express.Multer.File,
    description: string,
    userId: string,
  ): Promise<TeachingEvidence> {
    // Validate teacher ownership and supervision status
    const supervision = await this.validateTeacherOwnership(
      supervisionId,
      userId,
    );
    await this.validateSupervisionStatus(supervision);

    // Validate evidence count (max 10)
    await this.validateEvidenceCount(supervisionId, true);

    // Validate photo file
    const validation = validatePhotoFile({
      mimetype: file.mimetype,
      size: file.size,
      originalname: file.originalname,
    });

    if (!validation.isValid) {
      throw new BadRequestException(validation.error);
    }

    // Generate storage key
    const tenantId = AcademicYearContextService.getTenantId();
    const academicYearId = supervision.academicYearId;
    const timestamp = Date.now();
    const uuid = randomUUID();
    const extension =
      file.originalname.split('.').pop()?.toLowerCase() || 'jpg';
    const key = `evidence/${tenantId}/${academicYearId}/${supervisionId}/${timestamp}-${uuid}.${extension}`;

    try {
      // Upload to R2
      const url = await this.storageService.uploadFile(
        file.buffer,
        key,
        file.mimetype,
      );

      // Create evidence record
      const evidence = this.evidenceRepository.create({
        supervisionId,
        evidenceType: EvidenceType.PHOTO,
        url,
        description,
      });

      return await this.evidenceRepository.save(evidence);
    } catch (error) {
      // If database save fails after upload, try to clean up the uploaded file
      try {
        await this.storageService.deleteFile(key);
      } catch (cleanupError) {
        console.error(
          'Failed to cleanup uploaded file after error:',
          cleanupError,
        );
      }
      throw error;
    }
  }

  /**
   * Delete a photo file from storage
   * @param url - The photo URL (or storage key)
   */
  private async deletePhotoFromStorage(url: string): Promise<void> {
    try {
      // Extract the storage key from the URL
      // URL format: https://domain.com/path/to/file.jpg
      // We need to extract the key part after the domain
      const urlObj = new URL(url);
      const key = urlObj.pathname.substring(1); // Remove leading slash

      await this.storageService.deleteFile(key);
    } catch (error) {
      // Log error but don't fail the deletion
      console.error('Failed to delete photo from storage:', error);
    }
  }
}

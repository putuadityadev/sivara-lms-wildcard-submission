import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  Scope,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LessonPlan } from '../entities/lesson-plan.entity';
import {
  CreateLessonPlanDto,
  UpdateLessonPlanDto,
  UpdateLessonPlanStatusDto,
  LessonPlanResponseDto,
} from '../dto/lesson-plan';
import { User, UserRole } from '../../user/entities/user.entity';
import { Teacher } from '../../teacher/entities/teacher.entity';
import { Subject } from '../../subject/entities/subject.entity';
import { AcademicYear } from '../../academic-year/entities/academic-year.entity';
import { InjectTenantRepository } from '../../multi-tenant/decorators';
import { StorageService } from '../../storage/storage.service';
import { v4 as uuidv4 } from 'uuid';

/**
 * LessonPlanService - Tenant-aware service for lesson plans (RPP)
 *
 * This service manages lesson plan uploads with file storage.
 * All queries are automatically scoped to the current tenant's database.
 */
@Injectable({ scope: Scope.REQUEST })
export class LessonPlanService {
  // Allowed file types
  private readonly ALLOWED_MIME_TYPES = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ];

  // Max file size: 10MB
  private readonly MAX_FILE_SIZE = 10 * 1024 * 1024;

  constructor(
    @InjectTenantRepository(LessonPlan)
    private readonly lessonPlanRepository: Repository<LessonPlan>,
    @InjectTenantRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectTenantRepository(Teacher)
    private readonly teacherRepository: Repository<Teacher>,
    @InjectTenantRepository(Subject)
    private readonly subjectRepository: Repository<Subject>,
    @InjectTenantRepository(AcademicYear)
    private readonly academicYearRepository: Repository<AcademicYear>,
    private readonly storageService: StorageService,
  ) {}

  /**
   * Create a new lesson plan with file upload
   */
  async create(
    createLessonPlanDto: CreateLessonPlanDto,
    file: Express.Multer.File,
    userId: string,
    tenantSlug: string,
  ): Promise<LessonPlanResponseDto> {
    // Validate file
    this.validateFile(file);

    // Validate user exists and has TEACHER or PRINCIPAL role
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });
    if (
      !user ||
      (user.role !== UserRole.TEACHER && user.role !== UserRole.PRINCIPAL)
    ) {
      throw new ForbiddenException(
        'Only teachers and principals can create lesson plans',
      );
    }

    // Validate teacher exists
    const teacher = await this.teacherRepository.findOne({
      where: { id: createLessonPlanDto.teacherId },
    });
    if (!teacher) {
      throw new NotFoundException(
        `Teacher with ID "${createLessonPlanDto.teacherId}" not found`,
      );
    }

    // Validate subject exists
    const subject = await this.subjectRepository.findOne({
      where: { id: createLessonPlanDto.subjectId },
    });
    if (!subject) {
      throw new NotFoundException(
        `Subject with ID "${createLessonPlanDto.subjectId}" not found`,
      );
    }

    // Validate academic year exists
    const academicYear = await this.academicYearRepository.findOne({
      where: { id: createLessonPlanDto.academicYearId },
    });
    if (!academicYear) {
      throw new NotFoundException(
        `Academic Year with ID "${createLessonPlanDto.academicYearId}" not found`,
      );
    }

    // Check for duplicate lesson plan (same teacher, subject, academic year)
    const existingLessonPlan = await this.lessonPlanRepository.findOne({
      where: {
        teacherId: createLessonPlanDto.teacherId,
        subjectId: createLessonPlanDto.subjectId,
        academicYearId: createLessonPlanDto.academicYearId,
      },
    });
    if (existingLessonPlan) {
      throw new BadRequestException(
        `Lesson plan already exists for this teacher, subject, and academic year`,
      );
    }

    // Upload file to storage
    const fileKey = this.generateFileKey(tenantSlug, file.originalname);
    const filePath = await this.storageService.uploadFile(
      file.buffer,
      fileKey,
      file.mimetype,
    );

    // Create lesson plan
    const lessonPlan = this.lessonPlanRepository.create({
      ...createLessonPlanDto,
      filePath: fileKey, // Store the key, not the full URL
      fileName: file.originalname,
      fileSize: file.size,
      mimeType: file.mimetype,
    });

    const savedLessonPlan = await this.lessonPlanRepository.save(lessonPlan);

    return LessonPlanResponseDto.fromEntity(savedLessonPlan);
  }

  /**
   * Find all lesson plans with optional filters and pagination
   */
  async findAll(
    teacherId?: string,
    subjectId?: string,
    academicYearId?: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<{
    data: LessonPlanResponseDto[];
    total: number;
    page: number;
    limit: number;
  }> {
    const queryBuilder = this.lessonPlanRepository
      .createQueryBuilder('lessonPlan')
      .leftJoinAndSelect('lessonPlan.teacher', 'teacher')
      .leftJoinAndSelect('lessonPlan.subject', 'subject')
      .leftJoinAndSelect('lessonPlan.academicYear', 'academicYear');

    // Apply filters
    if (teacherId) {
      queryBuilder.andWhere('lessonPlan.teacherId = :teacherId', { teacherId });
    }

    if (subjectId) {
      queryBuilder.andWhere('lessonPlan.subjectId = :subjectId', { subjectId });
    }

    if (academicYearId) {
      queryBuilder.andWhere('lessonPlan.academicYearId = :academicYearId', {
        academicYearId,
      });
    }

    // Apply pagination
    const offset = (page - 1) * limit;
    queryBuilder.skip(offset).take(limit);

    // Order by created date (newest first)
    queryBuilder.orderBy('lessonPlan.createdAt', 'DESC');

    const [lessonPlans, total] = await queryBuilder.getManyAndCount();

    const data = lessonPlans.map((lp) => LessonPlanResponseDto.fromEntity(lp));

    return { data, total, page, limit };
  }

  /**
   * Find a single lesson plan by ID
   */
  async findOne(id: string): Promise<LessonPlanResponseDto> {
    const lessonPlan = await this.lessonPlanRepository.findOne({
      where: { id },
      relations: ['teacher', 'subject', 'academicYear'],
    });

    if (!lessonPlan) {
      throw new NotFoundException(`Lesson plan with ID "${id}" not found`);
    }

    return LessonPlanResponseDto.fromEntity(lessonPlan);
  }

  /**
   * Update an existing lesson plan (replace file if provided)
   */
  async update(
    id: string,
    updateLessonPlanDto: UpdateLessonPlanDto,
    file: Express.Multer.File | undefined,
    userId: string,
    tenantSlug: string,
  ): Promise<LessonPlanResponseDto> {
    const lessonPlan = await this.lessonPlanRepository.findOne({
      where: { id },
    });

    if (!lessonPlan) {
      throw new NotFoundException(`Lesson plan with ID "${id}" not found`);
    }

    // Validate user has permission (teacher owner or principal)
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });
    if (!user) {
      throw new ForbiddenException('User not found');
    }

    const isOwner = lessonPlan.teacherId === user.id;
    const isPrincipal = user.role === UserRole.PRINCIPAL;

    if (!isOwner && !isPrincipal) {
      throw new ForbiddenException('You can only update your own lesson plans');
    }

    // If file is provided, validate and upload new file
    if (file) {
      this.validateFile(file);

      // Delete old file
      try {
        await this.storageService.deleteFile(lessonPlan.filePath);
      } catch (error) {
        // Log error but don't fail the update
        console.error('Failed to delete old file:', error);
      }

      // Upload new file
      const fileKey = this.generateFileKey(tenantSlug, file.originalname);
      await this.storageService.uploadFile(file.buffer, fileKey, file.mimetype);

      // Update file info
      lessonPlan.filePath = fileKey;
      lessonPlan.fileName = file.originalname;
      lessonPlan.fileSize = file.size;
      lessonPlan.mimeType = file.mimetype;
    }

    // Update other fields
    if (updateLessonPlanDto.title) {
      lessonPlan.title = updateLessonPlanDto.title;
    }
    if (updateLessonPlanDto.description !== undefined) {
      lessonPlan.description = updateLessonPlanDto.description;
    }

    await this.lessonPlanRepository.save(lessonPlan);

    return this.findOne(id);
  }

  /**
   * Delete a lesson plan
   */
  async delete(id: string, userId: string): Promise<void> {
    const lessonPlan = await this.lessonPlanRepository.findOne({
      where: { id },
    });

    if (!lessonPlan) {
      throw new NotFoundException(`Lesson plan with ID "${id}" not found`);
    }

    // Validate user has permission (teacher owner or principal)
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });
    if (!user) {
      throw new ForbiddenException('User not found');
    }

    const isOwner = lessonPlan.teacherId === user.id;
    const isPrincipal = user.role === UserRole.PRINCIPAL;

    if (!isOwner && !isPrincipal) {
      throw new ForbiddenException('You can only delete your own lesson plans');
    }

    // Delete file from storage
    try {
      await this.storageService.deleteFile(lessonPlan.filePath);
    } catch (error) {
      // Log error but don't fail the delete
      console.error('Failed to delete file from storage:', error);
    }

    // Delete lesson plan record
    await this.lessonPlanRepository.remove(lessonPlan);
  }

  /**
   * Get file download URL
   */
  async getDownloadUrl(id: string): Promise<string> {
    const lessonPlan = await this.lessonPlanRepository.findOne({
      where: { id },
    });

    if (!lessonPlan) {
      throw new NotFoundException(`Lesson plan with ID "${id}" not found`);
    }

    // Generate presigned URL (valid for 1 hour)
    return this.storageService.getPresignedUrl(lessonPlan.filePath, 3600);
  }

  /**
   * Update lesson plan review status & feedback (Principal only)
   */
  async updateStatus(
    id: string,
    updateStatusDto: UpdateLessonPlanStatusDto,
    principalId: string,
  ): Promise<LessonPlanResponseDto> {
    const lessonPlan = await this.lessonPlanRepository.findOne({
      where: { id },
      relations: ['teacher', 'subject', 'academicYear'],
    });

    if (!lessonPlan) {
      throw new NotFoundException(`Lesson plan with ID "${id}" not found`);
    }

    lessonPlan.status = updateStatusDto.status;
    if (updateStatusDto.feedback !== undefined) {
      lessonPlan.feedback = updateStatusDto.feedback;
    }
    lessonPlan.verifiedBy = principalId;
    lessonPlan.verifiedAt = new Date();

    const updated = await this.lessonPlanRepository.save(lessonPlan);
    return LessonPlanResponseDto.fromEntity(updated);
  }

  /**
   * Validate uploaded file
   */
  private validateFile(file: Express.Multer.File): void {
    if (!file) {
      throw new BadRequestException('File is required');
    }

    // Check file type
    if (!this.ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      throw new BadRequestException(
        'Invalid file type. Only PDF, DOC, and DOCX files are allowed',
      );
    }

    // Check file size
    if (file.size > this.MAX_FILE_SIZE) {
      throw new BadRequestException(
        `File size exceeds maximum allowed size of ${this.MAX_FILE_SIZE / 1024 / 1024}MB`,
      );
    }
  }

  /**
   * Generate unique file key for storage
   */
  private generateFileKey(tenantSlug: string, originalName: string): string {
    const timestamp = Date.now();
    const randomId = uuidv4();
    const extension = originalName.split('.').pop();
    return `${tenantSlug}/lesson-plans/${timestamp}-${randomId}.${extension}`;
  }
}

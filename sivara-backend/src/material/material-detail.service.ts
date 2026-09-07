import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Scope,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import {
  MaterialDetail,
  MaterialDetailContentType,
} from './entities/material-detail.entity';
import { Material } from './entities/material.entity';
import {
  CreateMaterialDetailDto,
  UpdateMaterialDetailDto,
  MaterialDetailResponseDto,
} from './dto';
import { InjectTenantRepository } from '../multi-tenant/decorators';

/**
 * MaterialDetailService - Tenant-aware service
 *
 * Migration Status: ✅ COMPLETED
 * Migration Date: 2025-01-17
 * Phase: 3 (Medium Modules)
 *
 * This service uses tenant-scoped repositories to ensure data isolation.
 * All queries are automatically scoped to the current tenant's database.
 *
 * Dependencies: MaterialModule
 * Dependents: None
 */
@Injectable({ scope: Scope.REQUEST })
export class MaterialDetailService {
  constructor(
    @InjectTenantRepository(MaterialDetail)
    private materialDetailRepository: Repository<MaterialDetail>,
    @InjectTenantRepository(Material)
    private materialRepository: Repository<Material>,
  ) {}

  async create(
    createMaterialDetailDto: CreateMaterialDetailDto,
  ): Promise<MaterialDetailResponseDto> {
    // Validate that the material exists
    const material = await this.materialRepository.findOne({
      where: { id: createMaterialDetailDto.material_id },
    });

    if (!material) {
      throw new NotFoundException(
        `Material with ID '${createMaterialDetailDto.material_id}' not found`,
      );
    }

    // Validate content type specific fields
    this.validateContentTypeFields(createMaterialDetailDto);

    // Process YouTube URL if provided
    const processedDto = this.processYouTubeUrl(createMaterialDetailDto);

    // Set order_index if not provided
    if (!processedDto.order_index) {
      const maxOrder = await this.materialDetailRepository
        .createQueryBuilder('md')
        .select('MAX(md.order_index)', 'max')
        .where('md.material_id = :materialId', {
          materialId: processedDto.material_id,
        })
        .getRawOne();

      processedDto.order_index = (maxOrder?.max || 0) + 1;
    }

    const materialDetail = this.materialDetailRepository.create(processedDto);
    const savedMaterialDetail = (await this.materialDetailRepository.save(
      materialDetail,
    )) as unknown as MaterialDetail;

    return new MaterialDetailResponseDto(savedMaterialDetail);
  }

  async findAll(): Promise<MaterialDetailResponseDto[]> {
    const materialDetails = await this.materialDetailRepository.find({
      where: { is_active: true },
      order: { created_at: 'DESC' },
    });

    return materialDetails.map(
      (detail) => new MaterialDetailResponseDto(detail),
    );
  }

  async findByMaterialId(
    materialId: string,
  ): Promise<MaterialDetailResponseDto[]> {
    // Validate that the material exists
    const material = await this.materialRepository.findOne({
      where: { id: materialId },
    });

    if (!material) {
      throw new NotFoundException(`Material with ID '${materialId}' not found`);
    }

    const materialDetails = await this.materialDetailRepository.find({
      where: {
        material_id: materialId,
        is_active: true,
      },
      order: { order_index: 'ASC', created_at: 'ASC' },
    });

    return materialDetails.map(
      (detail) => new MaterialDetailResponseDto(detail),
    );
  }

  async findOne(id: string): Promise<MaterialDetailResponseDto> {
    const materialDetail = await this.materialDetailRepository.findOne({
      where: { id },
      relations: ['material'],
    });

    if (!materialDetail) {
      throw new NotFoundException(`Material detail with ID '${id}' not found`);
    }

    return new MaterialDetailResponseDto(materialDetail);
  }

  async update(
    id: string,
    updateMaterialDetailDto: UpdateMaterialDetailDto,
  ): Promise<MaterialDetailResponseDto> {
    const materialDetail = await this.materialDetailRepository.findOne({
      where: { id },
    });

    if (!materialDetail) {
      throw new NotFoundException(`Material detail with ID '${id}' not found`);
    }

    // Validate material_id if provided
    if (updateMaterialDetailDto.material_id) {
      const material = await this.materialRepository.findOne({
        where: { id: updateMaterialDetailDto.material_id },
      });

      if (!material) {
        throw new NotFoundException(
          `Material with ID '${updateMaterialDetailDto.material_id}' not found`,
        );
      }
    }

    // Validate content type specific fields
    const mergedDto = { ...materialDetail, ...updateMaterialDetailDto };
    this.validateContentTypeFields(mergedDto);

    // Process YouTube URL if provided
    const processedDto = this.processYouTubeUrl(updateMaterialDetailDto);

    Object.assign(materialDetail, processedDto);
    const updatedMaterialDetail =
      await this.materialDetailRepository.save(materialDetail);

    return new MaterialDetailResponseDto(updatedMaterialDetail);
  }

  async remove(id: string): Promise<void> {
    const materialDetail = await this.materialDetailRepository.findOne({
      where: { id },
    });

    if (!materialDetail) {
      throw new NotFoundException(`Material detail with ID '${id}' not found`);
    }

    // Soft delete by setting is_active to false
    materialDetail.is_active = false;
    await this.materialDetailRepository.save(materialDetail);
  }

  async reorder(
    materialId: string,
    detailIds: string[],
  ): Promise<MaterialDetailResponseDto[]> {
    // Validate that the material exists
    const material = await this.materialRepository.findOne({
      where: { id: materialId },
    });

    if (!material) {
      throw new NotFoundException(`Material with ID '${materialId}' not found`);
    }

    // Update order for each detail
    for (let i = 0; i < detailIds.length; i++) {
      await this.materialDetailRepository.update(
        { id: detailIds[i], material_id: materialId },
        { order_index: i + 1 },
      );
    }

    return this.findByMaterialId(materialId);
  }

  private validateContentTypeFields(dto: any): void {
    switch (dto.content_type) {
      case MaterialDetailContentType.PDF:
        if (!dto.file_path) {
          throw new BadRequestException(
            'file_path is required for PDF content type',
          );
        }
        break;
      case MaterialDetailContentType.YOUTUBE:
        if (!dto.youtube_url) {
          throw new BadRequestException(
            'youtube_url is required for YouTube content type',
          );
        }
        break;
      case MaterialDetailContentType.EXTERNAL_LINK:
        if (!dto.external_url) {
          throw new BadRequestException(
            'external_url is required for external link content type',
          );
        }
        break;
    }
  }

  private processYouTubeUrl(dto: any): any {
    if (
      dto.youtube_url &&
      dto.content_type === MaterialDetailContentType.YOUTUBE
    ) {
      const videoId = this.extractYouTubeVideoId(dto.youtube_url);
      if (videoId) {
        dto.youtube_video_id = videoId;
      }
    }
    return dto;
  }

  private extractYouTubeVideoId(url: string): string | null {
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
      /youtube\.com\/watch\?.*v=([^&\n?#]+)/,
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match && match[1]) {
        return match[1];
      }
    }

    return null;
  }
}

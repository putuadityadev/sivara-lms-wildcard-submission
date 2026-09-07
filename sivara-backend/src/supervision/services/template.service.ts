import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  Scope,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindManyOptions } from 'typeorm';
import {
  SupervisionTemplate,
  TemplateType,
} from '../entities/supervision-template.entity';
import {
  CreateTemplateDto,
  UpdateTemplateDto,
  TemplateResponseDto,
} from '../dto/template';
import { User, UserRole } from '../../user/entities/user.entity';
import { AcademicYear } from '../../academic-year/entities/academic-year.entity';
import { InjectTenantRepository } from '../../multi-tenant/decorators';

/**
 * TemplateService - Tenant-aware service for supervision templates
 *
 * This service manages supervision templates with JSON-based structure.
 * All queries are automatically scoped to the current tenant's database.
 */
@Injectable({ scope: Scope.REQUEST })
export class TemplateService {
  constructor(
    @InjectTenantRepository(SupervisionTemplate)
    private readonly templateRepository: Repository<SupervisionTemplate>,
    @InjectTenantRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectTenantRepository(AcademicYear)
    private readonly academicYearRepository: Repository<AcademicYear>,
  ) {}

  /**
   * Create a new supervision template
   */
  async create(
    createTemplateDto: CreateTemplateDto,
    userId: string,
  ): Promise<TemplateResponseDto> {
    // Validate user exists and has PRINCIPAL role
    const user = await this.userRepository.findOne({
      where: { id: userId, role: UserRole.PRINCIPAL },
    });
    if (!user) {
      throw new ForbiddenException('Only principals can create templates');
    }

    // Validate academic year exists
    const academicYear = await this.academicYearRepository.findOne({
      where: { id: createTemplateDto.academicYearId },
    });
    if (!academicYear) {
      throw new NotFoundException(
        `Academic Year with ID "${createTemplateDto.academicYearId}" not found`,
      );
    }

    // Check for duplicate template name in the same academic year
    const existingTemplate = await this.templateRepository.findOne({
      where: {
        name: createTemplateDto.name,
        academicYearId: createTemplateDto.academicYearId,
      },
    });
    if (existingTemplate) {
      throw new BadRequestException(
        `Template with name "${createTemplateDto.name}" already exists for this academic year`,
      );
    }

    // Validate template structure
    if (
      !createTemplateDto.structure ||
      !createTemplateDto.structure.sections ||
      createTemplateDto.structure.sections.length === 0
    ) {
      throw new BadRequestException(
        'Template must have at least one section with indicators',
      );
    }

    // Validate each section has at least one indicator
    for (const section of createTemplateDto.structure.sections) {
      if (!section.indicators || section.indicators.length === 0) {
        throw new BadRequestException(
          `Section "${section.name}" must have at least one indicator`,
        );
      }
    }

    // IMPORTANT: Check if there's already an active WEEKLY_MONITORING template
    // Only one active WEEKLY_MONITORING template is allowed per academic year
    // This ensures the auto-generator knows which template to use
    if (createTemplateDto.type === TemplateType.WEEKLY_MONITORING) {
      const existingActiveWeeklyTemplate =
        await this.templateRepository.findOne({
          where: {
            type: TemplateType.WEEKLY_MONITORING,
            academicYearId: createTemplateDto.academicYearId,
            isActive: true,
          },
        });

      if (existingActiveWeeklyTemplate) {
        throw new BadRequestException(
          `Template Monitoring Mingguan yang aktif sudah ada: "${existingActiveWeeklyTemplate.name}". ` +
            `Silakan nonaktifkan template tersebut terlebih dahulu atau edit template yang sudah ada.`,
        );
      }
    }

    // Create template
    const template = this.templateRepository.create({
      ...createTemplateDto,
      createdBy: userId,
      isActive: true,
    });

    const savedTemplate = await this.templateRepository.save(template);

    return this.mapToResponse(savedTemplate);
  }

  /**
   * Find all templates with optional filters and pagination
   */
  async findAll(
    type?: string,
    isActive?: boolean,
    academicYearId?: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<{
    data: TemplateResponseDto[];
    total: number;
    page: number;
    limit: number;
  }> {
    const queryBuilder = this.templateRepository
      .createQueryBuilder('template')
      .leftJoinAndSelect('template.createdByUser', 'createdByUser')
      .leftJoinAndSelect('template.academicYear', 'academicYear');

    // Apply filters
    if (type) {
      queryBuilder.andWhere('template.type = :type', { type });
    }

    if (isActive !== undefined) {
      queryBuilder.andWhere('template.isActive = :isActive', { isActive });
    }

    if (academicYearId) {
      queryBuilder.andWhere('template.academicYearId = :academicYearId', {
        academicYearId,
      });
    }

    // Apply pagination
    const offset = (page - 1) * limit;
    queryBuilder.skip(offset).take(limit);

    // Order by created date (newest first)
    queryBuilder.orderBy('template.createdAt', 'DESC');

    const [templates, total] = await queryBuilder.getManyAndCount();

    const data = templates.map((template) => this.mapToResponse(template));

    return { data, total, page, limit };
  }

  /**
   * Find a single template by ID
   */
  async findOne(id: string): Promise<TemplateResponseDto> {
    const template = await this.templateRepository.findOne({
      where: { id },
      relations: ['createdByUser', 'academicYear'],
    });

    if (!template) {
      throw new NotFoundException(`Template with ID "${id}" not found`);
    }

    return this.mapToResponse(template);
  }

  /**
   * Update an existing template
   */
  async update(
    id: string,
    updateTemplateDto: UpdateTemplateDto,
    userId: string,
  ): Promise<TemplateResponseDto> {
    const template = await this.templateRepository.findOne({
      where: { id },
    });

    if (!template) {
      throw new NotFoundException(`Template with ID "${id}" not found`);
    }

    // Only the creator can update the template
    if (template.createdBy !== userId) {
      throw new ForbiddenException('You can only update templates you created');
    }

    // If updating name, check for duplicates
    if (updateTemplateDto.name && updateTemplateDto.name !== template.name) {
      const existingTemplate = await this.templateRepository.findOne({
        where: {
          name: updateTemplateDto.name,
          academicYearId:
            updateTemplateDto.academicYearId || template.academicYearId,
        },
      });
      if (existingTemplate && existingTemplate.id !== id) {
        throw new BadRequestException(
          `Template with name "${updateTemplateDto.name}" already exists for this academic year`,
        );
      }
    }

    // Update template
    await this.templateRepository.update(id, updateTemplateDto);

    return this.findOne(id);
  }

  /**
   * Soft delete a template (set isActive to false)
   */
  async delete(id: string, userId: string): Promise<void> {
    const template = await this.templateRepository.findOne({
      where: { id },
    });

    if (!template) {
      throw new NotFoundException(`Template with ID "${id}" not found`);
    }

    // Only the creator can delete the template
    if (template.createdBy !== userId) {
      throw new ForbiddenException('You can only delete templates you created');
    }

    // TODO: Check if template is being used by any supervisions
    // For now, we'll just soft delete by setting isActive to false
    await this.templateRepository.update(id, { isActive: false });
  }

  /**
   * Check if an active WEEKLY_MONITORING template exists for an academic year
   * Used by frontend to disable/enable template type selection
   */
  async hasActiveWeeklyMonitoringTemplate(
    academicYearId: string,
  ): Promise<{ exists: boolean; templateName?: string; templateId?: string }> {
    const template = await this.templateRepository.findOne({
      where: {
        type: TemplateType.WEEKLY_MONITORING,
        academicYearId,
        isActive: true,
      },
    });

    if (template) {
      return {
        exists: true,
        templateName: template.name,
        templateId: template.id,
      };
    }

    return { exists: false };
  }

  /**
   * Map entity to response DTO
   */
  private mapToResponse(template: SupervisionTemplate): TemplateResponseDto {
    const sectionsCount = template.structure?.sections?.length || 0;
    const indicatorsCount =
      template.structure?.sections?.reduce(
        (total, section) => total + (section.indicators?.length || 0),
        0,
      ) || 0;

    return {
      id: template.id,
      name: template.name,
      description: template.description,
      type: template.type,
      structure: template.structure,
      scoringRules: template.scoringRules,
      isActive: template.isActive,
      createdBy: template.createdBy,
      academicYearId: template.academicYearId,
      createdAt: template.createdAt,
      updatedAt: template.updatedAt,
      sectionsCount,
      indicatorsCount,
    };
  }
}

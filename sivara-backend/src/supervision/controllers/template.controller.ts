import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
  ParseBoolPipe,
  ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard, Roles } from '../../auth/guards/roles.guard';
import { TenantGuard } from '../../multi-tenant/guards';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import { User, UserRole } from '../../user/entities/user.entity';
import { TemplateService } from '../services/template.service';
import {
  CreateTemplateDto,
  UpdateTemplateDto,
  TemplateResponseDto,
} from '../dto/template';
import { TemplateType } from '../entities/supervision-template.entity';

/**
 * Template Controller
 *
 * Manages supervision templates with CRUD operations.
 * Only accessible by users with PRINCIPAL role.
 * All operations are tenant-scoped.
 */
@ApiTags('Supervision Templates')
@ApiBearerAuth('access-token')
@Controller('supervision/templates')
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
export class TemplateController {
  constructor(private readonly templateService: TemplateService) {}

  /**
   * Create a new supervision template
   *
   * @param createTemplateDto - Template data
   * @param user - Current authenticated user (Principal)
   * @returns Created template
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.PRINCIPAL)
  @ApiOperation({
    summary: 'Create a new supervision template',
    description:
      'Creates a new supervision template with sections, indicators, and scoring rules. Only accessible by principals.',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Template created successfully',
    type: TemplateResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data or duplicate template name',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Only principals can create templates',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Academic year not found',
  })
  async create(
    @Body() createTemplateDto: CreateTemplateDto,
    @CurrentUser() user: User,
  ): Promise<TemplateResponseDto> {
    return this.templateService.create(createTemplateDto, user.id);
  }

  /**
   * Get all supervision templates with optional filters
   *
   * @param type - Filter by template type (WEEKLY_MONITORING or FORMAL_SUPERVISION)
   * @param isActive - Filter by active status
   * @param academicYearId - Filter by academic year
   * @param page - Page number (default: 1)
   * @param limit - Items per page (default: 10)
   * @returns Paginated list of templates
   */
  @Get()
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.PRINCIPAL)
  @ApiOperation({
    summary: 'Get all supervision templates',
    description:
      'Retrieves a paginated list of supervision templates with optional filters. Only accessible by principals.',
  })
  @ApiQuery({
    name: 'type',
    required: false,
    enum: TemplateType,
    description: 'Filter by template type',
  })
  @ApiQuery({
    name: 'isActive',
    required: false,
    type: Boolean,
    description: 'Filter by active status',
  })
  @ApiQuery({
    name: 'academicYearId',
    required: false,
    type: String,
    description: 'Filter by academic year ID',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number (default: 1)',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Items per page (default: 10)',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Templates retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'array',
          items: { $ref: '#/components/schemas/TemplateResponseDto' },
        },
        total: { type: 'number', example: 25 },
        page: { type: 'number', example: 1 },
        limit: { type: 'number', example: 10 },
      },
    },
  })
  async findAll(
    @Query('type') type?: TemplateType,
    @Query('isActive') isActive?: boolean,
    @Query('academicYearId') academicYearId?: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number = 1,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number = 10,
  ): Promise<{
    data: TemplateResponseDto[];
    total: number;
    page: number;
    limit: number;
  }> {
    return this.templateService.findAll(
      type,
      isActive,
      academicYearId,
      page,
      limit,
    );
  }

  /**
   * Check if an active WEEKLY_MONITORING template exists
   *
   * @param academicYearId - Academic year ID to check
   * @returns Object indicating if template exists and its details
   */
  @Get('check-weekly-monitoring/:academicYearId')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.PRINCIPAL)
  @ApiOperation({
    summary: 'Check if active WEEKLY_MONITORING template exists',
    description:
      'Checks if an active WEEKLY_MONITORING template exists for the given academic year. Used by frontend to disable template type selection.',
  })
  @ApiParam({
    name: 'academicYearId',
    type: String,
    description: 'Academic year ID (UUID)',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Check result',
    schema: {
      type: 'object',
      properties: {
        exists: { type: 'boolean' },
        templateName: { type: 'string', nullable: true },
        templateId: { type: 'string', nullable: true },
      },
    },
  })
  async checkWeeklyMonitoringTemplate(
    @Param('academicYearId', ParseUUIDPipe) academicYearId: string,
  ): Promise<{ exists: boolean; templateName?: string; templateId?: string }> {
    return this.templateService.hasActiveWeeklyMonitoringTemplate(
      academicYearId,
    );
  }

  /**
   * Get a single supervision template by ID
   *
   * @param id - Template ID
   * @returns Template details
   */
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.PRINCIPAL)
  @ApiOperation({
    summary: 'Get a supervision template by ID',
    description:
      'Retrieves detailed information about a specific supervision template. Only accessible by principals.',
  })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Template ID (UUID)',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Template retrieved successfully',
    type: TemplateResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Template not found',
  })
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<TemplateResponseDto> {
    return this.templateService.findOne(id);
  }

  /**
   * Update an existing supervision template
   *
   * @param id - Template ID
   * @param updateTemplateDto - Updated template data
   * @param user - Current authenticated user (Principal)
   * @returns Updated template
   */
  @Put(':id')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.PRINCIPAL)
  @ApiOperation({
    summary: 'Update a supervision template',
    description:
      'Updates an existing supervision template. Only the creator can update the template. Only accessible by principals.',
  })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Template ID (UUID)',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Template updated successfully',
    type: TemplateResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data or duplicate template name',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Only the creator can update the template',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Template not found',
  })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateTemplateDto: UpdateTemplateDto,
    @CurrentUser() user: User,
  ): Promise<TemplateResponseDto> {
    return this.templateService.update(id, updateTemplateDto, user.id);
  }

  /**
   * Delete a supervision template (soft delete)
   *
   * @param id - Template ID
   * @param user - Current authenticated user (Principal)
   * @returns Success message
   */
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.PRINCIPAL)
  @ApiOperation({
    summary: 'Delete a supervision template',
    description:
      'Soft deletes a supervision template by setting isActive to false. Only the creator can delete the template. Only accessible by principals.',
  })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Template ID (UUID)',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Template deleted successfully',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Template deleted successfully' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Only the creator can delete the template',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Template not found',
  })
  async delete(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
  ): Promise<{ message: string }> {
    await this.templateService.delete(id, user.id);
    return { message: 'Template deleted successfully' };
  }
}

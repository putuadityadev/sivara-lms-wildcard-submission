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
import { WeeklySupervisionService } from '../services/weekly-supervision.service';
import {
  CreateSupervisionDto,
  UpdateSupervisionDto,
  SaveResponsesDto,
  SubmitSupervisionDto,
  SupervisionResponseDto,
} from '../dto/supervision';
import {
  SupervisionStatus,
  SupervisionType,
} from '../entities/supervision.entity';

/**
 * Weekly Supervision Controller
 *
 * Manages weekly supervision with template-based scoring.
 * Accessible by principals (create/update) and teachers (view).
 * All operations are tenant-scoped.
 */
@ApiTags('Weekly Supervision')
@ApiBearerAuth('access-token')
@Controller('supervision')
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
export class WeeklySupervisionController {
  constructor(
    private readonly weeklySupervisionService: WeeklySupervisionService,
  ) {}

  /**
   * Create a new supervision
   *
   * @param createSupervisionDto - Supervision data
   * @param user - Current authenticated user (Principal)
   * @returns Created supervision
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.PRINCIPAL)
  @ApiOperation({
    summary: 'Create a new supervision',
    description:
      'Creates a new supervision record. Only accessible by principals.',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Supervision created successfully',
    type: SupervisionResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data or duplicate supervision',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Only principals can create supervisions',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Teacher, academic year, template, or course not found',
  })
  async create(
    @Body() createSupervisionDto: CreateSupervisionDto,
    @CurrentUser() user: User,
  ): Promise<SupervisionResponseDto> {
    return this.weeklySupervisionService.create(createSupervisionDto, user.id);
  }

  /**
   * Get all supervisions with optional filters
   *
   * @param principalId - Filter by principal ID
   * @param teacherId - Filter by teacher ID
   * @param academicYearId - Filter by academic year ID
   * @param status - Filter by status
   * @param type - Filter by type
   * @param search - Search in title, description, teacher name
   * @param page - Page number (default: 1)
   * @param limit - Items per page (default: 10)
   * @param user - Current authenticated user
   * @returns Paginated list of supervisions
   */
  @Get()
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.PRINCIPAL, UserRole.TEACHER, UserRole.ADMIN)
  @ApiOperation({
    summary: 'Get all supervisions',
    description:
      'Retrieves a paginated list of supervisions with optional filters. Teachers can only see their own supervisions, principals can see all.',
  })
  @ApiQuery({
    name: 'principalId',
    required: false,
    type: String,
    description: 'Filter by principal ID',
  })
  @ApiQuery({
    name: 'teacherId',
    required: false,
    type: String,
    description: 'Filter by teacher ID',
  })
  @ApiQuery({
    name: 'academicYearId',
    required: false,
    type: String,
    description: 'Filter by academic year ID',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    enum: SupervisionStatus,
    description: 'Filter by status',
  })
  @ApiQuery({
    name: 'type',
    required: false,
    enum: SupervisionType,
    description: 'Filter by type',
  })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    description: 'Search in title, description, teacher name',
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
    description: 'Supervisions retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'array',
          items: { $ref: '#/components/schemas/SupervisionResponseDto' },
        },
        total: { type: 'number', example: 25 },
        page: { type: 'number', example: 1 },
        limit: { type: 'number', example: 10 },
      },
    },
  })
  async findAll(
    @Query('principalId') principalId?: string,
    @Query('teacherId') teacherId?: string,
    @Query('academicYearId') academicYearId?: string,
    @Query('status') status?: SupervisionStatus,
    @Query('type') type?: SupervisionType,
    @Query('search') search?: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number = 1,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number = 10,
    @CurrentUser() user?: User,
  ): Promise<{
    data: SupervisionResponseDto[];
    total: number;
    page: number;
    limit: number;
  }> {
    return this.weeklySupervisionService.findAll(
      principalId,
      teacherId,
      academicYearId,
      status,
      type,
      search,
      page,
      limit,
      user?.id,
      user?.role,
    );
  }

  /**
   * Get a single supervision by ID
   *
   * @param id - Supervision ID
   * @returns Supervision details with score (if completed)
   */
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.PRINCIPAL, UserRole.TEACHER, UserRole.ADMIN)
  @ApiOperation({
    summary: 'Get a supervision by ID',
    description:
      'Retrieves detailed information about a specific supervision including responses, follow-ups, and score (if completed).',
  })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Supervision ID (UUID)',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Supervision retrieved successfully',
    type: SupervisionResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Supervision not found',
  })
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<SupervisionResponseDto> {
    return this.weeklySupervisionService.findOne(id);
  }

  /**
   * Update a supervision (save draft)
   *
   * @param id - Supervision ID
   * @param updateSupervisionDto - Updated supervision data
   * @param user - Current authenticated user (Principal)
   * @returns Updated supervision
   */
  @Put(':id')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.PRINCIPAL)
  @ApiOperation({
    summary: 'Update a supervision',
    description:
      'Updates an existing supervision (save draft). Only the creator can update the supervision.',
  })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Supervision ID (UUID)',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Supervision updated successfully',
    type: SupervisionResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Only the creator can update the supervision',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Supervision not found',
  })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateSupervisionDto: UpdateSupervisionDto,
    @CurrentUser() user: User,
  ): Promise<SupervisionResponseDto> {
    return this.weeklySupervisionService.update(
      id,
      updateSupervisionDto,
      user.id,
    );
  }

  /**
   * Save responses (bulk save)
   *
   * @param id - Supervision ID
   * @param saveResponsesDto - Array of responses
   * @param user - Current authenticated user (Principal)
   * @returns Updated supervision with responses
   */
  @Post(':id/responses')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.PRINCIPAL)
  @ApiOperation({
    summary: 'Save supervision responses',
    description:
      'Saves responses for supervision indicators (bulk save). Only the creator can save responses.',
  })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Supervision ID (UUID)',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Responses saved successfully',
    type: SupervisionResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid indicator ID or missing template',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Only the creator can save responses',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Supervision not found',
  })
  async saveResponses(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() saveResponsesDto: SaveResponsesDto,
    @CurrentUser() user: User,
  ): Promise<SupervisionResponseDto> {
    return this.weeklySupervisionService.saveResponses(
      id,
      saveResponsesDto,
      user.id,
    );
  }

  /**
   * Submit supervision (finalize)
   *
   * @param id - Supervision ID
   * @param submitSupervisionDto - Final notes
   * @param user - Current authenticated user (Principal)
   * @returns Completed supervision with score
   */
  @Post(':id/submit')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.PRINCIPAL)
  @ApiOperation({
    summary: 'Submit supervision',
    description:
      'Submits and finalizes a supervision. Validates that all required indicators are filled and RPP exists (for weekly monitoring). Only the creator can submit.',
  })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Supervision ID (UUID)',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Supervision submitted successfully',
    type: SupervisionResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Missing required indicators, RPP, or already completed',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Only the creator can submit the supervision',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Supervision not found',
  })
  async submit(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() submitSupervisionDto: SubmitSupervisionDto,
    @CurrentUser() user: User,
  ): Promise<SupervisionResponseDto> {
    return this.weeklySupervisionService.submit(
      id,
      submitSupervisionDto,
      user.id,
    );
  }

  /**
   * Delete a supervision
   *
   * @param id - Supervision ID
   * @param user - Current authenticated user (Principal)
   * @returns Success message
   */
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.PRINCIPAL)
  @ApiOperation({
    summary: 'Delete a supervision',
    description:
      'Deletes a supervision (only if SCHEDULED or CANCELLED). Only the creator can delete.',
  })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Supervision ID (UUID)',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Supervision deleted successfully',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example: 'Supervision deleted successfully',
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Can only delete supervisions that are scheduled or cancelled',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Only the creator can delete the supervision',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Supervision not found',
  })
  async delete(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
  ): Promise<{ message: string }> {
    await this.weeklySupervisionService.delete(id, user.id);
    return { message: 'Supervision deleted successfully' };
  }

  /**
   * ========================================
   * FOLLOW-UP ENDPOINTS
   * ========================================
   */

  /**
   * Create a follow-up for a supervision
   *
   * @param supervisionId - Supervision ID
   * @param createFollowUpDto - Follow-up data
   * @param user - Current authenticated user (Principal)
   * @returns Created follow-up
   */
  @Post(':supervisionId/follow-ups')
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.PRINCIPAL)
  @ApiOperation({
    summary: 'Create a follow-up',
    description:
      'Creates a follow-up item for a supervision. Only the creator can add follow-ups.',
  })
  @ApiParam({
    name: 'supervisionId',
    type: String,
    description: 'Supervision ID (UUID)',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Follow-up created successfully',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid due date',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description:
      'Only principals can add follow-ups. Principals can add follow-ups to their own supervisions or auto-generated supervisions',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Supervision not found',
  })
  async createFollowUp(
    @Param('supervisionId', ParseUUIDPipe) supervisionId: string,
    @Body() createFollowUpDto: any,
    @CurrentUser() user: User,
  ): Promise<any> {
    return this.weeklySupervisionService.createFollowUp(
      supervisionId,
      createFollowUpDto,
      user.id,
    );
  }

  /**
   * Update a follow-up
   *
   * @param supervisionId - Supervision ID
   * @param followUpId - Follow-up ID
   * @param updateFollowUpDto - Updated follow-up data
   * @param user - Current authenticated user
   * @returns Updated follow-up
   */
  @Put(':supervisionId/follow-ups/:followUpId')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.PRINCIPAL, UserRole.TEACHER)
  @ApiOperation({
    summary: 'Update a follow-up',
    description:
      'Updates a follow-up item. Principal can update all fields, Teacher can only update status, actionTaken, and results.',
  })
  @ApiParam({
    name: 'supervisionId',
    type: String,
    description: 'Supervision ID (UUID)',
  })
  @ApiParam({
    name: 'followUpId',
    type: String,
    description: 'Follow-up ID (UUID)',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Follow-up updated successfully',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Insufficient permissions',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Supervision or follow-up not found',
  })
  async updateFollowUp(
    @Param('supervisionId', ParseUUIDPipe) supervisionId: string,
    @Param('followUpId', ParseUUIDPipe) followUpId: string,
    @Body() updateFollowUpDto: any,
    @CurrentUser() user: User,
  ): Promise<any> {
    return this.weeklySupervisionService.updateFollowUp(
      supervisionId,
      followUpId,
      updateFollowUpDto,
      user.id,
      user.role,
    );
  }

  /**
   * Delete a follow-up
   *
   * @param supervisionId - Supervision ID
   * @param followUpId - Follow-up ID
   * @param user - Current authenticated user (Principal)
   * @returns Success message
   */
  @Delete(':supervisionId/follow-ups/:followUpId')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.PRINCIPAL)
  @ApiOperation({
    summary: 'Delete a follow-up',
    description:
      'Deletes a follow-up item. Only the creator can delete follow-ups.',
  })
  @ApiParam({
    name: 'supervisionId',
    type: String,
    description: 'Supervision ID (UUID)',
  })
  @ApiParam({
    name: 'followUpId',
    type: String,
    description: 'Follow-up ID (UUID)',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Follow-up deleted successfully',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example: 'Follow-up deleted successfully',
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Only the creator can delete follow-ups',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Supervision or follow-up not found',
  })
  async deleteFollowUp(
    @Param('supervisionId', ParseUUIDPipe) supervisionId: string,
    @Param('followUpId', ParseUUIDPipe) followUpId: string,
    @CurrentUser() user: User,
  ): Promise<{ message: string }> {
    await this.weeklySupervisionService.deleteFollowUp(
      supervisionId,
      followUpId,
      user.id,
    );
    return { message: 'Follow-up deleted successfully' };
  }
}

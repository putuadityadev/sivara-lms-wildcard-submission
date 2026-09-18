import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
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
  UseInterceptors,
  UploadedFile,
  Req,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
  ApiParam,
  ApiConsumes,
  ApiBody,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard, Roles } from '../../auth/guards/roles.guard';
import { TenantGuard } from '../../multi-tenant/guards';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import { User, UserRole } from '../../user/entities/user.entity';
import { LessonPlanService } from '../services/lesson-plan.service';
import {
  CreateLessonPlanDto,
  UpdateLessonPlanDto,
  UpdateLessonPlanStatusDto,
  LessonPlanResponseDto,
} from '../dto/lesson-plan';

/**
 * Lesson Plan Controller
 *
 * Manages lesson plans (RPP) with file upload functionality.
 * Accessible by teachers (own lesson plans) and principals (all lesson plans).
 * All operations are tenant-scoped.
 */
@ApiTags('Lesson Plans (RPP)')
@ApiBearerAuth('access-token')
@Controller('supervision/lesson-plans')
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
export class LessonPlanController {
  constructor(private readonly lessonPlanService: LessonPlanService) {}

  /**
   * Create a new lesson plan with file upload
   *
   * @param file - Uploaded file (PDF, DOC, DOCX)
   * @param createLessonPlanDto - Lesson plan data
   * @param user - Current authenticated user
   * @param req - Request object (contains tenant slug)
   * @returns Created lesson plan
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.TEACHER, UserRole.PRINCIPAL)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: {
        fileSize: 10 * 1024 * 1024, // 10MB
      },
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiOperation({
    summary: 'Create a new lesson plan',
    description:
      'Creates a new lesson plan with file upload (PDF, DOC, DOCX). Accessible by teachers and principals.',
  })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file', 'teacherId', 'subjectId', 'academicYearId', 'title'],
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'Lesson plan file (PDF, DOC, DOCX, max 10MB)',
        },
        teacherId: {
          type: 'string',
          format: 'uuid',
          description: 'Teacher ID',
        },
        subjectId: {
          type: 'string',
          format: 'uuid',
          description: 'Subject ID',
        },
        academicYearId: {
          type: 'string',
          format: 'uuid',
          description: 'Academic Year ID',
        },
        title: {
          type: 'string',
          description: 'Lesson plan title',
        },
        description: {
          type: 'string',
          description: 'Lesson plan description (optional)',
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Lesson plan created successfully',
    type: LessonPlanResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid file or duplicate lesson plan',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Only teachers and principals can create lesson plans',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Teacher, subject, or academic year not found',
  })
  async create(
    @UploadedFile() file: Express.Multer.File,
    @Body() createLessonPlanDto: CreateLessonPlanDto,
    @CurrentUser() user: User,
    @Req() req: any,
  ): Promise<LessonPlanResponseDto> {
    const tenantSlug = req.tenantSlug || 'default';
    return this.lessonPlanService.create(
      createLessonPlanDto,
      file,
      user.id,
      tenantSlug,
    );
  }

  /**
   * Get all lesson plans with optional filters
   *
   * @param teacherId - Filter by teacher ID
   * @param subjectId - Filter by subject ID
   * @param academicYearId - Filter by academic year ID
   * @param page - Page number (default: 1)
   * @param limit - Items per page (default: 10)
   * @returns Paginated list of lesson plans
   */
  @Get()
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.TEACHER, UserRole.PRINCIPAL)
  @ApiOperation({
    summary: 'Get all lesson plans',
    description:
      'Retrieves a paginated list of lesson plans with optional filters. Teachers can only see their own lesson plans, principals can see all.',
  })
  @ApiQuery({
    name: 'teacherId',
    required: false,
    type: String,
    description: 'Filter by teacher ID',
  })
  @ApiQuery({
    name: 'subjectId',
    required: false,
    type: String,
    description: 'Filter by subject ID',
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
    description: 'Lesson plans retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'array',
          items: { $ref: '#/components/schemas/LessonPlanResponseDto' },
        },
        total: { type: 'number', example: 25 },
        page: { type: 'number', example: 1 },
        limit: { type: 'number', example: 10 },
      },
    },
  })
  async findAll(
    @Query('teacherId') teacherId?: string,
    @Query('subjectId') subjectId?: string,
    @Query('academicYearId') academicYearId?: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number = 1,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number = 10,
    @CurrentUser() user?: User,
  ): Promise<{
    data: LessonPlanResponseDto[];
    total: number;
    page: number;
    limit: number;
  }> {
    // If user is a teacher, only show their own lesson plans
    let filterTeacherId = teacherId;
    if (user && user.role === UserRole.TEACHER) {
      filterTeacherId = user.id;
    }

    return this.lessonPlanService.findAll(
      filterTeacherId,
      subjectId,
      academicYearId,
      page,
      limit,
    );
  }

  /**
   * Get a single lesson plan by ID
   *
   * @param id - Lesson plan ID
   * @returns Lesson plan details
   */
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.TEACHER, UserRole.PRINCIPAL)
  @ApiOperation({
    summary: 'Get a lesson plan by ID',
    description: 'Retrieves detailed information about a specific lesson plan.',
  })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Lesson plan ID (UUID)',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Lesson plan retrieved successfully',
    type: LessonPlanResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Lesson plan not found',
  })
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<LessonPlanResponseDto> {
    return this.lessonPlanService.findOne(id);
  }

  /**
   * Update an existing lesson plan
   *
   * @param id - Lesson plan ID
   * @param file - New file (optional)
   * @param updateLessonPlanDto - Updated lesson plan data
   * @param user - Current authenticated user
   * @param req - Request object (contains tenant slug)
   * @returns Updated lesson plan
   */
  @Put(':id')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.TEACHER, UserRole.PRINCIPAL)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: {
        fileSize: 10 * 1024 * 1024, // 10MB
      },
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiOperation({
    summary: 'Update a lesson plan',
    description:
      'Updates an existing lesson plan. Teachers can only update their own lesson plans. File upload is optional.',
  })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Lesson plan ID (UUID)',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'New lesson plan file (optional)',
        },
        title: {
          type: 'string',
          description: 'Lesson plan title (optional)',
        },
        description: {
          type: 'string',
          description: 'Lesson plan description (optional)',
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Lesson plan updated successfully',
    type: LessonPlanResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid file',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'You can only update your own lesson plans',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Lesson plan not found',
  })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @UploadedFile() file: Express.Multer.File | undefined,
    @Body() updateLessonPlanDto: UpdateLessonPlanDto,
    @CurrentUser() user: User,
    @Req() req: any,
  ): Promise<LessonPlanResponseDto> {
    const tenantSlug = req.tenantSlug || 'default';
    return this.lessonPlanService.update(
      id,
      updateLessonPlanDto,
      file,
      user.id,
      tenantSlug,
    );
  }

  /**
   * Delete a lesson plan
   *
   * @param id - Lesson plan ID
   * @param user - Current authenticated user
   * @returns Success message
   */
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.TEACHER, UserRole.PRINCIPAL)
  @ApiOperation({
    summary: 'Delete a lesson plan',
    description:
      'Deletes a lesson plan and its associated file. Teachers can only delete their own lesson plans.',
  })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Lesson plan ID (UUID)',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Lesson plan deleted successfully',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example: 'Lesson plan deleted successfully',
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'You can only delete your own lesson plans',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Lesson plan not found',
  })
  async delete(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
  ): Promise<{ message: string }> {
    await this.lessonPlanService.delete(id, user.id);
    return { message: 'Lesson plan deleted successfully' };
  }

  /**
   * Get download URL for lesson plan file
   *
   * @param id - Lesson plan ID
   * @returns Presigned download URL
   */
  @Get(':id/download')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.TEACHER, UserRole.PRINCIPAL)
  @ApiOperation({
    summary: 'Get download URL for lesson plan file',
    description:
      'Generates a presigned URL for downloading the lesson plan file (valid for 1 hour).',
  })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Lesson plan ID (UUID)',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Download URL generated successfully',
    schema: {
      type: 'object',
      properties: {
        downloadUrl: {
          type: 'string',
          example: 'https://storage.example.com/file.pdf?signature=...',
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Lesson plan not found',
  })
  async getDownloadUrl(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<{ downloadUrl: string }> {
    const downloadUrl = await this.lessonPlanService.getDownloadUrl(id);
    return { downloadUrl };
  }

  /**
   * Update lesson plan status (Principal review)
   */
  @Patch(':id/status')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.PRINCIPAL, UserRole.ADMIN)
  @ApiOperation({
    summary: 'Review and update lesson plan status',
    description:
      'Allows principals to approve (VERIFIED) or reject with feedback notes (REJECTED) a lesson plan.',
  })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Lesson plan ID (UUID)',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Lesson plan status updated successfully',
    type: LessonPlanResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Lesson plan not found',
  })
  async updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateStatusDto: UpdateLessonPlanStatusDto,
    @CurrentUser() user: User,
  ): Promise<LessonPlanResponseDto> {
    return this.lessonPlanService.updateStatus(id, updateStatusDto, user.id);
  }
}

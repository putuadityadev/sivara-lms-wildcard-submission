import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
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
import { TeachingEvidenceService } from '../services/teaching-evidence.service';
import {
  CreateTeachingEvidenceDto,
  CreatePhotoEvidenceDto,
  UpdateTeachingEvidenceDto,
  TeachingEvidenceResponseDto,
} from '../dto/teaching-evidence';

/**
 * Teaching Evidence Controller
 *
 * Manages teaching evidence (YouTube videos and photos) for supervisions.
 * Teachers can submit evidence for their own supervisions.
 * Principals and admins can view evidence for any supervision.
 * All operations are tenant-scoped.
 */
@ApiTags('Teaching Evidence')
@ApiBearerAuth('access-token')
@Controller('supervisions/:supervisionId/evidence')
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
export class TeachingEvidenceController {
  constructor(
    private readonly teachingEvidenceService: TeachingEvidenceService,
  ) {}

  /**
   * Create a new teaching evidence item (video)
   *
   * @param supervisionId - Supervision ID
   * @param dto - Evidence creation data
   * @param user - Current authenticated user
   * @returns Created teaching evidence
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.TEACHER)
  @ApiOperation({
    summary: 'Create a new teaching evidence item',
    description:
      'Creates a new teaching evidence item (YouTube video) for a supervision. Only teachers can create evidence for their own supervisions.',
  })
  @ApiParam({
    name: 'supervisionId',
    type: String,
    description: 'Supervision ID (UUID)',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Teaching evidence created successfully',
    type: TeachingEvidenceResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid data or evidence count limit exceeded',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'You can only submit evidence for your own supervisions',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Supervision not found',
  })
  async create(
    @Param('supervisionId', ParseUUIDPipe) supervisionId: string,
    @Body() dto: CreateTeachingEvidenceDto,
    @CurrentUser() user: User,
  ): Promise<TeachingEvidenceResponseDto> {
    const evidence = await this.teachingEvidenceService.create(
      supervisionId,
      dto,
      user.id,
    );
    return TeachingEvidenceResponseDto.fromEntity(evidence);
  }

  /**
   * Upload a photo as teaching evidence
   *
   * @param supervisionId - Supervision ID
   * @param file - Uploaded photo file
   * @param dto - Photo evidence data (description)
   * @param user - Current authenticated user
   * @returns Created teaching evidence
   */
  @Post('upload')
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.TEACHER)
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
    summary: 'Upload a photo as teaching evidence',
    description:
      'Uploads a photo file as teaching evidence for a supervision. Only teachers can upload evidence for their own supervisions. Maximum file size: 10MB. Allowed types: JPEG, PNG, GIF, WEBP.',
  })
  @ApiParam({
    name: 'supervisionId',
    type: String,
    description: 'Supervision ID (UUID)',
  })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file', 'description'],
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'Photo file (JPEG, PNG, GIF, WEBP, max 10MB)',
        },
        description: {
          type: 'string',
          minLength: 10,
          maxLength: 1000,
          description: 'Description of the photo evidence',
          example:
            'This photo shows the classroom setup for the group activity on scientific method.',
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Photo evidence uploaded successfully',
    type: TeachingEvidenceResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description:
      'Invalid file type, file size exceeds limit, or evidence count limit exceeded',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'You can only submit evidence for your own supervisions',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Supervision not found',
  })
  async uploadPhoto(
    @Param('supervisionId', ParseUUIDPipe) supervisionId: string,
    @UploadedFile() file: Express.Multer.File,
    @Body() dto: CreatePhotoEvidenceDto,
    @CurrentUser() user: User,
  ): Promise<TeachingEvidenceResponseDto> {
    const evidence = await this.teachingEvidenceService.uploadPhoto(
      supervisionId,
      file,
      dto.description,
      user.id,
    );
    return TeachingEvidenceResponseDto.fromEntity(evidence);
  }

  /**
   * Get all evidence items for a supervision
   *
   * @param supervisionId - Supervision ID
   * @returns Array of teaching evidence items
   */
  @Get()
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.TEACHER, UserRole.PRINCIPAL, UserRole.ADMIN)
  @ApiOperation({
    summary: 'Get all evidence items for a supervision',
    description:
      'Retrieves all teaching evidence items for a supervision, ordered by creation date. Teachers can only view evidence for their own supervisions, principals and admins can view any.',
  })
  @ApiParam({
    name: 'supervisionId',
    type: String,
    description: 'Supervision ID (UUID)',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Teaching evidence items retrieved successfully',
    type: [TeachingEvidenceResponseDto],
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Supervision not found',
  })
  async findAll(
    @Param('supervisionId', ParseUUIDPipe) supervisionId: string,
  ): Promise<TeachingEvidenceResponseDto[]> {
    const evidenceList =
      await this.teachingEvidenceService.findAllBySupervision(supervisionId);
    return evidenceList.map((evidence) =>
      TeachingEvidenceResponseDto.fromEntity(evidence),
    );
  }

  /**
   * Update an evidence item's description
   *
   * @param supervisionId - Supervision ID
   * @param id - Evidence ID
   * @param dto - Update data
   * @param user - Current authenticated user
   * @returns Updated teaching evidence
   */
  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.TEACHER)
  @ApiOperation({
    summary: 'Update an evidence item',
    description:
      "Updates an evidence item's description. Only teachers can update evidence for their own supervisions, and only when the supervision is not completed.",
  })
  @ApiParam({
    name: 'supervisionId',
    type: String,
    description: 'Supervision ID (UUID)',
  })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Evidence ID (UUID)',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Teaching evidence updated successfully',
    type: TeachingEvidenceResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Cannot modify evidence after supervision is completed',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'You can only update evidence for your own supervisions',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Teaching evidence not found',
  })
  async update(
    @Param('supervisionId', ParseUUIDPipe) supervisionId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTeachingEvidenceDto,
    @CurrentUser() user: User,
  ): Promise<TeachingEvidenceResponseDto> {
    const evidence = await this.teachingEvidenceService.update(
      id,
      dto,
      user.id,
    );
    return TeachingEvidenceResponseDto.fromEntity(evidence);
  }

  /**
   * Delete an evidence item
   *
   * @param supervisionId - Supervision ID
   * @param id - Evidence ID
   * @param user - Current authenticated user
   * @returns Success message
   */
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.TEACHER)
  @ApiOperation({
    summary: 'Delete an evidence item',
    description:
      'Deletes an evidence item and its associated file (if photo). Only teachers can delete evidence for their own supervisions, and only when the supervision is not completed.',
  })
  @ApiParam({
    name: 'supervisionId',
    type: String,
    description: 'Supervision ID (UUID)',
  })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Evidence ID (UUID)',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Teaching evidence deleted successfully',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example: 'Teaching evidence deleted successfully',
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description:
      'Cannot delete evidence: minimum count requirement or supervision completed',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'You can only delete evidence for your own supervisions',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Teaching evidence not found',
  })
  async remove(
    @Param('supervisionId', ParseUUIDPipe) supervisionId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
  ): Promise<{ message: string }> {
    await this.teachingEvidenceService.remove(id, user.id);
    return { message: 'Teaching evidence deleted successfully' };
  }
}

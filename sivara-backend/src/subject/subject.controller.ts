import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiOkResponse,
  ApiCreatedResponse,
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiNotFoundResponse,
  ApiBody,
  ApiConsumes,
  getSchemaPath,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { SubjectService } from './subject.service';
import { CreateSubjectDto } from './dto/create-subject.dto';
import { UpdateSubjectDto } from './dto/update-subject.dto';
import { SubjectResponseDto } from './dto/subject-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/guards/roles.guard';
import { UserRole } from '../user/entities/user.entity';
import { TenantGuard } from '../multi-tenant/guards';

/**
 * SubjectController - Tenant-aware controller
 *
 * Migration Status: ✅ COMPLETED
 * Migration Date: 2024-01-17
 * Phase: 2 (Simple Modules)
 *
 * Requirements: 7.1 - Tenant guard enforcement on controllers
 */
@ApiTags('Subjects')
@Controller('subjects')
@UseGuards(JwtAuthGuard, TenantGuard)
@ApiBearerAuth('access-token')
export class SubjectController {
  constructor(private readonly subjectService: SubjectService) {}

  @Post('seed-kurikulum-merdeka')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.PRINCIPAL)
  @ApiOperation({
    summary: 'Seed default Kurikulum Merdeka Phase D subjects',
    description: 'Populates standard 10 SMP subjects for Kurikulum Merdeka if not yet present.',
  })
  async seedKurikulumMerdeka() {
    return this.subjectService.seedKurikulumMerdeka();
  }

  @Post()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.PRINCIPAL)
  @ApiOperation({
    summary: 'Create a new subject',
    description:
      'Creates a new subject. The code field must be unique across all subjects.',
  })
  @ApiConsumes('application/json')
  @ApiBody({
    type: CreateSubjectDto,
    examples: {
      core: {
        summary: 'Core subject',
        value: {
          name: 'Matematika',
          code: 'MTK001',
          description: 'Mata pelajaran matematika untuk tingkat SMP',
          type: 'core',
        },
      },
      elective: {
        summary: 'Elective subject',
        value: {
          name: 'Fotografi',
          code: 'FOTO101',
          description: 'Pilihan fotografi dasar',
          type: 'elective',
        },
      },
    },
  })
  @ApiCreatedResponse({
    description: 'Subject created successfully',
    type: SubjectResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Validation error or failed to create subject',
    schema: {
      example: {
        message: 'Failed to create subject',
        error: 'Bad Request',
        statusCode: 400,
      },
    },
  })
  @ApiConflictResponse({
    description: 'Subject code already exists',
    schema: {
      example: {
        message: "Subject with code 'MTK001' already exists",
        error: 'Conflict',
        statusCode: 409,
      },
    },
  })
  async create(
    @Body() createSubjectDto: CreateSubjectDto,
  ): Promise<SubjectResponseDto> {
    return this.subjectService.create(createSubjectDto);
  }

  @Get()
  @ApiOperation({
    summary: 'Get all subjects',
    description:
      'Returns all subjects ordered by name ASC. Response includes derived statistics: class_count (distinct active courses’ classes) and material_count (active materials).',
  })
  @ApiOkResponse({
    description: 'List of subjects retrieved successfully',
    type: [SubjectResponseDto],
  })
  async findAll(): Promise<SubjectResponseDto[]> {
    return this.subjectService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get subject by ID' })
  @ApiParam({
    name: 'id',
    description: 'Subject ID (UUID)',
    schema: {
      type: 'string',
      format: 'uuid',
      example: '550e8400-e29b-41d4-a716-446655440000',
    },
  })
  @ApiOkResponse({
    description: 'Subject retrieved successfully',
    type: SubjectResponseDto,
  })
  @ApiNotFoundResponse({
    description: 'Subject not found',
    schema: {
      example: {
        message:
          "Subject with ID '550e8400-e29b-41d4-a716-446655440000' not found",
        error: 'Not Found',
        statusCode: 404,
      },
    },
  })
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<SubjectResponseDto> {
    return this.subjectService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.PRINCIPAL)
  @ApiOperation({
    summary: 'Update subject by ID',
    description:
      'Updates subject fields. If code is changed, it must remain unique.',
  })
  @ApiParam({
    name: 'id',
    description: 'Subject ID (UUID)',
    schema: {
      type: 'string',
      format: 'uuid',
      example: '550e8400-e29b-41d4-a716-446655440000',
    },
  })
  @ApiConsumes('application/json')
  @ApiBody({
    type: UpdateSubjectDto,
    examples: {
      updateName: {
        summary: 'Update name',
        value: { name: 'Matematika Lanjutan' },
      },
      deactivate: {
        summary: 'Deactivate subject',
        value: { is_active: false },
      },
      updateCode: {
        summary: 'Update code (must be unique)',
        value: { code: 'MTK002' },
      },
    },
  })
  @ApiOkResponse({
    description: 'Subject updated successfully',
    type: SubjectResponseDto,
  })
  @ApiNotFoundResponse({
    description: 'Subject not found',
    schema: {
      example: {
        message:
          "Subject with ID '550e8400-e29b-41d4-a716-446655440000' not found",
        error: 'Not Found',
        statusCode: 404,
      },
    },
  })
  @ApiConflictResponse({
    description: 'Subject code already exists',
    schema: {
      example: {
        message: "Subject with code 'MTK002' already exists",
        error: 'Conflict',
        statusCode: 409,
      },
    },
  })
  @ApiBadRequestResponse({
    description: 'Failed to update subject',
    schema: {
      example: {
        message: 'Failed to update subject',
        error: 'Bad Request',
        statusCode: 400,
      },
    },
  })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateSubjectDto: UpdateSubjectDto,
  ): Promise<SubjectResponseDto> {
    return this.subjectService.update(id, updateSubjectDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.PRINCIPAL)
  @ApiOperation({ summary: 'Delete subject by ID' })
  @ApiParam({
    name: 'id',
    description: 'Subject ID (UUID)',
    schema: {
      type: 'string',
      format: 'uuid',
      example: '550e8400-e29b-41d4-a716-446655440000',
    },
  })
  @ApiOkResponse({
    status: 204,
    description: 'Subject deleted successfully',
  } as any)
  @ApiNotFoundResponse({
    description: 'Subject not found',
    schema: {
      example: {
        message:
          "Subject with ID '550e8400-e29b-41d4-a716-446655440000' not found",
        error: 'Not Found',
        statusCode: 404,
      },
    },
  })
  @ApiBadRequestResponse({
    description: 'Failed to delete subject',
    schema: {
      example: {
        message: 'Failed to delete subject',
        error: 'Bad Request',
        statusCode: 400,
      },
    },
  })
  async remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.subjectService.remove(id);
  }

  @Get('code/:code')
  @ApiOperation({ summary: 'Get subject by code' })
  @ApiParam({
    name: 'code',
    description: 'Subject code',
    schema: {
      type: 'string',
      example: 'MTK001',
    },
  })
  @ApiOkResponse({
    description: 'Subject retrieved successfully (or null if not found)',
    schema: {
      oneOf: [{ $ref: getSchemaPath(SubjectResponseDto) }, { type: 'null' }],
    },
  })
  async findByCode(
    @Param('code') code: string,
  ): Promise<SubjectResponseDto | null> {
    return this.subjectService.findByCode(code);
  }
}

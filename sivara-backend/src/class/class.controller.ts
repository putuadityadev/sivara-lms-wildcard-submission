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
  Query,
  ParseBoolPipe,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ClassService } from './class.service';
import { CreateClassDto } from './dto/create-class.dto';
import { UpdateClassDto } from './dto/update-class.dto';
import { ClassResponseDto } from './dto/class-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/guards/roles.guard';
import { UserRole } from '../user/entities/user.entity';
import { TenantGuard } from '../multi-tenant/guards';
import { ClassQueryDto } from './dto/class-query.dto';
import { PaginatedResponse } from '../common/dto/pagination.dto';

@ApiTags('Class')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, TenantGuard)
@Controller('classes')
export class ClassController {
  constructor(private readonly classService: ClassService) {}

  @Post()
  @ApiOperation({
    summary: 'Create a new class',
    description:
      'Creates a class linked to an Academic Year (academic_year_id). Business rules: (academic_year_id + name) must be unique. Defaults applied by service: current_students=0, max_students=30 when omitted, is_active=true when omitted.',
  })
  @ApiConsumes('application/json')
  @ApiBody({
    type: CreateClassDto,
    examples: {
      basic: {
        summary: 'Create class (minimal)',
        value: {
          name: '7A',
          level: '7',
          academic_year_id: 'uuid-string',
        },
      },
      withTeacher: {
        summary: 'Create class with homeroom teacher',
        value: {
          name: '8B',
          level: '8',
          max_students: 32,
          is_active: true,
          academic_year_id: 'uuid-string',
          homeroom_teacher_id: 'uuid-string',
        },
      },
    },
  })
  @ApiCreatedResponse({
    description: 'Class created successfully',
    type: ClassResponseDto,
  })
  @ApiBadRequestResponse({
    description:
      "Bad request: validation error (global ValidationPipe) or service error 'Failed to create class'",
    schema: {
      examples: {
        validation: {
          summary: 'Validation error',
          value: {
            message: ['name should not be empty'],
            error: 'Bad Request',
            statusCode: 400,
          },
        },
        failedCreate: {
          summary: 'Service failed to create class',
          value: {
            message: 'Failed to create class',
            error: 'Bad Request',
            statusCode: 400,
          },
        },
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Missing/invalid/expired token',
    schema: {
      example: {
        message: 'Invalid or expired token',
        error: 'Unauthorized',
        statusCode: 401,
      },
    },
  })
  @ApiNotFoundResponse({
    description: 'Dependency not found (Academic Year or Teacher)',
    schema: {
      examples: {
        academicYear: {
          summary: 'Academic year not found',
          value: {
            message: "Academic year with ID 'uuid-string' not found",
            error: 'Not Found',
            statusCode: 404,
          },
        },
        teacher: {
          summary: 'Teacher not found',
          value: {
            message: "Teacher with ID 'uuid-string' not found",
            error: 'Not Found',
            statusCode: 404,
          },
        },
      },
    },
  })
  @ApiConflictResponse({
    description:
      'Conflict: (academic_year_id + name) already exists for another class',
    schema: {
      example: {
        message: "Class with name '7A' already exists in this academic year",
        error: 'Conflict',
        statusCode: 409,
      },
    },
  })
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.PRINCIPAL)
  async create(
    @Body() createClassDto: CreateClassDto,
  ): Promise<ClassResponseDto> {
    return this.classService.create(createClassDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all classes' })
  @ApiQuery({
    name: 'include_relations',
    required: false,
    type: Boolean,
    description:
      'If true: loads academic_year and homeroom_teacher relations in the service. Note: response DTO only includes academic_year details (homeroom_teacher object is not exposed, only homeroom_teacher_id).',
  })
  @ApiOkResponse({
    description: 'List of classes retrieved successfully (ordered by name ASC)',
    type: [ClassResponseDto],
  })
  @ApiUnauthorizedResponse({
    description: 'Missing/invalid/expired token',
    schema: {
      example: {
        message: 'Invalid or expired token',
        error: 'Unauthorized',
        statusCode: 401,
      },
    },
  })
  async findAll(
    @Query() query: ClassQueryDto,
    @Query('include_relations', new ParseBoolPipe({ optional: true }))
    includeRelations?: boolean,
    @Query('all')
    all?: string,
  ): Promise<PaginatedResponse<ClassResponseDto> | ClassResponseDto[]> {
    const isAll =
      query.all === true ||
      (query.all as any) === 'true' ||
      (query.all as any) === '1' ||
      all === 'true' ||
      all === '1' ||
      (!query.page && !query.limit && !query.search && !query.level);
    const withRelations =
      query.include_relations ??
      query.includeRelations ??
      includeRelations ??
      false;
    const academicYearId = query.academic_year_id || query.academicYearId;

    if (isAll) {
      return this.classService.findAll(withRelations, academicYearId);
    }
    return this.classService.findAllPaginated(query, withRelations);
  }

  @Get('academic-year/:academicYearId')
  @ApiOperation({
    summary: 'Get classes by academic year',
    description:
      'Returns classes filtered by academic_year_id. This endpoint does not validate academic year existence; it can return an empty list.',
  })
  @ApiParam({
    name: 'academicYearId',
    description: 'Academic Year ID (UUID)',
    schema: { type: 'string', format: 'uuid', example: 'uuid-string' },
  })
  @ApiOkResponse({
    description: 'Classes retrieved successfully (ordered by name ASC)',
    type: [ClassResponseDto],
  })
  @ApiBadRequestResponse({
    description: 'Invalid UUID format (ParseUUIDPipe)',
    schema: {
      example: {
        message: 'Validation failed (uuid is expected)',
        error: 'Bad Request',
        statusCode: 400,
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Missing/invalid/expired token',
    schema: {
      example: {
        message: 'Invalid or expired token',
        error: 'Unauthorized',
        statusCode: 401,
      },
    },
  })
  async findByAcademicYear(
    @Param('academicYearId', ParseUUIDPipe) academicYearId: string,
  ): Promise<ClassResponseDto[]> {
    return this.classService.findByAcademicYear(academicYearId);
  }

  @Get('subject/:subjectId')
  @ApiOperation({
    summary: 'Get classes by subject',
    description:
      'Returns classes that have at least one course linked to the given subject. Validates subject existence first.',
  })
  @ApiParam({
    name: 'subjectId',
    description: 'Subject ID (UUID)',
    schema: { type: 'string', format: 'uuid', example: 'uuid-string' },
  })
  @ApiOkResponse({
    description: 'Classes retrieved successfully',
    type: [ClassResponseDto],
  })
  @ApiBadRequestResponse({
    description: 'Invalid UUID format (ParseUUIDPipe)',
    schema: {
      example: {
        message: 'Validation failed (uuid is expected)',
        error: 'Bad Request',
        statusCode: 400,
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Missing/invalid/expired token',
    schema: {
      example: {
        message: 'Invalid or expired token',
        error: 'Unauthorized',
        statusCode: 401,
      },
    },
  })
  @ApiNotFoundResponse({
    description: 'Subject not found',
    schema: {
      example: {
        message: "Subject with ID 'uuid-string' not found",
        error: 'Not Found',
        statusCode: 404,
      },
    },
  })
  async findBySubject(
    @Param('subjectId', ParseUUIDPipe) subjectId: string,
  ): Promise<ClassResponseDto[]> {
    return this.classService.findBySubject(subjectId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get class by ID' })
  @ApiParam({
    name: 'id',
    description: 'Class ID (UUID)',
    schema: { type: 'string', format: 'uuid', example: 'uuid-string' },
  })
  @ApiQuery({
    name: 'include_relations',
    required: false,
    type: Boolean,
    description:
      'If true: loads academic_year and homeroom_teacher relations in the service. Note: response DTO only includes academic_year details (homeroom_teacher object is not exposed, only homeroom_teacher_id).',
  })
  @ApiOkResponse({
    description: 'Class retrieved successfully',
    type: ClassResponseDto,
  })
  @ApiBadRequestResponse({
    description:
      'Invalid UUID format (ParseUUIDPipe) or invalid boolean query value (ParseBoolPipe)',
    schema: {
      examples: {
        invalidUuid: {
          summary: 'Invalid UUID',
          value: {
            message: 'Validation failed (uuid is expected)',
            error: 'Bad Request',
            statusCode: 400,
          },
        },
        invalidBoolean: {
          summary: 'Invalid boolean',
          value: {
            message: 'Validation failed (boolean string is expected)',
            error: 'Bad Request',
            statusCode: 400,
          },
        },
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Missing/invalid/expired token',
    schema: {
      example: {
        message: 'Invalid or expired token',
        error: 'Unauthorized',
        statusCode: 401,
      },
    },
  })
  @ApiNotFoundResponse({
    description: 'Class not found',
    schema: {
      example: {
        message: "Class with ID 'uuid-string' not found",
        error: 'Not Found',
        statusCode: 404,
      },
    },
  })
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('include_relations', new ParseBoolPipe({ optional: true }))
    includeRelations?: boolean,
  ): Promise<ClassResponseDto> {
    return this.classService.findOne(id, includeRelations || false);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Update class by ID',
    description:
      'Updates class fields. If name changes, uniqueness is enforced within the (current or updated) academic_year_id. If academic_year_id or homeroom_teacher_id is provided, the service validates they exist.',
  })
  @ApiParam({
    name: 'id',
    description: 'Class ID (UUID)',
    schema: { type: 'string', format: 'uuid', example: 'uuid-string' },
  })
  @ApiConsumes('application/json')
  @ApiBody({
    type: UpdateClassDto,
    examples: {
      rename: {
        summary: 'Rename class',
        value: { name: '7B' },
      },
      changeAcademicYear: {
        summary: 'Move class to another academic year',
        value: { academic_year_id: 'uuid-string' },
      },
      assignTeacher: {
        summary: 'Assign homeroom teacher',
        value: { homeroom_teacher_id: 'uuid-string' },
      },
      toggleActive: {
        summary: 'Set active flag',
        value: { is_active: false },
      },
    },
  })
  @ApiOkResponse({
    description: 'Class updated successfully',
    type: ClassResponseDto,
  })
  @ApiBadRequestResponse({
    description:
      "Bad request: validation error (global ValidationPipe) or service error 'Failed to update class'",
    schema: {
      examples: {
        failedUpdate: {
          summary: 'Service failed to update class',
          value: {
            message: 'Failed to update class',
            error: 'Bad Request',
            statusCode: 400,
          },
        },
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Missing/invalid/expired token',
    schema: {
      example: {
        message: 'Invalid or expired token',
        error: 'Unauthorized',
        statusCode: 401,
      },
    },
  })
  @ApiNotFoundResponse({
    description: 'Class or dependency not found',
    schema: {
      examples: {
        class: {
          summary: 'Class not found',
          value: {
            message: "Class with ID 'uuid-string' not found",
            error: 'Not Found',
            statusCode: 404,
          },
        },
        academicYear: {
          summary: 'Academic year not found',
          value: {
            message: "Academic year with ID 'uuid-string' not found",
            error: 'Not Found',
            statusCode: 404,
          },
        },
        teacher: {
          summary: 'Teacher not found',
          value: {
            message: "Teacher with ID 'uuid-string' not found",
            error: 'Not Found',
            statusCode: 404,
          },
        },
      },
    },
  })
  @ApiConflictResponse({
    description:
      'Conflict: (academic_year_id + name) already exists for another class',
    schema: {
      example: {
        message: "Class with name '7B' already exists in this academic year",
        error: 'Conflict',
        statusCode: 409,
      },
    },
  })
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.PRINCIPAL)
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateClassDto: UpdateClassDto,
  ): Promise<ClassResponseDto> {
    return this.classService.update(id, updateClassDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.PRINCIPAL)
  @ApiOperation({ summary: 'Delete class by ID' })
  @ApiParam({
    name: 'id',
    description: 'Class ID (UUID)',
    schema: { type: 'string', format: 'uuid', example: 'uuid-string' },
  })
  @ApiNoContentResponse({ description: 'Class deleted successfully' })
  @ApiBadRequestResponse({
    description: "Service error 'Failed to delete class'",
    schema: {
      example: {
        message: 'Failed to delete class',
        error: 'Bad Request',
        statusCode: 400,
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Missing/invalid/expired token',
    schema: {
      example: {
        message: 'Invalid or expired token',
        error: 'Unauthorized',
        statusCode: 401,
      },
    },
  })
  @ApiNotFoundResponse({
    description: 'Class not found',
    schema: {
      example: {
        message: "Class with ID 'uuid-string' not found",
        error: 'Not Found',
        statusCode: 404,
      },
    },
  })
  async remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.classService.remove(id);
  }

  @Patch(':id/update-enrollment')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.PRINCIPAL)
  @ApiOperation({
    summary: 'Update enrollment count for class',
    description:
      "Recalculates current_students by counting active enrollments (enrollment.status = 'active') and updates the Class record. This endpoint has a side effect: it writes current_students to the database.",
  })
  @ApiParam({
    name: 'id',
    description: 'Class ID (UUID)',
    schema: { type: 'string', format: 'uuid', example: 'uuid-string' },
  })
  @ApiNoContentResponse({
    description: 'Enrollment count updated successfully',
  })
  @ApiBadRequestResponse({
    description: 'Invalid UUID format (ParseUUIDPipe)',
    schema: {
      example: {
        message: 'Validation failed (uuid is expected)',
        error: 'Bad Request',
        statusCode: 400,
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Missing/invalid/expired token',
    schema: {
      example: {
        message: 'Invalid or expired token',
        error: 'Unauthorized',
        statusCode: 401,
      },
    },
  })
  @ApiNotFoundResponse({
    description: 'Class not found',
    schema: {
      example: {
        message: "Class with ID 'uuid-string' not found",
        error: 'Not Found',
        statusCode: 404,
      },
    },
  })
  async updateEnrollmentCount(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    return this.classService.updateEnrollmentCount(id);
  }
}

import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiExtraModels,
  ApiNotFoundResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiUnauthorizedResponse,
  getSchemaPath,
} from '@nestjs/swagger';
import { AcademicYearService } from './academic-year.service';
import { CreateAcademicYearDto } from './dto/create-academic-year.dto';
import { UpdateAcademicYearDto } from './dto/update-academic-year.dto';
import { AcademicYearResponseDto } from './dto/academic-year-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TenantGuard } from '../multi-tenant/guards';
import { ApiResponseDto } from '../common/dto/api-response.dto';
import { AcademicYearStatus } from './entities/academic-year.entity';
import { GradebookService } from './services/gradebook.service';
import { PromotionService, ExecutePromotionDto } from './services/promotion.service';
import { Req } from '@nestjs/common';
import { Roles, RolesGuard } from '../auth/guards/roles.guard';
import { UserRole } from '../user/entities/user.entity';

/**
 * AcademicYearController - Tenant-aware controller
 *
 * Migration Status: ✅ COMPLETED
 * Migration Date: 2024-01-17
 * Phase: 2 (Simple Modules)
 *
 * Requirements: 7.1 - Tenant guard enforcement on controllers
 */
@ApiTags('Academic Year')
@ApiExtraModels(AcademicYearResponseDto, ApiResponseDto)
@Controller('academic-years')
@UseGuards(JwtAuthGuard, TenantGuard)
@ApiBearerAuth('access-token')
export class AcademicYearController {
  constructor(
    private readonly academicYearService: AcademicYearService,
    private readonly gradebookService: GradebookService,
    private readonly promotionService: PromotionService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new academic year' })
  @ApiConsumes('application/json')
  @ApiBody({
    type: CreateAcademicYearDto,
    examples: {
      ganjil: {
        summary: 'Semester 1 (Ganjil)',
        value: {
          year: '2024/2025',
          semester: 1,
          name: 'Tahun Ajaran 2024/2025 Semester Ganjil',
          start_date: '2024-07-01',
          end_date: '2025-06-30',
          description: 'Academic year 2024/2025 semester 1',
        },
      },
      genap: {
        summary: 'Semester 2 (Genap)',
        value: {
          year: '2024/2025',
          semester: 2,
          name: 'Tahun Ajaran 2024/2025 Semester Genap',
          start_date: '2025-01-01',
          end_date: '2025-06-30',
        },
      },
    },
  })
  @ApiCreatedResponse({
    description: 'Academic year created successfully',
    schema: {
      allOf: [
        { $ref: getSchemaPath(ApiResponseDto) },
        {
          properties: {
            data: { $ref: getSchemaPath(AcademicYearResponseDto) },
          },
        },
      ],
    },
  })
  @ApiBadRequestResponse({
    description: 'Validation error (global ValidationPipe)',
    schema: {
      example: {
        message: ['semester must not be greater than 2'],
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
  @ApiConflictResponse({
    description:
      'Conflict: academic year with the same year+semester already exists',
    schema: {
      example: {
        message: 'Academic year with this year and semester already exists',
        error: 'Conflict',
        statusCode: 409,
      },
    },
  })
  async create(
    @Body() createAcademicYearDto: CreateAcademicYearDto,
  ): Promise<ApiResponseDto<AcademicYearResponseDto>> {
    const data = await this.academicYearService.create(createAcademicYearDto);
    return new ApiResponseDto(data, 'Academic year created successfully');
  }

  @Get()
  @ApiOperation({ summary: 'Get all academic years' })
  @ApiOkResponse({
    description: 'List of academic years retrieved successfully',
    schema: {
      allOf: [
        { $ref: getSchemaPath(ApiResponseDto) },
        {
          properties: {
            data: {
              type: 'array',
              items: { $ref: getSchemaPath(AcademicYearResponseDto) },
            },
          },
        },
      ],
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
  async findAll(): Promise<ApiResponseDto<AcademicYearResponseDto[]>> {
    const data = await this.academicYearService.findAll();
    return new ApiResponseDto(data, 'Academic years retrieved successfully');
  }

  @Get('active')
  @ApiOperation({
    summary: 'Get active academic year',
    description:
      'Returns the Academic Year where is_active=true. If none exists, returns null.',
  })
  @ApiOkResponse({
    description: 'Active academic year (or null if none is active)',
    schema: {
      allOf: [
        { $ref: getSchemaPath(ApiResponseDto) },
        {
          properties: {
            data: {
              oneOf: [
                { $ref: getSchemaPath(AcademicYearResponseDto) },
                { type: 'null' },
              ],
            },
          },
        },
      ],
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
  async findActive(): Promise<ApiResponseDto<AcademicYearResponseDto | null>> {
    const data = await this.academicYearService.findActive();
    return new ApiResponseDto(
      data,
      data
        ? 'Active academic year retrieved successfully'
        : 'No active academic year found',
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get academic year by ID' })
  @ApiParam({
    name: 'id',
    description:
      'Academic Year ID (UUID). Controller does not enforce ParseUUIDPipe.',
    schema: {
      type: 'string',
      format: 'uuid',
      example: '550e8400-e29b-41d4-a716-446655440000',
    },
  })
  @ApiOkResponse({
    description: 'Academic year retrieved successfully',
    schema: {
      allOf: [
        { $ref: getSchemaPath(ApiResponseDto) },
        {
          properties: {
            data: { $ref: getSchemaPath(AcademicYearResponseDto) },
          },
        },
      ],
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
    description: 'Academic year not found',
    schema: {
      example: {
        message: 'Academic year not found',
        error: 'Not Found',
        statusCode: 404,
      },
    },
  })
  async findOne(
    @Param('id') id: string,
  ): Promise<ApiResponseDto<AcademicYearResponseDto>> {
    const data = await this.academicYearService.findOne(id);
    return new ApiResponseDto(data, 'Academic year retrieved successfully');
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update academic year' })
  @ApiParam({
    name: 'id',
    description:
      'Academic Year ID (UUID). Controller does not enforce ParseUUIDPipe.',
    schema: {
      type: 'string',
      format: 'uuid',
      example: '550e8400-e29b-41d4-a716-446655440000',
    },
  })
  @ApiConsumes('application/json')
  @ApiBody({
    type: UpdateAcademicYearDto,
    examples: {
      updateDates: {
        summary: 'Update start/end date',
        value: {
          start_date: '2024-07-01',
          end_date: '2025-06-30',
        },
      },
      updateYearSemester: {
        summary: 'Update year+semester (may conflict)',
        value: {
          year: '2025/2026',
          semester: 1,
        },
      },
    },
  })
  @ApiOkResponse({
    description: 'Academic year updated successfully',
    schema: {
      allOf: [
        { $ref: getSchemaPath(ApiResponseDto) },
        {
          properties: {
            data: { $ref: getSchemaPath(AcademicYearResponseDto) },
          },
        },
      ],
    },
  })
  @ApiBadRequestResponse({
    description: 'Validation error (global ValidationPipe)',
    schema: {
      example: {
        message: ['name must be shorter than or equal to 100 characters'],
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
    description: 'Academic year not found',
    schema: {
      examples: {
        notFound: {
          summary: 'No row for given id',
          value: {
            message: 'Academic year not found',
            error: 'Not Found',
            statusCode: 404,
          },
        },
        notFoundAfterUpdate: {
          summary: 'Not found after update operation',
          value: {
            message: 'Academic year not found after update',
            error: 'Not Found',
            statusCode: 404,
          },
        },
      },
    },
  })
  @ApiConflictResponse({
    description:
      'Conflict: academic year with the same year+semester already exists',
    schema: {
      example: {
        message: 'Academic year with this year and semester already exists',
        error: 'Conflict',
        statusCode: 409,
      },
    },
  })
  async update(
    @Param('id') id: string,
    @Body() updateAcademicYearDto: UpdateAcademicYearDto,
  ): Promise<ApiResponseDto<AcademicYearResponseDto>> {
    const data = await this.academicYearService.update(
      id,
      updateAcademicYearDto,
    );
    return new ApiResponseDto(data, 'Academic year updated successfully');
  }

  @Patch(':id/activate')
  @ApiOperation({
    summary: 'Set academic year as active',
    description:
      'Deactivates all academic years first, then sets is_active=true for the selected id. If the id does not exist, all academic years will still be deactivated and the endpoint responds with 404.',
  })
  @ApiParam({
    name: 'id',
    description:
      'Academic Year ID (UUID). Controller does not enforce ParseUUIDPipe.',
    schema: {
      type: 'string',
      format: 'uuid',
      example: '550e8400-e29b-41d4-a716-446655440000',
    },
  })
  @ApiOkResponse({
    description: 'Academic year activated successfully',
    schema: {
      allOf: [
        { $ref: getSchemaPath(ApiResponseDto) },
        {
          properties: {
            data: { $ref: getSchemaPath(AcademicYearResponseDto) },
          },
        },
      ],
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
    description: 'Academic year not found',
    schema: {
      examples: {
        notFound: {
          summary: 'No row for given id',
          value: {
            message: 'Academic year not found',
            error: 'Not Found',
            statusCode: 404,
          },
        },
        notFoundAfterActivation: {
          summary: 'Not found after activation operation',
          value: {
            message: 'Academic year not found after activation',
            error: 'Not Found',
            statusCode: 404,
          },
        },
      },
    },
  })
  async setActive(
    @Param('id') id: string,
  ): Promise<ApiResponseDto<AcademicYearResponseDto>> {
    const data = await this.academicYearService.setActive(id);
    return new ApiResponseDto(data, 'Academic year activated successfully');
  }

  @Patch(':id/status')
  @ApiOperation({
    summary: 'Update academic year lifecycle status',
    description:
      'Transition status through PLANNED -> ACTIVE -> GRADING_LOCKED -> ARCHIVED. If ACTIVE, other academic years are marked ARCHIVED.',
  })
  @ApiParam({
    name: 'id',
    description: 'Academic Year ID (UUID)',
    schema: { type: 'string', format: 'uuid' },
  })
  async setStatus(
    @Param('id') id: string,
    @Body('status') status: AcademicYearStatus,
  ): Promise<ApiResponseDto<AcademicYearResponseDto>> {
    const data = await this.academicYearService.setStatus(id, status);
    return new ApiResponseDto(
      data,
      `Academic year status updated to ${status} successfully`,
    );
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete academic year' })
  @ApiParam({
    name: 'id',
    description:
      'Academic Year ID (UUID). Controller does not enforce ParseUUIDPipe.',
    schema: {
      type: 'string',
      format: 'uuid',
      example: '550e8400-e29b-41d4-a716-446655440000',
    },
  })
  @ApiNoContentResponse({
    description: 'Academic year deleted successfully',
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
    description: 'Academic year not found',
    schema: {
      example: {
        message: 'Academic year not found',
        error: 'Not Found',
        statusCode: 404,
      },
    },
  })
  // ══════════════════════════════════════════════════════════════════════════════
  // GRADEBOOK & RAPOR DIGITAL ENDPOINTS
  // ══════════════════════════════════════════════════════════════════════════════

  @Post(':id/freeze-grades')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Freeze semester gradebook into student_semester_grades snapshot' })
  async freezeGrades(
    @Param('id') id: string,
    @Req() req: any,
  ): Promise<ApiResponseDto<any>> {
    const userId = req.user?.id || 'system';
    const result = await this.gradebookService.freezeSemesterGrades(id, userId);
    return new ApiResponseDto(result, 'Rekapitulasi nilai semester berhasil dibekukan secara permanen');
  }

  @Get(':id/report-cards/student/:studentId')
  @ApiOperation({ summary: 'Get official Kurikulum Merdeka report card for student' })
  async getStudentReportCard(
    @Param('id') id: string,
    @Param('studentId') studentId: string,
  ): Promise<ApiResponseDto<any>> {
    const data = await this.gradebookService.getStudentReportCard(studentId, id);
    return new ApiResponseDto(data, 'Data buku rapor digital berhasil dimuat');
  }

  @Get(':id/grades/class/:classId')
  @ApiOperation({ summary: 'Get class gradebook matrix ledger' })
  async getClassGradebook(
    @Param('id') id: string,
    @Param('classId') classId: string,
  ): Promise<ApiResponseDto<any>> {
    const data = await this.gradebookService.getClassGradebook(classId, id);
    return new ApiResponseDto(data, 'Matriks buku nilai kelas berhasil dimuat');
  }

  // ══════════════════════════════════════════════════════════════════════════════
  // PROMOTION ENGINE ENDPOINTS
  // ══════════════════════════════════════════════════════════════════════════════

  @Get(':id/promotion/eligibility')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Audit class promotion and graduation eligibility for year-end rollover' })
  async getPromotionEligibility(
    @Param('id') id: string,
  ): Promise<ApiResponseDto<any>> {
    const data = await this.promotionService.getPromotionEligibility(id);
    return new ApiResponseDto(data, 'Audit kelayakan kenaikan kelas berhasil dimuat');
  }

  @Post(':id/promotion/execute')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Execute transactional promotion and graduation into new academic year' })
  async executePromotion(
    @Param('id') id: string,
    @Body() dto: ExecutePromotionDto,
    @Req() req: any,
  ): Promise<ApiResponseDto<any>> {
    dto.currentAcademicYearId = id;
    const userId = req.user?.id || 'system';
    const result = await this.promotionService.executePromotion(dto, userId);
    return new ApiResponseDto(result, 'Kenaikan kelas berhasil dieksekusi secara transaksional');
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<void> {
    return this.academicYearService.remove(id);
  }
}

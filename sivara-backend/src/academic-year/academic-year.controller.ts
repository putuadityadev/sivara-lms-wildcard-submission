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
  constructor(private readonly academicYearService: AcademicYearService) {}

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
  async remove(@Param('id') id: string): Promise<void> {
    return this.academicYearService.remove(id);
  }
}

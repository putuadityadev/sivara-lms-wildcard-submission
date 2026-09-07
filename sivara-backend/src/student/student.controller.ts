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
  UseGuards,
  Request,
  ValidationPipe,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiHeader,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';
import { StudentService } from './student.service';
import { StudentProgressionService } from './student-progression.service';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { StudentResponseDto } from './dto/student-response.dto';
import { SyncResponseDto } from './dto/sync-response.dto';
import { StudentQueryDto } from './dto/student-query.dto';
import {
  BulkCreateStudentDto,
  BulkCreateResponseDto,
} from './dto/bulk-create-student.dto';
import {
  PromoteStudentsDto,
  PromoteStudentsResponseDto,
} from './dto/promote-students.dto';
import { SuccessResponseDto } from '../common/dto/base-response.dto';
import { PaginatedResponse } from '../common/dto/pagination.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/guards/roles.guard';
import { TenantGuard } from '../multi-tenant/guards';
import { UserRole } from '../user/entities/user.entity';

@ApiTags('Students')
@ApiBearerAuth()
@ApiHeader({
  name: 'X-Academic-Year-Id',
  description: 'Academic year ID for scoping student data',
  required: true,
  schema: { type: 'string', format: 'uuid' },
})
@Controller('student')
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
export class StudentController {
  constructor(
    private readonly studentService: StudentService,
    private readonly studentProgressionService: StudentProgressionService,
  ) {}

  // Create new student - only PRINCIPAL can create
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.PRINCIPAL, UserRole.ADMIN)
  @ApiOperation({ summary: 'Create a new student' })
  @ApiResponse({
    status: 201,
    description: 'Student created successfully',
    type: StudentResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Invalid academic year',
  })
  async create(
    @Body(ValidationPipe) createStudentDto: CreateStudentDto,
  ): Promise<SuccessResponseDto<StudentResponseDto>> {
    const student = await this.studentService.create(createStudentDto);
    return new SuccessResponseDto(
      'Student created successfully',
      student,
      HttpStatus.CREATED,
    );
  }

  // Sync student data - only PRINCIPAL and ADMIN can sync
  @Post('sync')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.PRINCIPAL, UserRole.ADMIN)
  async syncStudentData(): Promise<SuccessResponseDto<SyncResponseDto>> {
    const syncResult = await this.studentService.syncStudentData();
    return new SuccessResponseDto(
      'Student data synchronized successfully',
      syncResult,
      HttpStatus.OK,
    );
  }

  // Bulk create students - only PRINCIPAL and ADMIN can bulk create
  @Post('bulk-create')
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.PRINCIPAL, UserRole.ADMIN)
  async bulkCreate(
    @Body(ValidationPipe) bulkCreateDto: BulkCreateStudentDto,
  ): Promise<SuccessResponseDto<BulkCreateResponseDto>> {
    const result = await this.studentService.bulkCreate(bulkCreateDto);
    return new SuccessResponseDto(
      'Bulk student creation completed',
      result,
      HttpStatus.CREATED,
    );
  }

  // Get all students - PRINCIPAL and TEACHER can view
  @Get()
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.PRINCIPAL, UserRole.TEACHER, UserRole.ADMIN)
  @ApiOperation({ summary: 'Get all students for the selected academic year' })
  @ApiResponse({
    status: 200,
    description: 'Students retrieved successfully with academic year metadata',
    type: [StudentResponseDto],
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Missing academic year',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Invalid academic year',
  })
  async findAll(
    @Query() query: StudentQueryDto,
  ): Promise<SuccessResponseDto<PaginatedResponse<StudentResponseDto>>> {
    // If no query params provided, return all students (backward compatibility)
    if (
      !query.page &&
      !query.limit &&
      !query.search &&
      !query.grade &&
      !query.enrollmentStatus
    ) {
      const students = await this.studentService.findAll();
      return new SuccessResponseDto('Students retrieved successfully', {
        data: students,
        meta: {
          total: students.length,
          page: 1,
          limit: students.length,
          totalPages: 1,
          hasNextPage: false,
          hasPreviousPage: false,
        },
      });
    }

    // Use paginated query
    const paginatedStudents = await this.studentService.findAllPaginated(query);
    return new SuccessResponseDto(
      'Students retrieved successfully',
      paginatedStudents,
    );
  }

  // Get student by ID - PRINCIPAL and TEACHER can view
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.PRINCIPAL, UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({ summary: 'Get student by ID with academic year metadata' })
  @ApiResponse({
    status: 200,
    description: 'Student retrieved successfully',
    type: StudentResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Student not found' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Invalid academic year',
  })
  async findOne(
    @Param('id') id: string,
  ): Promise<SuccessResponseDto<StudentResponseDto>> {
    const student = await this.studentService.findOneStudent(id);
    return new SuccessResponseDto('Student retrieved successfully', student);
  }

  // Update student - only PRINCIPAL can update
  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.PRINCIPAL, UserRole.ADMIN)
  async update(
    @Param('id') id: string,
    @Body(ValidationPipe) updateStudentDto: UpdateStudentDto,
    @Request() req: any,
  ): Promise<SuccessResponseDto<StudentResponseDto>> {
    const student = await this.studentService.updateStudent(
      id,
      updateStudentDto,
    );
    return new SuccessResponseDto('Student updated successfully', student);
  }

  // Delete student - only PRINCIPAL can delete
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.PRINCIPAL, UserRole.ADMIN)
  async remove(@Param('id') id: string): Promise<void> {
    return this.studentService.removeStudent(id);
  }

  // Promote students to next academic year - only PRINCIPAL and ADMIN can promote
  @Post('promote')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.PRINCIPAL, UserRole.ADMIN)
  async promoteStudents(
    @Body(ValidationPipe) promoteDto: PromoteStudentsDto,
  ): Promise<SuccessResponseDto<PromoteStudentsResponseDto>> {
    const result = await this.studentProgressionService.promoteStudents(
      promoteDto.targetAcademicYearId,
      promoteDto.excludeStudentIds,
    );
    return new SuccessResponseDto(
      'Student promotion completed successfully',
      result,
      HttpStatus.OK,
    );
  }
}

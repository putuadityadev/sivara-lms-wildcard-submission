import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
  ValidationPipe,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { TeacherService } from './teacher.service';
import { TeacherDashboardResponseDto } from './dto/teacher-dashboard-response.dto';
import { CreateTeacherWithDetailsDto } from './dto/create-teacher-with-details.dto';
import { UpdateTeacherDto } from './dto/update-teacher.dto';
import { TeacherQueryDto } from './dto/teacher-query.dto';
import { PaginatedResponse } from '../common/dto/pagination.dto';
import {
  BulkCreateTeacherDto,
  BulkCreateResponseDto,
} from './dto/bulk-create-teacher.dto';
import { UserResponseDto } from '../user/dto/user-response.dto';
import { SuccessResponseDto } from '../common/dto/base-response.dto';
import {
  TeacherPerformanceOverviewDto,
  TeacherPerformanceDto,
  TeacherPerformanceDetailDto,
} from './dto/teacher-performance.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/guards/roles.guard';
import { TenantGuard } from '../multi-tenant/guards';
import { UserRole } from '../user/entities/user.entity';

@ApiTags('Teacher')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
@Controller('teacher')
export class TeacherController {
  constructor(private readonly teacherService: TeacherService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Get teacher dashboard data' })
  @ApiResponse({
    status: 200,
    description: 'Teacher dashboard data retrieved successfully',
    type: TeacherDashboardResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Teacher not found' })
  async getDashboard(@Request() req): Promise<TeacherDashboardResponseDto> {
    const teacherId = req.user.id;
    return this.teacherService.getDashboardData(teacherId);
  }

  // Create new teacher - only PRINCIPAL can create
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.PRINCIPAL, UserRole.ADMIN)
  async create(
    @Body(ValidationPipe) createTeacherDto: CreateTeacherWithDetailsDto,
  ): Promise<SuccessResponseDto<UserResponseDto>> {
    const teacher =
      await this.teacherService.createTeacherWithDetails(createTeacherDto);
    return new SuccessResponseDto(
      'Teacher created successfully',
      teacher,
      HttpStatus.CREATED,
    );
  }

  // Get all teachers - PRINCIPAL can view
  @Get('all')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.PRINCIPAL, UserRole.ADMIN)
  async findAll(): Promise<SuccessResponseDto<UserResponseDto[]>> {
    const teachers = await this.teacherService.findAllTeachers();
    return new SuccessResponseDto('Teachers retrieved successfully', teachers);
  }

  @Get('paginated')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.PRINCIPAL, UserRole.ADMIN)
  @ApiOperation({ summary: 'Get teachers with pagination and search' })
  async findAllPaginated(
    @Query(ValidationPipe) query: TeacherQueryDto,
  ): Promise<SuccessResponseDto<PaginatedResponse<UserResponseDto>>> {
    const result = await this.teacherService.findAllPaginated(query);
    return new SuccessResponseDto('Teachers retrieved successfully', result);
  }

  // Get teacher by ID - PRINCIPAL can view
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.PRINCIPAL, UserRole.ADMIN)
  async findOne(
    @Param('id') id: string,
  ): Promise<SuccessResponseDto<UserResponseDto>> {
    const teacher = await this.teacherService.findOneTeacher(id);
    return new SuccessResponseDto('Teacher retrieved successfully', teacher);
  }

  // Update teacher - only PRINCIPAL can update
  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.PRINCIPAL, UserRole.ADMIN)
  async update(
    @Param('id') id: string,
    @Body(ValidationPipe) updateTeacherDto: UpdateTeacherDto,
    @Request() req: any,
  ): Promise<SuccessResponseDto<UserResponseDto>> {
    const teacher = await this.teacherService.updateTeacher(
      id,
      updateTeacherDto,
    );
    return new SuccessResponseDto('Teacher updated successfully', teacher);
  }

  // Bulk create teachers - only PRINCIPAL can create
  @Post('bulk-create')
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.PRINCIPAL, UserRole.ADMIN)
  @ApiOperation({ summary: 'Bulk create teachers' })
  @ApiResponse({
    status: 201,
    description: 'Teachers bulk creation completed',
    type: BulkCreateResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async bulkCreate(
    @Body(ValidationPipe) bulkCreateTeacherDto: BulkCreateTeacherDto,
  ): Promise<SuccessResponseDto<BulkCreateResponseDto>> {
    const result = await this.teacherService.bulkCreate(bulkCreateTeacherDto);
    return new SuccessResponseDto(
      'Teachers bulk creation completed',
      result,
      HttpStatus.CREATED,
    );
  }

  // Delete teacher - only PRINCIPAL can delete
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.PRINCIPAL, UserRole.ADMIN)
  async remove(@Param('id') id: string): Promise<void> {
    return this.teacherService.removeTeacher(id);
  }

  // Teacher Performance Monitoring Endpoints
  @Get('performance/overview')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.PRINCIPAL, UserRole.ADMIN)
  @ApiOperation({ summary: 'Get teacher performance overview for principals' })
  @ApiResponse({
    status: 200,
    description: 'Teacher performance overview retrieved successfully',
    type: TeacherPerformanceOverviewDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Principal access required',
  })
  async getPerformanceOverview(): Promise<
    SuccessResponseDto<TeacherPerformanceOverviewDto>
  > {
    const data = await this.teacherService.getTeacherPerformanceOverview();
    return new SuccessResponseDto(
      'Teacher performance overview retrieved successfully',
      data,
    );
  }

  @Get('performance/:teacherId')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.PRINCIPAL, UserRole.ADMIN)
  @ApiOperation({ summary: 'Get specific teacher performance data' })
  @ApiResponse({
    status: 200,
    description: 'Teacher performance data retrieved successfully',
    type: TeacherPerformanceDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Principal access required',
  })
  @ApiResponse({ status: 404, description: 'Teacher not found' })
  async getTeacherPerformance(
    @Param('teacherId') teacherId: string,
  ): Promise<SuccessResponseDto<TeacherPerformanceDto>> {
    const data = await this.teacherService.getTeacherPerformance(teacherId);
    return new SuccessResponseDto(
      'Teacher performance data retrieved successfully',
      data,
    );
  }

  @Get('performance/:teacherId/detail')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.PRINCIPAL, UserRole.ADMIN)
  @ApiOperation({
    summary: 'Get detailed teacher performance data with courses',
  })
  @ApiResponse({
    status: 200,
    description: 'Detailed teacher performance data retrieved successfully',
    type: TeacherPerformanceDetailDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Principal access required',
  })
  @ApiResponse({ status: 404, description: 'Teacher not found' })
  async getTeacherPerformanceDetail(
    @Param('teacherId') teacherId: string,
  ): Promise<SuccessResponseDto<TeacherPerformanceDetailDto>> {
    const data =
      await this.teacherService.getTeacherPerformanceDetail(teacherId);
    return new SuccessResponseDto(
      'Detailed teacher performance data retrieved successfully',
      data,
    );
  }
}

import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
  ParseBoolPipe,
  ParseUUIDPipe,
  UseGuards,
  Request,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { CourseService } from './course.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { CourseResponseDto } from './dto/course-response.dto';
import { CourseWithStudentsResponseDto } from './dto/course-with-students-response.dto';
import { AssignPlottingDto, BatchAssignPlottingDto } from './dto/assign-plotting.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../user/entities/user.entity';
import { TenantGuard } from '../multi-tenant/guards';

@ApiTags('Courses')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, TenantGuard)
@Controller('courses')
export class CourseController {
  constructor(private readonly courseService: CourseService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.PRINCIPAL)
  @ApiOperation({ summary: 'Create a new course' })
  @ApiResponse({
    status: 201,
    description: 'Course created successfully',
    type: CourseResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  @ApiResponse({ status: 404, description: 'Not Found' })
  @ApiResponse({ status: 409, description: 'Conflict - Course already exists' })
  async create(
    @Body() createCourseDto: CreateCourseDto,
  ): Promise<CourseResponseDto> {
    return this.courseService.create(createCourseDto);
  }

  @Post('plotting')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.PRINCIPAL)
  @ApiOperation({ summary: 'Assign or update single cell course plotting' })
  async assignPlotting(
    @Body() dto: AssignPlottingDto,
  ) {
    return this.courseService.assignPlotting({
      academic_year_id: dto.academic_year_id,
      subject_id: dto.subject_id,
      class_id: dto.class_id,
      teacher_id: dto.teacher_id ?? null,
      day_of_week: dto.day_of_week,
      start_time: dto.start_time,
      end_time: dto.end_time,
      room: dto.room,
    });
  }

  @Post('batch-assign')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.PRINCIPAL)
  @ApiOperation({
    summary: 'Batch assign teacher to multiple classes for a subject',
  })
  async batchAssign(
    @Body() dto: BatchAssignPlottingDto,
  ) {
    return this.courseService.batchAssignPlotting(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all courses' })
  @ApiQuery({
    name: 'include_relations',
    required: false,
    type: Boolean,
    description:
      'Include related data (academic year, subject, class, teacher)',
  })
  @ApiResponse({
    status: 200,
    description: 'List of courses retrieved successfully',
    type: [CourseResponseDto],
  })
  async findAll(
    @Query('include_relations', new ParseBoolPipe({ optional: true }))
    includeRelations?: boolean,
  ): Promise<CourseResponseDto[]> {
    return this.courseService.findAll(includeRelations || false);
  }

  @Get('academic-year/:academicYearId')
  @ApiOperation({ summary: 'Get courses by academic year' })
  @ApiParam({
    name: 'academicYearId',
    description: 'Academic Year ID',
    type: 'string',
  })
  @ApiResponse({
    status: 200,
    description: 'Courses retrieved successfully',
    type: [CourseResponseDto],
  })
  async findByAcademicYear(
    @Param('academicYearId', ParseUUIDPipe) academicYearId: string,
  ): Promise<CourseResponseDto[]> {
    return this.courseService.findByAcademicYear(academicYearId);
  }

  @Get('my-courses')
  @UseGuards(RolesGuard)
  @Roles(UserRole.STUDENT, UserRole.TEACHER, UserRole.PRINCIPAL, UserRole.ADMIN)
  @ApiOperation({
    summary:
      'Get all courses for current authenticated user (teacher or student)',
  })
  @ApiResponse({
    status: 200,
    description: 'User courses retrieved successfully',
    type: [CourseResponseDto],
  })
  async getMyCourses(@Request() req: any): Promise<CourseResponseDto[]> {
    const userId = req.user.id;
    const role = req.user.role;

    if (role === UserRole.TEACHER) {
      return this.courseService.findByTeacher(userId);
    } else if (role === UserRole.STUDENT) {
      return this.courseService.findCoursesForStudent(userId);
    } else {
      return this.courseService.findAll(true);
    }
  }

  @Get('subject/:subjectId')
  @ApiOperation({ summary: 'Get courses by subject' })
  @ApiParam({
    name: 'subjectId',
    description: 'Subject ID',
    type: 'string',
  })
  @ApiResponse({
    status: 200,
    description: 'Courses retrieved successfully',
    type: [CourseResponseDto],
  })
  async findBySubject(
    @Param('subjectId', ParseUUIDPipe) subjectId: string,
  ): Promise<CourseResponseDto[]> {
    return this.courseService.findBySubject(subjectId);
  }

  @Get('class/:classId')
  @ApiOperation({ summary: 'Get courses by class' })
  @ApiParam({
    name: 'classId',
    description: 'Class ID',
    type: 'string',
  })
  @ApiResponse({
    status: 200,
    description: 'Courses retrieved successfully',
    type: [CourseResponseDto],
  })
  async findByClass(
    @Param('classId', ParseUUIDPipe) classId: string,
  ): Promise<CourseResponseDto[]> {
    return this.courseService.findByClass(classId);
  }

  @Get('teacher/:teacherId')
  @ApiOperation({ summary: 'Get courses by teacher' })
  @ApiParam({
    name: 'teacherId',
    description: 'Teacher ID',
    type: 'string',
  })
  @ApiResponse({
    status: 200,
    description: 'Courses retrieved successfully',
    type: [CourseResponseDto],
  })
  async findByTeacher(
    @Param('teacherId', ParseUUIDPipe) teacherId: string,
  ): Promise<CourseResponseDto[]> {
    return this.courseService.findByTeacher(teacherId);
  }

  @Get(':id/with-students')
  @ApiOperation({ summary: 'Get course by ID with enrolled students' })
  @ApiParam({ name: 'id', description: 'Course ID', type: 'string' })
  @ApiResponse({
    status: 200,
    description: 'Course with enrolled students retrieved successfully',
    type: CourseWithStudentsResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Course not found' })
  async findCourseWithEnrolledStudents(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<CourseWithStudentsResponseDto> {
    return this.courseService.findCourseWithEnrolledStudents(id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get course by ID' })
  @ApiParam({ name: 'id', description: 'Course ID', type: 'string' })
  @ApiQuery({
    name: 'include_relations',
    required: false,
    type: Boolean,
    description:
      'Include related data (academic year, subject, class, teacher)',
  })
  @ApiResponse({
    status: 200,
    description: 'Course retrieved successfully',
    type: CourseResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Course not found' })
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('include_relations', new ParseBoolPipe({ optional: true }))
    includeRelations?: boolean,
  ): Promise<CourseResponseDto> {
    return this.courseService.findOne(id, includeRelations || false);
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.PRINCIPAL)
  @ApiOperation({ summary: 'Update course by ID' })
  @ApiParam({ name: 'id', description: 'Course ID', type: 'string' })
  @ApiResponse({
    status: 200,
    description: 'Course updated successfully',
    type: CourseResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Course not found' })
  @ApiResponse({ status: 409, description: 'Course already exists' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateCourseDto: UpdateCourseDto,
  ): Promise<CourseResponseDto> {
    return this.courseService.update(id, updateCourseDto);
  }

  @Get(':id/delete-impact')
  @ApiOperation({ summary: 'Get delete impact for a course' })
  @ApiParam({ name: 'id', description: 'Course ID', type: 'string' })
  @ApiResponse({
    status: 200,
    description: 'Delete impact retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'Course not found' })
  async getDeleteImpact(@Param('id', ParseUUIDPipe) id: string) {
    return this.courseService.getDeleteImpact(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.PRINCIPAL)
  @ApiOperation({ summary: 'Delete course by ID' })
  @ApiParam({ name: 'id', description: 'Course ID', type: 'string' })
  @ApiResponse({ status: 204, description: 'Course deleted successfully' })
  @ApiResponse({ status: 404, description: 'Course not found' })
  async remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.courseService.remove(id);
  }

  @Patch(':id/toggle-active')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.PRINCIPAL)
  @ApiOperation({ summary: 'Toggle course active status' })
  @ApiParam({ name: 'id', description: 'Course ID', type: 'string' })
  @ApiResponse({
    status: 200,
    description: 'Course status toggled successfully',
    type: CourseResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Course not found' })
  async toggleActive(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<CourseResponseDto> {
    return this.courseService.toggleActive(id);
  }

  @Get(':id/materials')
  @ApiOperation({
    summary: 'Get materials available for course (course-scoped + global subject materials)',
  })
  @ApiParam({ name: 'id', description: 'Course ID', type: 'string' })
  @ApiResponse({
    status: 200,
    description: 'Course materials retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'Course not found' })
  async getCourseMaterials(@Param('id', ParseUUIDPipe) id: string) {
    return this.courseService.getCourseMaterials(id);
  }

  @Get(':id/assignments')
  @ApiOperation({ summary: 'Get assignments for a course' })
  @ApiParam({ name: 'id', description: 'Course ID', type: 'string' })
  @ApiQuery({ name: 'sessionId', required: false, type: 'string' })
  @ApiResponse({
    status: 200,
    description: 'Course assignments retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'Course not found' })
  async getCourseAssignments(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('sessionId') sessionId?: string,
  ) {
    return this.courseService.getCourseAssignments(id, sessionId);
  }
}

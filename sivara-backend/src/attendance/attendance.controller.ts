import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  HttpStatus,
  HttpCode,
  ForbiddenException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiHeader,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { AttendanceService } from './attendance.service';
import {
  BulkAttendanceDto,
  AttendanceResponseDto,
  AttendanceSummaryDto,
} from './dto/attendance.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../user/entities/user.entity';
import { TenantGuard } from '../multi-tenant/guards';

/**
 * @deprecated Use CourseAttendanceController (/courses/:courseId/sessions/:sessionId/attendance) instead.
 * This legacy controller is kept for backward compatibility only.
 */
@ApiTags('Attendance (Deprecated - Use CourseAttendanceController)')
@ApiBearerAuth()
@ApiHeader({
  name: 'X-Academic-Year-Id',
  description: 'Academic year ID for scoping attendance data',
  required: true,
  schema: { type: 'string', format: 'uuid' },
})
@Controller('attendance')
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Post('bulk')
  @Roles(UserRole.TEACHER)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Record bulk attendance for a course session (Deprecated)',
    deprecated: true,
    description: 'Deprecated. Use POST /courses/:courseId/sessions/:sessionId/attendance/bulk instead.',
  })
  @ApiResponse({
    status: 201,
    description: 'Attendance recorded successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Missing academic year',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Invalid academic year',
  })
  @ApiResponse({
    status: 422,
    description: 'Unprocessable Entity - Academic year mismatch',
  })
  async recordBulkAttendance(
    @Body() bulkAttendanceDto: BulkAttendanceDto,
    @Request() req,
  ): Promise<{ message: string; recordsCreated: number }> {
    const teacherId = req.user.id;
    const attendances = await this.attendanceService.recordBulkAttendance(
      bulkAttendanceDto,
      teacherId,
    );

    return {
      message: 'Attendance recorded successfully',
      recordsCreated: attendances.length,
    };
  }

  @Get('my-attendance')
  @Roles(UserRole.STUDENT)
  @ApiOperation({ summary: 'Get attendance records for the current student' })
  @ApiQuery({
    name: 'courseId',
    required: false,
    description: 'Filter by course ID',
  })
  @ApiResponse({
    status: 200,
    description:
      'Student attendance retrieved successfully with academic year metadata',
    type: [AttendanceResponseDto],
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Missing academic year',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Invalid academic year',
  })
  async getMyAttendance(
    @Request() req,
    @Query('courseId') courseId?: string,
  ): Promise<AttendanceResponseDto[]> {
    const studentId = req.user.id;
    const attendances = await this.attendanceService.getStudentAttendance(
      studentId,
      courseId,
    );
    return attendances.map(
      (attendance) => new AttendanceResponseDto(attendance),
    );
  }

  @Get('course/:courseId')
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  @ApiOperation({ summary: 'Get attendance data for a specific course' })
  @ApiParam({ name: 'courseId', description: 'Course ID' })
  @ApiResponse({
    status: 200,
    description: 'Course attendance data retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'Course not found' })
  async getCourseAttendanceData(@Param('courseId') courseId: string) {
    return this.attendanceService.getCourseAttendanceData(courseId);
  }

  @Get('session/:courseId')
  @Roles(UserRole.TEACHER, UserRole.ADMIN, UserRole.PRINCIPAL)
  @ApiOperation({ summary: 'Get attendance for a specific course session' })
  @ApiParam({ name: 'courseId', description: 'Course ID' })
  @ApiQuery({ name: 'date', description: 'Session date (YYYY-MM-DD)' })
  @ApiResponse({
    status: 200,
    description:
      'Session attendance retrieved successfully with academic year metadata',
    type: [AttendanceResponseDto],
  })
  @ApiResponse({ status: 404, description: 'Course or session not found' })
  async getSessionAttendance(
    @Param('courseId') courseId: string,
    @Query('date') sessionDate: string,
  ): Promise<AttendanceResponseDto[]> {
    const attendances = await this.attendanceService.getAttendanceBySession(
      courseId,
      sessionDate,
    );
    return attendances.map(
      (attendance) => new AttendanceResponseDto(attendance),
    );
  }

  @Get('summary/:courseId')
  @Roles(UserRole.TEACHER, UserRole.ADMIN, UserRole.PRINCIPAL)
  @ApiOperation({ summary: 'Get attendance summary for a course' })
  @ApiParam({ name: 'courseId', description: 'Course ID' })
  @ApiResponse({
    status: 200,
    description: 'Course attendance summary retrieved successfully',
    type: AttendanceSummaryDto,
  })
  @ApiResponse({ status: 404, description: 'Course not found' })
  async getCourseAttendanceSummary(
    @Param('courseId') courseId: string,
  ): Promise<AttendanceSummaryDto> {
    return this.attendanceService.getLegacyCourseAttendanceSummary(courseId);
  }

  @Get('check/:courseId')
  @Roles(UserRole.TEACHER)
  @ApiOperation({
    summary: 'Check if attendance has been recorded for a session',
  })
  @ApiParam({ name: 'courseId', description: 'Course ID' })
  @ApiQuery({ name: 'date', description: 'Session date (YYYY-MM-DD)' })
  @ApiResponse({
    status: 200,
    description: 'Attendance check result',
  })
  async checkAttendanceRecorded(
    @Param('courseId') courseId: string,
    @Query('date') sessionDate: string,
  ): Promise<{ recorded: boolean }> {
    const recorded = await this.attendanceService.hasAttendanceBeenRecorded(
      courseId,
      sessionDate,
    );
    return { recorded };
  }

  @Get('student/:studentId')
  @Roles(UserRole.TEACHER, UserRole.STUDENT, UserRole.ADMIN, UserRole.PRINCIPAL)
  @ApiOperation({ summary: 'Get attendance records for a specific student' })
  @ApiParam({ name: 'studentId', description: 'Student ID' })
  @ApiQuery({
    name: 'courseId',
    required: false,
    description: 'Filter by course ID',
  })
  @ApiResponse({
    status: 200,
    description:
      'Student attendance retrieved successfully with academic year metadata',
    type: [AttendanceResponseDto],
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Can only view own attendance',
  })
  async getStudentAttendance(
    @Param('studentId') studentId: string,
    @Query('courseId') courseId?: string,
    @Request() req?,
  ): Promise<AttendanceResponseDto[]> {
    // Students can only view their own attendance
    if (req.user.role === UserRole.STUDENT && req.user.id !== studentId) {
      throw new ForbiddenException('Anda hanya berhak melihat data kehadiran Anda sendiri');
    }

    const attendances = await this.attendanceService.getStudentAttendance(
      studentId,
      courseId,
    );
    return attendances.map(
      (attendance) => new AttendanceResponseDto(attendance),
    );
  }

  @Patch(':id')
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  @ApiOperation({ summary: 'Update an attendance record' })
  @ApiParam({ name: 'id', description: 'Attendance record ID' })
  @ApiResponse({
    status: 200,
    description: 'Attendance record updated successfully',
    type: AttendanceResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Attendance record not found' })
  async updateAttendanceRecord(
    @Param('id') id: string,
    @Body() updateData: { status?: string; notes?: string },
  ): Promise<AttendanceResponseDto> {
    const updatedAttendance =
      await this.attendanceService.updateAttendanceRecord(id, updateData);
    return new AttendanceResponseDto(updatedAttendance);
  }
}

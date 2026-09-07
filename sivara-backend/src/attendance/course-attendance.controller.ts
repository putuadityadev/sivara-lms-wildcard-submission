import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  UseGuards,
  Request,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiOkResponse,
  ApiCreatedResponse,
} from '@nestjs/swagger';
import { AttendanceService } from './attendance.service';
import { BulkMarkSessionAttendanceDto } from './dto/bulk-mark-session-attendance.dto';
import { CourseAttendanceSummaryDto } from './dto/attendance-summary.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../user/entities/user.entity';
import { TenantGuard } from '../multi-tenant/guards';
import { SuccessResponseDto } from '../common/dto/base-response.dto';

@ApiTags('Course Attendance')
@ApiBearerAuth('access-token')
@Controller('courses/:courseId')
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
export class CourseAttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Post('sessions/:sessionId/attendance/bulk')
  @Roles(UserRole.TEACHER, UserRole.ADMIN, UserRole.PRINCIPAL)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Bulk mark attendance for a specific course session',
    description:
      'Records presence, absence, sickness, or lateness for students in a specific session.',
  })
  @ApiCreatedResponse({ description: 'Attendance marked successfully' })
  async recordSessionBulkAttendance(
    @Param('courseId') courseId: string,
    @Param('sessionId') sessionId: string,
    @Body() dto: BulkMarkSessionAttendanceDto,
    @Request() req: any,
  ) {
    const teacherId = req.user.id;
    const result = await this.attendanceService.recordSessionBulkAttendance(
      courseId,
      sessionId,
      teacherId,
      dto,
    );
    return new SuccessResponseDto(result.message, {
      recordsUpdated: result.recordsUpdated,
    });
  }

  @Get('sessions/:sessionId/attendance')
  @Roles(UserRole.TEACHER, UserRole.ADMIN, UserRole.PRINCIPAL)
  @ApiOperation({
    summary: 'Get attendance roster for a specific course session',
    description:
      'Returns all enrolled students in the course class along with their attendance status for this session.',
  })
  async getSessionAttendance(
    @Param('courseId') courseId: string,
    @Param('sessionId') sessionId: string,
  ) {
    const data = await this.attendanceService.getSessionAttendance(
      courseId,
      sessionId,
    );
    return new SuccessResponseDto(
      'Session attendance retrieved successfully',
      data,
    );
  }

  @Get('attendance/summary')
  @Roles(UserRole.TEACHER, UserRole.ADMIN, UserRole.PRINCIPAL)
  @ApiOperation({
    summary: 'Get course attendance summary (rekap kehadiran per siswa)',
    description:
      'Returns attendance aggregation (present, absent, sick, late) and percentage for every student in the course.',
  })
  @ApiOkResponse({ type: CourseAttendanceSummaryDto })
  async getCourseAttendanceSummary(
    @Param('courseId') courseId: string,
  ): Promise<SuccessResponseDto<CourseAttendanceSummaryDto>> {
    const data = await this.attendanceService.getCourseAttendanceSummary(
      courseId,
    );
    return new SuccessResponseDto(
      'Course attendance summary retrieved successfully',
      data,
    );
  }
}

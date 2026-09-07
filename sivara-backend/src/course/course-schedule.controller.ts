import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiOkResponse,
  ApiCreatedResponse,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TenantGuard } from '../multi-tenant/guards/tenant.guard';
import { CourseScheduleService } from './course-schedule.service';
import { CreateCourseScheduleDto } from './dto/create-course-schedule.dto';
import { UpdateCourseScheduleDto } from './dto/update-course-schedule.dto';
import { CourseScheduleResponseDto } from './dto/course-schedule-response.dto';
import { TodayScheduleResponseDto } from './dto/today-schedule-response.dto';
import { SuccessResponseDto } from '../common/dto/base-response.dto';

@ApiTags('Schedules')
@Controller()
@UseGuards(TenantGuard, JwtAuthGuard)
@ApiBearerAuth('access-token')
export class CourseScheduleController {
  constructor(private readonly scheduleService: CourseScheduleService) {}

  // =========================================================================
  // Today & Weekly Timetable Endpoints (Consolidated for Frontend)
  // =========================================================================

  @Get('schedules/teacher/today')
  @ApiOperation({
    summary: 'Get teacher today schedule',
    description:
      'Returns current, upcoming, and completed sessions for logged-in teacher today.',
  })
  @ApiOkResponse({ type: TodayScheduleResponseDto })
  async getTeacherToday(
    @Request() req: any,
    @Query('date') date?: string,
  ): Promise<SuccessResponseDto<TodayScheduleResponseDto>> {
    const data = await this.scheduleService.getTodayScheduleForTeacher(
      req.user.id,
      date,
    );
    return new SuccessResponseDto(
      'Teacher schedule retrieved successfully',
      data,
    );
  }

  @Get('schedules/teacher/weekly')
  @ApiOperation({ summary: 'Get teacher weekly routine schedule' })
  async getTeacherWeekly(@Request() req: any) {
    const data = await this.scheduleService.getWeeklyScheduleForTeacher(
      req.user.id,
    );
    return new SuccessResponseDto(
      'Teacher weekly schedule retrieved successfully',
      data,
    );
  }

  @Get('schedules/student/today')
  @ApiOperation({
    summary: 'Get student today schedule',
    description:
      'Returns current, upcoming, and completed sessions for logged-in student today.',
  })
  @ApiOkResponse({ type: TodayScheduleResponseDto })
  async getStudentToday(
    @Request() req: any,
    @Query('date') date?: string,
  ): Promise<SuccessResponseDto<TodayScheduleResponseDto>> {
    const data = await this.scheduleService.getTodayScheduleForStudent(
      req.user.id,
      date,
    );
    return new SuccessResponseDto(
      'Student schedule retrieved successfully',
      data,
    );
  }

  @Get('schedules/student/weekly')
  @ApiOperation({ summary: 'Get student weekly routine schedule' })
  async getStudentWeekly(@Request() req: any) {
    const data = await this.scheduleService.getWeeklyScheduleForStudent(
      req.user.id,
    );
    return new SuccessResponseDto(
      'Student weekly schedule retrieved successfully',
      data,
    );
  }

  // =========================================================================
  // Course Schedules CRUD
  // =========================================================================

  @Get('courses/:courseId/schedules')
  @ApiOperation({ summary: 'Get all routine schedules for a course' })
  async getByCourse(
    @Param('courseId') courseId: string,
  ): Promise<SuccessResponseDto<CourseScheduleResponseDto[]>> {
    const data = await this.scheduleService.findByCourse(courseId);
    return new SuccessResponseDto(
      'Course schedules retrieved successfully',
      data as any,
    );
  }

  @Post('courses/:courseId/schedules')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a routine schedule slot for a course' })
  @ApiCreatedResponse({ type: CourseScheduleResponseDto })
  async create(
    @Param('courseId') courseId: string,
    @Body() dto: CreateCourseScheduleDto,
  ): Promise<SuccessResponseDto<CourseScheduleResponseDto>> {
    const data = await this.scheduleService.create(courseId, dto);
    return new SuccessResponseDto(
      'Course schedule created successfully',
      data as any,
    );
  }

  @Patch('courses/:courseId/schedules/:id')
  @ApiOperation({ summary: 'Update a routine schedule slot' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateCourseScheduleDto,
  ): Promise<SuccessResponseDto<CourseScheduleResponseDto>> {
    const data = await this.scheduleService.update(id, dto);
    return new SuccessResponseDto(
      'Course schedule updated successfully',
      data as any,
    );
  }

  @Delete('courses/:courseId/schedules/:id')
  @ApiOperation({ summary: 'Delete a routine schedule slot' })
  async remove(
    @Param('id') id: string,
  ): Promise<SuccessResponseDto<{ success: boolean; id: string }>> {
    const data = await this.scheduleService.remove(id);
    return new SuccessResponseDto(
      'Course schedule removed successfully',
      data,
    );
  }
}

import { Controller, Get, Param, UseGuards, Request } from '@nestjs/common';
import { LiveCourseService } from './live-course.service';
import { LiveCourseDto } from '../attendance/dto/attendance.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../user/entities/user.entity';
import { TenantGuard } from '../multi-tenant/guards';

@Controller('live-courses')
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
export class LiveCourseController {
  constructor(private readonly liveCourseService: LiveCourseService) {}

  @Get()
  @Roles(UserRole.ADMIN, UserRole.PRINCIPAL)
  async getAllLiveCourses(): Promise<LiveCourseDto[]> {
    const courses = await this.liveCourseService.getLiveCourses();
    return courses.map((course) => new LiveCourseDto(course));
  }

  @Get('teacher')
  @Roles(UserRole.TEACHER)
  async getTeacherLiveCourses(@Request() req): Promise<{
    live_courses: LiveCourseDto[];
    upcoming_courses: LiveCourseDto[];
  }> {
    const teacherId = req.user.id;
    const liveCourses =
      await this.liveCourseService.getLiveCoursesForTeacher(teacherId);
    const upcomingCourses =
      await this.liveCourseService.getUpcomingLiveCoursesForTeacher(teacherId);

    return {
      live_courses: liveCourses.map((course) => new LiveCourseDto(course)),
      upcoming_courses: upcomingCourses.map(
        (course) => new LiveCourseDto(course),
      ),
    };
  }

  @Get('student')
  @Roles(UserRole.STUDENT)
  async getStudentLiveCourses(@Request() req): Promise<{
    live_courses: LiveCourseDto[];
    upcoming_courses: LiveCourseDto[];
  }> {
    const studentId = req.user.id;
    const liveCourses =
      await this.liveCourseService.getLiveCoursesForStudent(studentId);
    const upcomingCourses =
      await this.liveCourseService.getUpcomingLiveCoursesForStudent(studentId);

    return {
      live_courses: liveCourses.map((course) => new LiveCourseDto(course)),
      upcoming_courses: upcomingCourses.map(
        (course) => new LiveCourseDto(course),
      ),
    };
  }

  @Get('student/today')
  @Roles(UserRole.STUDENT)
  async getStudentTodaySchedule(@Request() req): Promise<LiveCourseDto[]> {
    const studentId = req.user.id;
    const todayCourses =
      await this.liveCourseService.getTodayCoursesForStudent(studentId);
    return todayCourses.map((course) => new LiveCourseDto(course));
  }

  @Get('student/weekly')
  @Roles(UserRole.STUDENT)
  async getStudentWeeklySchedule(@Request() req): Promise<LiveCourseDto[]> {
    const studentId = req.user.id;
    const allCourses =
      await this.liveCourseService.getAllCoursesForStudent(studentId);
    return allCourses.map((course) => new LiveCourseDto(course));
  }

  @Get('upcoming')
  @Roles(UserRole.TEACHER, UserRole.ADMIN, UserRole.PRINCIPAL)
  async getUpcomingLiveCourses(): Promise<LiveCourseDto[]> {
    const courses = await this.liveCourseService.getUpcomingLiveCourses();
    return courses.map((course) => new LiveCourseDto(course));
  }

  @Get(':id/status')
  async checkCourseStatus(
    @Param('id') courseId: string,
  ): Promise<{ isLive: boolean }> {
    const isLive = await this.liveCourseService.isCourseCurrentlyLive(courseId);
    return { isLive };
  }
}

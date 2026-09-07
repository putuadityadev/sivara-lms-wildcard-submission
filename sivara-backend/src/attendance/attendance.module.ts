import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AttendanceService } from './attendance.service';
import { AttendanceController } from './attendance.controller';
import { CourseAttendanceController } from './course-attendance.controller';
import { Attendance } from './entities/attendance.entity';
import { LiveCourseAttendance } from './entities/live-course-attendance.entity';
import { Course } from '../course/entities/course.entity';
import { CourseSession } from '../course/entities/course-session.entity';
import { ClassEnrollment } from '../class-enrollment/entities/class-enrollment.entity';
import { CourseModule } from '../course/course.module';
import { createTenantRepositoryProvider } from '../multi-tenant/providers';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Attendance,
      LiveCourseAttendance,
      Course,
      CourseSession,
      ClassEnrollment,
    ]),
    CourseModule,
  ],
  controllers: [AttendanceController, CourseAttendanceController],
  providers: [
    AttendanceService,
    createTenantRepositoryProvider(Attendance),
    createTenantRepositoryProvider(LiveCourseAttendance),
    createTenantRepositoryProvider(Course),
    createTenantRepositoryProvider(CourseSession),
    createTenantRepositoryProvider(ClassEnrollment),
  ],
  exports: [AttendanceService],
})
export class AttendanceModule {}

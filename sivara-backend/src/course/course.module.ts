import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CourseService } from './course.service';
import { CourseController } from './course.controller';
import { LiveCourseService } from './live-course.service';
import { LiveCourseController } from './live-course.controller';
import { CourseScheduleService } from './course-schedule.service';
import { CourseScheduleController } from './course-schedule.controller';
import { CourseSessionService } from './course-session.service';
import {
  CourseSessionController,
  CourseSessionDirectController,
} from './course-session.controller';
import { Course } from './entities/course.entity';
import { CourseSchedule } from './entities/course-schedule.entity';
import { CourseSession } from './entities/course-session.entity';
import { SessionMaterial } from './entities/session-material.entity';
import { Material } from '../material/entities/material.entity';
import { AcademicYear } from '../academic-year/entities/academic-year.entity';
import { Subject } from '../subject/entities/subject.entity';
import { Class } from '../class/entities/class.entity';
import { User } from '../user/entities/user.entity';
import { ClassEnrollment } from '../class-enrollment/entities/class-enrollment.entity';
import { Assignment } from '../assignment/entities/assignment.entity';
import { AssignmentSubmission } from '../assignment/entities/assignment-submission.entity';
import { LiveCourseAttendance } from '../attendance/entities/live-course-attendance.entity';
import { createTenantRepositoryProvider } from '../multi-tenant/providers';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Course,
      CourseSchedule,
      CourseSession,
      SessionMaterial,
      Material,
      AcademicYear,
      Subject,
      Class,
      User,
      ClassEnrollment,
      Assignment,
      AssignmentSubmission,
      LiveCourseAttendance,
    ]),
  ],
  controllers: [
    CourseController,
    LiveCourseController,
    CourseScheduleController,
    CourseSessionController,
    CourseSessionDirectController,
  ],
  providers: [
    CourseService,
    LiveCourseService,
    CourseScheduleService,
    CourseSessionService,
    createTenantRepositoryProvider(Course),
    createTenantRepositoryProvider(CourseSchedule),
    createTenantRepositoryProvider(CourseSession),
    createTenantRepositoryProvider(SessionMaterial),
    createTenantRepositoryProvider(Material),
    createTenantRepositoryProvider(AcademicYear),
    createTenantRepositoryProvider(Subject),
    createTenantRepositoryProvider(Class),
    createTenantRepositoryProvider(User),
    createTenantRepositoryProvider(ClassEnrollment),
    createTenantRepositoryProvider(Assignment),
    createTenantRepositoryProvider(AssignmentSubmission),
    createTenantRepositoryProvider(LiveCourseAttendance),
  ],
  exports: [
    CourseService,
    LiveCourseService,
    CourseScheduleService,
    CourseSessionService,
  ],
})
export class CourseModule {}

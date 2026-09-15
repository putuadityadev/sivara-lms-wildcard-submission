import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { User } from '../user/entities/user.entity';
import { Course } from '../course/entities/course.entity';
import { CourseSession } from '../course/entities/course-session.entity';
import { CourseSchedule } from '../course/entities/course-schedule.entity';
import { Class } from '../class/entities/class.entity';
import { ClassEnrollment } from '../class-enrollment/entities/class-enrollment.entity';
import { Assignment } from '../assignment/entities/assignment.entity';
import { AssignmentSubmission } from '../assignment/entities/assignment-submission.entity';
import { LiveCourseAttendance } from '../attendance/entities/live-course-attendance.entity';
import { Material } from '../material/entities/material.entity';
import { Exam } from '../exam/entities/exam.entity';
import { ExamSession } from '../exam/entities/exam-session.entity';
import { Supervision } from '../supervision/entities/supervision.entity';
import { LessonPlan } from '../supervision/entities/lesson-plan.entity';
import { AcademicYear } from '../academic-year/entities/academic-year.entity';
import { Subject } from '../subject/entities/subject.entity';
import { SchoolSetting } from '../school-setting/entities/school-setting.entity';
import { createTenantRepositoryProvider } from '../multi-tenant/providers';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Course,
      CourseSession,
      CourseSchedule,
      Class,
      ClassEnrollment,
      Assignment,
      AssignmentSubmission,
      LiveCourseAttendance,
      Material,
      Exam,
      ExamSession,
      Supervision,
      LessonPlan,
      AcademicYear,
      Subject,
      SchoolSetting,
    ]),
  ],
  controllers: [DashboardController],
  providers: [
    DashboardService,
    createTenantRepositoryProvider(User),
    createTenantRepositoryProvider(Course),
    createTenantRepositoryProvider(CourseSession),
    createTenantRepositoryProvider(CourseSchedule),
    createTenantRepositoryProvider(Class),
    createTenantRepositoryProvider(ClassEnrollment),
    createTenantRepositoryProvider(Assignment),
    createTenantRepositoryProvider(AssignmentSubmission),
    createTenantRepositoryProvider(LiveCourseAttendance),
    createTenantRepositoryProvider(Material),
    createTenantRepositoryProvider(Exam),
    createTenantRepositoryProvider(ExamSession),
    createTenantRepositoryProvider(Supervision),
    createTenantRepositoryProvider(LessonPlan),
    createTenantRepositoryProvider(AcademicYear),
    createTenantRepositoryProvider(Subject),
    createTenantRepositoryProvider(SchoolSetting),
  ],
  exports: [DashboardService],
})
export class DashboardModule {}

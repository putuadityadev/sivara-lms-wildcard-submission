import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClassService } from './class.service';
import { ClassController } from './class.controller';
import { Class } from './entities/class.entity';
import { AcademicYear } from '../academic-year/entities/academic-year.entity';
import { User } from '../user/entities/user.entity';
import { Subject } from '../subject/entities/subject.entity';
import { ClassEnrollment } from '../class-enrollment/entities/class-enrollment.entity';
import { Course } from '../course/entities/course.entity';
import { CourseSchedule } from '../course/entities/course-schedule.entity';
import { CourseSession } from '../course/entities/course-session.entity';
import { Assignment } from '../assignment/entities/assignment.entity';
import { AssignmentSubmission } from '../assignment/entities/assignment-submission.entity';
import { LiveCourseAttendance } from '../attendance/entities/live-course-attendance.entity';
import { createTenantRepositoryProvider } from '../multi-tenant/providers';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Class,
      AcademicYear,
      User,
      Subject,
      ClassEnrollment,
      Course,
      CourseSchedule,
      CourseSession,
      Assignment,
      AssignmentSubmission,
      LiveCourseAttendance,
    ]),
  ],
  controllers: [ClassController],
  providers: [
    ClassService,
    createTenantRepositoryProvider(Class),
    createTenantRepositoryProvider(AcademicYear),
    createTenantRepositoryProvider(User),
    createTenantRepositoryProvider(Subject),
    createTenantRepositoryProvider(ClassEnrollment),
    createTenantRepositoryProvider(Course),
    createTenantRepositoryProvider(CourseSchedule),
    createTenantRepositoryProvider(CourseSession),
    createTenantRepositoryProvider(Assignment),
    createTenantRepositoryProvider(AssignmentSubmission),
    createTenantRepositoryProvider(LiveCourseAttendance),
  ],
  exports: [ClassService],
})
export class ClassModule {}

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Assignment } from './entities/assignment.entity';
import { AssignmentSubmission } from './entities/assignment-submission.entity';
import { AssignmentService } from './assignment.service';
import { AssignmentController } from './assignment.controller';
import { AssignmentSubmissionService } from './assignment-submission.service';
import { AssignmentSubmissionController } from './assignment-submission.controller';
import { Course } from '../course/entities/course.entity';
import { ClassEnrollment } from '../class-enrollment/entities/class-enrollment.entity';
import { User } from '../user/entities/user.entity';
import { Student } from '../student/entities/student.entity';
import { Teacher } from '../teacher/entities/teacher.entity';
import { createTenantRepositoryProvider } from '../multi-tenant/providers';
import { NotificationModule } from '../notification/notification.module';

@Module({
  imports: [
    NotificationModule,
    TypeOrmModule.forFeature([
      Assignment,
      AssignmentSubmission,
      Course,
      ClassEnrollment,
      User,
      Student,
      Teacher,
    ]),
  ],
  controllers: [AssignmentController, AssignmentSubmissionController],
  providers: [
    AssignmentService,
    AssignmentSubmissionService,
    createTenantRepositoryProvider(Assignment),
    createTenantRepositoryProvider(AssignmentSubmission),
    createTenantRepositoryProvider(Course),
    createTenantRepositoryProvider(ClassEnrollment),
    createTenantRepositoryProvider(User),
    createTenantRepositoryProvider(Student),
    createTenantRepositoryProvider(Teacher),
  ],
})
export class AssignmentModule {}

import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ExamController } from './exam.controller';
import { ExamService } from './exam.service';
import { ExamExecutionController } from './exam-execution.controller';
import { ExamExecutionService } from './exam-execution.service';
import { ExamGradingProcessor } from './exam-grading.processor';
import { ExamStatusCalculator } from './services/exam-status-calculator.service';
import { ExamCacheService } from './exam-cache.service';
import { ExamResultsExportService } from './services/exam-results-export.service';
import { ExamTokenService } from './services/exam-token.service';
import { createTenantRepositoryProvider } from '../multi-tenant/providers';
import { Exam } from './entities/exam.entity';
import { ExamGroup } from './entities/exam-group.entity';
import { ExamQuestion } from './entities/exam-question.entity';
import { ExamSession } from './entities/exam-session.entity';
import { ExamResponse } from './entities/exam-response.entity';
import { Course } from '../course/entities/course.entity';
import { Student } from '../student/entities/student.entity';
import { ClassEnrollment } from '../class-enrollment/entities/class-enrollment.entity';
import { Tenant } from '../console/entities/tenant.entity';
import { NotificationModule } from '../notification/notification.module';

@Module({
  imports: [
    NotificationModule,
    TypeOrmModule.forFeature([
      Exam,
      ExamGroup,
      ExamQuestion,
      ExamSession,
      ExamResponse,
      Course,
      Student,
      ClassEnrollment,
    ]),
    TypeOrmModule.forFeature([Tenant], 'central'),
    BullModule.registerQueue({
      name: 'exam-grading',
      defaultJobOptions: {
        attempts: 3,
        backoff: { type: 'exponential', delay: 2000 },
        removeOnComplete: { age: 86400 }, // Clean completed jobs after 24h
        removeOnFail: { age: 604800 }, // Keep failed jobs for 7 days
      },
    }),
  ],
  controllers: [ExamController, ExamExecutionController],
  providers: [
    ExamService,
    ExamExecutionService,
    ExamCacheService,
    ExamGradingProcessor,
    ExamStatusCalculator,
    ExamResultsExportService,
    ExamTokenService,
    createTenantRepositoryProvider(Exam),
    createTenantRepositoryProvider(ExamGroup),
    createTenantRepositoryProvider(ExamQuestion),
    createTenantRepositoryProvider(ExamSession),
    createTenantRepositoryProvider(ExamResponse),
    createTenantRepositoryProvider(Course),
    createTenantRepositoryProvider(Student),
    createTenantRepositoryProvider(ClassEnrollment),
  ],
  exports: [
    ExamService,
    ExamCacheService,
    ExamStatusCalculator,
    ExamResultsExportService,
    ExamTokenService,
  ],
})
export class ExamModule {}

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SupervisionController } from './supervision.controller';
import { SupervisionService } from './supervision.service';
import { TemplateController } from './controllers/template.controller';
import { TemplateService } from './services/template.service';
import { LessonPlanController } from './controllers/lesson-plan.controller';
import { LessonPlanService } from './services/lesson-plan.service';
import { ScoringService } from './services/scoring.service';
import { WeeklySupervisionController } from './controllers/weekly-supervision.controller';
import { WeeklySupervisionService } from './services/weekly-supervision.service';
import { DashboardController } from './controllers/dashboard.controller';
import { DashboardService } from './services/dashboard.service';
import { SupervisionJobController } from './controllers/supervision-job.controller';
import { WeeklySupervisionGeneratorService } from './services/weekly-supervision-generator.service';
import { TeachingEvidenceController } from './controllers/teaching-evidence.controller';
import { TeachingEvidenceService } from './services/teaching-evidence.service';
import {
  Supervision,
  SupervisionResponse,
  SupervisionFollowUp,
  SupervisionTemplate,
  LessonPlan,
  SupervisionScore,
  TeachingEvidence,
} from './entities';
import { UserModule } from '../user/user.module';
import { TeacherModule } from '../teacher/teacher.module';
import { AcademicYearModule } from '../academic-year/academic-year.module';
import { CourseModule } from '../course/course.module';
import { SubjectModule } from '../subject/subject.module';
import { StorageModule } from '../storage/storage.module';
import { MultiTenantModule } from '../multi-tenant/multi-tenant.module';
import { createTenantRepositoryProvider } from '../multi-tenant/providers';
import { User } from '../user/entities/user.entity';
import { Teacher } from '../teacher/entities/teacher.entity';
import { AcademicYear } from '../academic-year/entities/academic-year.entity';
import { Course } from '../course/entities/course.entity';
import { Subject } from '../subject/entities/subject.entity';
import { Material } from '../material/entities/material.entity';
import { LiveCourseAttendance } from '../attendance/entities/live-course-attendance.entity';
import { Assignment } from '../assignment/entities/assignment.entity';
import { Tenant } from '../extranet/entities/tenant.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Supervision,
      SupervisionResponse,
      SupervisionFollowUp,
      SupervisionTemplate,
      LessonPlan,
      SupervisionScore,
      TeachingEvidence,
      User,
      Teacher,
      AcademicYear,
      Course,
      Subject,
      Material,
      LiveCourseAttendance,
      Assignment,
    ]),
    TypeOrmModule.forFeature([Tenant], 'central'),
    MultiTenantModule,
    UserModule,
    TeacherModule,
    AcademicYearModule,
    CourseModule,
    SubjectModule,
    StorageModule,
  ],
  controllers: [
    TemplateController,
    LessonPlanController,
    WeeklySupervisionController,
    DashboardController,
    SupervisionJobController,
    SupervisionController,
    TeachingEvidenceController,
  ],
  providers: [
    SupervisionService,
    TemplateService,
    LessonPlanService,
    ScoringService,
    WeeklySupervisionService,
    DashboardService,
    WeeklySupervisionGeneratorService,
    TeachingEvidenceService,
    createTenantRepositoryProvider(Supervision),
    createTenantRepositoryProvider(SupervisionResponse),
    createTenantRepositoryProvider(SupervisionFollowUp),
    createTenantRepositoryProvider(SupervisionTemplate),
    createTenantRepositoryProvider(LessonPlan),
    createTenantRepositoryProvider(SupervisionScore),
    createTenantRepositoryProvider(TeachingEvidence),
    createTenantRepositoryProvider(User),
    createTenantRepositoryProvider(Teacher),
    createTenantRepositoryProvider(AcademicYear),
    createTenantRepositoryProvider(Course),
    createTenantRepositoryProvider(Subject),
  ],
  exports: [SupervisionService, WeeklySupervisionGeneratorService],
})
export class SupervisionModule {}

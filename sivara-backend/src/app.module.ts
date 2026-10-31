import { Module } from "@nestjs/common";
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerModule } from '@nestjs/throttler';
import { CustomThrottlerGuard } from './common/guards/custom-throttler.guard';
import { UserModule } from './user/user.module';
import { User } from './user/entities/user.entity';
import { AuthModule } from './auth/auth.module';
import { AcademicYear } from './academic-year/entities/academic-year.entity';
import { Subject } from './subject/entities/subject.entity';
import { Class } from './class/entities/class.entity';
import { ClassEnrollment } from './class-enrollment/entities/class-enrollment.entity';
import { Course } from './course/entities/course.entity';
import { CourseSchedule } from './course/entities/course-schedule.entity';
import { CourseSession } from './course/entities/course-session.entity';
import { SessionMaterial } from './course/entities/session-material.entity';
import { AcademicYearModule } from './academic-year/academic-year.module';
import { SubjectModule } from './subject/subject.module';
import { ClassModule } from './class/class.module';
import { ClassEnrollmentModule } from './class-enrollment/class-enrollment.module';
import { CourseModule } from './course/course.module';
import { TeacherModule } from './teacher/teacher.module';
import { StudentModule } from './student/student.module';
import { MaterialModule } from './material/material.module';
import { AttendanceModule } from './attendance/attendance.module';
import { Student } from './student/entities/student.entity';
import { Teacher } from './teacher/entities/teacher.entity';
import { Material } from './material/entities/material.entity';
import { MaterialDetail } from './material/entities/material-detail.entity';
import { StudentMaterialProgress } from './material/entities/student-material-progress.entity';
import { Assignment } from './assignment/entities/assignment.entity';
import { AssignmentSubmission } from './assignment/entities/assignment-submission.entity';
import { LiveCourseAttendance } from './attendance/entities/live-course-attendance.entity';
import { AssignmentModule } from './assignment/assignment.module';
import { SupervisionModule } from './supervision/supervision.module';
import { Supervision } from './supervision/entities/supervision.entity';
import { SupervisionResponse } from './supervision/entities/supervision-response.entity';
import { SupervisionFollowUp } from './supervision/entities/supervision-follow-up.entity';
import { SupervisionTemplate } from './supervision/entities/supervision-template.entity';
import { LessonPlan } from './supervision/entities/lesson-plan.entity';
import { SupervisionScore } from './supervision/entities/supervision-score.entity';
import { TeachingEvidence } from './supervision/entities/teaching-evidence.entity';
import { MultiTenantModule } from './multi-tenant/multi-tenant.module';
import { ConsoleModule } from './console/console.module';
import { Tenant, SuperAdmin, AuditLog } from './console/entities';
import { StorageModule } from './storage/storage.module';
import { BullModule } from '@nestjs/bullmq';
import { ExamModule } from './exam/exam.module';
import { QueueBoardModule } from './queue-board/queue-board.module';
import { Exam } from './exam/entities/exam.entity';
import { ExamGroup } from './exam/entities/exam-group.entity';
import { ExamQuestion } from './exam/entities/exam-question.entity';
import { ExamSession } from './exam/entities/exam-session.entity';
import { ExamResponse } from './exam/entities/exam-response.entity';
import { DashboardModule } from './dashboard/dashboard.module';
import { SchoolSetting } from './school-setting/entities/school-setting.entity';
import { SchoolSettingModule } from './school-setting/school-setting.module';
import { HealthModule } from './health/health.module';
import { StudentSemesterGrade } from './academic-year/entities/student-semester-grade.entity';
import { DeviceToken } from './notification/entities/device-token.entity';
import { Notification } from './notification/entities/notification.entity';
import { FirebaseModule } from './firebase/firebase.module';
import { NotificationModule } from './notification/notification.module';

/**
 * List of all central database entities
 * These entities exist in the central database for multi-tenant management
 */
export const CentralEntities = [Tenant, SuperAdmin, AuditLog];

/**
 * List of all tenant database entities
 * These entities exist in each tenant's isolated database
 */
export const TenantEntities = [
  User,
  AcademicYear,
  StudentSemesterGrade,
  Subject,
  Class,
  ClassEnrollment,
  Course,
  CourseSchedule,
  CourseSession,
  SessionMaterial,
  Student,
  Teacher,
  Material,
  MaterialDetail,
  StudentMaterialProgress,
  Assignment,
  AssignmentSubmission,
  LiveCourseAttendance,
  Supervision,
  SupervisionResponse,
  SupervisionFollowUp,
  SupervisionTemplate,
  LessonPlan,
  SupervisionScore,
  TeachingEvidence,
  Exam,
  ExamGroup,
  ExamQuestion,
  ExamSession,
  ExamResponse,
  SchoolSetting,
  DeviceToken,
  Notification,
];

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ScheduleModule.forRoot(),
    ThrottlerModule.forRoot([
      {
        name: 'short',
        ttl: 1000, // 1 second
        limit: 15, // Max 15 requests per second per user/IP
      },
      {
        name: 'medium',
        ttl: 10000, // 10 seconds
        limit: 60, // Max 60 requests per 10 seconds per user/IP
      },
      {
        name: 'long',
        ttl: 60000, // 1 minute
        limit: 250, // Max 250 requests per minute per user/IP
      },
    ]),
    BullModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        connection: {
          host: configService.get('REDIS_HOST', 'localhost'),
          port: configService.get('REDIS_PORT', 6379),
          password: configService.get('REDIS_PASSWORD'),
          db: configService.get('REDIS_DB', 0),
        },
      }),
      inject: [ConfigService],
    }),
    // Central database connection (default)
    // This is used for multi-tenant metadata (tenants, super admins, audit logs)
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DB_HOST'),
        port: +configService.get('DB_PORT'),
        username: configService.get('DB_USERNAME'),
        password: configService.get('DB_PASSWORD'),
        database: configService.get('DB_NAME'), // sivara_central
        entities: CentralEntities,
        synchronize: false,
        logging: configService.get('NODE_ENV') !== 'production',
      }),
      inject: [ConfigService],
    }),
    // Named 'central' connection for explicit central DB access
    TypeOrmModule.forRootAsync({
      name: 'central',
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host:
          configService.get('CENTRAL_DB_HOST') || configService.get('DB_HOST'),
        port: +(
          configService.get('CENTRAL_DB_PORT') || configService.get('DB_PORT')
        ),
        username:
          configService.get('CENTRAL_DB_USERNAME') ||
          configService.get('DB_USERNAME'),
        password:
          configService.get('CENTRAL_DB_PASSWORD') ||
          configService.get('DB_PASSWORD'),
        database: configService.get('CENTRAL_DB_NAME') || 'sivara_central',
        entities: CentralEntities,
        synchronize: false,
        logging: configService.get('NODE_ENV') !== 'production',
      }),
      inject: [ConfigService],
    }),
    MultiTenantModule,
    ConsoleModule,
    UserModule,
    AuthModule,
    StorageModule,

    // ============================================================================
    // MULTI-TENANT MIGRATION - MODULES DISABLED FOR SECURITY
    // ============================================================================
    // The following modules are DISABLED to prevent cross-tenant data leaks
    // during the migration to multi-tenant architecture.
    //
    // These modules currently use non-tenant-aware repositories and would allow
    // users to access data from other tenants. They will be re-enabled in phases
    // after migration to use @InjectTenantRepository and request-scoped services.
    //
    // Migration Status: Phase 1 - Security Lockdown (CRITICAL)
    // Date Disabled: 2024-01-17
    // ============================================================================

    AcademicYearModule,
    SubjectModule,

    ClassModule,
    // ✅ MIGRATED: 2024-01-17 - ClassEnrollmentModule migrated with tenant-aware repositories
    ClassEnrollmentModule,
    // ✅ MIGRATED: 2024-01-17 - MaterialModule migrated with tenant-aware repositories and file paths
    MaterialModule,

    CourseModule,
    // ✅ MIGRATED: 2024-01-17 - AssignmentModule migrated with tenant-aware repositories and file paths
    AssignmentModule,
    // ✅ MIGRATED: 2024-01-17 - AttendanceModule re-enabled with tenant support
    AttendanceModule,
    ExamModule,
    QueueBoardModule,

    SupervisionModule,
    // ✅ MIGRATED: 2024-01-17 - StudentModule re-enabled with tenant support
    StudentModule,
    // ✅ MIGRATED: 2024-01-17 - TeacherModule re-enabled with tenant support
    TeacherModule,
    DashboardModule,
    SchoolSettingModule,
    HealthModule,
    FirebaseModule,
    NotificationModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: CustomThrottlerGuard,
    },
  ],
})
export class AppModule {
  // Middleware is configured in AcademicYearModule.configure()
  // Removed duplicate registration from AppModule to avoid dependency injection issues
}

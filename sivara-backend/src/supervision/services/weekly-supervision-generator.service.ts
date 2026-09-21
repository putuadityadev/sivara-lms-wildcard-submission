import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import {
  Supervision,
  SupervisionStatus,
  SupervisionType,
} from '../entities/supervision.entity';
import {
  SupervisionTemplate,
  TemplateType,
} from '../entities/supervision-template.entity';
import { LessonPlan } from '../entities/lesson-plan.entity';
import { Course, CourseStatus } from '../../course/entities/course.entity';
import { AcademicYear } from '../../academic-year/entities/academic-year.entity';
import { Material } from '../../material/entities/material.entity';
import {
  LiveCourseAttendance,
  AttendanceStatus,
} from '../../attendance/entities/live-course-attendance.entity';
import { Assignment } from '../../assignment/entities/assignment.entity';
import { Tenant, TenantStatus } from '../../console/entities/tenant.entity';
import { Teacher } from '../../teacher/entities/teacher.entity';
import { TenantDatabaseService } from '../../multi-tenant/services/tenant-database.service';

/**
 * WeeklySupervisionGeneratorService
 *
 * This service automatically generates weekly supervision records for all active courses.
 * Runs every Friday at 23:00 to prepare supervisions for the next week.
 *
 * Features:
 * - Auto-creates supervision records for all active courses
 * - Performs auto-check for RPP, materials, attendance, and assignments
 * - Supports multi-tenant architecture
 * - Can be triggered manually via API for testing
 */
@Injectable()
export class WeeklySupervisionGeneratorService {
  private readonly logger = new Logger(WeeklySupervisionGeneratorService.name);

  constructor(
    @InjectRepository(Tenant, 'central')
    private readonly tenantRepository: Repository<Tenant>,
    private readonly tenantDatabaseService: TenantDatabaseService,
  ) {}

  /**
   * Cron job that runs every Friday at 23:00
   * Generates weekly supervision records for the next week
   */
  @Cron('0 23 * * 5') // Every Friday at 23:00
  async generateWeeklySupervisions(): Promise<void> {
    this.logger.log('Starting weekly supervision generation job...');

    try {
      // Get all active tenants
      const tenants = await this.tenantRepository.find({
        where: { status: TenantStatus.ACTIVE },
      });

      this.logger.log(`Found ${tenants.length} active tenants`);

      for (const tenant of tenants) {
        try {
          await this.generateSupervisionsForTenant(tenant.slug);
        } catch (error) {
          this.logger.error(
            `Error generating supervisions for tenant ${tenant.slug}:`,
            error,
          );
          // Continue with next tenant even if one fails
        }
      }

      this.logger.log('Weekly supervision generation job completed');
    } catch (error) {
      this.logger.error('Error in weekly supervision generation job:', error);
    }
  }

  /**
   * Generate supervisions for a specific tenant
   * Can be called manually for testing
   */
  async generateSupervisionsForTenant(tenantSlug: string): Promise<{
    created: number;
    skipped: number;
    errors: number;
  }> {
    this.logger.log(
      `[DEBUG] === START generateSupervisionsForTenant for: ${tenantSlug} ===`,
    );

    let created = 0;
    let skipped = 0;
    let errors = 0;

    try {
      // Get tenant info from central database
      this.logger.debug(
        `[DEBUG] Step 1: Fetching tenant from central database...`,
      );
      const tenant = await this.tenantRepository.findOne({
        where: { slug: tenantSlug },
      });

      if (!tenant) {
        throw new Error(`Tenant not found: ${tenantSlug}`);
      }
      this.logger.debug(
        `[DEBUG] Tenant found: ${JSON.stringify({ id: tenant.id, slug: tenant.slug, dbName: tenant.databaseName })}`,
      );

      // Build tenant context
      const tenantContext = {
        tenantId: tenant.id,
        slug: tenant.slug,
        databaseName: tenant.databaseName,
        databaseHost: tenant.databaseHost,
        databasePort: tenant.databasePort,
        isConsole: false,
        isExtranet: false,
      };
      this.logger.debug(
        `[DEBUG] Step 2: Tenant context built: ${JSON.stringify(tenantContext)}`,
      );

      // Get tenant data source
      this.logger.debug(`[DEBUG] Step 3: Getting tenant data source...`);
      const dataSource =
        await this.tenantDatabaseService.getDataSource(tenantContext);
      this.logger.debug(
        `[DEBUG] Data source obtained. Database: ${dataSource.options.database}`,
      );

      // Get repositories from tenant data source
      this.logger.debug(
        `[DEBUG] Step 4: Creating repositories from tenant data source...`,
      );
      const academicYearRepository = dataSource.getRepository(AcademicYear);
      const templateRepository = dataSource.getRepository(SupervisionTemplate);
      const courseRepository = dataSource.getRepository(Course);
      const supervisionRepository = dataSource.getRepository(Supervision);
      const lessonPlanRepository = dataSource.getRepository(LessonPlan);
      const materialRepository = dataSource.getRepository(Material);
      const attendanceRepository =
        dataSource.getRepository(LiveCourseAttendance);
      const assignmentRepository = dataSource.getRepository(Assignment);
      const teacherRepository = dataSource.getRepository(Teacher);
      this.logger.debug(`[DEBUG] All repositories created successfully`);

      // Get active academic year for this tenant
      this.logger.debug(`[DEBUG] Step 5: Fetching active academic year...`);
      const academicYear = await academicYearRepository.findOne({
        where: { is_active: true },
      });

      if (!academicYear) {
        this.logger.warn(
          `No active academic year found for tenant ${tenantSlug}`,
        );
        return { created, skipped, errors };
      }
      this.logger.debug(
        `[DEBUG] Active academic year found: ${JSON.stringify({ id: academicYear.id, name: academicYear.name })}`,
      );

      // Get default weekly monitoring template
      this.logger.debug(
        `[DEBUG] Step 6: Fetching weekly monitoring template...`,
      );
      this.logger.debug(
        `[DEBUG] Template query params: type=${TemplateType.WEEKLY_MONITORING}, isActive=true, academicYearId=${academicYear.id}`,
      );
      const template = await templateRepository.findOne({
        where: {
          type: TemplateType.WEEKLY_MONITORING,
          isActive: true,
          academicYearId: academicYear.id,
        },
        order: { createdAt: 'DESC' },
      });

      if (!template) {
        this.logger.warn(
          `No active weekly monitoring template found for tenant ${tenantSlug}`,
        );
        return { created, skipped, errors };
      }
      this.logger.debug(
        `[DEBUG] Template found: ${JSON.stringify({ id: template.id, name: template.name, type: template.type })}`,
      );

      // Get all active courses
      this.logger.debug(`[DEBUG] Step 7: Fetching active courses...`);
      const courses = await courseRepository.find({
        where: {
          is_active: true,
          status: CourseStatus.ACTIVE,
        },
        relations: ['teacher', 'subject', 'class'],
      });

      this.logger.log(
        `[DEBUG] Found ${courses.length} active courses for tenant ${tenantSlug}`,
      );
      if (courses.length > 0) {
        this.logger.debug(
          `[DEBUG] First course sample: ${JSON.stringify({ id: courses[0].id, name: courses[0].name, teacherId: courses[0].teacher_id })}`,
        );
      }

      // Calculate next week number
      const currentWeek = this.getCurrentWeekNumber(academicYear);
      const nextWeek = currentWeek + 1;
      this.logger.debug(
        `[DEBUG] Step 8: Week calculation - current: ${currentWeek}, next: ${nextWeek}`,
      );

      // Get next week date range
      const { weekStartDate, weekEndDate } = this.getNextWeekDateRange();
      this.logger.debug(
        `[DEBUG] Week date range: ${weekStartDate.toISOString()} to ${weekEndDate.toISOString()}`,
      );

      for (const course of courses) {
        try {
          this.logger.debug(
            `[DEBUG] === Processing course: ${course.id} (${course.name}) ===`,
          );

          // Skip if course has no teacher assigned
          if (!course.teacher_id) {
            this.logger.warn(
              `[DEBUG] Course ${course.name} has no teacher assigned, skipping...`,
            );
            skipped++;
            continue;
          }

          // Find the Teacher entity by user_id
          this.logger.debug(
            `[DEBUG] Finding teacher by user_id: ${course.teacher_id}`,
          );
          const teacher = await teacherRepository.findOne({
            where: { user_id: course.teacher_id },
          });

          if (!teacher) {
            this.logger.warn(
              `[DEBUG] No teacher record found for user_id ${course.teacher_id}, skipping course ${course.name}...`,
            );
            skipped++;
            continue;
          }
          this.logger.debug(`[DEBUG] Teacher found: ${teacher.id}`);

          // Check if supervision already exists for this course and week
          const existingSupervision = await supervisionRepository.findOne({
            where: {
              teacherId: teacher.id,
              courseId: course.id,
              academicYearId: academicYear.id,
              weekNumber: nextWeek,
            },
          });

          if (existingSupervision) {
            this.logger.debug(
              `[DEBUG] Supervision already exists for course ${course.name} week ${nextWeek}, skipping...`,
            );
            skipped++;
            continue;
          }

          this.logger.debug(
            `[DEBUG] No existing supervision found, performing auto-check...`,
          );
          // Perform auto-check
          const autoCheckData = await this.performAutoCheck(
            course.id,
            teacher.id,
            academicYear.id,
            weekStartDate,
            weekEndDate,
            lessonPlanRepository,
            materialRepository,
            attendanceRepository,
            assignmentRepository,
          );
          this.logger.debug(
            `[DEBUG] Auto-check completed: ${JSON.stringify(autoCheckData)}`,
          );

          // Create supervision record
          this.logger.debug(`[DEBUG] Creating supervision entity...`);
          this.logger.debug(
            `[DEBUG] Supervision type value: ${SupervisionType.WEEKLY_MONITORING}`,
          );
          this.logger.debug(
            `[DEBUG] Supervision status value: ${SupervisionStatus.SCHEDULED}`,
          );

          const supervision = supervisionRepository.create({
            title: `Supervisi Mingguan Minggu ke-${nextWeek} - ${course.subject?.name || 'Unknown'} ${course.class?.name || ''}`,
            description: `Supervisi mingguan otomatis untuk minggu ke-${nextWeek}`,
            type: SupervisionType.WEEKLY_MONITORING,
            status: SupervisionStatus.SCHEDULED,
            scheduledDate: weekStartDate,
            teacherId: teacher.id,
            academicYearId: academicYear.id,
            templateId: template.id,
            courseId: course.id,
            weekNumber: nextWeek,
            weekStartDate,
            weekEndDate,
            autoCheckData,
            // Principal will be set when they review the supervision
            // Note: principalId is omitted (not set to null or undefined) for auto-generated supervisions
          });

          this.logger.debug(
            `[DEBUG] Supervision entity created, attempting to save...`,
          );
          this.logger.debug(
            `[DEBUG] Supervision data: ${JSON.stringify({
              title: supervision.title,
              type: supervision.type,
              status: supervision.status,
              teacherId: supervision.teacherId,
              courseId: supervision.courseId,
              weekNumber: supervision.weekNumber,
            })}`,
          );

          await supervisionRepository.save(supervision);
          created++;

          this.logger.debug(
            `[DEBUG] ✓ Successfully created supervision for course ${course.name} week ${nextWeek}`,
          );
        } catch (error) {
          this.logger.error(
            `[DEBUG] ✗ Error creating supervision for course ${course.id}:`,
            error,
          );
          this.logger.error(`[DEBUG] Error stack: ${error.stack}`);
          errors++;
        }
      }

      this.logger.log(
        `[DEBUG] === SUMMARY for tenant ${tenantSlug}: ${created} created, ${skipped} skipped, ${errors} errors ===`,
      );
    } catch (error) {
      this.logger.error(
        `[DEBUG] ✗✗✗ FATAL ERROR in generateSupervisionsForTenant for ${tenantSlug}:`,
        error,
      );
      this.logger.error(`[DEBUG] Error stack: ${error.stack}`);
      throw error;
    }

    return { created, skipped, errors };
  }

  /**
   * Perform auto-check for a course
   */
  private async performAutoCheck(
    courseId: string,
    teacherId: string,
    academicYearId: string,
    weekStartDate: Date,
    weekEndDate: Date,
    lessonPlanRepository: Repository<LessonPlan>,
    materialRepository: Repository<Material>,
    attendanceRepository: Repository<LiveCourseAttendance>,
    assignmentRepository: Repository<Assignment>,
  ): Promise<any> {
    this.logger.debug(
      `[DEBUG] === Auto-check for course ${courseId}, teacher ${teacherId} ===`,
    );

    // Check if RPP exists
    const rppCount = await lessonPlanRepository.count({
      where: {
        teacherId,
        academicYearId,
      },
    });
    const has_rpp = rppCount > 0;
    this.logger.debug(
      `[DEBUG] RPP check: count=${rppCount}, has_rpp=${has_rpp}`,
    );

    // Check if materials exist (Material doesn't have course_id, only subject_id)
    // We'll check if teacher has any materials for this academic year
    const materialCount = await materialRepository.count({
      where: {
        academic_year_id: academicYearId,
      },
    });
    const has_material = materialCount > 0;
    this.logger.debug(
      `[DEBUG] Material check: count=${materialCount}, has_material=${has_material}`,
    );

    // Check if attendance has been filled via course_sessions
    const attendanceCount = await attendanceRepository
      .createQueryBuilder('a')
      .innerJoin('a.session', 'session')
      .where('session.course_id = :courseId', { courseId })
      .getCount();
    const has_attendance = attendanceCount > 0;
    this.logger.debug(
      `[DEBUG] Attendance check: count=${attendanceCount}, has_attendance=${has_attendance}`,
    );

    // Calculate attendance percentage (if any attendance records exist)
    let attendance_percentage = 0;
    if (attendanceCount > 0) {
      const totalAttendance = await attendanceRepository
        .createQueryBuilder('a')
        .innerJoin('a.session', 'session')
        .where('session.course_id = :courseId', { courseId })
        .andWhere('a.status = :status', { status: AttendanceStatus.PRESENT })
        .getCount();
      attendance_percentage = Math.round(
        (totalAttendance / attendanceCount) * 100,
      );
    }
    this.logger.debug(
      `[DEBUG] Attendance percentage: ${attendance_percentage}%`,
    );

    // Check if assignments exist (use query builder since there's no courseId column)
    const assignmentCount = await assignmentRepository
      .createQueryBuilder('assignment')
      .leftJoin('assignment.course', 'course')
      .where('course.id = :courseId', { courseId })
      .getCount();
    const has_assignment = assignmentCount > 0;
    this.logger.debug(
      `[DEBUG] Assignment check: count=${assignmentCount}, has_assignment=${has_assignment}`,
    );

    const result = {
      has_rpp,
      has_material,
      has_attendance,
      has_assignment,
      material_count: materialCount,
      attendance_percentage,
      assignment_count: assignmentCount,
    };

    this.logger.debug(`[DEBUG] Auto-check result: ${JSON.stringify(result)}`);
    return result;
  }

  /**
   * Get current week number based on academic year start date
   */
  private getCurrentWeekNumber(academicYear: AcademicYear): number {
    const now = new Date();
    const startDate = new Date(academicYear.start_date);
    const diffTime = Math.abs(now.getTime() - startDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.ceil(diffDays / 7);
  }

  /**
   * Get next week date range (Monday to Sunday)
   */
  private getNextWeekDateRange(): {
    weekStartDate: Date;
    weekEndDate: Date;
  } {
    const now = new Date();
    const dayOfWeek = now.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday

    // Calculate days until next Monday
    const daysUntilNextMonday = dayOfWeek === 0 ? 1 : 8 - dayOfWeek;

    const weekStartDate = new Date(now);
    weekStartDate.setDate(now.getDate() + daysUntilNextMonday);
    weekStartDate.setHours(0, 0, 0, 0);

    const weekEndDate = new Date(weekStartDate);
    weekEndDate.setDate(weekStartDate.getDate() + 6);
    weekEndDate.setHours(23, 59, 59, 999);

    return { weekStartDate, weekEndDate };
  }
}

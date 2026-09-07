import { Injectable, Logger, Scope } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, LessThanOrEqual, MoreThanOrEqual } from 'typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Course, CourseStatus } from './entities/course.entity';
import { InjectTenantRepository } from '../multi-tenant/decorators';

/**
 * LiveCourseService - Tenant-aware service
 *
 * Migration Status: ✅ COMPLETED
 * Migration Date: 2025-01-17
 * Phase: 4 (Complex Modules)
 *
 * This service uses tenant-scoped repositories to ensure data isolation.
 * All queries are automatically scoped to the current tenant's database.
 *
 * Dependencies: CourseModule
 * Dependents: AttendanceModule
 */
@Injectable({ scope: Scope.REQUEST })
export class LiveCourseService {
  private readonly logger = new Logger(LiveCourseService.name);

  constructor(
    @InjectTenantRepository(Course)
    private courseRepository: Repository<Course>,
  ) {}

  /**
   * Cron job that runs every minute to update live course status
   */
  @Cron(CronExpression.EVERY_MINUTE)
  async updateLiveCourseStatus(): Promise<void> {
    try {
      const now = new Date();
      this.logger.debug(`Updating live course status at ${now.toISOString()}`);

      // Get all active courses with time_start and time_end
      const allCourses = await this.courseRepository.find({
        where: {
          is_active: true,
          status: CourseStatus.ACTIVE,
        },
      });

      const coursesToMakeLive: string[] = [];
      const coursesToMakeNotLive: string[] = [];

      for (const course of allCourses) {
        const shouldBeLive = this.isCourseScheduledNow(course, now);

        this.logger.debug(
          `Course ${course.name} (${course.id}): schedule=${course.schedule}, time_start=${String(course.time_start)}, time_end=${String(course.time_end)}, is_live=${course.is_live}, shouldBeLive=${shouldBeLive}`,
        );

        if (shouldBeLive && !course.is_live) {
          coursesToMakeLive.push(course.id);
          this.logger.log(`Course ${course.name} should be set to live`);
        } else if (!shouldBeLive && course.is_live) {
          coursesToMakeNotLive.push(course.id);
          this.logger.log(`Course ${course.name} should be set to not live`);
        }
      }

      // Update courses to live status
      if (coursesToMakeLive.length > 0) {
        await this.courseRepository.update(coursesToMakeLive, {
          is_live: true,
        });
        this.logger.log(
          `Set ${coursesToMakeLive.length} courses to live status`,
        );
      }

      // Update courses to not live status
      if (coursesToMakeNotLive.length > 0) {
        await this.courseRepository.update(coursesToMakeNotLive, {
          is_live: false,
        });
        this.logger.log(
          `Set ${coursesToMakeNotLive.length} courses to not live status`,
        );
      }
    } catch (error) {
      this.logger.error('Error updating live course status:', error);
    }
  }

  /**
   * Check if a course should be live based on its schedule and current time
   */
  private isCourseScheduledNow(course: Course, now: Date): boolean {
    if (!course.schedule || !course.time_start || !course.time_end) {
      return false;
    }

    // Parse schedule to get the day (e.g., "Senin", "Selasa", etc.)
    const scheduleParts = course.schedule.split(' ');
    if (scheduleParts.length === 0) {
      return false;
    }

    const scheduleDay = scheduleParts[0].toLowerCase();
    const currentDay = this.getCurrentDayInIndonesian(now).toLowerCase();

    // Check if today matches the scheduled day
    if (scheduleDay !== currentDay) {
      return false;
    }

    // Parse TIME strings (format: "HH:MM:SS" or "HH:MM")
    const [startHour, startMin] = course.time_start.split(':').map(Number);
    const [endHour, endMin] = course.time_end.split(':').map(Number);

    // Create today's datetime objects for comparison
    const todayStart = new Date(now);
    todayStart.setHours(startHour, startMin, 0, 0);

    const todayEnd = new Date(now);
    todayEnd.setHours(endHour, endMin, 0, 0);

    // Check if current time is within the course time range
    return now >= todayStart && now <= todayEnd;
  }

  /**
   * Get current day in Indonesian
   */
  private getCurrentDayInIndonesian(date: Date): string {
    const days = [
      'minggu',
      'senin',
      'selasa',
      'rabu',
      'kamis',
      'jumat',
      'sabtu',
    ];
    return days[date.getDay()];
  }

  /**
   * Parse TIME string to minutes since midnight
   * @param timeString - TIME string in format "HH:MM:SS" or "HH:MM"
   * @returns Minutes since midnight
   */
  private parseTimeToMinutes(timeString: string): number {
    const [hour, minute] = timeString.split(':').map(Number);
    return hour * 60 + minute;
  }

  /**
   * Check if a course is upcoming (starts within next hour)
   */
  private isCourseUpcoming(course: Course, now: Date): boolean {
    if (!course.schedule || !course.time_start || !course.time_end) {
      return false;
    }

    // Parse schedule to get the day
    const scheduleParts = course.schedule.split(' ');
    if (scheduleParts.length === 0) {
      return false;
    }

    const scheduleDay = scheduleParts[0].toLowerCase();
    const currentDay = this.getCurrentDayInIndonesian(now).toLowerCase();

    // Only include courses scheduled for today
    if (scheduleDay !== currentDay) {
      return false;
    }

    // Get current time and course start time in minutes since midnight
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const startMinutes = this.parseTimeToMinutes(course.time_start);

    // Course is upcoming if it starts within the next hour and hasn't started yet
    return startMinutes > currentMinutes && startMinutes <= currentMinutes + 60;
  }

  /**
   * Get all currently live courses
   */
  async getLiveCourses(): Promise<Course[]> {
    return this.courseRepository.find({
      where: {
        is_live: true,
        is_active: true,
      },
      relations: ['academic_year', 'subject', 'class', 'teacher'],
      order: {
        time_start: 'ASC',
      },
    });
  }

  /**
   * Get live courses for a specific teacher
   */
  async getLiveCoursesForTeacher(teacherId: string): Promise<Course[]> {
    return this.courseRepository.find({
      where: {
        teacher_id: teacherId,
        is_live: true,
        is_active: true,
      },
      relations: ['academic_year', 'subject', 'class', 'teacher'],
      order: {
        time_start: 'ASC',
      },
    });
  }

  /**
   * Get live courses for a specific student (based on class enrollment)
   */
  async getLiveCoursesForStudent(studentId: string): Promise<Course[]> {
    // This will need to join with class_enrollments to get student's classes
    const query = this.courseRepository
      .createQueryBuilder('course')
      .leftJoinAndSelect('course.academic_year', 'academic_year')
      .leftJoinAndSelect('course.subject', 'subject')
      .leftJoinAndSelect('course.class', 'class')
      .leftJoinAndSelect('course.teacher', 'teacher')
      .leftJoin(
        'class_enrollments',
        'enrollment',
        'enrollment.class_id = course.class_id',
      )
      .where('course.is_live = :isLive', { isLive: true })
      .andWhere('course.is_active = :isActive', { isActive: true })
      .andWhere('enrollment.student_id = :studentId', { studentId })
      .andWhere('enrollment.status = :enrollmentStatus', {
        enrollmentStatus: 'active',
      })
      .orderBy('course.time_start', 'ASC');

    return query.getMany();
  }

  /**
   * Manually set a course as live (for testing or manual override)
   */
  async setCourseLive(courseId: string, isLive: boolean): Promise<void> {
    await this.courseRepository.update(courseId, { is_live: isLive });
    this.logger.log(`Manually set course ${courseId} live status to ${isLive}`);
  }

  /**
   * Check if a course is currently live
   */
  async isCourseCurrentlyLive(courseId: string): Promise<boolean> {
    const course = await this.courseRepository.findOne({
      where: { id: courseId },
      select: [
        'is_live',
        'time_start',
        'time_end',
        'schedule',
        'is_active',
        'status',
      ],
    });

    if (!course) {
      return false;
    }

    // Use the same logic as the cron job
    const now = new Date();
    return this.isCourseScheduledNow(course, now);
  }

  /**
   * Get upcoming live courses (starting within next hour)
   */
  async getUpcomingLiveCourses(): Promise<Course[]> {
    const now = new Date();

    // Get all active courses
    const allCourses = await this.courseRepository.find({
      where: {
        is_active: true,
        status: CourseStatus.ACTIVE,
      },
      relations: ['academic_year', 'subject', 'class', 'teacher'],
    });

    // Filter courses that are upcoming
    const upcomingCourses = allCourses.filter((course) =>
      this.isCourseUpcoming(course, now),
    );

    // Sort by start time (string comparison works for TIME format "HH:MM:SS")
    return upcomingCourses.sort((a, b) =>
      a.time_start.localeCompare(b.time_start),
    );
  }

  /**
   * Get upcoming live courses for a specific teacher (starting within next hour)
   */
  async getUpcomingLiveCoursesForTeacher(teacherId: string): Promise<Course[]> {
    const now = new Date();

    // Get all active courses for this teacher
    const allCourses = await this.courseRepository.find({
      where: {
        teacher_id: teacherId,
        is_active: true,
        status: CourseStatus.ACTIVE,
      },
      relations: ['academic_year', 'subject', 'class', 'teacher'],
    });

    // Filter courses that are upcoming
    const upcomingCourses = allCourses.filter((course) =>
      this.isCourseUpcoming(course, now),
    );

    // Sort by start time
    return upcomingCourses.sort((a, b) =>
      a.time_start.localeCompare(b.time_start),
    );
  }

  /**
   * Get upcoming live courses for a specific student (starting within next hour)
   */
  async getUpcomingLiveCoursesForStudent(studentId: string): Promise<Course[]> {
    const now = new Date();

    // Get all active courses for this student's enrolled classes
    const query = this.courseRepository
      .createQueryBuilder('course')
      .leftJoinAndSelect('course.academic_year', 'academic_year')
      .leftJoinAndSelect('course.subject', 'subject')
      .leftJoinAndSelect('course.class', 'class')
      .leftJoinAndSelect('course.teacher', 'teacher')
      .leftJoin(
        'class_enrollments',
        'enrollment',
        'enrollment.class_id = course.class_id',
      )
      .where('course.is_active = :isActive', { isActive: true })
      .andWhere('course.status = :status', { status: CourseStatus.ACTIVE })
      .andWhere('enrollment.student_id = :studentId', { studentId })
      .andWhere('enrollment.status = :enrollmentStatus', {
        enrollmentStatus: 'active',
      });

    const allCourses = await query.getMany();

    // Filter courses that are upcoming
    const upcomingCourses = allCourses.filter((course) =>
      this.isCourseUpcoming(course, now),
    );

    // Sort by start time
    return upcomingCourses.sort((a, b) =>
      a.time_start.localeCompare(b.time_start),
    );
  }

  /**
   * Get all courses scheduled for today for a specific student
   */
  async getTodayCoursesForStudent(studentId: string): Promise<Course[]> {
    const now = new Date();

    // Get all active courses for this student's enrolled classes
    const query = this.courseRepository
      .createQueryBuilder('course')
      .leftJoinAndSelect('course.academic_year', 'academic_year')
      .leftJoinAndSelect('course.subject', 'subject')
      .leftJoinAndSelect('course.class', 'class')
      .leftJoinAndSelect('course.teacher', 'teacher')
      .leftJoin(
        'class_enrollments',
        'enrollment',
        'enrollment.class_id = course.class_id',
      )
      .where('course.is_active = :isActive', { isActive: true })
      .andWhere('course.status = :status', { status: CourseStatus.ACTIVE })
      .andWhere('enrollment.student_id = :studentId', { studentId })
      .andWhere('enrollment.status = :enrollmentStatus', {
        enrollmentStatus: 'active',
      });

    const allCourses = await query.getMany();

    // Filter courses that are scheduled for today
    const todayCourses = allCourses.filter((course) => {
      if (!course.schedule || !course.time_start || !course.time_end) {
        return false;
      }

      // Parse schedule to get the day
      const scheduleParts = course.schedule.split(' ');
      if (scheduleParts.length === 0) {
        return false;
      }

      const scheduleDay = scheduleParts[0].toLowerCase();
      const currentDay = this.getCurrentDayInIndonesian(now).toLowerCase();

      // Only include courses scheduled for today
      return scheduleDay === currentDay;
    });

    // Sort by start time (string comparison works for TIME format)
    return todayCourses.sort((a, b) =>
      a.time_start.localeCompare(b.time_start),
    );
  }

  /**
   * Get ALL courses for a specific student (weekly schedule)
   */
  async getAllCoursesForStudent(studentId: string): Promise<Course[]> {
    // Get all active courses for this student's enrolled classes
    const courses = await this.courseRepository
      .createQueryBuilder('course')
      .leftJoinAndSelect('course.academic_year', 'academic_year')
      .leftJoinAndSelect('course.subject', 'subject')
      .leftJoinAndSelect('course.class', 'class')
      .leftJoinAndSelect('course.teacher', 'teacher')
      .leftJoin(
        'class_enrollments',
        'enrollment',
        'enrollment.class_id = course.class_id',
      )
      .where('course.is_active = :isActive', { isActive: true })
      .andWhere('course.status = :status', { status: CourseStatus.ACTIVE })
      .andWhere('enrollment.student_id = :studentId', { studentId })
      .andWhere('enrollment.status = :enrollmentStatus', {
        enrollmentStatus: 'active',
      })
      .orderBy('course.schedule', 'ASC')
      .addOrderBy('course.time_start', 'ASC')
      .getMany();

    return courses;
  }
}

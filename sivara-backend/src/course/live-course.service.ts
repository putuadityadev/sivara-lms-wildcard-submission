import { Injectable, Logger, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Course, CourseStatus } from './entities/course.entity';
import { DayOfWeek } from './entities/course-schedule.entity';
import { InjectTenantRepository } from '../multi-tenant/decorators';

const DAY_ENUMS = [
  DayOfWeek.SUNDAY,
  DayOfWeek.MONDAY,
  DayOfWeek.TUESDAY,
  DayOfWeek.WEDNESDAY,
  DayOfWeek.THURSDAY,
  DayOfWeek.FRIDAY,
  DayOfWeek.SATURDAY,
];

@Injectable({ scope: Scope.REQUEST })
export class LiveCourseService {
  private readonly logger = new Logger(LiveCourseService.name);

  constructor(
    @InjectTenantRepository(Course)
    private readonly courseRepository: Repository<Course>,
  ) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async updateLiveCourseStatus(): Promise<void> {
    try {
      const now = new Date();
      this.logger.debug(`Updating live course status at ${now.toISOString()}`);

      const allCourses = await this.courseRepository.find({
        where: {
          is_active: true,
          status: CourseStatus.ACTIVE,
        },
        relations: ['schedules'],
      });

      const coursesToMakeLive: string[] = [];
      const coursesToMakeNotLive: string[] = [];

      for (const course of allCourses) {
        const shouldBeLive = this.isCourseScheduledNow(course, now);
        const primarySchedule = course.schedules?.[0];

        this.logger.debug(
          `Course ${course.name} (${course.id}): schedule=${primarySchedule?.dayOfWeek} ${primarySchedule?.startTime}-${primarySchedule?.endTime}, is_live=${course.is_live}, shouldBeLive=${shouldBeLive}`,
        );

        if (shouldBeLive && !course.is_live) {
          coursesToMakeLive.push(course.id);
          this.logger.log(`Course ${course.name} should be set to live`);
        } else if (!shouldBeLive && course.is_live) {
          coursesToMakeNotLive.push(course.id);
          this.logger.log(`Course ${course.name} should be set to not live`);
        }
      }

      if (coursesToMakeLive.length > 0) {
        await this.courseRepository.update(coursesToMakeLive, {
          is_live: true,
        });
        this.logger.log(`Set ${coursesToMakeLive.length} courses to live status`);
      }

      if (coursesToMakeNotLive.length > 0) {
        await this.courseRepository.update(coursesToMakeNotLive, {
          is_live: false,
        });
        this.logger.log(`Set ${coursesToMakeNotLive.length} courses to not live status`);
      }
    } catch (error) {
      this.logger.error('Error updating live course status:', error);
    }
  }

  private isCourseScheduledNow(course: Course, now: Date): boolean {
    if (!course.schedules || course.schedules.length === 0) {
      return false;
    }

    const currentDayOfWeek = DAY_ENUMS[now.getDay()];
    const activeSchedule = course.schedules.find(
      (s) => s.dayOfWeek === currentDayOfWeek && s.isActive !== false,
    );

    if (!activeSchedule || !activeSchedule.startTime || !activeSchedule.endTime) {
      return false;
    }

    const [startHour, startMin] = activeSchedule.startTime.split(':').map(Number);
    const [endHour, endMin] = activeSchedule.endTime.split(':').map(Number);

    const todayStart = new Date(now);
    todayStart.setHours(startHour, startMin, 0, 0);

    const todayEnd = new Date(now);
    todayEnd.setHours(endHour, endMin, 0, 0);

    return now >= todayStart && now <= todayEnd;
  }

  private parseTimeToMinutes(timeStr: string): number {
    const [hour, minute] = timeStr.split(':').map(Number);
    return hour * 60 + minute;
  }

  private isCourseUpcoming(course: Course, now: Date): boolean {
    if (!course.schedules || course.schedules.length === 0) {
      return false;
    }

    const currentDayOfWeek = DAY_ENUMS[now.getDay()];
    const activeSchedule = course.schedules.find(
      (s) => s.dayOfWeek === currentDayOfWeek && s.isActive !== false,
    );

    if (!activeSchedule || !activeSchedule.startTime) {
      return false;
    }

    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const startMinutes = this.parseTimeToMinutes(activeSchedule.startTime);

    return startMinutes > currentMinutes && startMinutes <= currentMinutes + 60;
  }

  async getLiveCourses(): Promise<Course[]> {
    return this.courseRepository.find({
      where: {
        is_live: true,
        is_active: true,
      },
      relations: ['academic_year', 'subject', 'class', 'teacher', 'schedules'],
      order: {
        name: 'ASC',
      },
    });
  }

  async getLiveCoursesForTeacher(teacherId: string): Promise<Course[]> {
    return this.courseRepository.find({
      where: {
        teacher_id: teacherId,
        is_live: true,
        is_active: true,
      },
      relations: ['academic_year', 'subject', 'class', 'teacher', 'schedules'],
      order: {
        name: 'ASC',
      },
    });
  }

  async getLiveCoursesForStudent(studentId: string): Promise<Course[]> {
    const query = this.courseRepository
      .createQueryBuilder('course')
      .leftJoinAndSelect('course.academic_year', 'academic_year')
      .leftJoinAndSelect('course.subject', 'subject')
      .leftJoinAndSelect('course.class', 'class')
      .leftJoinAndSelect('course.teacher', 'teacher')
      .leftJoinAndSelect('course.schedules', 'schedules')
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
      .orderBy('course.name', 'ASC');

    return query.getMany();
  }

  async setCourseLive(courseId: string, isLive: boolean): Promise<void> {
    await this.courseRepository.update(courseId, { is_live: isLive });
    this.logger.log(`Manually set course ${courseId} live status to ${isLive}`);
  }

  async isCourseCurrentlyLive(courseId: string): Promise<boolean> {
    const course = await this.courseRepository.findOne({
      where: { id: courseId },
      relations: ['schedules'],
    });

    if (!course) {
      return false;
    }

    const now = new Date();
    return this.isCourseScheduledNow(course, now);
  }

  async getUpcomingLiveCourses(): Promise<Course[]> {
    const now = new Date();

    const allCourses = await this.courseRepository.find({
      where: {
        is_active: true,
        status: CourseStatus.ACTIVE,
      },
      relations: ['academic_year', 'subject', 'class', 'teacher', 'schedules'],
    });

    const upcomingCourses = allCourses.filter((course) =>
      this.isCourseUpcoming(course, now),
    );

    return upcomingCourses.sort((a, b) =>
      (a.schedules?.[0]?.startTime || '').localeCompare(
        b.schedules?.[0]?.startTime || '',
      ),
    );
  }

  async getUpcomingLiveCoursesForTeacher(teacherId: string): Promise<Course[]> {
    const now = new Date();

    const allCourses = await this.courseRepository.find({
      where: {
        teacher_id: teacherId,
        is_active: true,
        status: CourseStatus.ACTIVE,
      },
      relations: ['academic_year', 'subject', 'class', 'teacher', 'schedules'],
    });

    const upcomingCourses = allCourses.filter((course) =>
      this.isCourseUpcoming(course, now),
    );

    return upcomingCourses.sort((a, b) =>
      (a.schedules?.[0]?.startTime || '').localeCompare(
        b.schedules?.[0]?.startTime || '',
      ),
    );
  }

  async getUpcomingLiveCoursesForStudent(studentId: string): Promise<Course[]> {
    const now = new Date();

    const query = this.courseRepository
      .createQueryBuilder('course')
      .leftJoinAndSelect('course.academic_year', 'academic_year')
      .leftJoinAndSelect('course.subject', 'subject')
      .leftJoinAndSelect('course.class', 'class')
      .leftJoinAndSelect('course.teacher', 'teacher')
      .leftJoinAndSelect('course.schedules', 'schedules')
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

    const upcomingCourses = allCourses.filter((course) =>
      this.isCourseUpcoming(course, now),
    );

    return upcomingCourses.sort((a, b) =>
      (a.schedules?.[0]?.startTime || '').localeCompare(
        b.schedules?.[0]?.startTime || '',
      ),
    );
  }

  async getTodayCoursesForStudent(studentId: string): Promise<Course[]> {
    const now = new Date();
    const currentDayOfWeek = DAY_ENUMS[now.getDay()];

    const query = this.courseRepository
      .createQueryBuilder('course')
      .leftJoinAndSelect('course.academic_year', 'academic_year')
      .leftJoinAndSelect('course.subject', 'subject')
      .leftJoinAndSelect('course.class', 'class')
      .leftJoinAndSelect('course.teacher', 'teacher')
      .leftJoinAndSelect('course.schedules', 'schedules')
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

    const todayCourses = allCourses.filter((course) =>
      course.schedules?.some(
        (s) => s.dayOfWeek === currentDayOfWeek && s.isActive !== false,
      ),
    );

    return todayCourses.sort((a, b) =>
      (a.schedules?.[0]?.startTime || '').localeCompare(
        b.schedules?.[0]?.startTime || '',
      ),
    );
  }

  async getAllCoursesForStudent(studentId: string): Promise<Course[]> {
    const courses = await this.courseRepository
      .createQueryBuilder('course')
      .leftJoinAndSelect('course.academic_year', 'academic_year')
      .leftJoinAndSelect('course.subject', 'subject')
      .leftJoinAndSelect('course.class', 'class')
      .leftJoinAndSelect('course.teacher', 'teacher')
      .leftJoinAndSelect('course.schedules', 'schedules')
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
      .orderBy('course.name', 'ASC')
      .getMany();

    return courses;
  }
}

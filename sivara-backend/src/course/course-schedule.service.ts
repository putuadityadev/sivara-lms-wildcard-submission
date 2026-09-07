import {
  Injectable,
  NotFoundException,
  ConflictException,
  Scope,
  Logger,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { CourseSchedule, DayOfWeek } from './entities/course-schedule.entity';
import { Course } from './entities/course.entity';
import { CourseSession, SessionStatus } from './entities/course-session.entity';
import { ClassEnrollment } from '../class-enrollment/entities/class-enrollment.entity';
import { InjectTenantRepository } from '../multi-tenant/decorators';
import { CreateCourseScheduleDto } from './dto/create-course-schedule.dto';
import { UpdateCourseScheduleDto } from './dto/update-course-schedule.dto';
import {
  TodayScheduleResponseDto,
  TodaySessionItemDto,
} from './dto/today-schedule-response.dto';

const DAY_MAP: Record<number, DayOfWeek> = {
  0: DayOfWeek.SUNDAY,
  1: DayOfWeek.MONDAY,
  2: DayOfWeek.TUESDAY,
  3: DayOfWeek.WEDNESDAY,
  4: DayOfWeek.THURSDAY,
  5: DayOfWeek.FRIDAY,
  6: DayOfWeek.SATURDAY,
};

@Injectable({ scope: Scope.REQUEST })
export class CourseScheduleService {
  private readonly logger = new Logger(CourseScheduleService.name);

  constructor(
    @InjectTenantRepository(CourseSchedule)
    private readonly scheduleRepo: Repository<CourseSchedule>,
    @InjectTenantRepository(Course)
    private readonly courseRepo: Repository<Course>,
    @InjectTenantRepository(CourseSession)
    private readonly sessionRepo: Repository<CourseSession>,
    @InjectTenantRepository(ClassEnrollment)
    private readonly enrollmentRepo: Repository<ClassEnrollment>,
  ) {}

  async findByCourse(courseId: string): Promise<CourseSchedule[]> {
    return this.scheduleRepo.find({
      where: { courseId, isActive: true },
      order: { dayOfWeek: 'ASC', startTime: 'ASC' },
    });
  }

  async findOne(id: string): Promise<CourseSchedule> {
    const schedule = await this.scheduleRepo.findOne({
      where: { id },
      relations: ['course'],
    });
    if (!schedule) {
      throw new NotFoundException(`Schedule with ID "${id}" not found`);
    }
    return schedule;
  }

  async create(
    courseId: string,
    dto: CreateCourseScheduleDto,
  ): Promise<CourseSchedule> {
    const course = await this.courseRepo.findOne({ where: { id: courseId } });
    if (!course) {
      throw new NotFoundException(`Course with ID "${courseId}" not found`);
    }

    const existing = await this.scheduleRepo.findOne({
      where: { courseId, dayOfWeek: dto.dayOfWeek },
    });
    if (existing) {
      throw new ConflictException(
        `Schedule for course "${course.name}" on ${dto.dayOfWeek} already exists`,
      );
    }

    const schedule = this.scheduleRepo.create({
      ...dto,
      courseId,
    });

    return this.scheduleRepo.save(schedule);
  }

  async update(
    id: string,
    dto: UpdateCourseScheduleDto,
  ): Promise<CourseSchedule> {
    const schedule = await this.findOne(id);

    if (dto.dayOfWeek && dto.dayOfWeek !== schedule.dayOfWeek) {
      const conflict = await this.scheduleRepo.findOne({
        where: { courseId: schedule.courseId, dayOfWeek: dto.dayOfWeek },
      });
      if (conflict && conflict.id !== id) {
        throw new ConflictException(
          `Schedule for this course on ${dto.dayOfWeek} already exists`,
        );
      }
    }

    Object.assign(schedule, dto);
    return this.scheduleRepo.save(schedule);
  }

  async remove(id: string): Promise<{ success: boolean; id: string }> {
    const schedule = await this.findOne(id);
    await this.scheduleRepo.remove(schedule);
    return { success: true, id };
  }

  async getTodayScheduleForTeacher(
    teacherUserId: string,
    targetDateStr?: string,
  ): Promise<TodayScheduleResponseDto> {
    const targetDate = targetDateStr ? new Date(targetDateStr) : new Date();
    const dateFormatted = targetDate.toISOString().split('T')[0];
    const dayOfWeek = DAY_MAP[targetDate.getDay()];

    const schedules = await this.scheduleRepo
      .createQueryBuilder('cs')
      .innerJoinAndSelect('cs.course', 'c')
      .leftJoinAndSelect('c.class', 'cls')
      .leftJoinAndSelect('c.subject', 'sub')
      .where('c.teacher_id = :teacherUserId', { teacherUserId })
      .andWhere('c.is_active = true')
      .andWhere('cs.is_active = true')
      .andWhere('cs.day_of_week = :dayOfWeek', { dayOfWeek })
      .orderBy('cs.start_time', 'ASC')
      .getMany();

    const courseIds = schedules.map((s) => s.courseId);
    let sessionsToday: CourseSession[] = [];
    if (courseIds.length > 0) {
      sessionsToday = await this.sessionRepo
        .createQueryBuilder('s')
        .where('s.course_id IN (:...courseIds)', { courseIds })
        .andWhere('s.date = :dateFormatted', { dateFormatted })
        .getMany();
    }

    const sessionByCourse = new Map<string, CourseSession>();
    for (const s of sessionsToday) {
      sessionByCourse.set(s.courseId, s);
    }

    return this.buildTodaySchedule(
      dateFormatted,
      dayOfWeek,
      schedules,
      sessionByCourse,
    );
  }

  async getTodayScheduleForStudent(
    studentUserId: string,
    targetDateStr?: string,
  ): Promise<TodayScheduleResponseDto> {
    const targetDate = targetDateStr ? new Date(targetDateStr) : new Date();
    const dateFormatted = targetDate.toISOString().split('T')[0];
    const dayOfWeek = DAY_MAP[targetDate.getDay()];

    // Get student enrolled classes
    const enrollments = await this.enrollmentRepo.find({
      where: { student_id: studentUserId, status: 'active' as any },
    });
    const classIds = enrollments.map((e) => e.class_id);

    if (classIds.length === 0) {
      return {
        date: dateFormatted,
        dayOfWeek,
        currentSessions: [],
        upcomingSessions: [],
        completedSessions: [],
      };
    }

    const schedules = await this.scheduleRepo
      .createQueryBuilder('cs')
      .innerJoinAndSelect('cs.course', 'c')
      .leftJoinAndSelect('c.class', 'cls')
      .leftJoinAndSelect('c.subject', 'sub')
      .leftJoinAndSelect('c.teacher', 'teacher')
      .where('c.class_id IN (:...classIds)', { classIds })
      .andWhere('c.is_active = true')
      .andWhere('cs.is_active = true')
      .andWhere('cs.day_of_week = :dayOfWeek', { dayOfWeek })
      .orderBy('cs.start_time', 'ASC')
      .getMany();

    const courseIds = schedules.map((s) => s.courseId);
    let sessionsToday: CourseSession[] = [];
    if (courseIds.length > 0) {
      sessionsToday = await this.sessionRepo
        .createQueryBuilder('s')
        .where('s.course_id IN (:...courseIds)', { courseIds })
        .andWhere('s.date = :dateFormatted', { dateFormatted })
        .getMany();
    }

    const sessionByCourse = new Map<string, CourseSession>();
    for (const s of sessionsToday) {
      sessionByCourse.set(s.courseId, s);
    }

    return this.buildTodaySchedule(
      dateFormatted,
      dayOfWeek,
      schedules,
      sessionByCourse,
    );
  }

  async getWeeklyScheduleForTeacher(teacherUserId: string) {
    const schedules = await this.scheduleRepo
      .createQueryBuilder('cs')
      .innerJoinAndSelect('cs.course', 'c')
      .leftJoinAndSelect('c.class', 'cls')
      .leftJoinAndSelect('c.subject', 'sub')
      .where('c.teacher_id = :teacherUserId', { teacherUserId })
      .andWhere('c.is_active = true')
      .andWhere('cs.is_active = true')
      .orderBy('cs.day_of_week', 'ASC')
      .addOrderBy('cs.start_time', 'ASC')
      .getMany();

    return schedules;
  }

  async getWeeklyScheduleForStudent(studentUserId: string) {
    const enrollments = await this.enrollmentRepo.find({
      where: { student_id: studentUserId, status: 'active' as any },
    });
    const classIds = enrollments.map((e) => e.class_id);
    if (classIds.length === 0) return [];

    const schedules = await this.scheduleRepo
      .createQueryBuilder('cs')
      .innerJoinAndSelect('cs.course', 'c')
      .leftJoinAndSelect('c.class', 'cls')
      .leftJoinAndSelect('c.subject', 'sub')
      .leftJoinAndSelect('c.teacher', 'teacher')
      .where('c.class_id IN (:...classIds)', { classIds })
      .andWhere('c.is_active = true')
      .andWhere('cs.is_active = true')
      .orderBy('cs.day_of_week', 'ASC')
      .addOrderBy('cs.start_time', 'ASC')
      .getMany();

    return schedules;
  }

  private buildTodaySchedule(
    dateFormatted: string,
    dayOfWeek: DayOfWeek,
    schedules: CourseSchedule[],
    sessionByCourse: Map<string, CourseSession>,
  ): TodayScheduleResponseDto {
    const now = new Date();
    const nowMinutes = now.getHours() * 60 + now.getMinutes();

    const currentSessions: TodaySessionItemDto[] = [];
    const upcomingSessions: TodaySessionItemDto[] = [];
    const completedSessions: TodaySessionItemDto[] = [];

    for (const sch of schedules) {
      const course = sch.course;
      const session = sessionByCourse.get(sch.courseId);

      const [sH, sM] = sch.startTime.split(':').map(Number);
      const [eH, eM] = sch.endTime.split(':').map(Number);
      const startMin = sH * 60 + sM;
      const endMin = eH * 60 + eM;

      const isLive =
        session?.status === SessionStatus.IN_PROGRESS ||
        (nowMinutes >= startMin && nowMinutes <= endMin);

      const item: TodaySessionItemDto = {
        id: session?.id || sch.id,
        courseId: sch.courseId,
        courseName: course?.name || '',
        className: (course as any)?.class?.name || '',
        subjectName: (course as any)?.subject?.name || '',
        teacherName: (course as any)?.teacher?.fullName || undefined,
        timeStart: sch.startTime,
        timeEnd: sch.endTime,
        room: sch.room || (course as any)?.room || null,
        status:
          session?.status ||
          (isLive
            ? 'IN_PROGRESS'
            : nowMinutes > endMin
              ? 'COMPLETED'
              : 'PLANNED'),
        sessionNumber: session?.sessionNumber || null,
        sessionTitle: session?.title || null,
        isLive,
      };

      if (session?.status === SessionStatus.COMPLETED || nowMinutes > endMin) {
        completedSessions.push(item);
      } else if (isLive) {
        currentSessions.push(item);
      } else {
        upcomingSessions.push(item);
      }
    }

    return {
      date: dateFormatted,
      dayOfWeek,
      currentSessions,
      upcomingSessions,
      completedSessions,
    };
  }
}

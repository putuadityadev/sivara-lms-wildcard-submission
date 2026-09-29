import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  Scope,
  Logger,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { CourseSession, SessionStatus } from './entities/course-session.entity';
import { Course } from './entities/course.entity';
import { CourseSchedule, DayOfWeek } from './entities/course-schedule.entity';
import { SessionMaterial } from './entities/session-material.entity';
import { Material } from '../material/entities/material.entity';
import { AttendanceStatus } from '../attendance/entities/attendance.entity';
import { InjectTenantRepository } from '../multi-tenant/decorators';
import { CreateCourseSessionDto } from './dto/create-course-session.dto';
import { UpdateCourseSessionDto } from './dto/update-course-session.dto';
import { GenerateSessionsDto } from './dto/generate-sessions.dto';
import { CourseSessionResponseDto } from './dto/course-session-response.dto';

const DAY_TO_NUMBER: Record<DayOfWeek, number> = {
  [DayOfWeek.SUNDAY]: 0,
  [DayOfWeek.MONDAY]: 1,
  [DayOfWeek.TUESDAY]: 2,
  [DayOfWeek.WEDNESDAY]: 3,
  [DayOfWeek.THURSDAY]: 4,
  [DayOfWeek.FRIDAY]: 5,
  [DayOfWeek.SATURDAY]: 6,
};

@Injectable({ scope: Scope.REQUEST })
export class CourseSessionService {
  private readonly logger = new Logger(CourseSessionService.name);

  constructor(
    @InjectTenantRepository(CourseSession)
    private readonly sessionRepo: Repository<CourseSession>,
    @InjectTenantRepository(Course)
    private readonly courseRepo: Repository<Course>,
    @InjectTenantRepository(CourseSchedule)
    private readonly scheduleRepo: Repository<CourseSchedule>,
    @InjectTenantRepository(SessionMaterial)
    private readonly sessionMaterialRepo: Repository<SessionMaterial>,
    @InjectTenantRepository(Material)
    private readonly materialRepo: Repository<Material>,
  ) {}

  async findByCourse(courseId: string): Promise<CourseSessionResponseDto[]> {
    const sessions = await this.sessionRepo.find({
      where: { courseId },
      relations: [
        'sessionMaterials',
        'sessionMaterials.material',
        'sessionMaterials.material.materialDetails',
        'attendances',
      ],
      order: { sessionNumber: 'ASC' },
    });

    return sessions.map((s) => this.mapToResponseDto(s));
  }

  async findOne(id: string): Promise<CourseSessionResponseDto> {
    const session = await this.sessionRepo.findOne({
      where: { id },
      relations: [
        'course',
        'course.subject',
        'course.class',
        'course.teacher',
        'sessionMaterials',
        'sessionMaterials.material',
        'sessionMaterials.material.materialDetails',
        'attendances',
        'attendances.student',
      ],
    });
    if (!session) {
      throw new NotFoundException(`Course session with ID "${id}" not found`);
    }
    return this.mapToResponseDto(session);
  }

  async create(
    courseId: string,
    dto: CreateCourseSessionDto,
  ): Promise<CourseSessionResponseDto> {
    const course = await this.courseRepo.findOne({ where: { id: courseId } });
    if (!course) {
      throw new NotFoundException(`Course with ID "${courseId}" not found`);
    }

    const existing = await this.sessionRepo.findOne({
      where: { courseId, sessionNumber: dto.sessionNumber },
    });
    if (existing) {
      throw new ConflictException(
        `Session number ${dto.sessionNumber} already exists for course "${course.name}"`,
      );
    }

    const session = this.sessionRepo.create({
      sessionNumber: dto.sessionNumber,
      title: dto.title || `Pertemuan ${dto.sessionNumber}`,
      topic: dto.topic || null,
      description: dto.description || null,
      learningObjectives: dto.learningObjectives || null,
      date: dto.date,
      startTime: dto.startTime || null,
      endTime: dto.endTime || null,
      room: dto.room || null,
      status: dto.status || SessionStatus.PLANNED,
      courseId,
    });

    const saved = await this.sessionRepo.save(session);

    if (dto.materialIds && dto.materialIds.length > 0) {
      await this.syncSessionMaterials(saved.id, dto.materialIds);
    }

    return this.findOne(saved.id);
  }

  async update(
    id: string,
    dto: UpdateCourseSessionDto,
  ): Promise<CourseSessionResponseDto> {
    const session = await this.sessionRepo.findOne({ where: { id } });
    if (!session) {
      throw new NotFoundException(`Course session with ID "${id}" not found`);
    }

    if (dto.title !== undefined) session.title = dto.title;
    if (dto.topic !== undefined) session.topic = dto.topic;
    if (dto.description !== undefined) session.description = dto.description;
    if (dto.learningObjectives !== undefined)
      session.learningObjectives = dto.learningObjectives;
    if (dto.date !== undefined) session.date = dto.date;
    if (dto.startTime !== undefined) session.startTime = dto.startTime;
    if (dto.endTime !== undefined) session.endTime = dto.endTime;
    if (dto.room !== undefined) session.room = dto.room;
    if (dto.status !== undefined) {
      session.status = dto.status;
      if (dto.status === SessionStatus.COMPLETED && !session.completedAt) {
        session.completedAt = new Date();
      }
    }
    if (dto.journalNotes !== undefined)
      session.journalNotes = dto.journalNotes;
    if (dto.completedAt !== undefined) session.completedAt = dto.completedAt;

    await this.sessionRepo.save(session);

    if (dto.materialIds !== undefined) {
      await this.syncSessionMaterials(id, dto.materialIds);
    }

    return this.findOne(id);
  }

  async generateSessions(
    courseId: string,
    dto: GenerateSessionsDto,
  ): Promise<CourseSessionResponseDto[]> {
    const course = await this.courseRepo.findOne({
      where: { id: courseId },
      relations: ['academic_year'],
    });
    if (!course) {
      throw new NotFoundException(`Course with ID "${courseId}" not found`);
    }

    let schedules = await this.scheduleRepo.find({
      where: { courseId, isActive: true },
      order: { dayOfWeek: 'ASC', startTime: 'ASC' },
    });

    if (schedules.length === 0) {
      const defaultSchedule = this.scheduleRepo.create({
        courseId,
        dayOfWeek: DayOfWeek.MONDAY,
        startTime: '07:30:00',
        endTime: '09:00:00',
        room: course.room || 'Ruang Kelas',
        isActive: true,
      });
      await this.scheduleRepo.save(defaultSchedule);
      schedules = [defaultSchedule];
    }

    const totalToGenerate =
      dto.totalSessions || course.totalPlannedSessions || 14;
    const skipSet = new Set(dto.skipHolidays || []);

    const existingSessions = await this.sessionRepo.find({
      where: { courseId },
      order: { sessionNumber: 'ASC' },
    });

    const hasCompleted = existingSessions.some(
      (s) => s.status === SessionStatus.COMPLETED,
    );

    // If existing sessions are all PLANNED (none completed), clean slate replacement
    if (existingSessions.length > 0 && !hasCompleted) {
      await this.sessionRepo.delete({ courseId });
    } else if (existingSessions.length >= totalToGenerate) {
      return this.findByCourse(courseId);
    }

    const remainingToGenerate = hasCompleted
      ? totalToGenerate - existingSessions.length
      : totalToGenerate;

    if (remainingToGenerate <= 0) {
      return this.findByCourse(courseId);
    }

    let currentNumber = hasCompleted && existingSessions.length > 0
      ? existingSessions[existingSessions.length - 1].sessionNumber
      : 0;

    const scheduleDays = schedules.map((s) => ({
      dayNumber: DAY_TO_NUMBER[s.dayOfWeek],
      schedule: s,
    }));

    const sessionsToInsert: Partial<CourseSession>[] = [];
    let currentDate: Date;
    if (dto.startDate && typeof dto.startDate === 'string' && dto.startDate.includes('-')) {
      const [y, m, d] = dto.startDate.split('-').map(Number);
      currentDate = new Date(y, m - 1, d, 12, 0, 0);
    } else if (dto.startDate) {
      currentDate = new Date(dto.startDate);
    } else {
      const ayStart = course.academic_year?.start_date;
      if (ayStart) {
        const startStr = typeof ayStart === 'string' ? ayStart : new Date(ayStart).toISOString().split('T')[0];
        const [y, m, d] = startStr.split('-').map(Number);
        currentDate = new Date(y, m - 1, d, 12, 0, 0);
      } else {
        const now = new Date();
        currentDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0);
      }
    }

    // Limit iteration safety
    let maxDays = 365;
    while (sessionsToInsert.length < remainingToGenerate && maxDays > 0) {
      maxDays--;
      const dayOfWeek = currentDate.getDay();
      const year = currentDate.getFullYear();
      const month = String(currentDate.getMonth() + 1).padStart(2, '0');
      const day = String(currentDate.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;

      if (!skipSet.has(dateStr)) {
        const matchingSchedules = scheduleDays.filter(
          (sd) => sd.dayNumber === dayOfWeek,
        );
        for (const ms of matchingSchedules) {
          if (sessionsToInsert.length >= totalToGenerate) break;
          currentNumber++;
          sessionsToInsert.push({
            sessionNumber: currentNumber,
            title: `Pertemuan ${currentNumber}`,
            date: dateStr,
            startTime: ms.schedule.startTime,
            endTime: ms.schedule.endTime,
            room: ms.schedule.room || 'Kelas',
            status: SessionStatus.PLANNED,
            courseId,
          });
        }
      }

      currentDate.setDate(currentDate.getDate() + 1);
    }


    if (sessionsToInsert.length > 0) {
      await this.sessionRepo.save(sessionsToInsert);
    }

    return this.findByCourse(courseId);
  }

  async completeSession(
    id: string,
    journalNotes?: string,
  ): Promise<CourseSessionResponseDto> {
    return this.update(id, {
      status: SessionStatus.COMPLETED,
      completedAt: new Date(),
      journalNotes,
    });
  }

  async remove(id: string): Promise<{ success: boolean; id: string }> {
    const session = await this.sessionRepo.findOne({ where: { id } });
    if (!session) {
      throw new NotFoundException(`Course session with ID "${id}" not found`);
    }
    await this.sessionRepo.remove(session);
    return { success: true, id };
  }

  async addMaterialToSession(
    sessionId: string,
    materialId: string,
  ): Promise<CourseSessionResponseDto> {
    const session = await this.sessionRepo.findOne({ where: { id: sessionId } });
    if (!session) {
      throw new NotFoundException(`Session with ID "${sessionId}" not found`);
    }

    const existing = await this.sessionMaterialRepo.findOne({
      where: { sessionId, materialId },
    });
    if (!existing) {
      const count = await this.sessionMaterialRepo.count({
        where: { sessionId },
      });
      const entry = this.sessionMaterialRepo.create({
        sessionId,
        materialId,
        sortOrder: count,
      });
      await this.sessionMaterialRepo.save(entry);
    }
    return this.findOne(sessionId);
  }

  async removeMaterialFromSession(
    sessionId: string,
    materialId: string,
  ): Promise<CourseSessionResponseDto> {
    const session = await this.sessionRepo.findOne({ where: { id: sessionId } });
    if (!session) {
      throw new NotFoundException(`Session with ID "${sessionId}" not found`);
    }

    await this.sessionMaterialRepo.delete({ sessionId, materialId });
    return this.findOne(sessionId);
  }

  private async syncSessionMaterials(
    sessionId: string,
    materialIds: string[],
  ): Promise<void> {
    await this.sessionMaterialRepo.delete({ sessionId });
    if (materialIds.length === 0) return;

    const entries = materialIds.map((materialId, idx) =>
      this.sessionMaterialRepo.create({
        sessionId,
        materialId,
        sortOrder: idx,
      }),
    );
    await this.sessionMaterialRepo.save(entries);
  }

  private mapToResponseDto(session: CourseSession): CourseSessionResponseDto {
    let attendanceSummary: any = null;
    let attendanceCount = 0;

    if (session.attendances && session.attendances.length > 0) {
      attendanceCount = session.attendances.length;
      const hadir = session.attendances.filter(
        (a) =>
          a.status === AttendanceStatus.PRESENT ||
          a.status === AttendanceStatus.LATE,
      ).length;
      const izin = session.attendances.filter(
        (a) => a.status === AttendanceStatus.EXCUSED,
      ).length;
      const sakit = session.attendances.filter(
        (a) => a.status === AttendanceStatus.SICK,
      ).length;
      const alpa = session.attendances.filter(
        (a) => a.status === AttendanceStatus.ABSENT,
      ).length;

      attendanceSummary = {
        Hadir: hadir,
        Izin: izin,
        Sakit: sakit,
        Alpa: alpa,
        total: attendanceCount,
      };
    }

    return {
      id: session.id,
      sessionNumber: session.sessionNumber,
      title: session.title,
      topic: session.topic,
      description: session.description,
      learningObjectives: session.learningObjectives,
      date: session.date,
      startTime: session.startTime,
      endTime: session.endTime,
      room: session.room,
      status: session.status,
      journalNotes: session.journalNotes,
      completedAt: session.completedAt,
      courseId: session.courseId,
      course: session.course
        ? {
            id: session.course.id,
            name: session.course.name,
            class: session.course.class
              ? {
                  id: session.course.class.id,
                  name: session.course.class.name,
                  level: session.course.class.level,
                }
              : null,
            subject: session.course.subject
              ? {
                  id: session.course.subject.id,
                  name: session.course.subject.name,
                  code: session.course.subject.code,
                }
              : null,
            teacher: session.course.teacher
              ? {
                  id: session.course.teacher.id,
                  fullName: session.course.teacher.fullName,
                  email: session.course.teacher.email,
                  IDNumber: session.course.teacher.IDNumber,
                }
              : null,
          }
        : null,
      materials: (session.sessionMaterials || []).map((sm) => ({
        id: sm.id,
        materialId: sm.materialId,
        title: sm.material?.title || '',
        description: sm.material?.description || null,
        sortOrder: sm.sortOrder,
        details: (sm.material?.materialDetails || []).map((md) => ({
          id: md.id,
          contentType: md.content_type,
          title: md.title,
          description: md.description || null,
          filePath: md.file_path || null,
          externalUrl: md.external_url || null,
          youtubeUrl: md.youtube_url || null,
          youtubeVideoId: md.youtube_video_id || null,
          fileSize: md.file_size || null,
          fileType: md.file_type || null,
          downloadUrl: md.file_path
            ? `/api/material-details/${md.id}/download`
            : null,
        })),
      })),
      attendanceCount,
      attendanceSummary,
      attendances: (session.attendances || [])
        .map((a) => ({
          id: a.id,
          studentId: a.studentId,
          studentName: a.student?.fullName || 'Siswa',
          idNumber: a.student?.IDNumber || '-',
          avatarUrl: a.student?.avatarUrl || null,
          status: a.status,
          notes: a.notes,
          markedAt: a.markedAt,
        }))
        .sort((a, b) => a.studentName.localeCompare(b.studentName)),
      createdAt: session.createdAt,
      updatedAt: session.updatedAt,
    };
  }
}



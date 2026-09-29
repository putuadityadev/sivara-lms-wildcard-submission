import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  Scope,
  Logger,
} from '@nestjs/common';
import { Repository, DeepPartial } from 'typeorm';
import { Course } from './entities/course.entity';
import { CourseSchedule, DayOfWeek } from './entities/course-schedule.entity';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { CourseResponseDto } from './dto/course-response.dto';
import { CourseSessionService } from './course-session.service';
import { AcademicYear } from '../academic-year/entities/academic-year.entity';
import { Subject } from '../subject/entities/subject.entity';
import { Class } from '../class/entities/class.entity';
import { User, UserRole } from '../user/entities/user.entity';
import { ClassEnrollment, EnrollmentStatus } from '../class-enrollment/entities/class-enrollment.entity';
import {
  CourseWithStudentsResponseDto,
  EnrolledStudentDto,
} from './dto/course-with-students-response.dto';
import { InjectTenantRepository } from '../multi-tenant/decorators';
import { Assignment } from '../assignment/entities/assignment.entity';
import { AssignmentSubmission } from '../assignment/entities/assignment-submission.entity';
import { LiveCourseAttendance } from '../attendance/entities/live-course-attendance.entity';
import { Material } from '../material/entities/material.entity';

/**
 * CourseService - Tenant-aware service
 *
 * Migration Status: ✅ COMPLETED
 * Migration Date: 2025-01-17
 * Phase: 4 (Complex Modules)
 *
 * This service uses tenant-scoped repositories to ensure data isolation.
 * All queries are automatically scoped to the current tenant's database.
 *
 * Dependencies: AcademicYearModule, SubjectModule, ClassModule, UserModule, ClassEnrollmentModule
 * Dependents: AssignmentModule, AttendanceModule, MaterialModule
 */
@Injectable({ scope: Scope.REQUEST })
export class CourseService {
  private readonly logger = new Logger(CourseService.name);

  constructor(
    @InjectTenantRepository(Course)
    private readonly courseRepository: Repository<Course>,
    @InjectTenantRepository(AcademicYear)
    private readonly academicYearRepository: Repository<AcademicYear>,
    @InjectTenantRepository(Subject)
    private readonly subjectRepository: Repository<Subject>,
    @InjectTenantRepository(Class)
    private readonly classRepository: Repository<Class>,
    @InjectTenantRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectTenantRepository(ClassEnrollment)
    private readonly classEnrollmentRepository: Repository<ClassEnrollment>,
    @InjectTenantRepository(Assignment)
    private readonly assignmentRepository: Repository<Assignment>,
    @InjectTenantRepository(AssignmentSubmission)
    private readonly assignmentSubmissionRepository: Repository<AssignmentSubmission>,
    @InjectTenantRepository(LiveCourseAttendance)
    private readonly attendanceRepository: Repository<LiveCourseAttendance>,
    @InjectTenantRepository(Material)
    private readonly materialRepository: Repository<Material>,
    @InjectTenantRepository(CourseSchedule)
    private readonly scheduleRepository: Repository<CourseSchedule>,
    private readonly sessionService: CourseSessionService,
  ) {}

  async create(createCourseDto: CreateCourseDto): Promise<CourseResponseDto> {
    try {
      // Validate academic year exists
      const academicYear = await this.academicYearRepository.findOne({
        where: { id: createCourseDto.academic_year_id },
      });
      if (!academicYear) {
        throw new NotFoundException(
          `Academic year with ID '${createCourseDto.academic_year_id}' not found`,
        );
      }

      // Validate subject exists
      const subject = await this.subjectRepository.findOne({
        where: { id: createCourseDto.subject_id },
      });
      if (!subject) {
        throw new NotFoundException(
          `Subject with ID '${createCourseDto.subject_id}' not found`,
        );
      }

      // Validate class exists
      const classEntity = await this.classRepository.findOne({
        where: { id: createCourseDto.class_id },
      });
      if (!classEntity) {
        throw new NotFoundException(
          `Class with ID '${createCourseDto.class_id}' not found`,
        );
      }

      // Validate teacher exists and has teacher role (if teacher_id is provided)
      if (createCourseDto.teacher_id) {
        const teacher = await this.userRepository.findOne({
          where: { id: createCourseDto.teacher_id },
        });
        if (!teacher) {
          throw new NotFoundException(
            `Teacher with ID '${createCourseDto.teacher_id}' not found`,
          );
        }
        if (teacher.role !== UserRole.TEACHER) {
          throw new BadRequestException(
            'User must have teacher role to be assigned as course teacher',
          );
        }
      }

      // Check if course already exists for this combination
      const existingCourse = await this.courseRepository.findOne({
        where: {
          academic_year_id: createCourseDto.academic_year_id,
          subject_id: createCourseDto.subject_id,
          class_id: createCourseDto.class_id,
        },
      });
      if (existingCourse) {
        throw new ConflictException(
          'Course already exists for this academic year, subject, and class combination',
        );
      }

      // Check for schedule conflicts (same class, same day, overlapping time)
      if (
        createCourseDto.schedule &&
        createCourseDto.time_start &&
        createCourseDto.time_end
      ) {
        const conflictingCourses = await this.courseRepository.find({
          where: {
            academic_year_id: createCourseDto.academic_year_id,
            class_id: createCourseDto.class_id,
          },
          relations: ['subject', 'schedules'],
        });

        // Parse time strings to minutes for comparison
        const parseTimeToMinutes = (timeStr: string): number => {
          const [hours, minutes] = timeStr.split(':').map(Number);
          return hours * 60 + minutes;
        };

        const newStart = parseTimeToMinutes(createCourseDto.time_start);
        const newEnd = parseTimeToMinutes(createCourseDto.time_end);

        for (const conflictingCourse of conflictingCourses) {
          for (const sched of conflictingCourse.schedules || []) {
            if (!sched.isActive || !sched.startTime || !sched.endTime) continue;
            const existingStart = parseTimeToMinutes(sched.startTime);
            const existingEnd = parseTimeToMinutes(sched.endTime);

            // Check for time overlap
            if (newStart < existingEnd && newEnd > existingStart) {
              throw new ConflictException(
                `Schedule conflict detected: Class ${classEntity.name} already has ${conflictingCourse.subject?.name || 'a course'} on ${sched.dayOfWeek} from ${sched.startTime.substring(0, 5)} to ${sched.endTime.substring(0, 5)}`,
              );
            }
          }
        }
      }

      const { schedule, time_start, time_end, ...courseData } = createCourseDto as any;
      const course = this.courseRepository.create({
        ...courseData,
        is_active: createCourseDto.is_active ?? true,
      } as DeepPartial<Course>);

      const savedCourse = await this.courseRepository.save(course);
      await this.syncCourseScheduleRecord(savedCourse, createCourseDto);

      const reloadedCourse = await this.courseRepository.findOne({
        where: { id: savedCourse.id },
        relations: ['academic_year', 'subject', 'class', 'teacher', 'schedules'],
      });

      return new CourseResponseDto(reloadedCourse!);
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ConflictException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new BadRequestException('Failed to create course');
    }
  }

  async findAll(includeRelations = false): Promise<CourseResponseDto[]> {
    const relations = includeRelations
      ? ['academic_year', 'subject', 'class', 'teacher', 'schedules']
      : ['schedules'];
    const courses = await this.courseRepository.find({
      relations,
      order: { name: 'ASC' },
    });
    return courses.map((course) => new CourseResponseDto(course));
  }

  async findOne(
    id: string,
    includeRelations = false,
  ): Promise<CourseResponseDto> {
    const relations = includeRelations
      ? ['academic_year', 'subject', 'class', 'teacher', 'schedules']
      : ['schedules'];
    const course = await this.courseRepository.findOne({
      where: { id },
      relations,
    });

    if (!course) {
      throw new NotFoundException(`Course with ID '${id}' not found`);
    }

    return new CourseResponseDto(course);
  }

  async findByAcademicYear(
    academicYearId: string,
  ): Promise<CourseResponseDto[]> {
    const courses = await this.courseRepository.find({
      where: { academic_year_id: academicYearId },
      relations: ['subject', 'class', 'teacher', 'schedules'],
      order: { name: 'ASC' },
    });
    return courses.map((course) => new CourseResponseDto(course));
  }

  async findBySubject(subjectId: string): Promise<CourseResponseDto[]> {
    const courses = await this.courseRepository.find({
      where: { subject_id: subjectId },
      relations: ['academic_year', 'class', 'teacher', 'schedules'],
      order: { name: 'ASC' },
    });
    return courses.map((course) => new CourseResponseDto(course));
  }

  async findByClass(classId: string): Promise<CourseResponseDto[]> {
    const courses = await this.courseRepository.find({
      where: { class_id: classId },
      relations: ['academic_year', 'subject', 'teacher', 'schedules'],
      order: { name: 'ASC' },
    });
    return courses.map((course) => new CourseResponseDto(course));
  }

  async findByTeacher(teacherId: string): Promise<CourseResponseDto[]> {
    const courses = await this.courseRepository.find({
      where: { teacher_id: teacherId },
      relations: ['academic_year', 'subject', 'class', 'schedules'],
      order: { name: 'ASC' },
    });
    return courses.map((course) => new CourseResponseDto(course));
  }

  async findCoursesForStudent(studentId: string): Promise<CourseResponseDto[]> {
    // Get all courses for student's enrolled classes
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
      .andWhere('enrollment.student_id = :studentId', { studentId })
      .andWhere('enrollment.status = :enrollmentStatus', {
        enrollmentStatus: EnrollmentStatus.ACTIVE,
      })
      .orderBy('course.name', 'ASC')
      .getMany();

    return courses.map((course) => new CourseResponseDto(course));
  }

  async findCourseWithEnrolledStudents(
    id: string,
  ): Promise<CourseWithStudentsResponseDto> {
    const course = await this.courseRepository.findOne({
      where: { id },
      relations: ['academic_year', 'subject', 'class', 'teacher', 'schedules'],
    });

    if (!course) {
      throw new NotFoundException(`Course with ID '${id}' not found`);
    }

    const enrollments = await this.classEnrollmentRepository.find({
      where: { class_id: course.class_id, status: EnrollmentStatus.ACTIVE },
      relations: ['student'],
    });

    const enrolledStudents: EnrolledStudentDto[] = enrollments.map(
      (enrollment) => {
        const studentDto = new EnrolledStudentDto();
        studentDto.id = enrollment.student.id;
        studentDto.fullName = enrollment.student.fullName;
        studentDto.email = enrollment.student.email;
        studentDto.studentNumber = enrollment.student_number;
        return studentDto;
      },
    );

    const response = new CourseWithStudentsResponseDto(course);
    response.enrolled_students = enrolledStudents;

    return response;
  }

  async update(
    id: string,
    updateCourseDto: UpdateCourseDto,
  ): Promise<CourseResponseDto> {
    const course = await this.courseRepository.findOne({
      where: { id },
    });

    if (!course) {
      throw new NotFoundException(`Course with ID '${id}' not found`);
    }

    // Validate academic year if being updated
    if (updateCourseDto.academic_year_id) {
      const academicYear = await this.academicYearRepository.findOne({
        where: { id: updateCourseDto.academic_year_id },
      });
      if (!academicYear) {
        throw new NotFoundException(
          `Academic year with ID '${updateCourseDto.academic_year_id}' not found`,
        );
      }
    }

    // Validate subject if being updated
    if (updateCourseDto.subject_id) {
      const subject = await this.subjectRepository.findOne({
        where: { id: updateCourseDto.subject_id },
      });
      if (!subject) {
        throw new NotFoundException(
          `Subject with ID '${updateCourseDto.subject_id}' not found`,
        );
      }
    }

    // Validate class if being updated
    if (updateCourseDto.class_id) {
      const classEntity = await this.classRepository.findOne({
        where: { id: updateCourseDto.class_id },
      });
      if (!classEntity) {
        throw new NotFoundException(
          `Class with ID '${updateCourseDto.class_id}' not found`,
        );
      }
    }

    // Validate teacher if being updated
    if (updateCourseDto.teacher_id) {
      const teacher = await this.userRepository.findOne({
        where: { id: updateCourseDto.teacher_id },
      });
      if (!teacher) {
        throw new NotFoundException(
          `Teacher with ID '${updateCourseDto.teacher_id}' not found`,
        );
      }
      if (teacher.role !== UserRole.TEACHER) {
        throw new BadRequestException(
          'User must have teacher role to be assigned as course teacher',
        );
      }
    }

    // Check for unique constraint if key fields are being updated
    if (
      updateCourseDto.academic_year_id ||
      updateCourseDto.subject_id ||
      updateCourseDto.class_id
    ) {
      const academicYearId =
        updateCourseDto.academic_year_id || course.academic_year_id;
      const subjectId = updateCourseDto.subject_id || course.subject_id;
      const classId = updateCourseDto.class_id || course.class_id;

      const existingCourse = await this.courseRepository.findOne({
        where: {
          academic_year_id: academicYearId,
          subject_id: subjectId,
          class_id: classId,
        },
      });

      if (existingCourse && existingCourse.id !== id) {
        throw new ConflictException(
          'Course already exists for this academic year, subject, and class combination',
        );
      }
    }

    try {
      const { schedule, time_start, time_end, ...courseData } = updateCourseDto as any;
      if (Object.keys(courseData).length > 0) {
        await this.courseRepository.update(id, courseData);
      }
      const updatedCourse = await this.courseRepository.findOne({
        where: { id },
        relations: ['academic_year', 'subject', 'class', 'teacher', 'schedules'],
      });
      if (updatedCourse) {
        await this.syncCourseScheduleRecord(updatedCourse, updateCourseDto);
      }
      const finalCourse = await this.courseRepository.findOne({
        where: { id },
        relations: ['academic_year', 'subject', 'class', 'teacher', 'schedules'],
      });
      return new CourseResponseDto(finalCourse!);
    } catch {
      throw new BadRequestException('Failed to update course');
    }
  }

  async remove(id: string): Promise<void> {
    const course = await this.courseRepository.findOne({
      where: { id },
    });

    if (!course) {
      throw new NotFoundException(`Course with ID '${id}' not found`);
    }

    try {
      // Get all assignments for this course
      const assignments = await this.assignmentRepository.find({
        where: { course: { id } },
        select: ['id'],
      });

      const assignmentIds = assignments.map((a) => a.id);

      // Delete related records in correct order (cascade delete)
      // 1. Delete assignment submissions first
      if (assignmentIds.length > 0) {
        await this.assignmentSubmissionRepository
          .createQueryBuilder()
          .delete()
          .where('assignmentId IN (:...ids)', { ids: assignmentIds })
          .execute();
      }

      // 2. Delete assignments
      await this.assignmentRepository.delete({ course: { id } });

      // 3. Delete attendance records via sessions
      await this.attendanceRepository
        .createQueryBuilder()
        .delete()
        .where('session_id IN (SELECT id FROM course_sessions WHERE course_id = :id)', { id })
        .execute();

      // 4. Finally delete the course
      await this.courseRepository.delete(id);
    } catch (error) {
      throw new BadRequestException(
        `Failed to delete course: ${error.message}`,
      );
    }
  }

  async getDeleteImpact(id: string) {
    const course = await this.courseRepository.findOne({
      where: { id },
      relations: ['subject', 'class', 'academic_year'],
    });

    if (!course) {
      throw new NotFoundException(`Course with ID '${id}' not found`);
    }

    // Get assignments with their IDs
    const assignments = await this.assignmentRepository.find({
      where: { course: { id } },
      select: ['id', 'title', 'dueDate'],
      take: 5, // Only get first 5 for preview
    });

    const assignmentIds = assignments.map((a) => a.id);

    // Count assignment submissions
    let submissionsCount = 0;
    if (assignmentIds.length > 0) {
      submissionsCount = await this.assignmentSubmissionRepository
        .createQueryBuilder('submission')
        .where('submission.assignmentId IN (:...ids)', { ids: assignmentIds })
        .getCount();
    }

    // Count total assignments
    const assignmentsCount = await this.assignmentRepository.count({
      where: { course: { id } },
    });

    // Count attendance records via session relation
    const attendanceCount = await this.attendanceRepository
      .createQueryBuilder('a')
      .innerJoin('a.session', 'session')
      .where('session.course_id = :id', { id })
      .getCount();

    return {
      course: {
        id: course.id,
        name: course.name,
        subject: course.subject?.name,
        class: course.class?.name,
        academic_year: course.academic_year?.year,
      },
      impact: {
        assignments: {
          count: assignmentsCount,
          items: assignments.map((a) => ({
            id: a.id,
            title: a.title,
            dueDate: a.dueDate,
          })),
        },
        assignment_submissions: {
          count: submissionsCount,
        },
        attendance_records: {
          count: attendanceCount,
        },
      },
      warning:
        'Deleting this course will permanently remove all related data including assignments, submissions, and attendance records. This action cannot be undone.',
    };
  }

  async toggleActive(id: string): Promise<CourseResponseDto> {
    const course = await this.courseRepository.findOne({
      where: { id },
    });

    if (!course) {
      throw new NotFoundException(`Course with ID '${id}' not found`);
    }

    await this.courseRepository.update(id, {
      is_active: !course.is_active,
    });

    const updatedCourse = await this.courseRepository.findOne({
      where: { id },
    });
    return new CourseResponseDto(updatedCourse!);
  }

  async getCourseMaterials(courseId: string) {
    const course = await this.courseRepository.findOne({
      where: { id: courseId },
      relations: ['subject'],
    });

    if (!course) {
      throw new NotFoundException(`Course with ID '${courseId}' not found`);
    }

    const materials = await this.materialRepository
      .createQueryBuilder('m')
      .leftJoinAndSelect('m.creator', 'creator')
      .leftJoinAndSelect('m.subject', 'subject')
      .leftJoinAndSelect(
        'm.materialDetails',
        'details',
        'details.is_active = true',
      )
      .where('m.is_active = true')
      .andWhere(
        '(m.course_id = :courseId OR (m.subject_id = :subjectId AND m.course_id IS NULL))',
        { courseId, subjectId: course.subject_id },
      )
      .orderBy('m.created_at', 'DESC')
      .addOrderBy('details.order_index', 'ASC')
      .getMany();

    return materials;
  }

  async getCourseAssignments(courseId: string, sessionId?: string) {
    const where: any = { courseId };
    if (sessionId) where.sessionId = sessionId;
    return this.assignmentRepository.find({
      where,
      relations: ['session'],
      order: { dueDate: 'ASC' },
    });
  }

  private async syncCourseScheduleRecord(
    course: Course,
    dto: Partial<CreateCourseDto | UpdateCourseDto>,
  ): Promise<void> {
    const scheduleStr = dto.schedule;
    if (!scheduleStr) return;

    try {
      const match = scheduleStr
        .trim()
        .match(/^([A-Za-z]+)(?:\s*•\s*|\s+)?(\d{1,2}[:.]\d{2})?\s*[-–—]?\s*(\d{1,2}[:.]\d{2})?/);
      if (!match) return;

      const rawDay = match[1].toLowerCase();
      const dayMap: Record<string, DayOfWeek> = {
        senin: DayOfWeek.MONDAY,
        selasa: DayOfWeek.TUESDAY,
        rabu: DayOfWeek.WEDNESDAY,
        kamis: DayOfWeek.THURSDAY,
        jumat: DayOfWeek.FRIDAY,
        sabtu: DayOfWeek.SATURDAY,
        minggu: DayOfWeek.SUNDAY,
        monday: DayOfWeek.MONDAY,
        tuesday: DayOfWeek.TUESDAY,
        wednesday: DayOfWeek.WEDNESDAY,
        thursday: DayOfWeek.THURSDAY,
        friday: DayOfWeek.FRIDAY,
        saturday: DayOfWeek.SATURDAY,
        sunday: DayOfWeek.SUNDAY,
      };

      const dayOfWeek = dayMap[rawDay];
      if (!dayOfWeek) return;

      const formatTime = (t?: string) => {
        if (!t) return null;
        const clean = t.replace('.', ':');
        return clean.length === 5 ? `${clean}:00` : clean;
      };

      const primarySched = course.schedules?.[0];

      const startTime =
        formatTime(dto.time_start) ||
        (match[2] ? formatTime(match[2]) : null) ||
        (primarySched ? formatTime(primarySched.startTime) : null) ||
        '07:30:00';
      const endTime =
        formatTime(dto.time_end) ||
        (match[3] ? formatTime(match[3]) : null) ||
        (primarySched ? formatTime(primarySched.endTime) : null) ||
        '09:00:00';

      const existing = await this.scheduleRepository.findOne({
        where: { courseId: course.id },
      });

      if (existing) {
        existing.dayOfWeek = dayOfWeek;
        existing.startTime = startTime!;
        existing.endTime = endTime!;
        if (dto.room || course.room) existing.room = dto.room || course.room;
        await this.scheduleRepository.save(existing);
      } else {
        const newSched = this.scheduleRepository.create({
          courseId: course.id,
          dayOfWeek,
          startTime: startTime!,
          endTime: endTime!,
          room: dto.room || course.room || 'Ruang Kelas',
          isActive: true,
        });
        await this.scheduleRepository.save(newSched);
      }
    } catch {
      // Non-blocking sync
    }
  }

  async assignPlotting(dto: {
    academic_year_id: string;
    subject_id: string;
    class_id: string;
    teacher_id: string | null;
    day_of_week?: DayOfWeek | null;
    start_time?: string | null;
    end_time?: string | null;
    room?: string | null;
  }): Promise<CourseResponseDto> {
    let course = await this.courseRepository.findOne({
      where: {
        academic_year_id: dto.academic_year_id,
        subject_id: dto.subject_id,
        class_id: dto.class_id,
      },
      relations: ['schedules'],
    });

    if (course) {
      course.teacher_id = dto.teacher_id;
      if (dto.room !== undefined && dto.room !== null) {
        course.room = dto.room;
      }
      course.updated_at = new Date();
      course = await this.courseRepository.save(course);
    } else {
      const subject = await this.subjectRepository.findOneBy({
        id: dto.subject_id,
      });
      const classEntity = await this.classRepository.findOneBy({
        id: dto.class_id,
      });
      const courseName =
        `${subject?.name || 'Mapel'} ${classEntity?.name || ''}`.trim();

      course = this.courseRepository.create({
        name: courseName,
        academic_year_id: dto.academic_year_id,
        subject_id: dto.subject_id,
        class_id: dto.class_id,
        teacher_id: dto.teacher_id,
        room: dto.room || classEntity?.room || 'Ruang Kelas',
        is_active: true,
      });

      course = await this.courseRepository.save(course);
    }

    // Synchronize CourseSchedule if provided
    if (dto.day_of_week !== undefined) {
      if (dto.day_of_week) {
        const formatTime = (t?: string | null, fallback = '07:30:00') => {
          if (!t) return fallback;
          const clean = t.replace('.', ':');
          return clean.length === 5 ? `${clean}:00` : clean;
        };

        const startTime = formatTime(dto.start_time, '07:30:00');
        const endTime = formatTime(dto.end_time, '09:00:00');
        const scheduleRoom = dto.room || course.room || 'Ruang Kelas';

        const existingSchedule = await this.scheduleRepository.findOne({
          where: { courseId: course.id },
        });

        if (existingSchedule) {
          existingSchedule.dayOfWeek = dto.day_of_week;
          existingSchedule.startTime = startTime;
          existingSchedule.endTime = endTime;
          existingSchedule.room = scheduleRoom;
          existingSchedule.isActive = true;
          await this.scheduleRepository.save(existingSchedule);
        } else {
          const newSchedule = this.scheduleRepository.create({
            courseId: course.id,
            dayOfWeek: dto.day_of_week,
            startTime,
            endTime,
            room: scheduleRoom,
            isActive: true,
          });
          await this.scheduleRepository.save(newSchedule);
        }
      } else if (dto.day_of_week === null) {
        await this.scheduleRepository.delete({ courseId: course.id });
      }
    }

    const reloaded = await this.courseRepository.findOne({
      where: { id: course.id },
      relations: ['academic_year', 'subject', 'class', 'teacher', 'schedules'],
    });

    // Auto-generate 14 sessions if schedule is assigned and no sessions exist yet
    if (dto.day_of_week && dto.teacher_id) {
      try {
        const existingSessions = await this.sessionService.findByCourse(course.id);
        if (!existingSessions || existingSessions.length === 0) {
          const startDate = reloaded?.academic_year?.start_date
            ? String(reloaded.academic_year.start_date).split('T')[0]
            : undefined;
          await this.sessionService.generateSessions(course.id, {
            startDate,
            totalSessions: 14,
          });
        }
      } catch (err) {
        this.logger.warn(
          `Non-blocking auto session generation failed: ${(err as Error)?.message}`,
        );
      }
    }

    return new CourseResponseDto(reloaded!);
  }

  async batchAssignPlotting(dto: {
    academic_year_id: string;
    subject_id: string;
    class_ids: string[];
    teacher_id: string;
    day_of_week?: DayOfWeek | null;
    start_time?: string | null;
    end_time?: string | null;
    room?: string | null;
  }): Promise<CourseResponseDto[]> {
    const results: CourseResponseDto[] = [];
    for (const class_id of dto.class_ids) {
      const res = await this.assignPlotting({
        academic_year_id: dto.academic_year_id,
        subject_id: dto.subject_id,
        class_id,
        teacher_id: dto.teacher_id,
        day_of_week: dto.day_of_week,
        start_time: dto.start_time,
        end_time: dto.end_time,
        room: dto.room,
      });
      results.push(res);
    }
    return results;
  }
}


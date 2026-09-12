import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ConflictException,
  ForbiddenException,
  UnprocessableEntityException,
  Scope,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  LiveCourseAttendance,
  AttendanceStatus,
} from './entities/live-course-attendance.entity';
import { Course } from '../course/entities/course.entity';
import {
  CourseSession,
  SessionStatus,
} from '../course/entities/course-session.entity';
import {
  ClassEnrollment,
  EnrollmentStatus,
} from '../class-enrollment/entities/class-enrollment.entity';
import { LiveCourseService } from '../course/live-course.service';
import { InjectTenantRepository } from '../multi-tenant/decorators';
import { AcademicYearContextService } from '../academic-year/services/academic-year-context.service';
import { BulkMarkSessionAttendanceDto } from './dto/bulk-mark-session-attendance.dto';
import { CourseAttendanceSummaryDto } from './dto/attendance-summary.dto';

export interface AttendanceRecord {
  studentId: string;
  status: AttendanceStatus;
  notes?: string;
}

export interface BulkAttendanceDto {
  courseId: string;
  sessionDate: string; // YYYY-MM-DD format
  attendanceRecords: AttendanceRecord[];
}

/**
 * AttendanceService - Tenant-aware and Academic Year-scoped service
 *
 * Migration Status: ✅ COMPLETED
 * Migration Date: 2025-01-17
 * Phase: 4 (Complex Modules)
 *
 * Academic Year Scoping: ✅ COMPLETED
 * Scoping Date: 2025-01-25
 *
 * This service uses tenant-scoped repositories to ensure data isolation.
 * All queries are automatically scoped to the current tenant's database
 * and filtered by the current academic year context.
 *
 * Dependencies: CourseModule, ClassEnrollmentModule, AcademicYearModule
 * Dependents: None
 */
@Injectable({ scope: Scope.REQUEST })
export class AttendanceService {
  constructor(
    @InjectTenantRepository(LiveCourseAttendance)
    private attendanceRepository: Repository<LiveCourseAttendance>,
    @InjectTenantRepository(Course)
    private courseRepository: Repository<Course>,
    @InjectTenantRepository(ClassEnrollment)
    private classEnrollmentRepository: Repository<ClassEnrollment>,
    @InjectTenantRepository(CourseSession)
    private sessionRepo: Repository<CourseSession>,
    private liveCourseService: LiveCourseService,
  ) {}

  /**
   * Record attendance for all students in a live course session
   */
  async recordBulkAttendance(
    bulkAttendanceDto: BulkAttendanceDto,
    teacherId: string,
  ): Promise<LiveCourseAttendance[]> {
    const { courseId, sessionDate, attendanceRecords } = bulkAttendanceDto;

    // Get academic year from context
    const academicYearId = AcademicYearContextService.getAcademicYearId();

    // Validate course exists and is currently live
    const course = await this.courseRepository.findOne({
      where: { id: courseId },
      relations: ['class', 'schedules'],
    });

    if (!course) {
      throw new NotFoundException(`Course with ID ${courseId} not found`);
    }

    // Validate attendance academic year matches course academic year
    if (course.academic_year_id !== academicYearId) {
      throw new UnprocessableEntityException({
        message: `Cannot record attendance for courses from different academic years`,
        error: 'Academic Year Mismatch',
        statusCode: 422,
        details: {
          attendance_academic_year_id: academicYearId,
          course_academic_year_id: course.academic_year_id,
        },
      });
    }

    // Check if course is currently live
    const isLive = await this.liveCourseService.isCourseCurrentlyLive(courseId);
    if (!isLive) {
      throw new BadRequestException(
        'Attendance can only be recorded for live courses',
      );
    }

    // Check if teacher is authorized for this course
    if (course.teacher_id !== teacherId) {
      throw new BadRequestException(
        'You are not authorized to record attendance for this course',
      );
    }

    // Parse session date
    const sessionDateObj = new Date(sessionDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    sessionDateObj.setHours(0, 0, 0, 0);

    if (sessionDateObj.getTime() !== today.getTime()) {
      throw new BadRequestException(
        "Attendance can only be recorded for today's session",
      );
    }

    // Check if attendance has already been recorded for this session
    const existingAttendance = await this.attendanceRepository.findOne({
      where: {
        course_id: courseId,
        session_date: sessionDateObj,
        academic_year_id: academicYearId,
      },
    });

    if (existingAttendance) {
      throw new ConflictException(
        'Attendance has already been recorded for this session',
      );
    }

    // Get all enrolled students for this course's class
    const enrolledStudents = await this.classEnrollmentRepository.find({
      where: {
        class_id: course.class_id,
        status: EnrollmentStatus.ACTIVE,
      },
      relations: ['student'],
    });

    const enrolledStudentIds = enrolledStudents.map(
      (enrollment) => enrollment.student_id,
    );

    // Validate that all students in attendance records are enrolled
    const invalidStudents = attendanceRecords.filter(
      (record) => !enrolledStudentIds.includes(record.studentId),
    );

    if (invalidStudents.length > 0) {
      throw new BadRequestException(
        `Some students are not enrolled in this course: ${invalidStudents.map((s) => s.studentId).join(', ')}`,
      );
    }

    // Ensure all enrolled students have attendance records
    const recordedStudentIds = attendanceRecords.map(
      (record) => record.studentId,
    );
    const missingStudents = enrolledStudentIds.filter(
      (studentId) => !recordedStudentIds.includes(studentId),
    );

    if (missingStudents.length > 0) {
      // Add missing students as absent
      missingStudents.forEach((studentId) => {
        attendanceRecords.push({
          studentId,
          status: AttendanceStatus.ABSENT,
          notes: 'Auto-marked as absent',
        });
      });
    }

    // Create attendance records with academic_year_id
    const attendanceEntities: LiveCourseAttendance[] = [];
    const now = new Date();

    for (const record of attendanceRecords) {
      const attendance = new LiveCourseAttendance();
      attendance.course_id = courseId;
      attendance.student_id = record.studentId;
      attendance.academic_year_id = academicYearId; // Auto-inject academic year
      attendance.session_date = sessionDateObj;

      // Convert TIME string to TIMESTAMP for this session from primary schedule
      const primarySchedule = course.schedules?.[0];
      if (primarySchedule?.startTime) {
        const [hour, minute] = primarySchedule.startTime.split(':').map(Number);
        const sessionStart = new Date(sessionDateObj);
        sessionStart.setHours(hour, minute, 0, 0);
        attendance.session_start = sessionStart;
      } else {
        attendance.session_start = now;
      }

      if (primarySchedule?.endTime) {
        const [hour, minute] = primarySchedule.endTime.split(':').map(Number);
        const sessionEnd = new Date(sessionDateObj);
        sessionEnd.setHours(hour, minute, 0, 0);
        attendance.session_end = sessionEnd;
      } else {
        attendance.session_end = now;
      }

      attendance.status = record.status;
      attendance.notes = record.notes || null;
      attendance.marked_at = now;
      attendance.marked_by = teacherId;

      attendanceEntities.push(attendance);
    }

    // Save all attendance records in a transaction
    const savedAttendances =
      await this.attendanceRepository.save(attendanceEntities);

    return savedAttendances;
  }

  /**
   * Get attendance records for a specific course session
   */
  async getAttendanceBySession(
    courseId: string,
    sessionDate: string,
  ): Promise<LiveCourseAttendance[]> {
    // Get academic year from context
    const academicYearId = AcademicYearContextService.getAcademicYearId();

    const sessionDateObj = new Date(sessionDate);
    sessionDateObj.setHours(0, 0, 0, 0);

    return this.attendanceRepository.find({
      where: {
        course_id: courseId,
        session_date: sessionDateObj,
        academic_year_id: academicYearId,
      },
      relations: ['student', 'course', 'teacher'],
      order: {
        student: {
          fullName: 'ASC',
        },
      },
    });
  }

  /**
   * Get attendance records for a specific student
   */
  async getStudentAttendance(
    studentId: string,
    courseId?: string,
  ): Promise<LiveCourseAttendance[]> {
    // Get academic year from context
    const academicYearId = AcademicYearContextService.getAcademicYearId();

    const where: any = {
      student_id: studentId,
      academic_year_id: academicYearId,
    };
    if (courseId) {
      where.course_id = courseId;
    }

    return this.attendanceRepository.find({
      where,
      relations: ['course', 'course.subject', 'student', 'teacher'],
      order: {
        session_date: 'DESC',
      },
    });
  }

  /**
   * Get attendance summary for a course
   */
  async getLegacyCourseAttendanceSummary(courseId: string): Promise<any> {
    // Get academic year from context
    const academicYearId = AcademicYearContextService.getAcademicYearId();

    const attendanceRecords = await this.attendanceRepository.find({
      where: {
        course_id: courseId,
        academic_year_id: academicYearId,
      },
      relations: ['student'],
    });

    const summary = {
      totalSessions: 0,
      studentSummaries: new Map(),
    };

    // Get unique session dates
    const sessionDates = [
      ...new Set(
        attendanceRecords.map((record) => {
          // Handle both Date object and string types
          const dateStr =
            record.session_date instanceof Date
              ? record.session_date.toISOString().split('T')[0]
              : String(record.session_date).split('T')[0];
          return dateStr;
        }),
      ),
    ];

    summary.totalSessions = sessionDates.length;

    // Calculate attendance for each student
    attendanceRecords.forEach((record) => {
      const studentId = record.student_id;
      if (!summary.studentSummaries.has(studentId)) {
        summary.studentSummaries.set(studentId, {
          studentId,
          studentName: record.student?.fullName || 'Unknown',
          totalPresent: 0,
          totalAbsent: 0,
          attendanceRate: 0,
        });
      }

      const studentSummary = summary.studentSummaries.get(studentId);
      if (record.status === AttendanceStatus.PRESENT) {
        studentSummary.totalPresent++;
      } else {
        studentSummary.totalAbsent++;
      }
    });

    // Calculate attendance rates
    summary.studentSummaries.forEach((studentSummary) => {
      const totalSessions =
        studentSummary.totalPresent + studentSummary.totalAbsent;
      studentSummary.attendanceRate =
        totalSessions > 0
          ? (studentSummary.totalPresent / totalSessions) * 100
          : 0;
    });

    return {
      totalSessions: summary.totalSessions,
      students: Array.from(summary.studentSummaries.values()),
    };
  }

  /**
   * Get course attendance data with all students and their attendance records
   */
  async getCourseAttendanceData(courseId: string): Promise<any> {
    // Get academic year from context
    const academicYearId = AcademicYearContextService.getAcademicYearId();

    // Get course with class information
    const course = await this.courseRepository.findOne({
      where: { id: courseId },
      relations: ['class', 'subject', 'academic_year', 'teacher'],
    });

    if (!course) {
      throw new NotFoundException(`Course with ID ${courseId} not found`);
    }

    // Get all enrolled students for this course
    const enrolledStudents = await this.classEnrollmentRepository.find({
      where: {
        class_id: course.class_id,
        status: EnrollmentStatus.ACTIVE,
      },
      relations: ['student'],
    });

    // Get all attendance records for this course in the current academic year
    const attendanceRecords = await this.attendanceRepository.find({
      where: {
        course_id: courseId,
        academic_year_id: academicYearId,
      },
      relations: ['student'],
      order: { session_date: 'DESC' },
    });

    // Get unique session dates
    const sessionDates = [
      ...new Set(
        attendanceRecords.map((record) => {
          // Handle both Date object and string types
          const dateStr =
            record.session_date instanceof Date
              ? record.session_date.toISOString().split('T')[0]
              : String(record.session_date).split('T')[0];
          return dateStr;
        }),
      ),
    ];

    // Build student attendance data
    const studentsData = enrolledStudents
      .filter((enrollment) => enrollment.student) // Filter out enrollments without student data
      .map((enrollment) => {
        const studentAttendanceRecords = attendanceRecords.filter(
          (record) => record.student_id === enrollment.student_id,
        );

        const stats = {
          total_sessions: sessionDates.length,
          present_count: studentAttendanceRecords.filter(
            (r) => r.status === AttendanceStatus.PRESENT,
          ).length,
          absent_count: studentAttendanceRecords.filter(
            (r) => r.status === AttendanceStatus.ABSENT,
          ).length,
          late_count: 0, // Not implemented yet
          excused_count: 0, // Not implemented yet
          attendance_percentage: 0,
        };

        const totalRecorded = stats.present_count + stats.absent_count;
        stats.attendance_percentage =
          totalRecorded > 0 ? (stats.present_count / totalRecorded) * 100 : 0;

        const fullName = enrollment.student.fullName || '';
        const nameParts = fullName.split(' ');

        return {
          student: {
            id: enrollment.student_id,
            user: {
              first_name: nameParts[0] || '',
              last_name: nameParts.slice(1).join(' ') || '',
              email: enrollment.student.email || '',
              student_number: enrollment.student.IDNumber || '',
            },
          },
          attendance_records: studentAttendanceRecords.map((record) => ({
            id: record.id,
            student_id: record.student_id,
            course_id: record.course_id,
            live_course_id: record.course_id, // For compatibility
            status: record.status,
            notes: record.notes,
            marked_at: record.marked_at,
            marked_by: record.marked_by,
            created_at: record.created_at.toISOString(),
            updated_at: record.updated_at.toISOString(),
            session_date:
              record.session_date instanceof Date
                ? record.session_date.toISOString().split('T')[0]
                : String(record.session_date).split('T')[0],
            session_start: record.session_start?.toISOString(),
            session_end: record.session_end?.toISOString(),
          })),
          stats,
        };
      });

    return {
      course: {
        id: course.id,
        name: course.name,
        subject: {
          name: course.subject?.name || 'Unknown Subject',
        },
      },
      students: studentsData,
      total_sessions: sessionDates.length,
    };
  }

  /**
   * Check if attendance has been recorded for a specific session
   */
  async hasAttendanceBeenRecorded(
    courseId: string,
    sessionDate: string,
  ): Promise<boolean> {
    // Get academic year from context
    const academicYearId = AcademicYearContextService.getAcademicYearId();

    const sessionDateObj = new Date(sessionDate);
    sessionDateObj.setHours(0, 0, 0, 0);

    const count = await this.attendanceRepository.count({
      where: {
        course_id: courseId,
        session_date: sessionDateObj,
        academic_year_id: academicYearId,
      },
    });

    return count > 0;
  }

  /**
   * Update an attendance record
   */
  async updateAttendanceRecord(
    id: string,
    updateData: { status?: string; notes?: string },
  ): Promise<LiveCourseAttendance> {
    // Get academic year from context
    const academicYearId = AcademicYearContextService.getAcademicYearId();

    const attendance = await this.attendanceRepository.findOne({
      where: {
        id,
        academic_year_id: academicYearId,
      },
      relations: ['student'],
    });

    if (!attendance) {
      throw new NotFoundException('Attendance record not found');
    }

    // Update the fields
    if (updateData.status) {
      attendance.status = updateData.status as AttendanceStatus;
    }
    if (updateData.notes !== undefined) {
      attendance.notes = updateData.notes;
    }

    attendance.updated_at = new Date();

    return await this.attendanceRepository.save(attendance);
  }

  /**
   * Session-Bound: Record bulk attendance for a specific course session
   * Transactional & Batch-Optimized: Runs in a single atomic ACID transaction,
   * eliminating N+1 DB queries and preventing partial/corrupted states during network drops.
   */
  async recordSessionBulkAttendance(
    courseId: string,
    sessionId: string,
    teacherId: string,
    dto: BulkMarkSessionAttendanceDto,
  ): Promise<{ message: string; recordsUpdated: number }> {
    if (!dto.records || dto.records.length === 0) {
      throw new BadRequestException('Daftar data presensi siswa tidak boleh kosong.');
    }

    const session = await this.sessionRepo.findOne({
      where: { id: sessionId, courseId },
      relations: ['course'],
    });
    if (!session) {
      throw new NotFoundException(
        `Session with ID "${sessionId}" not found for course "${courseId}"`,
      );
    }

    const now = new Date();
    const sessionDate =
      typeof session.date === 'string'
        ? new Date(session.date)
        : session.date;

    // Execute within database transaction for atomic guarantees
    await this.attendanceRepository.manager.transaction(
      async (transactionalEntityManager) => {
        // Fetch all existing attendance records for this session in 1 query (resolving N+1)
        const existingAttendances = await transactionalEntityManager.find(
          LiveCourseAttendance,
          { where: { sessionId } },
        );

        const attendanceMap = new Map<string, LiveCourseAttendance>();
        for (const att of existingAttendances) {
          attendanceMap.set(att.studentId, att);
        }

        const entitiesToSave: LiveCourseAttendance[] = [];

        for (const record of dto.records) {
          let attendance = attendanceMap.get(record.studentId);

          if (!attendance) {
            attendance = transactionalEntityManager.create(
              LiveCourseAttendance,
              {
                sessionId,
                studentId: record.studentId,
                course_id: courseId,
                academic_year_id: session.course?.academic_year_id,
                session_date: sessionDate,
              },
            );
          }

          attendance.status = record.status;
          attendance.notes = record.notes || null;
          attendance.markedAt = now;
          attendance.markedBy = teacherId;

          entitiesToSave.push(attendance);
        }

        // Batch save in a single database round-trip
        if (entitiesToSave.length > 0) {
          await transactionalEntityManager.save(
            LiveCourseAttendance,
            entitiesToSave,
          );
        }

        // Atomically update session status to COMPLETED upon recording attendance
        if (session.status !== SessionStatus.COMPLETED) {
          session.status = SessionStatus.COMPLETED;
          session.completedAt = now;
          await transactionalEntityManager.save(CourseSession, session);
        }
      },
    );

    return {
      message: 'Attendance recorded successfully',
      recordsUpdated: dto.records.length,
    };
  }

  /**
   * Session-Bound: Get attendance for a specific course session
   * Alphabetically sorted and mapped to student details
   */
  async getSessionAttendance(courseId: string, sessionId: string) {
    const session = await this.sessionRepo.findOne({
      where: { id: sessionId, courseId },
      relations: ['course'],
    });
    if (!session) {
      throw new NotFoundException(
        `Session with ID "${sessionId}" not found for course "${courseId}"`,
      );
    }

    const enrollments = await this.classEnrollmentRepository.find({
      where: { class_id: session.course.class_id, status: EnrollmentStatus.ACTIVE },
      relations: ['student'],
      order: {
        student: {
          fullName: 'ASC',
        },
      },
    });

    const existingAttendances = await this.attendanceRepository.find({
      where: { sessionId },
      relations: ['student'],
    });

    const attendanceMap = new Map<string, LiveCourseAttendance>();
    for (const a of existingAttendances) {
      attendanceMap.set(a.studentId, a);
    }

    return enrollments.map((enr) => {
      const att = attendanceMap.get(enr.student_id);
      return {
        studentId: enr.student_id,
        studentName: enr.student?.fullName || '',
        idNumber: enr.student?.IDNumber || null,
        status: att ? att.status : null,
        notes: att?.notes || null,
        markedAt: att?.markedAt || null,
        markedBy: att?.markedBy || null,
        isMarked: !!att,
      };
    });
  }


  /**
   * Session-Bound: Get course attendance summary (rekap per siswa)
   */
  async getCourseAttendanceSummary(
    courseId: string,
  ): Promise<CourseAttendanceSummaryDto> {
    const course = await this.courseRepository.findOne({
      where: { id: courseId },
      relations: ['class'],
    });
    if (!course) {
      throw new NotFoundException(`Course with ID "${courseId}" not found`);
    }

    const sessions = await this.sessionRepo.find({
      where: { courseId },
    });
    const completedSessionsCount = sessions.filter(
      (s) => s.status === SessionStatus.COMPLETED,
    ).length;

    const enrollments = await this.classEnrollmentRepository.find({
      where: { class_id: course.class_id, status: EnrollmentStatus.ACTIVE },
      relations: ['student'],
    });

    const sessionIds = sessions.map((s) => s.id);
    let allAttendances: LiveCourseAttendance[] = [];
    if (sessionIds.length > 0) {
      allAttendances = await this.attendanceRepository
        .createQueryBuilder('a')
        .where('a.session_id IN (:...sessionIds)', { sessionIds })
        .getMany();
    }

    const students = enrollments.map((enr) => {
      const studentAtts = allAttendances.filter(
        (a) => a.studentId === enr.student_id,
      );
      let presentCount = 0;
      let absentCount = 0;
      let lateCount = 0;
      let excusedCount = 0;
      let sickCount = 0;

      for (const a of studentAtts) {
        if (a.status === AttendanceStatus.PRESENT) presentCount++;
        else if (a.status === AttendanceStatus.LATE) lateCount++;
        else if (a.status === AttendanceStatus.EXCUSED) excusedCount++;
        else if (a.status === AttendanceStatus.SICK) sickCount++;
        else absentCount++;
      }

      const totalMarked = studentAtts.length;
      const attendancePercentage =
        totalMarked > 0
          ? Math.round(((presentCount + lateCount) / totalMarked) * 1000) / 10
          : 0;

      return {
        studentId: enr.student_id,
        studentName: enr.student?.fullName || '',
        idNumber: enr.student?.IDNumber || null,
        presentCount,
        absentCount,
        lateCount,
        excusedCount,
        sickCount,
        attendancePercentage,
      };
    });

    return {
      courseId,
      courseName: course.name,
      totalPlannedSessions: course.totalPlannedSessions || 14,
      completedSessionsCount,
      students,
    };
  }

  /**
   * Get attendance history for a student
   */
  async getStudentAttendanceHistory(
    studentId: string,
    courseId?: string,
  ) {
    const qb = this.attendanceRepository
      .createQueryBuilder('a')
      .leftJoinAndSelect('a.session', 'session')
      .leftJoinAndSelect('a.course', 'course')
      .where('a.student_id = :studentId', { studentId });

    if (courseId) {
      qb.andWhere('(a.course_id = :courseId OR session.course_id = :courseId)', { courseId });
    }

    qb.orderBy('COALESCE(session.date, a.session_date)', 'DESC');

    return qb.getMany();
  }
}

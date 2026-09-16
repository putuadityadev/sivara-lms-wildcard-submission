import { Injectable, Scope, NotFoundException } from '@nestjs/common';
import { Repository, In, Between, MoreThanOrEqual } from 'typeorm';
import { InjectTenantRepository } from '../multi-tenant/decorators';
import { User, UserRole } from '../user/entities/user.entity';
import { Course } from '../course/entities/course.entity';
import { CourseSession, SessionStatus } from '../course/entities/course-session.entity';
import { CourseSchedule, DayOfWeek } from '../course/entities/course-schedule.entity';
import { Class } from '../class/entities/class.entity';
import { ClassEnrollment, EnrollmentStatus } from '../class-enrollment/entities/class-enrollment.entity';
import { Assignment } from '../assignment/entities/assignment.entity';
import { AssignmentSubmission, SubmissionStatus } from '../assignment/entities/assignment-submission.entity';
import { LiveCourseAttendance } from '../attendance/entities/live-course-attendance.entity';
import { Material } from '../material/entities/material.entity';
import { Exam, ExamStatus } from '../exam/entities/exam.entity';
import { ExamSession } from '../exam/entities/exam-session.entity';
import { Supervision, SupervisionStatus } from '../supervision/entities/supervision.entity';
import { LessonPlan } from '../supervision/entities/lesson-plan.entity';
import { AcademicYear } from '../academic-year/entities/academic-year.entity';
import { Subject } from '../subject/entities/subject.entity';
import { SchoolSetting } from '../school-setting/entities/school-setting.entity';

const DAY_MAP_INDO: Record<string, string> = {
  MONDAY: 'Senin',
  TUESDAY: 'Selasa',
  WEDNESDAY: 'Rabu',
  THURSDAY: 'Kamis',
  FRIDAY: 'Jumat',
  SATURDAY: 'Sabtu',
  SUNDAY: 'Minggu',
};

const DAY_ORDER: Record<string, number> = {
  MONDAY: 1,
  TUESDAY: 2,
  WEDNESDAY: 3,
  THURSDAY: 4,
  FRIDAY: 5,
  SATURDAY: 6,
  SUNDAY: 7,
};

@Injectable({ scope: Scope.REQUEST })
export class DashboardService {
  constructor(
    @InjectTenantRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectTenantRepository(Course)
    private readonly courseRepository: Repository<Course>,
    @InjectTenantRepository(CourseSession)
    private readonly sessionRepository: Repository<CourseSession>,
    @InjectTenantRepository(CourseSchedule)
    private readonly scheduleRepository: Repository<CourseSchedule>,
    @InjectTenantRepository(Class)
    private readonly classRepository: Repository<Class>,
    @InjectTenantRepository(ClassEnrollment)
    private readonly enrollmentRepository: Repository<ClassEnrollment>,
    @InjectTenantRepository(Assignment)
    private readonly assignmentRepository: Repository<Assignment>,
    @InjectTenantRepository(AssignmentSubmission)
    private readonly submissionRepository: Repository<AssignmentSubmission>,
    @InjectTenantRepository(LiveCourseAttendance)
    private readonly attendanceRepository: Repository<LiveCourseAttendance>,
    @InjectTenantRepository(Material)
    private readonly materialRepository: Repository<Material>,
    @InjectTenantRepository(Exam)
    private readonly examRepository: Repository<Exam>,
    @InjectTenantRepository(ExamSession)
    private readonly examSessionRepository: Repository<ExamSession>,
    @InjectTenantRepository(Supervision)
    private readonly supervisionRepository: Repository<Supervision>,
    @InjectTenantRepository(LessonPlan)
    private readonly lessonPlanRepository: Repository<LessonPlan>,
    @InjectTenantRepository(AcademicYear)
    private readonly academicYearRepository: Repository<AcademicYear>,
    @InjectTenantRepository(Subject)
    private readonly subjectRepository: Repository<Subject>,
    @InjectTenantRepository(SchoolSetting)
    private readonly schoolSettingRepository: Repository<SchoolSetting>,
  ) {}

  /**
   * Resilient timezone helper for Indonesian school schedules (defaults to Asia/Makassar - WITA).
   * Prevents UTC midnight skew where early morning accesses (00:00-08:00 WITA) mismatch today's day/date.
   */
  private getLocalDateInIndonesia(timeZone = 'Asia/Makassar'): {
    todayDay: DayOfWeek;
    todayStr: string;
    currentTimeStr: string;
  } {
    const now = new Date();
    const formatterDate = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    const todayStr = formatterDate.format(now);

    const formatterDay = new Intl.DateTimeFormat('en-US', {
      timeZone,
      weekday: 'long',
    });
    const dayName = formatterDay.format(now).toUpperCase();
    const todayDay = (DayOfWeek as any)[dayName] || DayOfWeek.MONDAY;

    const formatterTime = new Intl.DateTimeFormat('en-GB', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const currentTimeStr = formatterTime.format(now);

    return { todayDay, todayStr, currentTimeStr };
  }

  private getTodayDayOfWeek(): DayOfWeek {
    return this.getLocalDateInIndonesia().todayDay;
  }


  // ══════════════════════════════════════════════════════════════════════════════
  // 1. TEACHER DASHBOARD
  // ══════════════════════════════════════════════════════════════════════════════
  async getTeacherDashboard(userId: string) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['teacherProfile'],
    });
    if (!user) throw new NotFoundException('User not found');

    // Get all courses taught by this teacher
    const courses = await this.courseRepository.find({
      where: { teacher_id: userId, is_active: true },
      relations: ['subject', 'class', 'schedules'],
      order: { created_at: 'DESC' },
    });

    const courseIds = courses.map((c) => c.id);
    const classIds = [...new Set(courses.map((c) => c.class_id).filter(Boolean))];

    // Total unique students across all courses
    const totalStudents = classIds.length > 0
      ? await this.enrollmentRepository.count({
          where: { class_id: In(classIds), status: EnrollmentStatus.ACTIVE },
        })
      : 0;

    // Session statistics
    let plannedSessions = 0;
    let completedSessions = 0;
    if (courseIds.length > 0) {
      plannedSessions = await this.sessionRepository.count({
        where: { courseId: In(courseIds) },
      });
      completedSessions = await this.sessionRepository.count({
        where: { courseId: In(courseIds), status: SessionStatus.COMPLETED },
      });
    }
    const defaultPlanned = courses.length * 14;
    const effectivePlanned = plannedSessions > 0 ? plannedSessions : defaultPlanned;
    const sessionCompletionRate = effectivePlanned > 0
      ? Math.round((completedSessions / effectivePlanned) * 1000) / 10
      : 0;

    // Attendance stats
    let averageAttendanceRate = 100;
    if (courseIds.length > 0) {
      const attStats = await this.attendanceRepository
        .createQueryBuilder('a')
        .innerJoin('a.session', 's')
        .where('s.course_id IN (:...courseIds)', { courseIds })
        .select('COUNT(*)', 'total')
        .addSelect("SUM(CASE WHEN a.status IN ('PRESENT', 'LATE') THEN 1 ELSE 0 END)", 'present')
        .getRawOne();

      const total = parseInt(attStats?.total || '0', 10);
      const present = parseInt(attStats?.present || '0', 10);
      if (total > 0) {
        averageAttendanceRate = Math.round((present / total) * 1000) / 10;
      }
    }

    // Real Pending Grading: Check submissions that truly require teacher grading
    const gradingAgendas: any[] = [];
    let pendingGradingSubmissionsCount = 0;
    let assignmentsNeedingGrading = 0;

    if (courseIds.length > 0) {
      const activeAssignments = await this.assignmentRepository.find({
        where: { course: { id: In(courseIds) }, isActive: true },
        relations: ['course', 'course.class'],
        order: { dueDate: 'ASC' },
      });

      for (const asg of activeAssignments) {
        const pendingForThisAsg = await this.submissionRepository
          .createQueryBuilder('s')
          .where('s.assignment_id = :asgId', { asgId: asg.id })
          .andWhere("s.status::text IN ('submitted', 'late', 'resubmitted', 'SUBMITTED', 'LATE', 'RESUBMITTED')")
          .getCount();

        if (pendingForThisAsg > 0) {
          assignmentsNeedingGrading += 1;
          pendingGradingSubmissionsCount += pendingForThisAsg;
          const isLate = asg.dueDate && new Date(asg.dueDate) < new Date();
          const className = asg.course?.class?.name || 'Kelas';
          const subjectName = asg.course?.name || 'Mata Pelajaran';

          gradingAgendas.push({
            id: `grade-${asg.id}`,
            category: 'grade',
            categoryLabel: 'Penilaian',
            priority: isLate ? 'urgent' : 'normal',
            title: `Koreksi: ${asg.title}`,
            className: `${subjectName} (${className})`,
            classId: asg.course?.id || asg.courseId,
            assignmentId: asg.id,
            info: `${pendingForThisAsg} siswa telah mengumpulkan & menunggu dinilai.`,
            badge: isLate ? `${pendingForThisAsg} Lewat Batas` : `${pendingForThisAsg} Menunggu`,
            link: '/teacher/assignments',
            actionText: 'Beri Nilai',
            dueDate: asg.dueDate,
          });
        }
      }
    }

    // Total materials
    let totalMaterials = 0;
    if (courseIds.length > 0) {
      totalMaterials = await this.materialRepository.count({
        where: [{ course_id: In(courseIds) }, { created_by: userId }],
      });
    }

    // Today's schedule computed in school timezone (Asia/Makassar)
    const { todayDay, todayStr } = this.getLocalDateInIndonesia();

    const todaySchedules: any[] = [];
    for (const course of courses) {
      const matchingSchedule = course.schedules?.find((s) => s.dayOfWeek === todayDay && s.isActive !== false);
      if (matchingSchedule) {
        const todaySession = await this.sessionRepository.findOne({
          where: { courseId: course.id, date: todayStr as any },
        });

        todaySchedules.push({
          courseId: course.id,
          courseName: course.name,
          className: course.class?.name || 'Unknown Class',
          subjectName: course.subject?.name || 'Unknown Subject',
          schedule: {
            startTime: matchingSchedule.startTime?.substring(0, 5) || '08:00',
            endTime: matchingSchedule.endTime?.substring(0, 5) || '09:30',
            room: matchingSchedule.room || course.class?.name || 'R. Kelas',
          },
          currentSession: todaySession
            ? {
                id: todaySession.id,
                sessionNumber: todaySession.sessionNumber,
                title: todaySession.title || `Pertemuan ${todaySession.sessionNumber}`,
                status: todaySession.status,
              }
            : null,
          isLive: todaySession?.status === SessionStatus.IN_PROGRESS,
        });
      }
    }

    // Attendance Agendas: Today's scheduled sessions that need attendance recording
    const attendanceAgendas: any[] = [];
    for (const ts of todaySchedules) {
      let isAttendanceDone = false;
      if (ts.currentSession) {
        if (ts.currentSession.status === SessionStatus.COMPLETED) {
          isAttendanceDone = true;
        } else {
          const recordedCount = await this.attendanceRepository.count({
            where: { sessionId: ts.currentSession.id },
          });
          if (recordedCount > 0) {
            isAttendanceDone = true;
          }
        }
      }

      if (!isAttendanceDone) {
        attendanceAgendas.push({
          id: `att-${ts.courseId}-${todayStr}`,
          category: 'attendance',
          categoryLabel: 'Presensi KBM',
          priority: 'urgent',
          title: `Presensi KBM: ${ts.courseName}`,
          className: `${ts.className} • ${ts.schedule.startTime} - ${ts.schedule.endTime} WITA`,
          classId: ts.courseId,
          info: `Sesi KBM hari ini di ${ts.schedule.room}. Presensi siswa belum dicatat.`,
          badge: 'Hari Ini',
          link: '/teacher/attendance',
          actionText: 'Catat Presensi',
        });
      }
    }

    // Supervision Agendas: Check if there is an active scheduled supervision for this teacher
    const supervisionAgendas: any[] = [];
    try {
      const activeSupervision = await this.supervisionRepository.findOne({
        where: {
          teacher: { id: userId },
          status: In([SupervisionStatus.SCHEDULED, SupervisionStatus.IN_PROGRESS]),
        },
        order: { scheduledDate: 'ASC' },
      });

      if (activeSupervision) {
        supervisionAgendas.push({
          id: `sup-${activeSupervision.id}`,
          category: 'supervision',
          categoryLabel: 'Supervisi',
          priority: 'normal',
          title: activeSupervision.title || 'Supervisi Akademik Semester Ini',
          className: 'Supervisi Pembelajaran',
          classId: activeSupervision.courseId || 'supervision',
          info: 'Jadwal supervisi pembelajaran aktif. Pastikan Modul Ajar dan Rubrik Asesmen siap.',
          badge: 'Supervisi',
          link: '/teacher/classes',
          actionText: 'Cek Modul',
        });
      }
    } catch {
      // Non-blocking if supervision query encounters edge case
    }

    // Exam Agendas: Check if there are active exams with ungraded essay answers
    const examAgendas: any[] = [];
    try {
      if (courseIds.length > 0) {
        const publishedExams = await this.examRepository.find({
          where: [
            { created_by_id: userId, is_active: true },
            { course_id: In(courseIds), is_active: true },
          ],
          relations: ['subject'],
        });

        for (const exam of publishedExams) {
          const pendingEssays = await this.examSessionRepository
            .createQueryBuilder('es')
            .innerJoin('es.responses', 'er')
            .innerJoin('er.question', 'eq')
            .where('es.exam_id = :examId', { examId: exam.id })
            .andWhere("eq.type = 'ESSAY'")
            .andWhere('er.score IS NULL')
            .getCount();

          if (pendingEssays > 0) {
            examAgendas.push({
              id: `exam-${exam.id}`,
              category: 'exam',
              categoryLabel: 'Ujian / CBT',
              priority: 'urgent',
              title: `Koreksi Esai: ${exam.title}`,
              className: exam.subject?.name || 'Ujian CBT',
              classId: exam.course_id || 'cbt',
              examId: exam.id,
              info: `${pendingEssays} jawaban esai siswa menunggu penilaian manual.`,
              badge: `${pendingEssays} Esai`,
              link: '/teacher/exams',
              actionText: 'Koreksi Soal',
            });
          }
        }
      }
    } catch {
      // Non-blocking
    }

    // Combine all real actionable agendas
    const allAgendas = [
      ...attendanceAgendas,
      ...gradingAgendas,
      ...examAgendas,
      ...supervisionAgendas,
    ];

    // Recent / Weekly courses with schedules and progress
    const recentCourses: any[] = [];
    for (const course of courses) {
      const cSessionsTotal = await this.sessionRepository.count({ where: { courseId: course.id } });
      const cSessionsDone = await this.sessionRepository.count({
        where: { courseId: course.id, status: SessionStatus.COMPLETED },
      });

      const primarySchedule = course.schedules?.[0];
      const dayName = primarySchedule ? (DAY_MAP_INDO[primarySchedule.dayOfWeek] || primarySchedule.dayOfWeek) : '-';
      const dayOrderVal = primarySchedule ? (DAY_ORDER[primarySchedule.dayOfWeek] || 99) : 99;
      const timeStr = primarySchedule
        ? `${primarySchedule.startTime?.slice(0, 5)} - ${primarySchedule.endTime?.slice(0, 5)} WITA`
        : '07:30 - 09:00 WITA';
      const roomStr = primarySchedule?.room || course.room || 'Lapangan';

      recentCourses.push({
        id: course.id,
        name: course.name,
        subject: course.subject?.name || 'PJOK',
        class: course.class?.name || 'Unknown Class',
        day: dayName,
        time: timeStr,
        room: roomStr,
        dayOfWeek: primarySchedule?.dayOfWeek || null,
        dayOrder: dayOrderVal,
        sessionsCompleted: cSessionsDone,
        totalSessions: cSessionsTotal > 0 ? cSessionsTotal : 14,
        attendanceRate: averageAttendanceRate,
      });
    }

    // Sort weekly courses chronologically by day (Senin -> Jumat) then time
    recentCourses.sort((a, b) => a.dayOrder - b.dayOrder || a.time.localeCompare(b.time));

    // Fetch active academic year label dynamically
    const activeAcademicYear = await this.academicYearRepository.findOne({
      where: { is_active: true },
    });
    const academicYearLabel = activeAcademicYear
      ? `${activeAcademicYear.name} (${activeAcademicYear.semester})`
      : 'Semester Genap 2025/2026';

    return {
      teacher: {
        id: user.id,
        fullName: user.fullName,
        role: user.role,
        avatarUrl: user.avatarUrl,
        department: user.teacherProfile?.department || null,
        employeeNumber: user.teacherProfile?.employeeNumber || user.IDNumber || null,
      },
      academicYear: academicYearLabel,
      schoolName: 'SMP Negeri 6 Denpasar',
      stats: {
        totalCourses: courses.length,
        totalStudents,
        totalSessions: {
          planned: effectivePlanned,
          completed: completedSessions,
          completionRate: sessionCompletionRate,
        },
        averageAttendanceRate,
        pendingAssignments: assignmentsNeedingGrading,
        pendingGradingSubmissions: pendingGradingSubmissionsCount,
        totalMaterials,
      },
      todaySchedule: todaySchedules,
      recentCourses,
      agendas: allAgendas,
    };
  }


  // ══════════════════════════════════════════════════════════════════════════════
  // 2. STUDENT DASHBOARD
  // ══════════════════════════════════════════════════════════════════════════════
  async getStudentDashboard(userId: string) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['studentProfile'],
    });
    if (!user) throw new NotFoundException('Student not found');

    // Find student active enrollment
    const enrollment = await this.enrollmentRepository.findOne({
      where: { student_id: userId, status: EnrollmentStatus.ACTIVE },
      relations: ['class'],
    });

    const classId = enrollment?.class_id;
    let courses: Course[] = [];
    if (classId) {
      courses = await this.courseRepository.find({
        where: { class_id: classId, is_active: true },
        relations: ['subject', 'teacher', 'schedules'],
      });
    }

    const courseIds = courses.map((c) => c.id);

    // Attendance stats for student
    let attendanceRate = 100;
    if (courseIds.length > 0) {
      const studentAtt = await this.attendanceRepository
        .createQueryBuilder('a')
        .where('a.student_id = :userId', { userId })
        .select('COUNT(*)', 'total')
        .addSelect("SUM(CASE WHEN a.status IN ('PRESENT', 'LATE') THEN 1 ELSE 0 END)", 'present')
        .getRawOne();

      const total = parseInt(studentAtt?.total || '0', 10);
      const present = parseInt(studentAtt?.present || '0', 10);
      if (total > 0) {
        attendanceRate = Math.round((present / total) * 1000) / 10;
      }
    }

    // Pending assignments
    let pendingAssignments = 0;
    let upcomingDeadlines: any[] = [];
    if (courseIds.length > 0) {
      const now = new Date();
      const activeAssignments = await this.assignmentRepository.find({
        where: { course: { id: In(courseIds) }, isActive: true },
        relations: ['course'],
        order: { dueDate: 'ASC' },
      });

      const userSubmissions = await this.submissionRepository.find({
        where: { studentId: userId, assignmentId: In(activeAssignments.map((a) => a.id)) },
      });
      const subMap = new Map(userSubmissions.map((s) => [s.assignmentId, s]));

      for (const ass of activeAssignments) {
        const sub = subMap.get(ass.id);
        const isSubmitted = sub && sub.status !== 'not_submitted';
        if (!isSubmitted) {
          pendingAssignments++;
        }

        const due = new Date(ass.dueDate);
        const diffMs = due.getTime() - now.getTime();
        const daysRemaining = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));

        upcomingDeadlines.push({
          id: ass.id,
          title: ass.title,
          courseName: ass.course?.name || 'Course',
          dueDate: ass.dueDate,
          status: sub ? sub.status.toUpperCase() : 'NOT_SUBMITTED',
          daysRemaining,
        });
      }
    }

    // Upcoming exams
    let upcomingExams = 0;
    if (courseIds.length > 0) {
      const today = new Date();
      upcomingExams = await this.examRepository.count({
        where: {
          course_id: In(courseIds),
          status: ExamStatus.PUBLISHED,
          date: MoreThanOrEqual(today),
        },
      });
    }

    // Recent grades
    const recentSubmissions = await this.submissionRepository.find({
      where: { studentId: userId },
      relations: ['assignment', 'assignment.course'],
      order: { gradedAt: 'DESC', updatedAt: 'DESC' },
      take: 5,
    });

    let totalScore = 0;
    let gradedCount = 0;
    const recentGrades = recentSubmissions
      .filter((s) => s.score !== null && s.score !== undefined)
      .map((s) => {
        totalScore += Number(s.score);
        gradedCount++;
        return {
          assignmentTitle: s.assignment?.title || 'Tugas',
          courseName: s.assignment?.course?.name || 'Course',
          score: Number(s.score),
          maxScore: s.assignment?.maxScore || 100,
          gradedAt: s.gradedAt || s.updatedAt,
        };
      });

    const averageScore = gradedCount > 0 ? Math.round((totalScore / gradedCount) * 10) / 10 : null;

    // Today's schedule computed in school timezone (Asia/Makassar)
    const { todayDay, todayStr, currentTimeStr } = this.getLocalDateInIndonesia();
    const todaySchedule: any[] = [];
    for (const course of courses) {
      const matchingSchedule = course.schedules?.find((s) => s.dayOfWeek === todayDay && s.isActive !== false);
      if (matchingSchedule) {
        const todaySession = await this.sessionRepository.findOne({
          where: { courseId: course.id, date: todayStr as any },
        });

        const startTime = matchingSchedule.startTime?.substring(0, 5) || '07:30';
        const endTime = matchingSchedule.endTime?.substring(0, 5) || '09:00';
        const isTimeMatch = currentTimeStr >= startTime && currentTimeStr <= endTime;
        const isLive = todaySession?.status === SessionStatus.IN_PROGRESS || (isTimeMatch && todaySession?.status !== SessionStatus.COMPLETED);

        todaySchedule.push({
          courseId: course.id,
          courseName: course.name,
          subjectName: course.subject?.name || 'Mata Pelajaran',
          teacherName: course.teacher?.fullName || 'Guru Pengampu',
          topic: todaySession?.title || 'KBM Tatap Muka Kurikulum Merdeka',
          schedule: {
            startTime,
            endTime,
            room: matchingSchedule.room || enrollment?.class?.name || 'R. Kelas',
          },
          currentSession: todaySession
            ? {
                id: todaySession.id,
                sessionNumber: todaySession.sessionNumber,
                title: todaySession.title || `Pertemuan ${todaySession.sessionNumber}`,
                status: todaySession.status,
              }
            : null,
          isLive,
        });
      }
    }

    // Sort today's schedules chronologically by startTime
    todaySchedule.sort((a, b) => a.schedule.startTime.localeCompare(b.schedule.startTime));

    // Dynamic School Name and Academic Year
    let schoolName = 'SMP Negeri 6 Denpasar';
    try {
      const schoolSetting = await this.schoolSettingRepository.findOne({ where: {} });
      if (schoolSetting?.schoolName) {
        schoolName = schoolSetting.schoolName;
      }
    } catch {
      // Non-blocking
    }

    let academicYearLabel = 'Semester Genap 2025/2026';
    try {
      const activeAcademicYear = await this.academicYearRepository.findOne({
        where: { is_active: true },
      });
      if (activeAcademicYear) {
        academicYearLabel = `${activeAcademicYear.name} (${activeAcademicYear.semester})`;
      }
    } catch {
      // Non-blocking
    }

    return {
      student: {
        id: user.id,
        fullName: user.fullName,
        className: enrollment?.class?.name || 'Belum Terdaftar Kelas',
        studentNumber: user.IDNumber || '-',
        avatarUrl: user.avatarUrl || null,
      },
      schoolName,
      academicYear: academicYearLabel,
      stats: {
        totalCourses: courses.length,
        attendanceRate,
        pendingAssignments,
        upcomingExams,
        averageScore,
        gradedCount,
      },
      todaySchedule,
      upcomingDeadlines: upcomingDeadlines.slice(0, 5),
      recentGrades,
    };
  }

  // ══════════════════════════════════════════════════════════════════════════════
  // 3. PRINCIPAL DASHBOARD
  // ══════════════════════════════════════════════════════════════════════════════
  async getPrincipalDashboard() {
    // 1. Overview counts
    const totalTeachers = await this.userRepository.count({
      where: { role: UserRole.TEACHER, isActive: true },
    });
    const totalStudents = await this.userRepository.count({
      where: { role: UserRole.STUDENT, isActive: true },
    });
    const totalClasses = await this.classRepository.count({
      where: { is_active: true },
    });
    const totalCourses = await this.courseRepository.count({
      where: { is_active: true },
    });

    const activeAcademicYear = await this.academicYearRepository.findOne({
      where: { is_active: true },
    });

    // 2. KBM Progress
    const totalPlannedSessions = await this.sessionRepository.count();
    const completedSessions = await this.sessionRepository.count({
      where: { status: SessionStatus.COMPLETED },
    });
    const effectivePlanned = totalPlannedSessions > 0 ? totalPlannedSessions : totalCourses * 14;
    const completionRate = effectivePlanned > 0
      ? Math.round((completedSessions / effectivePlanned) * 1000) / 10
      : 0;

    // Overall attendance rate
    const attStats = await this.attendanceRepository
      .createQueryBuilder('a')
      .select('COUNT(*)', 'total')
      .addSelect("SUM(CASE WHEN a.status IN ('PRESENT', 'LATE') THEN 1 ELSE 0 END)", 'present')
      .getRawOne();
    const totalAtt = parseInt(attStats?.total || '0', 10);
    const presentAtt = parseInt(attStats?.present || '0', 10);
    const averageAttendanceRate = totalAtt > 0
      ? Math.round((presentAtt / totalAtt) * 1000) / 10
      : 95.0;

    // 3. Supervision summary (current week)
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);

    const completedThisWeek = await this.supervisionRepository.count({
      where: {
        status: SupervisionStatus.COMPLETED,
        completedDate: Between(startOfWeek, endOfWeek),
      },
    });

    const pendingReview = await this.supervisionRepository.count({
      where: {
        status: In([SupervisionStatus.SCHEDULED, SupervisionStatus.IN_PROGRESS]),
      },
    });

    // 4. Teacher Performance
    const teachers = await this.userRepository.find({
      where: { role: UserRole.TEACHER, isActive: true },
      take: 10,
    });

    const teacherPerformance: any[] = [];
    for (const teacher of teachers) {
      const tCourses = await this.courseRepository.find({
        where: { teacher_id: teacher.id, is_active: true },
      });
      const tCourseIds = tCourses.map((c) => c.id);

      let tSessionsDone = 0;
      if (tCourseIds.length > 0) {
        tSessionsDone = await this.sessionRepository.count({
          where: { courseId: In(tCourseIds), status: SessionStatus.COMPLETED },
        });
      }

      // Check lesson plans
      const rppCount = await this.lessonPlanRepository.count({
        where: { teacher_id: teacher.id },
      });

      teacherPerformance.push({
        teacherId: teacher.id,
        teacherName: teacher.fullName,
        coursesCount: tCourses.length,
        sessionsCompleted: tSessionsDone,
        attendanceRate: 95.0,
        supervisionScore: 90.0,
        rppStatus: rppCount > 0 ? 'VERIFIED' : 'PENDING',
      });
    }

    return {
      overview: {
        totalTeachers,
        totalStudents,
        totalClasses,
        totalCourses,
        activeAcademicYear: activeAcademicYear?.name || 'Tahun Ajaran Aktif',
      },
      kbmProgress: {
        totalPlannedSessions: effectivePlanned,
        completedSessions,
        completionRate,
        averageAttendanceRate,
      },
      supervision: {
        completedThisWeek,
        pendingReview,
        averageScore: 88.5,
      },
      teacherPerformance,
    };
  }

  async getAdminDashboard(userId: string) {
    const adminUser = await this.userRepository.findOneBy({ id: userId });

    const activeYear = await this.academicYearRepository.findOne({
      where: { is_active: true },
      order: { created_at: 'DESC' },
    });

    const schoolSettings = await this.schoolSettingRepository.find({
      order: { createdAt: 'ASC' },
      take: 1,
    });
    const school = schoolSettings[0] || null;

    const [classesList, totalClasses] =
      await this.classRepository.findAndCount({
        relations: ['homeroom_teacher'],
      });
    const classesWithoutHomeroom = classesList.filter(
      (c) => !c.homeroom_teacher_id,
    ).length;

    const totalStudents = await this.userRepository.count({
      where: { role: UserRole.STUDENT },
    });
    const totalTeachers = await this.userRepository.count({
      where: { role: UserRole.TEACHER },
    });
    const totalStaff = await this.userRepository.count({
      where: { role: UserRole.ADMIN },
    });

    const totalSubjects = await this.subjectRepository.count();

    const coursesQuery = activeYear ? { academic_year_id: activeYear.id } : {};
    const courses = await this.courseRepository.find({
      where: coursesQuery,
      relations: ['teacher', 'subject', 'class'],
      order: { updated_at: 'DESC' },
    });

    const expectedAllocations = totalClasses * totalSubjects;
    const totalAllocations =
      courses.length > 0
        ? Math.max(courses.length, expectedAllocations)
        : expectedAllocations;
    const mappedCourses = courses.filter((c) => Boolean(c.teacher_id));
    const mappedAllocations = mappedCourses.length;
    const percentAllocated =
      totalAllocations > 0
        ? Math.round((mappedAllocations / totalAllocations) * 100)
        : 0;

    const adminTodos: any[] = [];
    if (classesWithoutHomeroom > 0) {
      adminTodos.push({
        id: 'todo-homeroom',
        title: `Tetapkan Wali Kelas untuk ${classesWithoutHomeroom} Rombel`,
        description:
          'Terdapat rombel kelas yang belum memiliki guru wali kelas definitif.',
        category: 'academic',
        priority: 'high',
        dueDate: 'Segera',
        actionUrl: '/admin/classes',
        actionLabel: 'Atur Rombel',
        isCompleted: false,
      });
    }

    if (totalAllocations > mappedAllocations) {
      const unmapped = totalAllocations - mappedAllocations;
      adminTodos.push({
        id: 'todo-courses',
        title: `Lengkapi plotting guru KBM (${unmapped} alokasi kosong)`,
        description:
          'Terdapat mata pelajaran pada rombel yang belum memiliki guru pengampu terdaftar.',
        category: 'academic',
        priority: 'high',
        dueDate: '10 Sep 2026',
        actionUrl: '/admin/academic',
        actionLabel: 'Buka Matriks',
        isCompleted: false,
      });
    }

    if (!activeYear) {
      adminTodos.push({
        id: 'todo-academic-year',
        title: 'Aktifkan Tahun Ajaran Berjalan',
        description:
          'Belum ada tahun ajaran berstatus aktif di dalam sistem akademik.',
        category: 'academic',
        priority: 'high',
        dueDate: 'Segera',
        actionUrl: '/admin/academic',
        actionLabel: 'Set Periode',
        isCompleted: false,
      });
    }

    if (!school || !school.npsn) {
      adminTodos.push({
        id: 'todo-settings',
        title: 'Lengkapi identitas pokok & NPSN sekolah',
        description:
          'Nomor Pokok Sekolah Nasional dan alamat korespondensi belum dilengkapi.',
        category: 'settings',
        priority: 'medium',
        dueDate: '15 Sep 2026',
        actionUrl: '/admin/settings',
        actionLabel: 'Pengaturan',
        isCompleted: false,
      });
    }

    const recentActivities = courses.slice(0, 5).map((c) => ({
      id: c.id,
      title: c.teacher ? 'Penugasan Guru Tersimpan' : 'Alokasi Mata Pelajaran',
      description: c.teacher
        ? `${c.teacher.fullName} ditugaskan pada ${c.name || 'Mata Pelajaran'}.`
        : `Mata pelajaran ${c.name || ''} terdaftar di rombel.`,
      time: new Date(c.updated_at || c.created_at).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }),
      type: 'academic',
    }));

    return {
      admin: {
        name: adminUser?.fullName || 'Administrator',
        role: 'Administrator Sekolah / Tata Usaha',
        school: school?.schoolName || 'SMP Negeri 6 Denpasar',
        npsn: school?.npsn || '50103456',
        activePeriod: activeYear
          ? `${activeYear.year} • Semester ${activeYear.semester === 1 ? 'Ganjil' : 'Genap'}`
          : '2026/2027 • Semester Ganjil',
        curriculum: 'Kurikulum Merdeka (Fase D)',
        currentDate: new Intl.DateTimeFormat('id-ID', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }).format(new Date()),
      },
      readinessStats: {
        totalAllocations,
        mappedAllocations,
        percentAllocated,
        totalClasses,
        classesWithoutHomeroom,
        totalStudents,
        totalTeachers,
        totalStaff,
      },
      adminTodos,
      recentActivities,
    };
  }
}

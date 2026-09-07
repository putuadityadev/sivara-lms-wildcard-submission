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
import { AssignmentSubmission } from '../assignment/entities/assignment-submission.entity';
import { LiveCourseAttendance } from '../attendance/entities/live-course-attendance.entity';
import { Material } from '../material/entities/material.entity';
import { Exam, ExamStatus } from '../exam/entities/exam.entity';
import { ExamSession } from '../exam/entities/exam-session.entity';
import { Supervision, SupervisionStatus } from '../supervision/entities/supervision.entity';
import { LessonPlan } from '../supervision/entities/lesson-plan.entity';
import { AcademicYear } from '../academic-year/entities/academic-year.entity';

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
  ) {}

  private getTodayDayOfWeek(): DayOfWeek {
    const days: DayOfWeek[] = [
      DayOfWeek.SUNDAY,
      DayOfWeek.MONDAY,
      DayOfWeek.TUESDAY,
      DayOfWeek.WEDNESDAY,
      DayOfWeek.THURSDAY,
      DayOfWeek.FRIDAY,
      DayOfWeek.SATURDAY,
    ];
    return days[new Date().getDay()];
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

    // Pending assignments (assignments in course with active status)
    let pendingAssignments = 0;
    if (courseIds.length > 0) {
      pendingAssignments = await this.assignmentRepository.count({
        where: { course: { id: In(courseIds) }, isActive: true },
      });
    }

    // Total materials
    let totalMaterials = 0;
    if (courseIds.length > 0) {
      totalMaterials = await this.materialRepository.count({
        where: [{ course_id: In(courseIds) }, { created_by: userId }],
      });
    }

    // Today's schedule
    const todayDay = this.getTodayDayOfWeek();
    const todayStr = new Date().toISOString().split('T')[0];

    const todaySchedules: any[] = [];
    for (const course of courses) {
      const matchingSchedule = course.schedules?.find((s) => s.dayOfWeek === todayDay && s.isActive);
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

    // Recent courses with progress
    const recentCourses: any[] = [];
    for (const course of courses.slice(0, 5)) {
      const cSessionsTotal = await this.sessionRepository.count({ where: { courseId: course.id } });
      const cSessionsDone = await this.sessionRepository.count({
        where: { courseId: course.id, status: SessionStatus.COMPLETED },
      });

      recentCourses.push({
        id: course.id,
        name: course.name,
        subject: course.subject?.name || 'Unknown Subject',
        class: course.class?.name || 'Unknown Class',
        sessionsCompleted: cSessionsDone,
        totalSessions: cSessionsTotal > 0 ? cSessionsTotal : 14,
        attendanceRate: averageAttendanceRate,
      });
    }

    return {
      teacher: {
        id: user.id,
        fullName: user.fullName,
        role: user.role,
        avatarUrl: user.avatarUrl,
        department: user.teacherProfile?.department || null,
        employeeNumber: user.teacherProfile?.employeeNumber || user.IDNumber || null,
      },
      stats: {
        totalCourses: courses.length,
        totalStudents,
        totalSessions: {
          planned: effectivePlanned,
          completed: completedSessions,
          completionRate: sessionCompletionRate,
        },
        averageAttendanceRate,
        pendingAssignments,
        totalMaterials,
      },
      todaySchedule: todaySchedules,
      recentCourses,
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

    const averageScore = gradedCount > 0 ? Math.round((totalScore / gradedCount) * 10) / 10 : 85.0;

    // Today's schedule
    const todayDay = this.getTodayDayOfWeek();
    const todaySchedule: any[] = [];
    for (const course of courses) {
      const matchingSchedule = course.schedules?.find((s) => s.dayOfWeek === todayDay && s.isActive);
      if (matchingSchedule) {
        todaySchedule.push({
          courseId: course.id,
          courseName: course.name,
          subjectName: course.subject?.name || 'Mata Pelajaran',
          teacherName: course.teacher?.fullName || 'Guru',
          schedule: {
            startTime: matchingSchedule.startTime?.substring(0, 5) || '07:30',
            endTime: matchingSchedule.endTime?.substring(0, 5) || '09:00',
            room: matchingSchedule.room || enrollment?.class?.name || 'R. Kelas',
          },
        });
      }
    }

    return {
      student: {
        id: user.id,
        fullName: user.fullName,
        className: enrollment?.class?.name || 'Kelas Belum Ditentukan',
        studentNumber: user.IDNumber || '-',
      },
      stats: {
        totalCourses: courses.length,
        attendanceRate,
        pendingAssignments,
        upcomingExams,
        averageScore,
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
}

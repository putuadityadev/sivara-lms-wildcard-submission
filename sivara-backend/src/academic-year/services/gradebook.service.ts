import {
  Injectable,
  Scope,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { Repository, In } from 'typeorm';
import { InjectTenantRepository } from '../../multi-tenant/decorators';
import { StudentSemesterGrade } from '../entities/student-semester-grade.entity';
import { AcademicYear, AcademicYearStatus } from '../entities/academic-year.entity';
import { Class } from '../../class/entities/class.entity';
import { ClassEnrollment, EnrollmentStatus } from '../../class-enrollment/entities/class-enrollment.entity';
import { Course } from '../../course/entities/course.entity';
import { CourseSession, SessionStatus } from '../../course/entities/course-session.entity';
import { LiveCourseAttendance } from '../../attendance/entities/live-course-attendance.entity';
import { Assignment } from '../../assignment/entities/assignment.entity';
import { AssignmentSubmission } from '../../assignment/entities/assignment-submission.entity';
import { Exam } from '../../exam/entities/exam.entity';
import { ExamSession, SessionStatus as ExamSessionStatus } from '../../exam/entities/exam-session.entity';
import { SchoolSetting } from '../../school-setting/entities/school-setting.entity';
import { User } from '../../user/entities/user.entity';

@Injectable({ scope: Scope.REQUEST })
export class GradebookService {
  private readonly logger = new Logger(GradebookService.name);

  constructor(
    @InjectTenantRepository(StudentSemesterGrade)
    private readonly gradeRepository: Repository<StudentSemesterGrade>,
    @InjectTenantRepository(AcademicYear)
    private readonly academicYearRepository: Repository<AcademicYear>,
    @InjectTenantRepository(Class)
    private readonly classRepository: Repository<Class>,
    @InjectTenantRepository(ClassEnrollment)
    private readonly enrollmentRepository: Repository<ClassEnrollment>,
    @InjectTenantRepository(Course)
    private readonly courseRepository: Repository<Course>,
    @InjectTenantRepository(CourseSession)
    private readonly sessionRepository: Repository<CourseSession>,
    @InjectTenantRepository(LiveCourseAttendance)
    private readonly attendanceRepository: Repository<LiveCourseAttendance>,
    @InjectTenantRepository(Assignment)
    private readonly assignmentRepository: Repository<Assignment>,
    @InjectTenantRepository(AssignmentSubmission)
    private readonly submissionRepository: Repository<AssignmentSubmission>,
    @InjectTenantRepository(Exam)
    private readonly examRepository: Repository<Exam>,
    @InjectTenantRepository(ExamSession)
    private readonly examSessionRepository: Repository<ExamSession>,
    @InjectTenantRepository(SchoolSetting)
    private readonly schoolSettingRepository: Repository<SchoolSetting>,
    @InjectTenantRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  /**
   * Helper to determine letter grade based on final numerical score
   */
  private computeLetterGrade(score: number): string {
    if (score >= 90) return 'A';
    if (score >= 80) return 'B';
    if (score >= 70) return 'C';
    return 'D';
  }

  /**
   * Helper to generate Kurikulum Merdeka competency narrative
   */
  private computeCompetencyNotes(subjectName: string, finalScore: number): string {
    if (finalScore >= 90) {
      return `Menunjukkan penguasaan materi yang sangat istimewa dalam seluruh capaian pembelajaran ${subjectName}. Mampu bernalar kritis, mandiri, dan menjadi panutan dalam diskusi kelas.`;
    } else if (finalScore >= 80) {
      return `Menunjukkan penguasaan yang baik dan tuntas dalam capaian pembelajaran ${subjectName}. Mampu menyelesaikan seluruh tugas dan asesmen tepat waktu.`;
    } else if (finalScore >= 70) {
      return `Mencapai kriteria ketercapaian tujuan pembelajaran (KKTP) dalam materi ${subjectName}. Memerlukan peningkatan pemahaman pada konsep asesmen sumatif.`;
    } else {
      return `Perlu bimbingan dan pendampingan secara konsisten dalam memahami kompetensi inti materi ${subjectName}.`;
    }
  }

  /**
   * Calculate live scores for a student in a specific course
   */
  private async calculateStudentCourseGrade(studentId: string, course: Course) {
    // 1. Assignment Average
    const assignments = await this.assignmentRepository.find({
      where: { course: { id: course.id }, isActive: true },
      select: ['id', 'maxScore'],
    });
    const assignmentIds = assignments.map((a) => a.id);

    let assignmentAvg = 0;
    let hasAssignments = false;
    if (assignmentIds.length > 0) {
      const submissions = await this.submissionRepository.find({
        where: {
          studentId,
          assignmentId: In(assignmentIds),
        },
      });

      const gradedSubs = submissions.filter(
        (s) => s.score !== null && s.score !== undefined && !isNaN(Number(s.score)),
      );
      if (gradedSubs.length > 0) {
        hasAssignments = true;
        const sumScores = gradedSubs.reduce((acc, s) => acc + Number(s.score), 0);
        assignmentAvg = Math.round((sumScores / gradedSubs.length) * 100) / 100;
      }
    }

    // 2. Attendance Rate
    let attendanceRate = 100;
    const completedSessions = await this.sessionRepository.find({
      where: { courseId: course.id, status: SessionStatus.COMPLETED },
      select: ['id'],
    });
    const sessionIds = completedSessions.map((s) => s.id);

    if (sessionIds.length > 0) {
      const attStats = await this.attendanceRepository
        .createQueryBuilder('a')
        .where('a.student_id = :studentId', { studentId })
        .andWhere('a.session_id IN (:...sessionIds)', { sessionIds })
        .select('COUNT(*)', 'total')
        .addSelect("SUM(CASE WHEN a.status IN ('PRESENT', 'LATE') THEN 1 ELSE 0 END)", 'present')
        .getRawOne();

      const totalRecorded = parseInt(attStats?.total || '0', 10);
      const presentCount = parseInt(attStats?.present || '0', 10);
      if (totalRecorded > 0) {
        attendanceRate = Math.round((presentCount / sessionIds.length) * 1000) / 10;
      }
    }

    // 3. Exams (STS & SAS)
    const exams = await this.examRepository.find({
      where: { course_id: course.id, is_active: true },
    });
    const examIds = exams.map((e) => e.id);

    let midExamScore: number | null = null;
    let finalExamScore = 0;

    if (examIds.length > 0) {
      const examSessions = await this.examSessionRepository.find({
        where: {
          student_id: studentId,
          exam_id: In(examIds),
          status: ExamSessionStatus.COMPLETED,
        },
        relations: ['exam'],
      });

      for (const es of examSessions) {
        const score = Number(es.final_score) || 0;
        const examTitle = es.exam?.title?.toLowerCase() || '';
        if (examTitle.includes('tengah') || examTitle.includes('sts') || examTitle.includes('mid')) {
          midExamScore = score;
        } else {
          finalExamScore = Math.max(finalExamScore, score);
        }
      }
    }

    // Formative score defaults to assignmentAvg or combination
    const formativeScore = assignmentAvg;

    // 4. Kurikulum Merdeka Weighted Final Score
    const hasExams = (midExamScore !== null) || (finalExamScore > 0);
    const hasEvaluation = hasAssignments || hasExams;

    let finalScore: number | null = null;
    let letterGrade = '-';
    let competencyNotes = 'Belum ada penilaian aktivitas pembelajaran terinput pada semester ini.';

    if (hasEvaluation) {
      if (midExamScore !== null) {
        finalScore = assignmentAvg * 0.3 + formativeScore * 0.2 + midExamScore * 0.2 + finalExamScore * 0.3;
      } else if (hasExams) {
        finalScore = assignmentAvg * 0.4 + formativeScore * 0.2 + finalExamScore * 0.4;
      } else {
        finalScore = assignmentAvg;
      }
      finalScore = Math.round(finalScore * 100) / 100;
      letterGrade = this.computeLetterGrade(finalScore);
      const subjectName = course.subject?.name || course.name || 'Mata Pelajaran';
      competencyNotes = this.computeCompetencyNotes(subjectName, finalScore);
    }

    return {
      has_evaluation: hasEvaluation,
      assignment_avg: assignmentAvg,
      formative_score: formativeScore,
      mid_exam_score: midExamScore,
      final_exam_score: finalExamScore,
      attendance_rate: attendanceRate,
      final_score: finalScore,
      letter_grade: letterGrade,
      competency_notes: competencyNotes,
    };
  }

  /**
   * FREEZE SEMESTER GRADES (SNAPSHOT ENGINE)
   *
   * Freezes all current academic semester grades permanently into student_semester_grades.
   * Updates academic year lifecycle status to ARCHIVED.
   */
  async freezeSemesterGrades(academicYearId: string, frozenByUserId: string) {
    const academicYear = await this.academicYearRepository.findOne({
      where: { id: academicYearId },
    });
    if (!academicYear) {
      throw new NotFoundException('Tahun ajaran tidak ditemukan');
    }

    if (academicYear.status === AcademicYearStatus.ARCHIVED) {
      throw new BadRequestException('Tahun ajaran ini sudah diarsipkan dan nilai telah difreeze sebelumnya.');
    }

    // Find all active courses in this academic year
    const courses = await this.courseRepository.find({
      where: { academic_year_id: academicYearId, is_active: true },
      relations: ['class', 'subject', 'teacher'],
    });

    if (courses.length === 0) {
      throw new BadRequestException('Tidak ada mata pelajaran / course aktif pada tahun ajaran ini.');
    }

    let frozenCount = 0;
    const now = new Date();

    for (const course of courses) {
      if (!course.class_id || !course.subject_id) continue;

      // Find all active student enrollments for this class
      const enrollments = await this.enrollmentRepository.find({
        where: { class_id: course.class_id, status: EnrollmentStatus.ACTIVE },
      });

      for (const enrollment of enrollments) {
        const studentId = enrollment.student_id;
        const computed = await this.calculateStudentCourseGrade(studentId, course);

        // Check if grade snapshot already exists
        let gradeRecord = await this.gradeRepository.findOne({
          where: {
            student_id: studentId,
            subject_id: course.subject_id,
            academic_year_id: academicYearId,
          },
        });

        if (!gradeRecord) {
          gradeRecord = this.gradeRepository.create({
            student_id: studentId,
            class_id: course.class_id,
            academic_year_id: academicYearId,
            subject_id: course.subject_id,
            teacher_id: course.teacher_id || frozenByUserId,
            course_id: course.id,
          });
        }

        gradeRecord.assignment_avg = computed.assignment_avg;
        gradeRecord.formative_score = computed.formative_score;
        gradeRecord.mid_exam_score = computed.mid_exam_score;
        gradeRecord.final_exam_score = computed.final_exam_score;
        gradeRecord.attendance_rate = computed.attendance_rate;
        gradeRecord.final_score = computed.final_score ?? 0;
        gradeRecord.letter_grade = computed.letter_grade;
        gradeRecord.competency_notes = computed.competency_notes;
        gradeRecord.is_frozen = true;
        gradeRecord.frozen_at = now;
        gradeRecord.frozen_by = frozenByUserId;

        await this.gradeRepository.save(gradeRecord);
        frozenCount++;
      }
    }

    // Update academic year status to ARCHIVED and set inactive
    academicYear.status = AcademicYearStatus.ARCHIVED;
    academicYear.is_active = false;
    await this.academicYearRepository.save(academicYear);

    this.logger.log(
      `Successfully froze ${frozenCount} student grade records for academic year: ${academicYear.name} (${academicYearId})`,
    );

    return {
      success: true,
      message: `Berhasil membekukan rekapitulasi nilai untuk ${frozenCount} catatan penilaian. Status tahun ajaran beralih ke ARCHIVED.`,
      academicYearId,
      academicYearName: academicYear.name,
      totalGradesFrozen: frozenCount,
      status: academicYear.status,
    };
  }

  /**
   * GET STUDENT REPORT CARD (BUKU RAPOR DIGITAL KURIKULUM MERDEKA)
   */
  async getStudentReportCard(studentId: string, academicYearId: string) {
    // 1. Fetch Student & User Details
    const student = await this.userRepository.findOne({
      where: { id: studentId },
      relations: ['studentProfile'],
    });
    if (!student) {
      throw new NotFoundException('Data siswa tidak ditemukan');
    }

    // 2. Fetch Academic Year
    const academicYear = await this.academicYearRepository.findOne({
      where: { id: academicYearId },
    });
    if (!academicYear) {
      throw new NotFoundException('Tahun ajaran tidak ditemukan');
    }

    // 3. Fetch School Setting
    const schoolSettings = await this.schoolSettingRepository.find({
      order: { createdAt: 'ASC' },
      take: 1,
    });
    const school = schoolSettings[0] || null;

    // 4. Fetch Student's Class Enrollment for this Academic Year
    let enrollment = await this.enrollmentRepository.findOne({
      where: {
        student_id: studentId,
        status: EnrollmentStatus.ACTIVE,
        class: { academic_year_id: academicYearId },
      },
      relations: ['class', 'class.homeroom_teacher'],
    });

    if (!enrollment) {
      enrollment = await this.enrollmentRepository.findOne({
        where: { student_id: studentId, status: EnrollmentStatus.ACTIVE },
        relations: ['class', 'class.homeroom_teacher'],
        order: { created_at: 'DESC' },
      });
    }

    const currentClass = enrollment?.class;

    // 5. Fetch Grades: Check frozen snapshot first
    const frozenGrades = await this.gradeRepository.find({
      where: { student_id: studentId, academic_year_id: academicYearId },
      relations: ['subject', 'teacher', 'course'],
      order: { created_at: 'ASC' },
    });

    let gradesList: any[] = [];
    let isSnapshot = false;

    if (frozenGrades.length > 0) {
      isSnapshot = true;
      gradesList = frozenGrades.map((g) => ({
        subjectId: g.subject_id,
        subjectName: g.subject?.name || 'Mata Pelajaran',
        subjectCode: g.subject?.code || '',
        teacherName: g.teacher?.fullName || 'Guru Pengampu',
        assignmentAvg: Number(g.assignment_avg),
        formativeScore: Number(g.formative_score),
        midExamScore: g.mid_exam_score !== null ? Number(g.mid_exam_score) : null,
        finalExamScore: Number(g.final_exam_score),
        attendanceRate: Number(g.attendance_rate),
        finalScore: Number(g.final_score),
        letterGrade: g.letter_grade,
        competencyNotes: g.competency_notes,
        isFrozen: g.is_frozen,
      }));
    } else if (currentClass) {
      // Dynamic live preview
      const courses = await this.courseRepository.find({
        where: {
          class_id: currentClass.id,
          academic_year_id: academicYearId,
          is_active: true,
        },
        relations: ['subject', 'teacher'],
      });

      for (const course of courses) {
        const computed = await this.calculateStudentCourseGrade(studentId, course);
        gradesList.push({
          subjectId: course.subject_id,
          subjectName: course.subject?.name || course.name || 'Mata Pelajaran',
          subjectCode: course.subject?.code || '',
          teacherName: course.teacher?.fullName || 'Guru Pengampu',
          assignmentAvg: computed.assignment_avg,
          formativeScore: computed.formative_score,
          midExamScore: computed.mid_exam_score,
          finalExamScore: computed.final_exam_score,
          attendanceRate: computed.attendance_rate,
          finalScore: computed.final_score,
          letterGrade: computed.letter_grade,
          competencyNotes: computed.competency_notes,
          isFrozen: false,
        });
      }
    }

    // 6. Aggregate Summary
    let totalScore = 0;
    let totalAttendance = 0;
    for (const g of gradesList) {
      totalScore += g.finalScore;
      totalAttendance += g.attendanceRate;
    }
    const totalSubjects = gradesList.length;
    const averageScore = totalSubjects > 0 ? Math.round((totalScore / totalSubjects) * 100) / 100 : 0;
    const averageAttendance = totalSubjects > 0 ? Math.round((totalAttendance / totalSubjects) * 10) / 10 : 100;

    return {
      school: {
        name: school?.schoolName || '',
        npsn: school?.npsn || '',
        address: school?.address || '',
        city: school?.city || '',
        province: school?.province || '',
        accreditation: school?.accreditation || '',
        logoUrl: school?.logoUrl || null,
        headmasterName: school?.headmasterName || '',
        headmasterNip: school?.headmasterNip || '',
      },
      student: {
        id: student.id,
        fullName: student.fullName,
        nisn: student.IDNumber || '-',
        className: currentClass?.name || '-',
        phase: 'Fase D',
        gradeLevel: currentClass?.level || student.studentProfile?.grade || '7',
      },
      academicPeriod: {
        id: academicYear.id,
        year: academicYear.year,
        semester: academicYear.semester === 1 ? '1 (Ganjil)' : '2 (Genap)',
        name: academicYear.name,
        status: academicYear.status,
        isFrozen: isSnapshot,
      },
      homeroomTeacher: {
        name: currentClass?.homeroom_teacher?.fullName || 'Wali Kelas Belum Ditunjuk',
        nip: currentClass?.homeroom_teacher?.IDNumber || '-',
      },
      grades: gradesList,
      summary: {
        totalSubjects,
        averageScore,
        averageAttendance,
        overallPredikat: this.computeLetterGrade(averageScore),
      },
    };
  }

  /**
   * GET CLASS GRADEBOOK (MATRIX LEDGER)
   */
  async getClassGradebook(classId: string, academicYearId: string) {
    const classEntity = await this.classRepository.findOne({
      where: { id: classId },
      relations: ['homeroom_teacher'],
    });
    if (!classEntity) throw new NotFoundException('Kelas tidak ditemukan');

    const enrollments = await this.enrollmentRepository.find({
      where: { class_id: classId, status: EnrollmentStatus.ACTIVE },
      relations: ['student'],
      order: { student_number: 'ASC' },
    });

    const courses = await this.courseRepository.find({
      where: { class_id: classId, academic_year_id: academicYearId, is_active: true },
      relations: ['subject', 'teacher'],
    });

    const studentLedgers: any[] = [];
    for (const enrollment of enrollments) {
      const student = enrollment.student;
      const subjectScores: Record<string, any> = {};
      let studentTotal = 0;
      let evaluatedCount = 0;

      for (const course of courses) {
        const frozen = await this.gradeRepository.findOne({
          where: {
            student_id: student.id,
            subject_id: course.subject_id,
            academic_year_id: academicYearId,
          },
        });

        if (frozen) {
          const score = Number(frozen.final_score);
          subjectScores[course.subject_id] = {
            finalScore: score,
            hasEvaluation: true,
            letterGrade: frozen.letter_grade,
            attendanceRate: Number(frozen.attendance_rate),
          };
          studentTotal += score;
          evaluatedCount++;
        } else {
          const computed = await this.calculateStudentCourseGrade(student.id, course);
          subjectScores[course.subject_id] = {
            finalScore: computed.has_evaluation ? computed.final_score : null,
            hasEvaluation: computed.has_evaluation,
            letterGrade: computed.has_evaluation ? computed.letter_grade : '-',
            attendanceRate: computed.attendance_rate,
          };
          if (computed.has_evaluation && computed.final_score !== null) {
            studentTotal += computed.final_score;
            evaluatedCount++;
          }
        }
      }

      const avgScore = evaluatedCount > 0 ? Math.round((studentTotal / evaluatedCount) * 10) / 10 : null;
      const letterGrade = avgScore !== null ? this.computeLetterGrade(avgScore) : '-';

      studentLedgers.push({
        studentId: student.id,
        studentNumber: enrollment.student_number || student.IDNumber || '-',
        fullName: student.fullName,
        grades: subjectScores,
        averageScore: avgScore,
        letterGrade: letterGrade,
      });
    }

    return {
      class: {
        id: classEntity.id,
        name: classEntity.name,
        level: classEntity.level,
        homeroomTeacher: classEntity.homeroom_teacher?.fullName || '-',
      },
      subjects: courses.map((c) => ({
        id: c.subject_id,
        name: c.subject?.name || c.name,
        code: c.subject?.code,
        teacher: c.teacher?.fullName,
      })),
      students: studentLedgers,
    };
  }
}

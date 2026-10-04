import {
  Injectable,
  Scope,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectTenantRepository } from '../../multi-tenant/decorators';
import { Repository, In } from 'typeorm';
import { Exam } from '../entities/exam.entity';
import { ExamQuestion, QuestionType } from '../entities/exam-question.entity';
import { ExamSession, SessionStatus } from '../entities/exam-session.entity';
import { ExamResponse } from '../entities/exam-response.entity';
import { Course } from '../../course/entities/course.entity';
import {
  ClassEnrollment,
  EnrollmentStatus,
} from '../../class-enrollment/entities/class-enrollment.entity';
import { UserRole } from '../../user/entities/user.entity';
import { generateCsv } from '../../common/utils/csv.util';

export interface ExportReadinessDto {
  totalStudents: number;
  submittedCount: number;
  ongoingCount: number;
  absentCount: number;
  ungradedSessionsCount: number;
  ungradedAnswersCount: number;
  pendingStudents: Array<{
    sessionId: string;
    studentName: string;
    nis: string;
    pendingQuestionOrders: number[];
  }>;
  isFullyGraded: boolean;
}

export interface CsvExportOptions {
  delimiter?: string;
  requireComplete?: boolean;
  includeAbsent?: boolean;
  scope?: 'exam' | 'group';
}

@Injectable({ scope: Scope.REQUEST })
export class ExamResultsExportService {
  constructor(
    @InjectTenantRepository(Exam)
    private examRepository: Repository<Exam>,
    @InjectTenantRepository(ExamQuestion)
    private questionRepository: Repository<ExamQuestion>,
    @InjectTenantRepository(ExamSession)
    private sessionRepository: Repository<ExamSession>,
    @InjectTenantRepository(ExamResponse)
    private responseRepository: Repository<ExamResponse>,
    @InjectTenantRepository(Course)
    private courseRepository: Repository<Course>,
    @InjectTenantRepository(ClassEnrollment)
    private enrollmentRepository: Repository<ClassEnrollment>,
  ) {}

  private async verifyExamAccess(examId: string, user?: any): Promise<Exam> {
    const exam = await this.examRepository.findOne({
      where: { id: examId },
      relations: [
        'subject',
        'created_by',
        'course',
        'course.class',
        'questions',
      ],
    });

    if (!exam) {
      throw new NotFoundException('Ujian tidak ditemukan');
    }

    if (user && user.role === UserRole.TEACHER) {
      const isCreator = exam.created_by_id === user.id;
      const isCourseTeacher = exam.course?.teacher_id === user.id;
      if (!isCreator && !isCourseTeacher) {
        throw new ForbiddenException(
          'Anda tidak memiliki izin untuk mengakses hasil ujian ini',
        );
      }
    }

    return exam;
  }

  /**
   * Helper to convert option answer string or option ID into letter (A, B, C, D, E)
   */
  private resolveOptionLetter(
    question: ExamQuestion,
    answer: string | null | undefined,
  ): string {
    if (!answer) return '-';
    const cleanAnswer = String(answer).trim().toLowerCase();

    // If options array exists, find index
    if (Array.isArray(question.options) && question.options.length > 0) {
      const idx = question.options.findIndex((opt, oIdx) => {
        if (typeof opt === 'object' && opt !== null) {
          const optId = String(opt.id || '').toLowerCase();
          const optText = String(opt.text || '').toLowerCase();
          return (
            optId === cleanAnswer ||
            optText === cleanAnswer ||
            String.fromCharCode(97 + oIdx) === cleanAnswer
          );
        }
        return (
          String(opt).toLowerCase() === cleanAnswer ||
          String.fromCharCode(97 + oIdx) === cleanAnswer
        );
      });

      if (idx !== -1) {
        return String.fromCharCode(65 + idx); // 0 -> A, 1 -> B, etc.
      }
    }

    // Direct letter fallback (a -> A, b -> B, etc.)
    if (cleanAnswer.length === 1 && cleanAnswer >= 'a' && cleanAnswer <= 'z') {
      return cleanAnswer.toUpperCase();
    }

    return String(answer);
  }

  /**
   * Checks grading completeness and readiness for export
   */
  async getExportReadiness(
    examId: string,
    user?: any,
  ): Promise<ExportReadinessDto> {
    const exam = await this.verifyExamAccess(examId, user);
    const questions = await this.questionRepository.find({
      where: { exam_id: examId },
      order: { order: 'ASC' },
    });

    const essayQuestions = questions.filter(
      (q) => q.type === QuestionType.ESSAY,
    );

    const sessions = await this.sessionRepository.find({
      where: { exam_id: examId },
      relations: ['student', 'responses', 'responses.question'],
    });

    // Class enrollments for absent count
    let totalEnrolled = 0;
    if (exam.course?.class_id) {
      totalEnrolled = await this.enrollmentRepository.count({
        where: {
          class_id: exam.course.class_id,
          status: EnrollmentStatus.ACTIVE,
        },
      });
    }

    const submittedSessions = sessions.filter(
      (s) =>
        s.status === SessionStatus.COMPLETED ||
        s.status === SessionStatus.NEEDS_GRADING ||
        Boolean(s.submitted_at),
    );

    const ongoingCount = sessions.filter(
      (s) => s.status === SessionStatus.ONGOING,
    ).length;

    const totalStudents = Math.max(totalEnrolled, sessions.length);
    const absentCount = Math.max(0, totalStudents - sessions.length);

    let ungradedAnswersCount = 0;
    const pendingStudentsMap = new Map<
      string,
      {
        sessionId: string;
        studentName: string;
        nis: string;
        pendingQuestionOrders: number[];
      }
    >();

    if (essayQuestions.length > 0) {
      for (const s of submittedSessions) {
        const studentPendingOrders: number[] = [];
        for (const eq of essayQuestions) {
          const resp = (s.responses || []).find(
            (r) => r.question_id === eq.id,
          );
          // If response has no awarded score, it needs teacher grading
          if (!resp || resp.score === null || resp.score === undefined) {
            ungradedAnswersCount++;
            studentPendingOrders.push(eq.order);
          }
        }

        if (studentPendingOrders.length > 0) {
          pendingStudentsMap.set(s.id, {
            sessionId: s.id,
            studentName:
              s.student?.fullName ||
              (s.student as any)?.full_name ||
              'Siswa',
            nis:
              s.student?.IDNumber ||
              (s.student as any)?.id_number ||
              '-',
            pendingQuestionOrders: studentPendingOrders,
          });
        }
      }
    }

    const pendingStudents = Array.from(pendingStudentsMap.values());
    const ungradedSessionsCount = pendingStudents.length;

    return {
      totalStudents,
      submittedCount: submittedSessions.length,
      ongoingCount,
      absentCount,
      ungradedSessionsCount,
      ungradedAnswersCount,
      pendingStudents,
      isFullyGraded: ungradedAnswersCount === 0,
    };
  }

  /**
   * Generates structured CSV of exam results
   */
  async exportExamResultsCsv(
    examId: string,
    user?: any,
    options: CsvExportOptions = {},
  ): Promise<{ csvContent: string; filename: string }> {
    const exam = await this.verifyExamAccess(examId, user);
    const delimiter = options.delimiter || ',';
    const requireComplete = Boolean(options.requireComplete);
    const includeAbsent = options.includeAbsent !== false;

    // Check readiness if requireComplete is true
    if (requireComplete) {
      const readiness = await this.getExportReadiness(examId, user);
      if (!readiness.isFullyGraded) {
        throw new BadRequestException({
          code: 'UNGRADED_ESSAYS',
          message: `Terdapat ${readiness.ungradedSessionsCount} siswa (${readiness.ungradedAnswersCount} jawaban esai) yang belum dinilai oleh guru.`,
          readiness,
        });
      }
    }

    // Determine exams to export (single exam vs entire group)
    let examsToExport: Exam[] = [exam];
    if (options.scope === 'group' && (exam as any).exam_group_id) {
      const groupExams = await this.examRepository.find({
        where: { exam_group_id: (exam as any).exam_group_id } as any,
        relations: [
          'subject',
          'course',
          'course.class',
          'created_by',
          'questions',
        ],
      });
      if (groupExams.length > 0) {
        examsToExport = groupExams;
      }
    }

    // Get canonical questions (from first exam)
    const questions = await this.questionRepository.find({
      where: { exam_id: exam.id },
      order: { order: 'ASC' },
    });

    const kkm = exam.kkm || 75;

    // Build CSV Headers
    const headers: string[] = [
      'No',
      'NIS',
      'Nama Siswa',
      'Rombel',
      'Status Pengerjaan',
      'Waktu Pengumpulan',
      'Keterlambatan',
    ];

    // Dynamic headers for each question
    for (const q of questions) {
      if (q.type === QuestionType.MULTIPLE_CHOICE) {
        headers.push(`S${q.order} (PG)`);
      } else {
        headers.push(`S${q.order} (Esai) Jawaban`);
        headers.push(`S${q.order} (Esai) Nilai`);
      }
    }

    headers.push(
      'Benar (PG)',
      'Salah (PG)',
      'Nilai Akhir',
      'KKM',
      'Keterangan',
    );

    interface StudentRowData {
      nis: string;
      name: string;
      className: string;
      status: string;
      submittedAt: string;
      isLate: string;
      questionValues: (string | number)[];
      correctPg: number;
      wrongPg: number;
      finalScoreDisplay: string;
      kkmVal: number;
      keterangan: string;
    }

    const allStudentRows: StudentRowData[] = [];

    for (const currentExam of examsToExport) {
      const currentClassName =
        currentExam.course?.class?.name ||
        (currentExam.class_level
          ? `Kelas ${currentExam.class_level}`
          : 'Kelas');

      // Load sessions for this exam
      const sessions = await this.sessionRepository.find({
        where: { exam_id: currentExam.id },
        relations: [
          'student',
          'student.studentProfile',
          'responses',
          'responses.question',
        ],
      });

      const processedStudentIds = new Set<string>();

      for (const session of sessions) {
        const student = session.student;
        if (student) processedStudentIds.add(student.id);

        const nis =
          student?.IDNumber || (student as any)?.id_number || '-';
        const name =
          student?.fullName || (student as any)?.full_name || 'Siswa';

        let statusText = 'Belum Mulai';
        if (session.status === SessionStatus.ONGOING) {
          statusText = 'Sedang Mengerjakan';
        } else if (session.status === SessionStatus.NEEDS_GRADING) {
          statusText = 'Menunggu Penilaian';
        } else if (session.status === SessionStatus.COMPLETED) {
          statusText = 'Selesai';
        }

        let submittedAtFormatted = '-';
        if (session.submitted_at) {
          try {
            const d = new Date(session.submitted_at);
            if (!isNaN(d.getTime())) {
              submittedAtFormatted = d.toLocaleString('id-ID', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hour12: false,
              });
            }
          } catch {
            submittedAtFormatted = String(session.submitted_at);
          }
        }

        const isLate = session.is_late_submission ? 'Terlambat' : 'Tepat Waktu';

        // Evaluate questions and answers
        const questionValues: (string | number)[] = [];
        let correctPgCount = 0;
        let wrongPgCount = 0;
        let hasUngradedEssay = false;

        const responsesMap = new Map<string, ExamResponse>();
        (session.responses || []).forEach((r) => {
          if (r.question_id) responsesMap.set(r.question_id, r);
        });

        for (const q of questions) {
          const resp = responsesMap.get(q.id);

          if (q.type === QuestionType.MULTIPLE_CHOICE) {
            if (resp && resp.answer) {
              const letter = this.resolveOptionLetter(q, resp.answer);
              questionValues.push(letter);
              if (resp.is_correct === true) correctPgCount++;
              if (resp.is_correct === false) wrongPgCount++;
            } else {
              questionValues.push('-');
              if (session.submitted_at) wrongPgCount++;
            }
          } else {
            // Essay question
            const answerText = resp?.answer ? String(resp.answer) : '-';
            questionValues.push(answerText);

            if (resp && resp.score !== null && resp.score !== undefined) {
              const numScore = Number(resp.score);
              questionValues.push(isNaN(numScore) ? resp.score : numScore);
            } else {
              hasUngradedEssay = true;
              questionValues.push('(Belum Dinilai)');
            }
          }
        }

        // Final score calculation
        let finalScoreDisplay = '-';
        let keterangan = 'Menunggu Penilaian';

        if (session.status === SessionStatus.ONGOING) {
          finalScoreDisplay = '-';
          keterangan = 'Sedang Mengerjakan';
        } else if (hasUngradedEssay) {
          finalScoreDisplay = '(Belum Final)';
          keterangan = 'Menunggu Penilaian';
        } else {
          const rawScore = Number(session.final_score ?? 0);
          finalScoreDisplay = Number.isInteger(rawScore)
            ? String(rawScore)
            : rawScore.toFixed(2);
          keterangan = rawScore >= kkm ? 'Tuntas' : 'Remedial';
        }

        allStudentRows.push({
          nis,
          name,
          className: currentClassName,
          status: statusText,
          submittedAt: submittedAtFormatted,
          isLate,
          questionValues,
          correctPg: correctPgCount,
          wrongPg: wrongPgCount,
          finalScoreDisplay,
          kkmVal: kkm,
          keterangan,
        });
      }

      // Check absent students from class enrollment
      if (includeAbsent && currentExam.course?.class_id) {
        const enrollments = await this.enrollmentRepository.find({
          where: {
            class_id: currentExam.course.class_id,
            status: EnrollmentStatus.ACTIVE,
          },
          relations: ['student'],
        });

        for (const enroll of enrollments) {
          if (!enroll.student_id || processedStudentIds.has(enroll.student_id)) {
            continue;
          }
          const absentStudent = enroll.student;
          const nis =
            absentStudent?.IDNumber ||
            (absentStudent as any)?.id_number ||
            '-';
          const name =
            absentStudent?.fullName ||
            (absentStudent as any)?.full_name ||
            'Siswa';

          const blankQuestionValues: string[] = [];
          for (const q of questions) {
            if (q.type === QuestionType.MULTIPLE_CHOICE) {
              blankQuestionValues.push('-');
            } else {
              blankQuestionValues.push('-'); // Jawaban
              blankQuestionValues.push('-'); // Nilai
            }
          }

          allStudentRows.push({
            nis,
            name,
            className: currentClassName,
            status: 'Tidak Ikut',
            submittedAt: '-',
            isLate: '-',
            questionValues: blankQuestionValues,
            correctPg: 0,
            wrongPg: 0,
            finalScoreDisplay: '0',
            kkmVal: kkm,
            keterangan: 'Tidak Ikut',
          });
        }
      }
    }

    // Sort alphabetically by student name (standard Indonesian gradebook requirement)
    allStudentRows.sort((a, b) =>
      a.name.localeCompare(b.name, 'id', { sensitivity: 'base' }),
    );

    // Format numbered rows
    const rows = allStudentRows.map((item, idx) => [
      idx + 1,
      item.nis,
      item.name,
      item.className,
      item.status,
      item.submittedAt,
      item.isLate,
      ...item.questionValues,
      item.correctPg,
      item.wrongPg,
      item.finalScoreDisplay,
      item.kkmVal,
      item.keterangan,
    ]);

    const csvContent = generateCsv(headers, rows, { delimiter });

    // Generate safe descriptive filename
    const sanitizedTitle = (exam.title || 'Ujian')
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .replace(/_+/g, '_');
    const classNamePart = (
      exam.course?.class?.name || (exam.class_level ? `Kls${exam.class_level}` : '')
    )
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .replace(/_+/g, '_');

    const dateStr = new Date().toISOString().slice(0, 10);
    const scopePart = options.scope === 'group' ? '_Semua_Rombel' : '';
    const filename = `Hasil_${sanitizedTitle}_${classNamePart}${scopePart}_${dateStr}.csv`;

    return { csvContent, filename };
  }
}

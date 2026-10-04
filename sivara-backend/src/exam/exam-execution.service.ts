import {
  Injectable,
  Scope,
  NotFoundException,
  BadRequestException,
  UnauthorizedException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { InjectTenantRepository } from '../multi-tenant/decorators';
import { Repository, IsNull, In, DataSource } from 'typeorm';
import { Exam, ExamStatus } from './entities/exam.entity';
import { ExamGroup } from './entities/exam-group.entity';
import { ExamSession, SessionStatus } from './entities/exam-session.entity';
import { ExamResponse } from './entities/exam-response.entity';
import { Student } from '../student/entities/student.entity';
import { Course } from '../course/entities/course.entity';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { TokenVerificationDto, SyncDraftDto } from './dto/student-exam.dto';
import { ExamStatusCalculator } from './services/exam-status-calculator.service';
import { ExamCacheService } from './exam-cache.service';
import { ExamTokenService } from './services/exam-token.service';
import {
  ExamWithStatusResponseDto,
  SubjectDto,
  UserDto,
} from './dto/exam-with-status-response.dto';
import { QuestionBreakdownDto } from './dto/question-breakdown.dto';
import { ExamSessionDto } from './dto/exam-session.dto';
import { QuestionType } from './entities/exam-question.entity';
import {
  ClassEnrollment,
  EnrollmentStatus,
} from '../class-enrollment/entities/class-enrollment.entity';

@Injectable({ scope: Scope.REQUEST })
export class ExamExecutionService {
  private readonly logger = new Logger(ExamExecutionService.name);

  constructor(
    @InjectTenantRepository(Exam)
    private examRepository: Repository<Exam>,
    @InjectTenantRepository(ExamGroup)
    private groupRepository: Repository<ExamGroup>,
    @InjectTenantRepository(ExamSession)
    private sessionRepository: Repository<ExamSession>,
    @InjectTenantRepository(ExamResponse)
    private responseRepository: Repository<ExamResponse>,
    @InjectTenantRepository(Student)
    private studentRepository: Repository<Student>,
    @InjectTenantRepository(Course)
    private courseRepository: Repository<Course>,
    @InjectTenantRepository(ClassEnrollment)
    private enrollmentRepository: Repository<ClassEnrollment>,
    @InjectQueue('exam-grading') private gradingQueue: Queue,
    private examStatusCalculator: ExamStatusCalculator,
    private cacheService: ExamCacheService,
    private tokenService: ExamTokenService,
  ) {}

  async findStudentExams(userId: string) {
    const student = await this.studentRepository.findOne({
      where: { userId } as any,
    });
    if (!student) throw new NotFoundException('Data siswa tidak ditemukan');

    const enrollments = await this.enrollmentRepository.find({
      where: { student_id: userId },
    });
    const classIds = enrollments.map((e) => e.class_id);
    const courses =
      classIds.length > 0
        ? await this.courseRepository.find({
            where: { class_id: In(classIds) },
          })
        : [];
    const courseIds = courses.map((c) => c.id);

    const whereConditions: any[] = [
      {
        status: ExamStatus.PUBLISHED,
        class_level: student.grade as any,
        course_id: IsNull() as any,
      },
    ];

    if (courseIds.length > 0) {
      whereConditions.push({
        status: ExamStatus.PUBLISHED,
        course_id: In(courseIds),
      });
    }

    const exams = await this.examRepository.find({
      where: whereConditions,
      relations: ['subject', 'course'],
      order: { date: 'DESC', start_time: 'DESC' },
    });

    const sessions = await this.sessionRepository.find({
      where: { student_id: userId },
    });

    return exams.map((exam) => {
      const session = sessions.find((s) => s.exam_id === exam.id);
      return {
        ...exam,
        session: session
          ? {
              status: session.status,
              started_at: session.started_at,
              submitted_at: session.submitted_at,
              final_score: session.final_score,
            }
          : null,
      };
    });
  }

  /**
   * Find all published exams for a student with enriched status information
   */
  async findStudentExamsWithStatus(
    userId: string,
  ): Promise<ExamWithStatusResponseDto[]> {
    const student = await this.studentRepository.findOne({
      where: { userId } as any,
    });
    if (!student) throw new NotFoundException('Data siswa tidak ditemukan');

    const enrollments = await this.enrollmentRepository.find({
      where: { student_id: userId },
    });
    const classIds = enrollments.map((e) => e.class_id);
    const courses =
      classIds.length > 0
        ? await this.courseRepository.find({
            where: { class_id: In(classIds) },
          })
        : [];
    const courseIds = courses.map((c) => c.id);

    const whereConditions: any[] = [
      {
        status: ExamStatus.PUBLISHED,
        class_level: student.grade as any,
        course_id: IsNull() as any,
      },
    ];

    if (courseIds.length > 0) {
      whereConditions.push({
        status: ExamStatus.PUBLISHED,
        course_id: In(courseIds),
      });
    }

    const exams = await this.examRepository.find({
      where: whereConditions,
      relations: ['subject', 'created_by', 'questions', 'group'],
      order: { date: 'ASC', start_time: 'ASC' },
    });

    const examIds = exams.map((e) => e.id);
    const sessions = await this.sessionRepository.find({
      where: {
        student_id: userId,
        exam_id: In(examIds),
      },
    });

    const sessionMap = new Map<string, ExamSession>();
    sessions.forEach((session) => {
      sessionMap.set(session.exam_id, session);
    });

    const currentTime = new Date();
    const results: ExamWithStatusResponseDto[] = exams.map((exam) => {
      const session = sessionMap.get(exam.id) || null;

      const statusResult = this.examStatusCalculator.calculateStatus(
        exam,
        session,
        currentTime,
      );

      const questionBreakdown: QuestionBreakdownDto = {
        total: exam.questions.length,
        multiple_choice: exam.questions.filter(
          (q) => q.type === QuestionType.MULTIPLE_CHOICE,
        ).length,
        essay: exam.questions.filter((q) => q.type === QuestionType.ESSAY)
          .length,
      };

      const subjectDto: SubjectDto = {
        id: exam.subject.id,
        name: exam.subject.name,
      };

      const userDto: UserDto = {
        id: exam.created_by.id,
        name: exam.created_by.fullName,
      };

      const sessionDto: ExamSessionDto | null = session
        ? {
            id: session.id,
            status: session.status,
            started_at: session.started_at?.toISOString() || null,
            submitted_at: session.submitted_at?.toISOString() || null,
            final_score: session.final_score
              ? parseFloat(session.final_score.toString())
              : null,
            is_late_submission: session.is_late_submission,
          }
        : null;

      const response: ExamWithStatusResponseDto = {
        id: exam.id,
        title: exam.title,
        description: exam.description,
        date: this.formatDateToYYYYMMDD(exam.date),
        start_time: exam.start_time,
        end_time: exam.end_time,
        duration_minutes: exam.duration_minutes,
        late_submission_allowed_minutes: exam.late_submission_allowed_minutes,
        score_published: exam.score_published,
        has_token: Boolean(
          (exam.group?.token || exam.token) &&
            (exam.group?.token || exam.token)!.trim() !== '',
        ),
        subject: subjectDto,
        created_by: userDto,
        questions: questionBreakdown,
        session: sessionDto,
        display_status: statusResult.status,
        time_until_start_ms: statusResult.timeUntilStart || null,
        time_until_end_ms: statusResult.timeUntilEnd || null,
      };

      return response;
    });

    return results;
  }

  /**
   * Start exam session via token lookup (case-insensitive).
   * Supports both individual exam tokens and shared ExamGroup tokens across multi-rombels.
   * Enforces enrollment validation so students only access their assigned class exam.
   */
  async startByToken(studentId: string, dto: TokenVerificationDto) {
    const cleanToken = (dto.token || '').trim().toUpperCase();
    if (!cleanToken) {
      throw new BadRequestException('Token ujian wajib diisi');
    }

    // 1. Try finding exam directly by individual token
    let exam = await this.examRepository
      .createQueryBuilder('exam')
      .leftJoinAndSelect('exam.group', 'group')
      .leftJoinAndSelect('exam.course', 'course')
      .where('UPPER(exam.token) = :token', { token: cleanToken })
      .getOne();

    // 2. If not found by individual token, look up by shared exam group token
    if (!exam) {
      const group = await this.groupRepository.findOne({
        where: { token: cleanToken },
        relations: ['exams', 'exams.course'],
      });

      if (group && group.exams && group.exams.length > 0) {
        // Find which exam in the group corresponds to student's enrolled classes
        const enrollments = await this.enrollmentRepository.find({
          where: { student_id: studentId, status: EnrollmentStatus.ACTIVE },
        });
        const enrolledClassIds = new Set(enrollments.map((e) => e.class_id));

        const matchedExam = group.exams.find(
          (ex) =>
            ex.status === ExamStatus.PUBLISHED &&
            ex.course?.class_id &&
            enrolledClassIds.has(ex.course.class_id),
        );

        if (matchedExam) {
          exam = matchedExam;
        } else {
          // Check if there is an exam in group without course constraint (general class level)
          const generalExam = group.exams.find(
            (ex) => ex.status === ExamStatus.PUBLISHED && !ex.course_id,
          );
          if (generalExam) {
            exam = generalExam;
          } else {
            throw new ForbiddenException(
              'Token valid, namun Anda tidak terdaftar pada rombel kelas yang ditugaskan untuk ujian ini.',
            );
          }
        }
      }
    }

    if (!exam || exam.status !== ExamStatus.PUBLISHED) {
      throw new NotFoundException('Token tidak valid atau ujian belum aktif');
    }

    // Security check: verify student enrollment in course's class
    if (exam.course_id) {
      const course =
        exam.course ||
        (await this.courseRepository.findOne({
          where: { id: exam.course_id },
        }));
      if (course?.class_id) {
        const isEnrolled = await this.enrollmentRepository.findOne({
          where: {
            class_id: course.class_id,
            student_id: studentId,
            status: EnrollmentStatus.ACTIVE,
          },
        });
        if (!isEnrolled) {
          throw new ForbiddenException(
            'Anda tidak terdaftar pada rombel kelas untuk ujian ini.',
          );
        }
      }
    }

    const session = await this.findOrCreateSession(exam.id, studentId);
    if (
      session.status === SessionStatus.COMPLETED ||
      session.status === SessionStatus.NEEDS_GRADING
    ) {
      throw new BadRequestException('Anda sudah menyelesaikan ujian ini.');
    }

    // Attach exam relation for response
    session.exam = exam;
    return session;
  }

  /**
   * Verify token and start exam session for a specific exam.
   * Checks course enrollment and resolves token via ExamTokenService (handles group tokens).
   */
  async verifyTokenAndStart(
    studentId: string,
    examId: string,
    dto?: TokenVerificationDto,
  ) {
    const exam = await this.examRepository.findOne({
      where: { id: examId },
      relations: ['group', 'course'],
    });
    if (!exam || exam.status !== ExamStatus.PUBLISHED) {
      throw new NotFoundException(
        'Ujian tidak ditemukan atau belum dipublikasikan',
      );
    }

    // Security check: verify student enrollment in course's class
    if (exam.course_id) {
      const course =
        exam.course ||
        (await this.courseRepository.findOne({
          where: { id: exam.course_id },
        }));
      if (course?.class_id) {
        const isEnrolled = await this.enrollmentRepository.findOne({
          where: {
            class_id: course.class_id,
            student_id: studentId,
            status: EnrollmentStatus.ACTIVE,
          },
        });
        if (!isEnrolled) {
          throw new ForbiddenException(
            'Anda tidak terdaftar pada rombel kelas untuk ujian ini.',
          );
        }
      }
    }

    // Check if session already exists for this student
    const existing = await this.sessionRepository.findOne({
      where: { exam_id: examId, student_id: studentId },
    });
    if (existing) {
      if (
        existing.status === SessionStatus.COMPLETED ||
        existing.status === SessionStatus.NEEDS_GRADING
      ) {
        throw new BadRequestException('Anda sudah menyelesaikan ujian ini.');
      }
      existing.exam = exam;
      return existing;
    }

    // Resolve authoritative token (from group if part of a group, otherwise individual token)
    const effectiveToken = this.tokenService.resolveExamToken(exam);

    if (effectiveToken && effectiveToken.trim() !== '') {
      const inputToken = (dto?.token || '').trim().toUpperCase();
      const expectedToken = effectiveToken.trim().toUpperCase();
      if (!inputToken) {
        throw new BadRequestException(
          'Token ujian wajib diisi untuk memulai ujian ini.',
        );
      }
      if (inputToken !== expectedToken) {
        throw new UnauthorizedException(
          'Token ujian tidak valid. Silakan periksa kembali token yang diberikan oleh guru/pengawas.',
        );
      }
    }

    const session = await this.findOrCreateSession(examId, studentId);
    session.exam = exam;
    return session;
  }

  /**
   * Atomically find or create an exam session using UPSERT pattern.
   * Prevents race condition where two concurrent requests create duplicate sessions.
   */
  private async findOrCreateSession(
    examId: string,
    studentId: string,
  ): Promise<ExamSession> {
    // First, try to find existing session
    const existing = await this.sessionRepository.findOne({
      where: { exam_id: examId, student_id: studentId },
    });

    if (existing) {
      return existing;
    }

    // Use query builder UPSERT to atomically insert — safe against concurrent requests
    // The unique index on (exam_id, student_id) prevents duplicates at DB level
    try {
      await this.sessionRepository
        .createQueryBuilder()
        .insert()
        .into(ExamSession)
        .values({
          exam_id: examId,
          student_id: studentId,
          status: SessionStatus.ONGOING,
          started_at: new Date(),
        })
        .orIgnore() // If row already exists (unique constraint), silently skip
        .execute();
    } catch (error) {
      this.logger.debug(
        `Session already exists for exam ${examId}, student ${studentId}`,
      );
    }

    // Fetch the session (either just created or already existing)
    const session = await this.sessionRepository.findOne({
      where: { exam_id: examId, student_id: studentId },
    });

    if (!session) {
      throw new BadRequestException(
        'Gagal memulai sesi ujian. Silakan coba lagi.',
      );
    }

    return session;
  }

  async getQuestions(studentId: string, examId: string) {
    let session = await this.sessionRepository.findOne({
      where: { exam_id: examId, student_id: studentId },
    });

    const exam = await this.examRepository.findOne({
      where: { id: examId },
      relations: ['questions'],
    });

    if (!exam) throw new NotFoundException('Ujian tidak ditemukan');

    // If session doesn't exist yet, check if exam requires a token
    if (!session) {
      if (!exam.token || exam.token.trim() === '') {
        // Seamless auto-start for exams without token requirement
        session = await this.findOrCreateSession(examId, studentId);
      } else {
        throw new UnauthorizedException(
          'Sesi ujian belum dimulai. Silakan masukkan token ujian terlebih dahulu.',
        );
      }
    }

    // Try Redis cache for safe questions payload to avoid hammering Postgres under load
    let safeQuestions = await this.cacheService.getCachedExamQuestions(examId);
    if (!safeQuestions) {
      safeQuestions = (exam.questions || []).map((q) => {
        const { correct_answer, ...safeQ } = q;
        if (safeQ.type === QuestionType.ESSAY) {
          return { ...safeQ, options: [] };
        }
        return safeQ;
      });
      safeQuestions.sort((a, b) => (a.order || 0) - (b.order || 0));
      await this.cacheService.cacheExamQuestions(examId, safeQuestions);
    }

    // Fetch previous answers from DB
    const responses = await this.responseRepository.find({
      where: { session_id: session.id },
    });

    // Also check Redis cached drafts
    const cachedDrafts = await this.cacheService.getCachedDraftAnswers(session.id);

    const questionsWithAnswers = safeQuestions.map((q) => {
      const resp = responses.find((r) => r.question_id === q.id);
      const draftAns = cachedDrafts?.[q.id];
      return {
        ...q,
        student_answer: draftAns ?? (resp ? resp.answer : null),
        is_flagged: resp ? resp.is_flagged : false,
      };
    });

    return {
      exam: {
        id: exam.id,
        title: exam.title,
        duration_minutes: exam.duration_minutes,
      },
      session: {
        id: session.id,
        status: session.status,
        started_at: session.started_at,
        submitted_at: session.submitted_at,
      },
      questions: questionsWithAnswers,
    };
  }

  /**
   * Sync draft answer using UPSERT pattern with Redis caching for ultra-low latency.
   */
  async syncDraft(studentId: string, examId: string, dto: SyncDraftDto) {
    const session = await this.sessionRepository.findOne({
      where: { exam_id: examId, student_id: studentId },
    });
    if (!session || session.status !== SessionStatus.ONGOING) {
      throw new BadRequestException(
        'Sesi ujian tidak ditemukan atau sudah berakhir.',
      );
    }

    // Cache draft in Redis instantly
    if (dto.answer !== undefined && dto.answer !== null) {
      await this.cacheService.cacheDraftAnswer(
        session.id,
        dto.question_id,
        String(dto.answer),
      );
    }

    // Atomic UPSERT: insert or update based on unique (session_id, question_id) constraint
    await this.responseRepository
      .createQueryBuilder()
      .insert()
      .into(ExamResponse)
      .values({
        session_id: session.id,
        question_id: dto.question_id,
        answer: dto.answer ?? null,
        is_flagged: dto.is_flagged ?? false,
      })
      .orUpdate(['answer', 'is_flagged', 'updated_at'], [
        'session_id',
        'question_id',
      ])
      .execute();

    return { success: true };
  }

  /**
   * Submit exam with database transaction and pessimistic locking.
   * Prevents race conditions from double-submission and validates
   * timing server-side to prevent client clock manipulation.
   */
  async submitExam(
    studentId: string,
    examId: string,
    tenantId: string,
    answersPayload?: Array<{
      question_id: string;
      answer?: string;
      selected_option?: string;
      is_flagged?: boolean;
    }>,
  ) {
    // Use the repository's DataSource for transaction management
    const dataSource = this.sessionRepository.manager.connection;
    const queryRunner = dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Lock the session row with FOR UPDATE to prevent concurrent modifications
      const session = await queryRunner.manager.findOne(ExamSession, {
        where: { exam_id: examId, student_id: studentId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!session) {
        throw new BadRequestException(
          'Sesi ujian tidak ditemukan. Pastikan Anda sudah memulai ujian.',
        );
      }

      if (session.status !== SessionStatus.ONGOING) {
        throw new BadRequestException(
          'Ujian sudah disubmit sebelumnya atau sesi sudah berakhir.',
        );
      }

      // Fetch exam with questions
      const exam = await queryRunner.manager.findOne(Exam, {
        where: { id: examId },
        relations: ['questions'],
      });

      if (!exam) {
        throw new NotFoundException('Ujian tidak ditemukan.');
      }

      // If client supplied answers array in final submit payload, guarantee each is saved via single bulk upsert
      if (Array.isArray(answersPayload) && answersPayload.length > 0) {
        const valuesToUpsert = answersPayload
          .filter((ans) => Boolean(ans.question_id))
          .map((ans) => ({
            session_id: session.id,
            question_id: ans.question_id,
            answer: ans.answer ?? ans.selected_option ?? null,
            is_flagged: Boolean(ans.is_flagged),
          }));

        if (valuesToUpsert.length > 0) {
          await queryRunner.manager
            .createQueryBuilder()
            .insert()
            .into(ExamResponse)
            .values(valuesToUpsert)
            .orUpdate(['answer', 'is_flagged', 'updated_at'], [
              'session_id',
              'question_id',
            ])
            .execute();
        }
      }

      // Server-side time validation — prevents client clock manipulation
      const currentTime = new Date();
      let isDurationLate = false;

      // Validate against session duration (server-authoritative timer)
      if (session.started_at) {
        const elapsedMs =
          currentTime.getTime() - session.started_at.getTime();
        const maxDurationMs =
          (exam.duration_minutes + (exam.late_submission_allowed_minutes || 0)) *
          60 *
          1000;

        // Generous grace period of 3 minutes for network latency and connection queueing
        const gracePeriodMs = 180000;
        if (elapsedMs > maxDurationMs + gracePeriodMs) {
          this.logger.warn(
            `Late submission recorded: exam ${examId}, student ${studentId}, elapsed ${elapsedMs}ms > max ${maxDurationMs}ms`,
          );
          isDurationLate = true;
        }
      }

      // Calculate late submission based on exam schedule
      const examEndTime = this.examStatusCalculator.combineDateTime(
        exam.date,
        exam.end_time,
      );

      // Set submission metadata (flag late without discarding student answers)
      session.submitted_at = currentTime;
      session.is_late_submission = isDurationLate || currentTime > examEndTime;

      // Determine status based on question types
      const hasEssayQuestions = exam.questions.some(
        (q) => q.type === QuestionType.ESSAY,
      );
      session.status = hasEssayQuestions
        ? SessionStatus.NEEDS_GRADING
        : SessionStatus.COMPLETED;

      await queryRunner.manager.save(ExamSession, session);
      await queryRunner.commitTransaction();

      // Queue grading job AFTER successful transaction commit
      try {
        await this.gradingQueue.add('grade-exam', {
          sessionId: session.id,
          examId: examId,
          studentId: studentId,
          tenantId: tenantId,
        });
      } catch (queueErr) {
        // Synchronous fallback if BullMQ/Redis is unavailable
        this.logger.warn(
          `Queue unavailable, running synchronous grading for session ${session.id}: ${queueErr.message}`,
        );
        await this.gradeSynchronously(session.id, exam);
      }

      return { message: 'Jawaban ujian berhasil dikirim.' };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Synchronous grading fallback when BullMQ/Redis is unavailable.
   * Only grades multiple choice questions; essays are flagged for manual grading.
   */
  private async gradeSynchronously(
    sessionId: string,
    exam: Exam,
  ): Promise<void> {
    const responses = await this.responseRepository.find({
      where: { session_id: sessionId },
    });
    const questions = exam.questions || [];

    let totalScore = 0;
    let hasEssay = false;

    for (const response of responses) {
      const q = questions.find(
        (question) => question.id === response.question_id,
      );
      if (!q) continue;

      if (q.type === QuestionType.MULTIPLE_CHOICE) {
        if (response.answer === q.correct_answer) {
          response.is_correct = true;
          response.score = q.weight;
          totalScore += Number(q.weight || 0);
        } else {
          response.is_correct = false;
          response.score = 0;
        }
        await this.responseRepository.save(response);
      } else if (q.type === QuestionType.ESSAY) {
        hasEssay = true;
      }
    }

    // Update session with computed score
    await this.sessionRepository.update(sessionId, {
      final_score: totalScore,
      status: hasEssay
        ? SessionStatus.NEEDS_GRADING
        : SessionStatus.COMPLETED,
    });
  }

  private formatDateToYYYYMMDD(date: Date | string): string {
    if (typeof date === 'string') return date.split('T')[0];
    if (date instanceof Date) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    }
    return String(date).split('T')[0];
  }
}

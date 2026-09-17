import {
  Injectable,
  Scope,
  NotFoundException,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectTenantRepository } from '../multi-tenant/decorators';
import { Repository, IsNull, In } from 'typeorm';
import { Exam, ExamStatus } from './entities/exam.entity';
import { ExamSession, SessionStatus } from './entities/exam-session.entity';
import { ExamResponse } from './entities/exam-response.entity';
import { Student } from '../student/entities/student.entity';
import { Course } from '../course/entities/course.entity';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { TokenVerificationDto, SyncDraftDto } from './dto/student-exam.dto';
import { ExamStatusCalculator } from './services/exam-status-calculator.service';
import {
  ExamWithStatusResponseDto,
  SubjectDto,
  UserDto,
} from './dto/exam-with-status-response.dto';
import { QuestionBreakdownDto } from './dto/question-breakdown.dto';
import { ExamSessionDto } from './dto/exam-session.dto';
import { QuestionType } from './entities/exam-question.entity';
import { ClassEnrollment } from '../class-enrollment/entities/class-enrollment.entity';

@Injectable({ scope: Scope.REQUEST })
export class ExamExecutionService {
  constructor(
    @InjectTenantRepository(Exam)
    private examRepository: Repository<Exam>,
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
  ) {}

  async findStudentExams(userId: string) {
    const student = await this.studentRepository.findOne({
      where: { userId } as any,
    });
    if (!student) throw new NotFoundException('Data siswa tidak ditemukan');

    // Find student classes/courses via enrollments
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

    // Build where conditions dynamically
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

    // Find published exams for this student
    const exams = await this.examRepository.find({
      where: whereConditions,
      relations: ['subject', 'course'],
      order: { date: 'DESC', start_time: 'DESC' },
    });

    // Get sessions for these exams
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
   * Implements Requirements 1.1-1.8, 10.1, 10.2, 10.4
   */
  async findStudentExamsWithStatus(
    userId: string,
  ): Promise<ExamWithStatusResponseDto[]> {
    // 1. Find student record
    const student = await this.studentRepository.findOne({
      where: { userId } as any,
    });
    if (!student) throw new NotFoundException('Data siswa tidak ditemukan');

    // 2. Find student's enrolled courses via enrollments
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

    // 3. Build where conditions for exams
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

    // 4. Query exams with all required relations
    const exams = await this.examRepository.find({
      where: whereConditions,
      relations: ['subject', 'created_by', 'questions'],
      order: { date: 'ASC', start_time: 'ASC' },
    });

    // 5. Fetch all exam sessions for the student
    const examIds = exams.map((e) => e.id);
    const sessions = await this.sessionRepository.find({
      where: {
        student_id: userId,
        exam_id: In(examIds),
      },
    });

    // 6. Build session map for quick lookup
    const sessionMap = new Map<string, ExamSession>();
    sessions.forEach((session) => {
      sessionMap.set(session.exam_id, session);
    });

    // 7. Calculate status and build response for each exam
    const currentTime = new Date();
    const results: ExamWithStatusResponseDto[] = exams.map((exam) => {
      const session = sessionMap.get(exam.id) || null;

      // Calculate status using ExamStatusCalculator
      const statusResult = this.examStatusCalculator.calculateStatus(
        exam,
        session,
        currentTime,
      );

      // Build question breakdown
      const questionBreakdown: QuestionBreakdownDto = {
        total: exam.questions.length,
        multiple_choice: exam.questions.filter(
          (q) => q.type === QuestionType.MULTIPLE_CHOICE,
        ).length,
        essay: exam.questions.filter((q) => q.type === QuestionType.ESSAY)
          .length,
      };

      // Build subject DTO
      const subjectDto: SubjectDto = {
        id: exam.subject.id,
        name: exam.subject.name,
      };

      // Build created_by user DTO
      const userDto: UserDto = {
        id: exam.created_by.id,
        name: exam.created_by.fullName,
      };

      // Build session DTO if session exists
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

      // Build response DTO
      const response: ExamWithStatusResponseDto = {
        id: exam.id,
        title: exam.title,
        description: exam.description,
        date:
          exam.date instanceof Date
            ? exam.date.toISOString().split('T')[0]
            : new Date(exam.date).toISOString().split('T')[0], // Format as YYYY-MM-DD
        start_time: exam.start_time,
        end_time: exam.end_time,
        duration_minutes: exam.duration_minutes,
        late_submission_allowed_minutes: exam.late_submission_allowed_minutes,
        score_published: exam.score_published,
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

  async startByToken(studentId: string, dto: TokenVerificationDto) {
    const exam = await this.examRepository.findOne({
      where: { token: dto.token },
    });
    if (!exam || exam.status !== ExamStatus.PUBLISHED) {
      throw new NotFoundException('Token tidak valid atau ujian belum aktif');
    }

    let session = await this.sessionRepository.findOne({
      where: { exam_id: exam.id, student_id: studentId },
      relations: ['exam'],
    });

    if (!session) {
      session = this.sessionRepository.create({
        exam_id: exam.id,
        student_id: studentId,
        status: SessionStatus.ONGOING,
        started_at: new Date(),
      });
      session = await this.sessionRepository.save(session);
      // Attach exam for returning
      session.exam = exam;
    }

    return session;
  }

  async verifyTokenAndStart(
    studentId: string,
    examId: string,
    dto: TokenVerificationDto,
  ) {
    const exam = await this.examRepository.findOne({ where: { id: examId } });
    if (!exam || exam.status !== ExamStatus.PUBLISHED) {
      throw new NotFoundException('Exam not found or not published');
    }

    if (exam.token !== dto.token) {
      throw new UnauthorizedException('Token is invalid');
    }

    let session = await this.sessionRepository.findOne({
      where: { exam_id: examId, student_id: studentId },
    });

    if (!session) {
      session = this.sessionRepository.create({
        exam_id: examId,
        student_id: studentId,
        status: SessionStatus.ONGOING,
        started_at: new Date(),
      });
      session = await this.sessionRepository.save(session);
    }

    return session;
  }

  async getQuestions(studentId: string, examId: string) {
    const session = await this.sessionRepository.findOne({
      where: { exam_id: examId, student_id: studentId },
    });
    if (!session) throw new UnauthorizedException('Session not started');

    const exam = await this.examRepository.findOne({
      where: { id: examId },
      relations: ['questions'],
    });

    if (!exam) throw new NotFoundException('Exam not found');

    const safeQuestions = exam.questions.map((q) => {
      const { correct_answer, ...safeQ } = q;
      // Strip rubric/options for essay questions to prevent answer key leak
      if (safeQ.type === QuestionType.ESSAY) {
        return { ...safeQ, options: [] };
      }
      return safeQ;
    });

    // Make sure we include previous answers from ExamResponse if student already answered
    const responses = await this.responseRepository.find({
      where: { session_id: session.id },
    });

    // Map responses to questions
    const questionsWithAnswers = safeQuestions.map((q) => {
      const resp = responses.find((r) => r.question_id === q.id);
      return {
        ...q,
        student_answer: resp ? resp.answer : null,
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

  async syncDraft(studentId: string, examId: string, dto: SyncDraftDto) {
    const session = await this.sessionRepository.findOne({
      where: { exam_id: examId, student_id: studentId },
    });
    if (!session || session.status !== SessionStatus.ONGOING) {
      throw new BadRequestException('Session does not exist or has ended');
    }

    let response = await this.responseRepository.findOne({
      where: { session_id: session.id, question_id: dto.question_id },
    });

    if (!response) {
      response = this.responseRepository.create({
        session_id: session.id,
        question_id: dto.question_id,
        answer: dto.answer,
        is_flagged: dto.is_flagged ?? false,
      });
    } else {
      if (dto.answer !== undefined) response.answer = dto.answer;
      if (dto.is_flagged !== undefined) response.is_flagged = dto.is_flagged;
    }

    await this.responseRepository.save(response);
    return { success: true };
  }

  async submitExam(studentId: string, examId: string, tenantId: string) {
    const session = await this.sessionRepository.findOne({
      where: { exam_id: examId, student_id: studentId },
    });
    if (!session || session.status !== SessionStatus.ONGOING) {
      throw new BadRequestException('Session does not exist or has ended');
    }

    // Fetch exam with questions to check for essay questions and time constraints
    const exam = await this.examRepository.findOne({
      where: { id: examId },
      relations: ['questions'],
    });
    if (!exam) {
      throw new NotFoundException('Exam not found');
    }

    // Calculate exam end time and late submission deadline
    const examDate = new Date(exam.date);
    const [endHours, endMinutes] = exam.end_time.split(':').map(Number);
    const examEndTime = new Date(examDate);
    examEndTime.setHours(endHours, endMinutes, 0, 0);

    const lateSubmissionDeadline = new Date(examEndTime);
    lateSubmissionDeadline.setMinutes(
      lateSubmissionDeadline.getMinutes() +
        exam.late_submission_allowed_minutes,
    );

    const currentTime = new Date();

    // Check if submission exceeds late window
    if (currentTime > lateSubmissionDeadline) {
      throw new BadRequestException('Waktu pengumpulan telah berakhir');
    }

    // Set submission timestamp
    session.submitted_at = currentTime;

    // Check if submission is late (after end_time but within late window)
    if (currentTime > examEndTime) {
      session.is_late_submission = true;
    }

    // Check if exam has essay questions
    const hasEssayQuestions = exam.questions.some(
      (q) => q.type === QuestionType.ESSAY,
    );

    // Update session status based on essay question presence
    if (hasEssayQuestions) {
      session.status = SessionStatus.NEEDS_GRADING;
    } else {
      session.status = SessionStatus.COMPLETED;
    }

    await this.sessionRepository.save(session);

    try {
      await this.gradingQueue.add('grade-exam', {
        sessionId: session.id,
        examId: examId,
        studentId: studentId,
        tenantId: tenantId,
      });
    } catch (queueErr) {
      // Synchronous fallback if BullMQ/Redis is down/unavailable (ISS-020)
      const responses = await this.responseRepository.find({
        where: { session_id: session.id },
      });
      const questions = exam.questions || [];

      let totalScore = 0;
      let hasEssay = false;

      for (const response of responses) {
        const q = questions.find((question) => question.id === response.question_id);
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

      session.final_score = totalScore;
      session.status = hasEssay ? SessionStatus.NEEDS_GRADING : SessionStatus.COMPLETED;
      await this.sessionRepository.save(session);
    }

    return { message: 'Exam submitted successfully' };
  }
}

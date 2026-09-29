import {
  Injectable,
  Scope,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { InjectTenantRepository } from '../multi-tenant/decorators';
import { Repository, Not } from 'typeorm';
import { Exam, ExamStatus } from './entities/exam.entity';
import { ExamQuestion, QuestionType } from './entities/exam-question.entity';
import { ExamSession, SessionStatus } from './entities/exam-session.entity';
import { ExamResponse } from './entities/exam-response.entity';
import { Course } from '../course/entities/course.entity';
import { CreateExamDto } from './dto/create-exam.dto';
import { UpdateExamDto } from './dto/update-exam.dto';
import { CreateQuestionDto } from './dto/create-question.dto';
import { AcademicYearContextService } from '../academic-year/services/academic-year-context.service';
import { UserRole } from '../user/entities/user.entity';
import { ExamCacheService } from './exam-cache.service';

@Injectable({ scope: Scope.REQUEST })
export class ExamService {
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
    private cacheService: ExamCacheService,
  ) {}

  // ─── Helpers ────────────────────────────────────────────────────────────────

  private timeToMinutes(time: string): number {
    if (!time) return 0;
    const [hours, minutes] = time.split(':').map(Number);
    return (hours || 0) * 60 + (minutes || 0);
  }

  private calcDuration(start_time: string, end_time: string): number {
    const startMin = this.timeToMinutes(start_time);
    const endMin = this.timeToMinutes(end_time);
    const diff = endMin - startMin;
    if (diff <= 0) throw new BadRequestException('Waktu selesai harus lebih besar dari waktu mulai');
    return diff;
  }

  /**
   * Normalizes arbitrary questions input from frontend into standard ExamQuestion entities
   */
  private normalizeQuestions(rawQuestions: any[], examId: string): ExamQuestion[] {
    if (!rawQuestions || !Array.isArray(rawQuestions) || rawQuestions.length === 0) {
      return [];
    }

    const count = rawQuestions.length;
    const baseWeight = Math.floor(100 / count);
    const remainder = 100 - baseWeight * count;

    // Check if custom weights are provided and valid
    const hasCustomWeights = rawQuestions.every(q => q.weight !== undefined && q.weight !== null);
    const totalCustomWeight = hasCustomWeights
      ? rawQuestions.reduce((sum, q) => sum + Number(q.weight), 0)
      : 0;

    // Rebalance to 100 if weights missing or don't sum to exactly 100 (ISS-017)
    const useAutoWeight = !hasCustomWeights || totalCustomWeight !== 100;

    return rawQuestions.map((q, idx) => {
      // Normalize type: 'multiple_choice', 'MULTIPLE_CHOICE', 'essay', etc.
      const rawType = String(q.type || '').toLowerCase();
      const type = rawType.includes('essay') ? QuestionType.ESSAY : QuestionType.MULTIPLE_CHOICE;

      // Normalize options: array of strings or array of { id, text } objects
      let options = q.options;
      if (type === QuestionType.ESSAY) {
        if (q.rubric) {
          options = [{ rubric: String(q.rubric) }];
        } else if (Array.isArray(options) && options.length > 0 && options[0]?.rubric) {
          options = options;
        } else {
          options = [];
        }
      } else if (Array.isArray(options)) {
        options = options.map((opt, oIdx) => {
          if (typeof opt === 'object' && opt !== null && opt.text !== undefined) {
            return { id: opt.id || String.fromCharCode(97 + oIdx), text: String(opt.text) };
          }
          return { id: String.fromCharCode(97 + oIdx), text: String(opt ?? '') };
        });
      } else {
        options = [];
      }

      // Normalize correct_answer: index number or string letter ('a', 'b', 'c', 'd')
      let correctAnswer = q.correct_answer ?? q.correctAnswer;
      if (type === QuestionType.ESSAY) {
        correctAnswer = typeof correctAnswer === 'string' && correctAnswer.length <= 50 ? correctAnswer.trim() : null;
      } else if (typeof correctAnswer === 'number') {
        correctAnswer = String.fromCharCode(97 + correctAnswer);
      } else if (typeof correctAnswer === 'string') {
        correctAnswer = correctAnswer.trim().toLowerCase();
      } else {
        correctAnswer = 'a';
      }

      const weight = useAutoWeight
        ? baseWeight + (idx === count - 1 ? remainder : 0)
        : Number(q.weight ?? q.points);
      const order = Number(q.order ?? q.number) || (idx + 1);

      return this.questionRepository.create({
        exam_id: examId,
        type,
        text: String(q.text || ''),
        options,
        correct_answer: correctAnswer,
        weight,
        order,
      });
    });
  }

  /**
   * Enriches exam entity with real aggregated stats (student count, submission count, average score, pass/remedial)
   */
  private enrichExamMetrics(exam: Exam): any {
    const totalQuestions = exam.questions?.length || 0;
    const totalStudents = (exam.course as any)?.class?.current_students || 0;
    const sessions = exam.sessions || [];

    const submittedSessions = sessions.filter(
      (s) => s.status === SessionStatus.COMPLETED || Boolean(s.submitted_at),
    );
    const submittedCount = submittedSessions.length;
    const needsGradingCount = sessions.filter(
      (s) => s.status === SessionStatus.NEEDS_GRADING,
    ).length;

    const scores = submittedSessions
      .map((s) => Number(s.final_score))
      .filter((sc) => !isNaN(sc));

    const avgScore = scores.length > 0
      ? Number((scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1))
      : 0;
    const highestScore = scores.length > 0 ? Math.max(...scores) : 0;
    const lowestScore = scores.length > 0 ? Math.min(...scores) : 0;

    const kkm = exam.kkm || 75;
    const passedCount = scores.filter((sc) => sc >= kkm).length;
    const remedialCount = scores.filter((sc) => sc < kkm).length;

    return {
      ...exam,
      kkm,
      total_questions: totalQuestions,
      total_students: totalStudents,
      submitted_count: submittedCount,
      needs_grading_count: needsGradingCount,
      avg_score: avgScore,
      highest_score: highestScore,
      lowest_score: lowestScore,
      passed_count: passedCount,
      remedial_count: remedialCount,
    };
  }

  // ─── Conflict Check ─────────────────────────────────────────────────────────

  private async checkScheduleConflict(
    date: string,
    start_time: string,
    end_time: string,
    subject_id: string,
    class_level: string | null,
    course_id: string | null,
    excludeExamId?: string,
  ): Promise<void> {
    // Only check conflict against PUBLISHED exams. DRAFT exams never conflict.
    const existingExams = await this.examRepository.find({
      where: {
        date: date as any,
        status: ExamStatus.PUBLISHED,
        ...(course_id
          ? { course_id }
          : class_level
          ? { subject_id, class_level: class_level as any }
          : {}),
      },
    });

    for (const existing of existingExams) {
      if (excludeExamId && existing.id === excludeExamId) continue;

      const existStart = this.timeToMinutes(existing.start_time);
      const existEnd = this.timeToMinutes(existing.end_time);
      const newStart = this.timeToMinutes(start_time);
      const newEnd = this.timeToMinutes(end_time);

      // Check overlap: [newStart, newEnd) overlaps [existStart, existEnd)
      const hasOverlap = newStart < existEnd && newEnd > existStart;
      if (hasOverlap) {
        throw new ConflictException(
          `Terdapat konflik jadwal dengan ujian "${existing.title}" pada ${existing.start_time} - ${existing.end_time}`,
        );
      }
    }
  }

  // ─── CRUD ───────────────────────────────────────────────────────────────────

  async createExam(userId: string, createExamDto: CreateExamDto) {
    const { course_id, start_time, end_time } = createExamDto;

    // Auto-calculate duration from start/end
    const duration_minutes = createExamDto.duration_minutes || this.calcDuration(start_time, end_time);

    let subject_id = createExamDto.subject_id;
    let class_level = createExamDto.class_level ?? null;
    let academic_year_id = createExamDto.academic_year_id;

    // If course_id is provided, derive subject & class_level from the Course
    if (course_id) {
      const course = await this.courseRepository.findOne({
        where: { id: course_id },
        relations: ['class', 'subject'],
      });
      if (!course) throw new NotFoundException('Course tidak ditemukan');
      subject_id = course.subject_id;
      class_level = course.class?.level ?? null;
      if (!academic_year_id) {
        academic_year_id = course.academic_year_id;
      }
    }

    if (!academic_year_id) {
      try {
        academic_year_id = AcademicYearContextService.getAcademicYearId();
      } catch (err) {}
    }

    if (!subject_id) {
      throw new BadRequestException('Mata pelajaran wajib ditentukan');
    }

    // Determine publish status
    const shouldPublish =
      String(createExamDto.status || '').toUpperCase() === 'PUBLISHED' ||
      Boolean(createExamDto.is_published);

    if (shouldPublish) {
      if (!createExamDto.questions || createExamDto.questions.length === 0) {
        throw new BadRequestException('Ujian harus memiliki minimal 1 butir soal sebelum diterbitkan');
      }
      await this.checkScheduleConflict(
        createExamDto.date,
        start_time,
        end_time,
        subject_id,
        class_level as string | null,
        course_id ?? null,
      );
    }

    const token = shouldPublish ? Math.floor(100000 + Math.random() * 900000).toString() : null;
    const kkm = Number(createExamDto.kkm) || 75;

    const exam = this.examRepository.create({
      title: createExamDto.title,
      description: createExamDto.description,
      date: createExamDto.date as any,
      start_time,
      end_time,
      duration_minutes,
      status: shouldPublish ? ExamStatus.PUBLISHED : ExamStatus.DRAFT,
      is_active: shouldPublish,
      token,
      kkm,
      exam_type: createExamDto.exam_type || 'multiple_choice',
      academic_year_id,
      subject_id,
      class_level: class_level as any,
      course_id: course_id ?? null,
      session_id: createExamDto.session_id ?? null,
      created_by_id: userId,
    });
    const savedExam = await this.examRepository.save(exam);

    // Save normalized questions
    if (createExamDto.questions && Array.isArray(createExamDto.questions) && createExamDto.questions.length > 0) {
      const questionEntities = this.normalizeQuestions(createExamDto.questions, savedExam.id);
      await this.questionRepository.save(questionEntities);
    }

    return this.findOne(savedExam.id);
  }

  private async verifyExamOwnership(examId: string, user?: any): Promise<Exam> {
    const exam = await this.examRepository.findOne({
      where: { id: examId },
      relations: ['questions', 'subject', 'created_by', 'course', 'course.class', 'session', 'sessions'],
    });
    if (!exam) throw new NotFoundException('Ujian tidak ditemukan');

    if (user && user.role === UserRole.TEACHER) {
      const isCreator = exam.created_by_id === user.id;
      const isCourseTeacher = exam.course?.teacher_id === user.id;
      if (!isCreator && !isCourseTeacher) {
        throw new ForbiddenException('Anda tidak memiliki izin untuk mengelola ujian ini');
      }
    }
    return exam;
  }

  async findAll(user?: any) {
    let whereCondition: any = {};
    try {
      const academicYearId = AcademicYearContextService.getAcademicYearId();
      if (academicYearId) {
        whereCondition = { academic_year_id: academicYearId };
      }
    } catch (error) {
      // Not tracked
    }

    if (user && user.role === UserRole.TEACHER) {
      const teacherCourses = await this.courseRepository.find({
        where: { teacher_id: user.id },
        select: ['id'],
      });
      const teacherCourseIds = teacherCourses.map((c) => c.id);

      const queryBuilder = this.examRepository
        .createQueryBuilder('exam')
        .leftJoinAndSelect('exam.questions', 'questions')
        .leftJoinAndSelect('exam.subject', 'subject')
        .leftJoinAndSelect('exam.created_by', 'created_by')
        .leftJoinAndSelect('exam.course', 'course')
        .leftJoinAndSelect('course.class', 'class')
        .leftJoinAndSelect('exam.session', 'session')
        .leftJoinAndSelect('exam.sessions', 'sessions');

      if (whereCondition.academic_year_id) {
        queryBuilder.where('exam.academic_year_id = :academicYearId', {
          academicYearId: whereCondition.academic_year_id,
        });
      }

      if (teacherCourseIds.length > 0) {
        queryBuilder.andWhere(
          '(exam.created_by_id = :userId OR exam.course_id IN (:...courseIds))',
          { userId: user.id, courseIds: teacherCourseIds },
        );
      } else {
        queryBuilder.andWhere('exam.created_by_id = :userId', { userId: user.id });
      }

      queryBuilder.orderBy('exam.created_at', 'DESC');
      const exams = await queryBuilder.getMany();
      return exams.map((exam) => this.enrichExamMetrics(exam));
    }

    const exams = await this.examRepository.find({
      where: whereCondition,
      relations: ['questions', 'subject', 'created_by', 'course', 'course.class', 'session', 'sessions'],
      order: { created_at: 'DESC' },
    });

    return exams.map((exam) => this.enrichExamMetrics(exam));
  }

  async findOne(id: string, user?: any) {
    const exam = await this.verifyExamOwnership(id, user);
    return this.enrichExamMetrics(exam);
  }

  async updateExam(id: string, updateDto: UpdateExamDto, user?: any) {
    const exam = await this.verifyExamOwnership(id, user);

    // Check if students have already submitted or started
    const activeSessionCount = await this.sessionRepository.count({
      where: { exam_id: id, status: Not(SessionStatus.NOT_STARTED) },
    });

    const isLocked = activeSessionCount > 0;

    const start_time = updateDto.start_time ?? exam.start_time;
    const end_time = updateDto.end_time ?? exam.end_time;
    const duration_minutes = this.calcDuration(start_time, end_time);

    let subject_id = updateDto.subject_id ?? exam.subject_id;
    let class_level: any = updateDto.class_level ?? exam.class_level;
    let course_id: string | null = updateDto.course_id ?? exam.course_id;

    if (updateDto.course_id && updateDto.course_id !== exam.course_id) {
      if (isLocked) throw new BadRequestException('Tidak dapat memindahkan kelas untuk ujian yang sedang/sudah dikerjakan');
      const course = await this.courseRepository.findOne({
        where: { id: updateDto.course_id },
        relations: ['class', 'subject'],
      });
      if (!course) throw new NotFoundException('Course tidak ditemukan');
      subject_id = course.subject_id;
      class_level = course.class?.level ?? null;
    }

    const shouldPublish =
      String(updateDto.status || '').toUpperCase() === 'PUBLISHED' ||
      Boolean(updateDto.is_published);

    if (shouldPublish && exam.status !== ExamStatus.PUBLISHED) {
      const qCount = updateDto.questions ? updateDto.questions.length : (exam.questions?.length || 0);
      if (qCount === 0) {
        throw new BadRequestException('Ujian harus memiliki minimal 1 soal sebelum diterbitkan');
      }
      const date = updateDto.date ?? String(exam.date);
      await this.checkScheduleConflict(date, start_time, end_time, subject_id, class_level, course_id, id);
      exam.status = ExamStatus.PUBLISHED;
      exam.is_active = true;
      if (!exam.token) {
        exam.token = Math.floor(100000 + Math.random() * 900000).toString();
      }
    } else if (updateDto.status === ExamStatus.DRAFT) {
      if (isLocked) throw new BadRequestException('Ujian yang sudah dikerjakan siswa tidak dapat diubah kembali menjadi Draf');
      exam.status = ExamStatus.DRAFT;
      exam.is_active = false;
    }

    if (updateDto.title) exam.title = updateDto.title;
    if (updateDto.description !== undefined) exam.description = updateDto.description;
    if (updateDto.date) exam.date = updateDto.date as any;
    if (updateDto.kkm !== undefined) exam.kkm = Number(updateDto.kkm);
    if (updateDto.exam_type) exam.exam_type = updateDto.exam_type;
    exam.start_time = start_time;
    exam.end_time = end_time;
    exam.duration_minutes = duration_minutes;
    exam.subject_id = subject_id;
    exam.class_level = class_level;
    exam.course_id = course_id;

    await this.examRepository.save(exam);

    // Sync questions if provided and no active sessions exist
    if (updateDto.questions && Array.isArray(updateDto.questions)) {
      if (isLocked) {
        throw new BadRequestException('Butir soal tidak dapat diubah karena siswa sudah mulai mengerjakan ujian');
      }
      await this.questionRepository.delete({ exam_id: id });
      const questionEntities = this.normalizeQuestions(updateDto.questions, id);
      if (questionEntities.length > 0) {
        await this.questionRepository.save(questionEntities);
      }
      await this.cacheService.invalidateExamQuestions(id);
    }

    return this.findOne(id, user);
  }

  async deleteExam(id: string, user?: any) {
    const exam = await this.verifyExamOwnership(id, user);

    // Check if any student sessions exist
    const sessionCount = await this.sessionRepository.count({ where: { exam_id: id } });
    if (sessionCount > 0) {
      throw new BadRequestException('Ujian yang sudah dikerjakan siswa tidak dapat dihapus');
    }

    // Delete questions first
    await this.questionRepository.delete({ exam_id: id });
    await this.examRepository.remove(exam);
    return { success: true, message: 'Ujian berhasil dihapus' };
  }

  // ─── Questions ──────────────────────────────────────────────────────────────

  async getExamQuestions(examId: string, user?: any) {
    await this.verifyExamOwnership(examId, user);
    return this.questionRepository.find({
      where: { exam_id: examId },
      order: { order: 'ASC' },
    });
  }

  async addQuestion(examId: string, validateDto: CreateQuestionDto, user?: any) {
    await this.verifyExamOwnership(examId, user);

    const activeSessions = await this.sessionRepository.count({
      where: { exam_id: examId, status: Not(SessionStatus.NOT_STARTED) },
    });
    if (activeSessions > 0) {
      throw new BadRequestException('Tidak dapat menambah butir soal karena ujian sudah mulai dikerjakan');
    }

    const count = await this.questionRepository.count({ where: { exam_id: examId } });
    const normalized = this.normalizeQuestions([{ ...validateDto, order: validateDto.order ?? count + 1 }], examId);
    const saved = await this.questionRepository.save(normalized[0]);
    await this.cacheService.invalidateExamQuestions(examId);
    return saved;
  }

  async addQuestionsBulk(examId: string, rawQuestions: any[], user?: any) {
    await this.verifyExamOwnership(examId, user);

    const activeSessions = await this.sessionRepository.count({
      where: { exam_id: examId, status: Not(SessionStatus.NOT_STARTED) },
    });
    if (activeSessions > 0) {
      throw new BadRequestException('Tidak dapat menambah butir soal karena ujian sudah mulai dikerjakan');
    }

    if (!rawQuestions || !Array.isArray(rawQuestions) || rawQuestions.length === 0) {
      return [];
    }

    const currentCount = await this.questionRepository.count({ where: { exam_id: examId } });
    const questionsWithOrder = rawQuestions.map((q, idx) => ({
      ...q,
      order: q.order ?? (currentCount + idx + 1),
    }));
    const normalized = this.normalizeQuestions(questionsWithOrder, examId);
    const saved = await this.questionRepository.save(normalized);
    await this.cacheService.invalidateExamQuestions(examId);
    return saved;
  }

  async updateQuestion(examId: string, questionId: string, data: Partial<CreateQuestionDto>, user?: any) {
    await this.verifyExamOwnership(examId, user);

    const question = await this.questionRepository.findOne({
      where: { id: questionId, exam_id: examId },
    });
    if (!question) throw new NotFoundException('Soal tidak ditemukan');

    const activeSessions = await this.sessionRepository.count({
      where: { exam_id: examId, status: Not(SessionStatus.NOT_STARTED) },
    });
    if (activeSessions > 0) {
      throw new BadRequestException('Tidak dapat mengubah butir soal karena ujian sudah mulai dikerjakan');
    }

    const normalized = this.normalizeQuestions([{ ...question, ...data }], examId);
    Object.assign(question, normalized[0]);
    const saved = await this.questionRepository.save(question);
    await this.cacheService.invalidateExamQuestions(examId);
    return saved;
  }

  async deleteQuestion(examId: string, questionId: string, user?: any) {
    await this.verifyExamOwnership(examId, user);

    const question = await this.questionRepository.findOne({
      where: { id: questionId, exam_id: examId },
    });
    if (!question) throw new NotFoundException('Soal tidak ditemukan');

    const activeSessions = await this.sessionRepository.count({
      where: { exam_id: examId, status: Not(SessionStatus.NOT_STARTED) },
    });
    if (activeSessions > 0) {
      throw new BadRequestException('Tidak dapat menghapus butir soal karena ujian sudah mulai dikerjakan');
    }

    await this.questionRepository.remove(question);
    await this.cacheService.invalidateExamQuestions(examId);
  }

  // ─── Publish ─────────────────────────────────────────────────────────────────

  async publishExam(id: string, user?: any) {
    const exam = await this.verifyExamOwnership(id, user);

    if (!exam.questions || exam.questions.length === 0) {
      throw new BadRequestException('Ujian harus memiliki minimal 1 butir soal sebelum diterbitkan');
    }

    // Auto-normalize question weights so total is exactly 100
    const count = exam.questions.length;
    const baseWeight = Math.floor(100 / count);
    const remainder = 100 - baseWeight * count;
    for (let i = 0; i < count; i++) {
      exam.questions[i].weight = baseWeight + (i === count - 1 ? remainder : 0);
      await this.questionRepository.save(exam.questions[i]);
    }
    await this.cacheService.invalidateExamQuestions(id);

    // Check conflict against published exams
    await this.checkScheduleConflict(
      String(exam.date),
      exam.start_time,
      exam.end_time,
      exam.subject_id,
      exam.class_level,
      exam.course_id,
      id,
    );

    const token = exam.token || Math.floor(100000 + Math.random() * 900000).toString();
    exam.status = ExamStatus.PUBLISHED;
    exam.is_active = true;
    exam.token = token;
    await this.examRepository.save(exam);

    return this.findOne(id, user);
  }

  async toggleScorePublished(id: string, score_published: boolean, user?: any) {
    const exam = await this.verifyExamOwnership(id, user);
    exam.score_published = score_published;
    await this.examRepository.save(exam);
    return { message: 'Berhasil mengubah status publikasi nilai', score_published };
  }

  // ─── Grading & Results ───────────────────────────────────────────────────────

  async getGradingList(examId: string, user?: any) {
    await this.verifyExamOwnership(examId, user);
    return this.sessionRepository.find({
      where: { exam_id: examId, status: SessionStatus.NEEDS_GRADING },
      relations: ['student', 'responses', 'responses.question'],
    });
  }

  async submitGrade(
    examId: string,
    sessionId: string,
    gradingData: { question_id: string; score: number }[],
    user?: any,
  ) {
    await this.verifyExamOwnership(examId, user);

    const session = await this.sessionRepository.findOne({
      where: { id: sessionId, exam_id: examId },
    });

    if (!session) throw new NotFoundException('Sesi ujian tidak ditemukan');
    if (
      session.status !== SessionStatus.NEEDS_GRADING &&
      session.status !== SessionStatus.COMPLETED
    ) {
      throw new BadRequestException('Sesi ini tidak memerlukan penilaian manual');
    }

    for (const data of gradingData) {
      let response = await this.responseRepository.findOne({
        where: { session_id: sessionId, question_id: data.question_id },
      });
      if (response) {
        response.score = data.score;
        response.is_correct = Number(data.score) > 0;
        await this.responseRepository.save(response);
      } else {
        response = this.responseRepository.create({
          session_id: sessionId,
          question_id: data.question_id,
          score: data.score,
          is_correct: Number(data.score) > 0,
        });
        await this.responseRepository.save(response);
      }
    }

    const allResponses = await this.responseRepository.find({
      where: { session_id: sessionId },
    });
    const finalScore = allResponses.reduce(
      (sum, res) => sum + Number(res.score || 0),
      0,
    );

    session.final_score = finalScore;
    session.status = SessionStatus.COMPLETED;
    await this.sessionRepository.save(session);

    return session;
  }

  async getResults(examId: string, user?: any) {
    const exam = await this.verifyExamOwnership(examId, user);
    const kkm = exam?.kkm || 75;
    const totalQuestions = exam?.questions?.length || 0;
    const defaultClassName =
      (exam as any)?.course?.class?.name ||
      (exam?.class_level ? `Kelas ${exam.class_level}` : 'Kelas 7A');

    const sessions = await this.sessionRepository.find({
      where: { exam_id: examId },
      relations: ['student', 'student.studentProfile', 'responses', 'responses.question'],
      order: { final_score: 'DESC' },
    });

    return sessions.map((s) => {
      const score = Number(s.final_score || 0);
      const isPassed = score >= kkm;

      let durationSpent = '-';
      if (s.started_at && s.submitted_at) {
        const diffMs = new Date(s.submitted_at).getTime() - new Date(s.started_at).getTime();
        if (diffMs > 0) {
          const mins = Math.floor(diffMs / 60000);
          const secs = Math.floor((diffMs % 60000) / 1000);
          durationSpent = mins > 0 ? `${mins} Menit` : `${secs} Detik`;
        }
      }

      const answeredCount = (s.responses || []).filter((r) => r.answer != null && r.answer !== '').length;
      const correctCount = (s.responses || []).filter((r) => r.is_correct === true).length;
      const wrongCount = (s.responses || []).filter((r) => r.is_correct === false).length;

      const answers: Record<string, string | null> = {};
      (s.responses || []).forEach((r) => {
        if (r.question_id) {
          answers[r.question_id] = r.answer;
        }
        if (r.question?.order) {
          answers[String(r.question.order)] = r.answer;
        }
      });

      // Session status calculation for live proctoring & reset
      let status = s.status as string;
      let statusLabel = 'Belum Mulai';

      if (s.status === SessionStatus.ONGOING) {
        status = 'ongoing';
        statusLabel = 'Sedang Mengerjakan';
      } else if (s.status === SessionStatus.COMPLETED) {
        status = isPassed ? 'passed' : 'remedial';
        statusLabel = isPassed ? 'Tuntas' : 'Remedial';
      } else if (s.status === SessionStatus.NEEDS_GRADING) {
        status = 'needs_grading';
        statusLabel = 'Perlu Dinilai';
      } else {
        status = 'not_started';
        statusLabel = 'Belum Mulai';
      }

      return {
        id: s.id,
        sessionId: s.id,
        studentId: s.student_id,
        name: s.student?.fullName || (s.student as any)?.full_name || 'Siswa',
        nis: s.student?.IDNumber || (s.student as any)?.id_number || '-',
        className: defaultClassName,
        score,
        startedAt: s.started_at,
        submittedAt: s.submitted_at,
        durationSpent,
        answeredCount,
        totalQuestions,
        progress: `${answeredCount} / ${totalQuestions} Soal`,
        correctCount,
        wrongCount,
        answers,
        status,
        statusLabel,
        evaluationStatus: isPassed ? 'passed' : 'remedial',
        isLate: s.is_late_submission,
        sessionStatus: s.status,
        responses: s.responses,
      };
    });
  }

  async resetExamSession(
    examId: string,
    sessionId: string,
    user?: any,
    reason?: string,
  ) {
    await this.verifyExamOwnership(examId, user);

    const session = await this.sessionRepository.findOne({
      where: { id: sessionId, exam_id: examId },
      relations: ['student', 'responses'],
    });

    if (!session) {
      throw new NotFoundException(`Sesi ujian dengan ID ${sessionId} tidak ditemukan`);
    }

    session.status = SessionStatus.ONGOING;
    session.submitted_at = null;
    session.final_score = null;
    session.updated_at = new Date();

    await this.sessionRepository.save(session);

    const studentName = session.student?.fullName || (session.student as any)?.full_name || 'Siswa';
    const studentNis = session.student?.IDNumber || (session.student as any)?.id_number || '-';

    return {
      success: true,
      message: `Sesi ujian peserta ${studentName} (NIS: ${studentNis}) berhasil di-reset. Siswa dapat login kembali.`,
      data: {
        sessionId: session.id,
        examId: session.exam_id,
        studentId: session.student_id,
        studentName,
        studentNis,
        status: session.status,
        savedResponsesCount: session.responses?.length || 0,
        reason: reason || 'Pemulihan sesi kendala teknis perangkat/jaringan di laboratorium',
      },
    };
  }
}

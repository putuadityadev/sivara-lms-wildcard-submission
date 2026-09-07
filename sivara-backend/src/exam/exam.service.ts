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
import { ExamQuestion } from './entities/exam-question.entity';
import { ExamSession, SessionStatus } from './entities/exam-session.entity';
import { ExamResponse } from './entities/exam-response.entity';
import { Course } from '../course/entities/course.entity';
import { CreateExamDto } from './dto/create-exam.dto';
import { UpdateExamDto } from './dto/update-exam.dto';
import { CreateQuestionDto } from './dto/create-question.dto';
import { AcademicYearContextService } from '../academic-year/services/academic-year-context.service';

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
  ) {}

  // ─── Helpers ────────────────────────────────────────────────────────────────

  private timeToMinutes(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  }

  private calcDuration(start_time: string, end_time: string): number {
    const startMin = this.timeToMinutes(start_time);
    const endMin = this.timeToMinutes(end_time);
    const diff = endMin - startMin;
    if (diff <= 0) throw new BadRequestException('Waktu selesai harus lebih besar dari waktu mulai');
    return diff;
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
    // Only check conflict when course_id or (subject_id + class_level) is provided
    const existingExams = await this.examRepository.find({
      where: {
        date: date as any,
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
    const duration_minutes = this.calcDuration(start_time, end_time);

    let subject_id = createExamDto.subject_id;
    let class_level = createExamDto.class_level ?? null;

    // If course_id is provided, derive subject & class_level from the Course
    if (course_id) {
      const course = await this.courseRepository.findOne({
        where: { id: course_id },
        relations: ['class', 'subject'],
      });
      if (!course) throw new NotFoundException('Course tidak ditemukan');
      subject_id = course.subject_id;
      class_level = course.class?.level ?? null;
    }

    if (!subject_id) {
      throw new BadRequestException('Mata pelajaran wajib ditentukan');
    }

    // Validate no scheduling conflict
    await this.checkScheduleConflict(
      createExamDto.date,
      start_time,
      end_time,
      subject_id,
      class_level as string | null,
      course_id ?? null,
    );

    const exam = this.examRepository.create({
      ...createExamDto,
      subject_id,
      class_level: class_level as any,
      course_id: course_id ?? null,
      session_id: createExamDto.session_id ?? null,
      duration_minutes,
      created_by_id: userId,
    });
    return this.examRepository.save(exam);
  }

  async findAll() {
    let whereCondition: any = {};
    try {
      const academicYearId = AcademicYearContextService.getAcademicYearId();
      if (academicYearId) {
        whereCondition = { academic_year_id: academicYearId };
      }
    } catch (error) {
      // Not tracked
    }

    return this.examRepository.find({
      where: whereCondition,
      relations: ['subject', 'created_by', 'course', 'course.class', 'session'],
    });
  }

  async findOne(id: string) {
    const exam = await this.examRepository.findOne({
      where: { id },
      relations: ['questions', 'subject', 'created_by', 'course', 'course.class', 'session'],
    });
    if (!exam) throw new NotFoundException('Ujian tidak ditemukan');
    return exam;
  }

  async updateExam(id: string, updateDto: UpdateExamDto) {
    const exam = await this.findOne(id);
    if (exam.status !== ExamStatus.DRAFT) {
      throw new BadRequestException('Hanya ujian berstatus Draft yang dapat diubah');
    }

    const start_time = updateDto.start_time ?? exam.start_time;
    const end_time = updateDto.end_time ?? exam.end_time;
    const duration_minutes = this.calcDuration(start_time, end_time);

    let subject_id = updateDto.subject_id ?? exam.subject_id;
    let class_level: any = updateDto.class_level ?? exam.class_level;
    let course_id: string | null = updateDto.course_id ?? exam.course_id;

    if (updateDto.course_id) {
      const course = await this.courseRepository.findOne({
        where: { id: updateDto.course_id },
        relations: ['class', 'subject'],
      });
      if (!course) throw new NotFoundException('Course tidak ditemukan');
      subject_id = course.subject_id;
      class_level = course.class?.level ?? null;
    }

    if (!subject_id) {
      throw new BadRequestException('Mata pelajaran tidak boleh kosong');
    }

    const date = updateDto.date ?? String(exam.date);
    await this.checkScheduleConflict(date, start_time, end_time, subject_id, class_level, course_id, id);

    Object.assign(exam, { ...updateDto, subject_id, class_level, course_id, duration_minutes });
    return this.examRepository.save(exam);
  }

  async deleteExam(id: string) {
    const exam = await this.findOne(id);
    if (exam.status === ExamStatus.PUBLISHED) {
      throw new BadRequestException('Ujian yang sudah dipublikasi tidak dapat dihapus');
    }
    await this.examRepository.remove(exam);
  }

  // ─── Questions ──────────────────────────────────────────────────────────────

  async getExamQuestions(examId: string) {
    await this.findOne(examId); // validates exam exists
    return this.questionRepository.find({
      where: { exam_id: examId },
      order: { order: 'ASC' },
    });
  }

  async addQuestion(examId: string, validateDto: CreateQuestionDto) {
    const exam = await this.findOne(examId);
    if (exam.status !== ExamStatus.DRAFT) {
      throw new BadRequestException('Soal hanya bisa ditambahkan pada ujian berstatus Draft');
    }

    // Set auto order if not provided
    const count = await this.questionRepository.count({ where: { exam_id: examId } });
    const question = this.questionRepository.create({
      ...validateDto,
      exam_id: examId,
      order: validateDto.order ?? count + 1,
    });
    return this.questionRepository.save(question);
  }

  async updateQuestion(examId: string, questionId: string, data: Partial<CreateQuestionDto>) {
    const question = await this.questionRepository.findOne({
      where: { id: questionId, exam_id: examId },
    });
    if (!question) throw new NotFoundException('Soal tidak ditemukan');
    Object.assign(question, data);
    return this.questionRepository.save(question);
  }

  async deleteQuestion(examId: string, questionId: string) {
    const question = await this.questionRepository.findOne({
      where: { id: questionId, exam_id: examId },
    });
    if (!question) throw new NotFoundException('Soal tidak ditemukan');
    await this.questionRepository.remove(question);
  }

  // ─── Publish ─────────────────────────────────────────────────────────────────

  async publishExam(id: string) {
    const exam = await this.findOne(id);

    if (exam.questions.length === 0) {
      throw new BadRequestException('Ujian harus memiliki minimal 1 soal sebelum dipublikasi');
    }

    const totalWeight = exam.questions.reduce((sum, q) => sum + q.weight, 0);
    if (totalWeight !== 100) {
      throw new BadRequestException(
        `Total bobot soal harus 100. Saat ini: ${totalWeight}`,
      );
    }

    const token = Math.floor(100000 + Math.random() * 900000).toString();

    exam.status = ExamStatus.PUBLISHED;
    exam.token = token;
    return this.examRepository.save(exam);
  }

  async toggleScorePublished(id: string, score_published: boolean) {
    const exam = await this.findOne(id);
    exam.score_published = score_published;
    await this.examRepository.save(exam);
    return { message: 'Berhasil mengubah status publikasi nilai', score_published };
  }

  // ─── Grading ─────────────────────────────────────────────────────────────────

  async getGradingList(examId: string) {
    return this.sessionRepository.find({
      where: { exam_id: examId, status: SessionStatus.NEEDS_GRADING },
      relations: ['student', 'responses', 'responses.question'],
    });
  }

  async submitGrade(
    examId: string,
    sessionId: string,
    gradingData: { question_id: string; score: number }[],
  ) {
    const session = await this.sessionRepository.findOne({
      where: { id: sessionId, exam_id: examId },
    });

    if (!session) throw new NotFoundException('Sesi ujian tidak ditemukan');
    if (session.status !== SessionStatus.NEEDS_GRADING) {
      throw new BadRequestException('Sesi ini tidak memerlukan penilaian manual');
    }

    for (const data of gradingData) {
      const response = await this.responseRepository.findOne({
        where: { session_id: sessionId, question_id: data.question_id },
      });
      if (response) {
        response.score = data.score;
        response.is_correct = data.score > 0;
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

  async getResults(examId: string) {
    return this.sessionRepository.find({
      where: { exam_id: examId },
      relations: ['student'],
      order: { final_score: 'DESC' },
    });
  }
}

import { BadRequestException } from '@nestjs/common';
import { ExamService } from './exam.service';
import { ExamStatus } from './entities/exam.entity';

describe('ExamService - createExamBatch (E2E Contract Verification)', () => {
  let service: ExamService;
  let mockExamRepo: any;
  let mockQuestionRepo: any;
  let mockSessionRepo: any;
  let mockResponseRepo: any;
  let mockCourseRepo: any;
  let mockGroupRepo: any;
  let mockTokenService: any;
  let mockCacheService: any;
  let mockDataSource: any;

  beforeEach(() => {
    mockExamRepo = {
      create: jest.fn().mockImplementation((dto) => ({ ...dto, id: 'exam-' + Math.random() })),
      save: jest.fn().mockImplementation(async (e) => ({ ...e, id: e.id || 'saved-exam-id' })),
      findOne: jest.fn().mockImplementation(async ({ where }) => ({
        id: where?.id || 'exam-1',
        title: 'Simulasi Ujian CBT - Bahasa Inggris',
        token: null,
        group: { id: 'group-1', token: '889900' },
        course: { id: where?.course_id || 'course-1', class: { current_students: 30 } },
        questions: [],
        sessions: [],
      })),
      find: jest.fn().mockResolvedValue([]),
    };

    mockQuestionRepo = {
      create: jest.fn().mockImplementation((q) => ({ ...q, id: 'q-' + Math.random() })),
      save: jest.fn().mockImplementation(async (qs) => qs),
      find: jest.fn().mockResolvedValue([]),
      count: jest.fn().mockResolvedValue(0),
    };

    mockSessionRepo = {
      findOne: jest.fn().mockResolvedValue(null),
      save: jest.fn().mockImplementation(async (s) => s),
      count: jest.fn().mockResolvedValue(0),
    };

    mockResponseRepo = {
      save: jest.fn().mockImplementation(async (r) => r),
    };

    mockCourseRepo = {
      findOne: jest.fn().mockImplementation(async ({ where }) => ({
        id: where.id,
        name: 'Bahasa Inggris',
        subject_id: 'sub-1',
        academic_year_id: 'ay-1',
        class: { id: 'cls-1', level: '7', current_students: 32 },
        subject: { id: 'sub-1', name: 'Bahasa Inggris' },
      })),
    };

    mockGroupRepo = {
      create: jest.fn().mockImplementation((g) => ({ ...g, id: 'group-uuid' })),
      save: jest.fn().mockImplementation(async (g) => ({ ...g, id: g.id || 'group-uuid' })),
    };

    mockTokenService = {
      generateUniqueToken: jest.fn().mockResolvedValue('889900'),
      resolveExamToken: jest.fn().mockReturnValue('889900'),
    };

    mockCacheService = {
      invalidateExamQuestions: jest.fn().mockResolvedValue(undefined),
    };

    mockDataSource = {
      createQueryRunner: jest.fn(),
    };

    service = new ExamService(
      mockExamRepo,
      mockGroupRepo,
      mockQuestionRepo,
      mockSessionRepo,
      mockResponseRepo,
      mockCourseRepo,
      mockCacheService,
      mockTokenService,
    );
  });

  it('should successfully create batch exams using exact FE payload (with course_ids key)', async () => {
    // Exact payload reported by user from Frontend
    const fePayload = {
      title: 'Simulasi Ujian CBT - Bahasa Inggris',
      description: '1. Bacalah setiap butir pertanyaan dengan teliti sebelum menjawab.',
      type: 'simulation',
      date: '2026-10-04',
      start_time: '01:00:00',
      end_time: '02:30:00',
      duration_minutes: 90,
      kkm: 75,
      status: 'PUBLISHED',
      is_published: true,
      course_ids: [
        '2f538acf-ff5a-443b-8eba-8ea8b63f6e2f',
        '258c78f8-7957-48bd-8d9a-51699866a71a',
      ],
      academic_year_id: '4ad9ca34-30c9-4d84-951e-a945732b1c29',
      share_token: true,
      questions: [
        {
          type: 'multiple_choice',
          text: 'Manakah cabang olahraga atletik yang termasuk nomor lari jarak pendek?',
          options: [{ id: 'a', text: 'Lari 100 meter' }],
          correct_answer: 'a',
          weight: 25,
          order: 1,
        },
        {
          type: 'essay',
          text: 'Jelaskan 3 teknik dasar dalam permainan bola basket!',
          options: [{ rubric: 'Rubrik: 1. Dribbling' }],
          correct_answer: 'Rubrik: 1. Dribbling',
          weight: 25,
          order: 2,
        },
      ],
    };

    const result = await service.createExamBatch('teacher-user-1', fePayload);

    // 1. Group shared token was generated once
    expect(mockTokenService.generateUniqueToken).toHaveBeenCalledTimes(1);
    expect(mockGroupRepo.save).toHaveBeenCalledTimes(1);
    expect(result.token).toBe('889900');
    expect(result.group?.token).toBe('889900');

    // 2. Both courses have exams created
    expect(mockCourseRepo.findOne).toHaveBeenCalledTimes(2);
    expect(mockExamRepo.save).toHaveBeenCalledTimes(2);
    expect(result.exams.length).toBe(2);

    // 3. Questions were saved for both exams
    expect(mockQuestionRepo.save).toHaveBeenCalledTimes(2);
  });

  it('should throw BadRequestException if neither course_ids nor target_course_ids are provided', async () => {
    const invalidPayload = {
      title: 'Ujian Tanpa Rombel',
      course_ids: [],
      target_course_ids: [],
    };

    await expect(
      service.createExamBatch('teacher-user-1', invalidPayload),
    ).rejects.toThrow(BadRequestException);
  });
});

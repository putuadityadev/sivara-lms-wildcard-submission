import { ExamResultsExportService } from './exam-results-export.service';
import { QuestionType } from '../entities/exam-question.entity';
import { SessionStatus } from '../entities/exam-session.entity';
import { BadRequestException } from '@nestjs/common';

describe('ExamResultsExportService', () => {
  let service: ExamResultsExportService;
  let mockExamRepo: any;
  let mockQuestionRepo: any;
  let mockSessionRepo: any;
  let mockResponseRepo: any;
  let mockCourseRepo: any;
  let mockEnrollmentRepo: any;

  const mockExamId = 'exam-123';
  const mockExam = {
    id: mockExamId,
    title: 'Penilaian Harian Matematika',
    kkm: 75,
    course: {
      class_id: 'class-1',
      class: { name: 'Kelas 7A' },
    },
  };

  const mockQuestions = [
    {
      id: 'q1',
      exam_id: mockExamId,
      order: 1,
      type: QuestionType.MULTIPLE_CHOICE,
      options: [
        { id: 'opt_a', text: 'Pilihan A' },
        { id: 'opt_b', text: 'Pilihan B' },
      ],
      correct_answer: 'opt_a',
      weight: 40,
    },
    {
      id: 'q2',
      exam_id: mockExamId,
      order: 2,
      type: QuestionType.ESSAY,
      options: [],
      correct_answer: null,
      weight: 60,
    },
  ];

  beforeEach(() => {
    mockExamRepo = {
      findOne: jest.fn().mockResolvedValue(mockExam),
      find: jest.fn().mockResolvedValue([mockExam]),
    };
    mockQuestionRepo = {
      find: jest.fn().mockResolvedValue(mockQuestions),
    };
    mockSessionRepo = {
      find: jest.fn().mockResolvedValue([]),
    };
    mockResponseRepo = {
      find: jest.fn().mockResolvedValue([]),
    };
    mockCourseRepo = {
      findOne: jest.fn().mockResolvedValue(mockExam.course),
    };
    mockEnrollmentRepo = {
      count: jest.fn().mockResolvedValue(2),
      find: jest.fn().mockResolvedValue([]),
    };

    service = new ExamResultsExportService(
      mockExamRepo,
      mockQuestionRepo,
      mockSessionRepo,
      mockResponseRepo,
      mockCourseRepo,
      mockEnrollmentRepo,
    );
  });

  describe('getExportReadiness', () => {
    it('should identify ungraded essays and return pending list', async () => {
      mockSessionRepo.find.mockResolvedValue([
        {
          id: 'sess-1',
          exam_id: mockExamId,
          status: SessionStatus.NEEDS_GRADING,
          student: { fullName: 'Budi Santoso', IDNumber: '1001' },
          responses: [
            { question_id: 'q1', answer: 'opt_a', score: 40, is_correct: true },
            { question_id: 'q2', answer: 'Ini jawaban esai', score: null },
          ],
        },
      ]);

      const readiness = await service.getExportReadiness(mockExamId);
      expect(readiness.isFullyGraded).toBe(false);
      expect(readiness.ungradedSessionsCount).toBe(1);
      expect(readiness.ungradedAnswersCount).toBe(1);
      expect(readiness.pendingStudents[0].studentName).toBe('Budi Santoso');
      expect(readiness.pendingStudents[0].pendingQuestionOrders).toEqual([2]);
    });

    it('should report fully graded when all essays have scores', async () => {
      mockSessionRepo.find.mockResolvedValue([
        {
          id: 'sess-1',
          exam_id: mockExamId,
          status: SessionStatus.COMPLETED,
          student: { fullName: 'Budi Santoso', IDNumber: '1001' },
          responses: [
            { question_id: 'q1', answer: 'opt_a', score: 40, is_correct: true },
            { question_id: 'q2', answer: 'Ini jawaban esai', score: 50 },
          ],
        },
      ]);

      const readiness = await service.getExportReadiness(mockExamId);
      expect(readiness.isFullyGraded).toBe(true);
      expect(readiness.ungradedSessionsCount).toBe(0);
    });
  });

  describe('exportExamResultsCsv', () => {
    it('should throw BadRequestException if requireComplete is true and ungraded essays exist', async () => {
      mockSessionRepo.find.mockResolvedValue([
        {
          id: 'sess-1',
          exam_id: mockExamId,
          status: SessionStatus.NEEDS_GRADING,
          student: { fullName: 'Budi Santoso', IDNumber: '1001' },
          responses: [
            { question_id: 'q1', answer: 'opt_a', score: 40 },
            { question_id: 'q2', answer: 'Esai belum dinilai', score: null },
          ],
        },
      ]);

      await expect(
        service.exportExamResultsCsv(mockExamId, null, {
          requireComplete: true,
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should export CSV with (Belum Dinilai) for ungraded essays and include absent students', async () => {
      // 1 student submitted with pending essay
      mockSessionRepo.find.mockResolvedValue([
        {
          id: 'sess-1',
          exam_id: mockExamId,
          student: { id: 'stud-1', fullName: 'Budi Santoso', IDNumber: '1001' },
          status: SessionStatus.NEEDS_GRADING,
          submitted_at: new Date('2026-10-05T08:30:00Z'),
          final_score: 40,
          responses: [
            { question_id: 'q1', answer: 'opt_a', is_correct: true, score: 40 },
            { question_id: 'q2', answer: 'Draft esai saya', score: null },
          ],
        },
      ]);

      // 1 enrolled student who was absent
      mockEnrollmentRepo.find.mockResolvedValue([
        {
          student_id: 'stud-2',
          student: { id: 'stud-2', fullName: 'Ahmad Dahlan', IDNumber: '1002' },
        },
      ]);

      const { csvContent, filename } = await service.exportExamResultsCsv(
        mockExamId,
        null,
        { requireComplete: false, includeAbsent: true },
      );

      expect(filename).toContain('Penilaian_Harian_Matematika');
      expect(csvContent).toContain('(Belum Dinilai)');
      expect(csvContent).toContain('(Belum Final)');
      expect(csvContent).toContain('Ahmad Dahlan');
      expect(csvContent).toContain('Tidak Ikut');
      // Letter resolution: opt_a index 0 -> 'A'
      expect(csvContent).toContain(',A,');
    });
  });
});

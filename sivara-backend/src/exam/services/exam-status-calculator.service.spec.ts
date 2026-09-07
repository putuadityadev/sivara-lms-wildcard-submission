import { Test, TestingModule } from '@nestjs/testing';
import {
  ExamStatusCalculator,
  ExamDisplayStatus,
} from './exam-status-calculator.service';
import { Exam } from '../entities/exam.entity';
import { ExamSession, SessionStatus } from '../entities/exam-session.entity';

describe('ExamStatusCalculator', () => {
  let service: ExamStatusCalculator;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ExamStatusCalculator],
    }).compile();

    service = module.get<ExamStatusCalculator>(ExamStatusCalculator);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('calculateStatus', () => {
    const createMockExam = (
      date: Date,
      startTime: string,
      endTime: string,
      lateMinutes = 1440,
      scorePublished = false,
    ): Partial<Exam> => ({
      date,
      start_time: startTime,
      end_time: endTime,
      duration_minutes: 60,
      late_submission_allowed_minutes: lateMinutes,
      score_published: scorePublished,
    });

    it('should return UPCOMING status when current time is before start_time', () => {
      const exam = createMockExam(
        new Date('2024-01-15'),
        '10:00:00',
        '11:00:00',
      ) as Exam;
      const currentTime = new Date('2024-01-15T09:00:00');

      const result = service.calculateStatus(exam, null, currentTime);

      expect(result.status).toBe(ExamDisplayStatus.UPCOMING);
      expect(result.canStart).toBe(false);
      expect(result.canContinue).toBe(false);
      expect(result.timeUntilStart).toBeGreaterThan(0);
    });

    it('should return ACTIVE status when current time is between start_time and end_time with no session', () => {
      const exam = createMockExam(
        new Date('2024-01-15'),
        '10:00:00',
        '11:00:00',
      ) as Exam;
      const currentTime = new Date('2024-01-15T10:30:00');

      const result = service.calculateStatus(exam, null, currentTime);

      expect(result.status).toBe(ExamDisplayStatus.ACTIVE);
      expect(result.canStart).toBe(true);
      expect(result.canContinue).toBe(false);
      expect(result.timeUntilEnd).toBeGreaterThan(0);
    });

    it('should return ONGOING status when session status is ONGOING', () => {
      const exam = createMockExam(
        new Date('2024-01-15'),
        '10:00:00',
        '11:00:00',
      ) as Exam;
      const session: Partial<ExamSession> = {
        status: SessionStatus.ONGOING,
        started_at: new Date('2024-01-15T10:05:00'),
        submitted_at: null,
      };
      const currentTime = new Date('2024-01-15T10:30:00');

      const result = service.calculateStatus(
        exam,
        session as ExamSession,
        currentTime,
      );

      expect(result.status).toBe(ExamDisplayStatus.ONGOING);
      expect(result.canStart).toBe(false);
      expect(result.canContinue).toBe(true);
    });

    it('should return LATE_SUBMITTED status when submitted after end_time with is_late_submission flag', () => {
      const exam = createMockExam(
        new Date('2024-01-15'),
        '10:00:00',
        '11:00:00',
      ) as Exam;
      const session: Partial<ExamSession> = {
        status: SessionStatus.NEEDS_GRADING,
        started_at: new Date('2024-01-15T10:05:00'),
        submitted_at: new Date('2024-01-15T11:30:00'),
        is_late_submission: true,
      };
      const currentTime = new Date('2024-01-15T12:00:00');

      const result = service.calculateStatus(
        exam,
        session as ExamSession,
        currentTime,
      );

      expect(result.status).toBe(ExamDisplayStatus.LATE_SUBMITTED);
      expect(result.canStart).toBe(false);
      expect(result.canContinue).toBe(false);
    });

    it('should return NEEDS_GRADING status when session status is NEEDS_GRADING', () => {
      const exam = createMockExam(
        new Date('2024-01-15'),
        '10:00:00',
        '11:00:00',
      ) as Exam;
      const session: Partial<ExamSession> = {
        status: SessionStatus.NEEDS_GRADING,
        started_at: new Date('2024-01-15T10:05:00'),
        submitted_at: new Date('2024-01-15T10:50:00'),
        is_late_submission: false,
      };
      const currentTime = new Date('2024-01-15T12:00:00');

      const result = service.calculateStatus(
        exam,
        session as ExamSession,
        currentTime,
      );

      expect(result.status).toBe(ExamDisplayStatus.NEEDS_GRADING);
      expect(result.canStart).toBe(false);
      expect(result.canContinue).toBe(false);
    });

    it('should return COMPLETED status when session is COMPLETED and score is published', () => {
      const exam = createMockExam(
        new Date('2024-01-15'),
        '10:00:00',
        '11:00:00',
        1440,
        true,
      ) as Exam;
      const session: Partial<ExamSession> = {
        status: SessionStatus.COMPLETED,
        started_at: new Date('2024-01-15T10:05:00'),
        submitted_at: new Date('2024-01-15T10:50:00'),
        final_score: 85,
      };
      const currentTime = new Date('2024-01-15T12:00:00');

      const result = service.calculateStatus(
        exam,
        session as ExamSession,
        currentTime,
      );

      expect(result.status).toBe(ExamDisplayStatus.COMPLETED);
      expect(result.canStart).toBe(false);
      expect(result.canContinue).toBe(false);
    });

    it('should return COMPLETED_HIDDEN status when session is COMPLETED and score is not published', () => {
      const exam = createMockExam(
        new Date('2024-01-15'),
        '10:00:00',
        '11:00:00',
        1440,
        false,
      ) as Exam;
      const session: Partial<ExamSession> = {
        status: SessionStatus.COMPLETED,
        started_at: new Date('2024-01-15T10:05:00'),
        submitted_at: new Date('2024-01-15T10:50:00'),
        final_score: 85,
      };
      const currentTime = new Date('2024-01-15T12:00:00');

      const result = service.calculateStatus(
        exam,
        session as ExamSession,
        currentTime,
      );

      expect(result.status).toBe(ExamDisplayStatus.COMPLETED_HIDDEN);
      expect(result.canStart).toBe(false);
      expect(result.canContinue).toBe(false);
    });

    it('should return EXPIRED status when past late submission deadline with no session', () => {
      const exam = createMockExam(
        new Date('2024-01-15'),
        '10:00:00',
        '11:00:00',
        60, // 1 hour late window
      ) as Exam;
      const currentTime = new Date('2024-01-15T13:00:00'); // 2 hours after end

      const result = service.calculateStatus(exam, null, currentTime);

      expect(result.status).toBe(ExamDisplayStatus.EXPIRED);
      expect(result.canStart).toBe(false);
      expect(result.canContinue).toBe(false);
    });
  });

  describe('isExamActive', () => {
    it('should return true when current time is between start and end time', () => {
      const exam: Partial<Exam> = {
        date: new Date('2024-01-15'),
        start_time: '10:00:00',
        end_time: '11:00:00',
      };
      const currentTime = new Date('2024-01-15T10:30:00');

      const result = service.isExamActive(exam as Exam, currentTime);

      expect(result).toBe(true);
    });

    it('should return false when current time is before start time', () => {
      const exam: Partial<Exam> = {
        date: new Date('2024-01-15'),
        start_time: '10:00:00',
        end_time: '11:00:00',
      };
      const currentTime = new Date('2024-01-15T09:30:00');

      const result = service.isExamActive(exam as Exam, currentTime);

      expect(result).toBe(false);
    });

    it('should return false when current time is after end time', () => {
      const exam: Partial<Exam> = {
        date: new Date('2024-01-15'),
        start_time: '10:00:00',
        end_time: '11:00:00',
      };
      const currentTime = new Date('2024-01-15T11:30:00');

      const result = service.isExamActive(exam as Exam, currentTime);

      expect(result).toBe(false);
    });
  });

  describe('isExamUpcoming', () => {
    it('should return true when current time is before start time', () => {
      const exam: Partial<Exam> = {
        date: new Date('2024-01-15'),
        start_time: '10:00:00',
      };
      const currentTime = new Date('2024-01-15T09:00:00');

      const result = service.isExamUpcoming(exam as Exam, currentTime);

      expect(result).toBe(true);
    });

    it('should return false when current time is after start time', () => {
      const exam: Partial<Exam> = {
        date: new Date('2024-01-15'),
        start_time: '10:00:00',
      };
      const currentTime = new Date('2024-01-15T10:30:00');

      const result = service.isExamUpcoming(exam as Exam, currentTime);

      expect(result).toBe(false);
    });
  });

  describe('isExamExpired', () => {
    it('should return true when current time is past late submission deadline', () => {
      const exam: Partial<Exam> = {
        date: new Date('2024-01-15'),
        end_time: '11:00:00',
        late_submission_allowed_minutes: 60,
      };
      const currentTime = new Date('2024-01-15T13:00:00');

      const result = service.isExamExpired(exam as Exam, currentTime);

      expect(result).toBe(true);
    });

    it('should return false when current time is within late submission window', () => {
      const exam: Partial<Exam> = {
        date: new Date('2024-01-15'),
        end_time: '11:00:00',
        late_submission_allowed_minutes: 60,
      };
      const currentTime = new Date('2024-01-15T11:30:00');

      const result = service.isExamExpired(exam as Exam, currentTime);

      expect(result).toBe(false);
    });
  });

  describe('calculateTimeUntilStart', () => {
    it('should return positive milliseconds when exam is upcoming', () => {
      const exam: Partial<Exam> = {
        date: new Date('2024-01-15'),
        start_time: '10:00:00',
      };
      const currentTime = new Date('2024-01-15T09:00:00');

      const result = service.calculateTimeUntilStart(exam as Exam, currentTime);

      expect(result).toBe(3600000); // 1 hour in milliseconds
    });

    it('should return 0 when exam has already started', () => {
      const exam: Partial<Exam> = {
        date: new Date('2024-01-15'),
        start_time: '10:00:00',
      };
      const currentTime = new Date('2024-01-15T10:30:00');

      const result = service.calculateTimeUntilStart(exam as Exam, currentTime);

      expect(result).toBe(0);
    });
  });

  describe('calculateTimeUntilEnd', () => {
    it('should return positive milliseconds when exam is active', () => {
      const exam: Partial<Exam> = {
        date: new Date('2024-01-15'),
        end_time: '11:00:00',
      };
      const currentTime = new Date('2024-01-15T10:30:00');

      const result = service.calculateTimeUntilEnd(exam as Exam, currentTime);

      expect(result).toBe(1800000); // 30 minutes in milliseconds
    });

    it('should return 0 when exam has already ended', () => {
      const exam: Partial<Exam> = {
        date: new Date('2024-01-15'),
        end_time: '11:00:00',
      };
      const currentTime = new Date('2024-01-15T12:00:00');

      const result = service.calculateTimeUntilEnd(exam as Exam, currentTime);

      expect(result).toBe(0);
    });
  });
});

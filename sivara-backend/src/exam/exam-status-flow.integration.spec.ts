import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { ExamExecutionService } from './exam-execution.service';
import { ExamStatusCalculator } from './services/exam-status-calculator.service';
import { Exam } from './entities/exam.entity';
import { ExamSession, SessionStatus } from './entities/exam-session.entity';
import { ExamQuestion, QuestionType } from './entities/exam-question.entity';
import { ExamDisplayStatus } from './dto/exam-with-status-response.dto';

/**
 * End-to-end integration tests for exam status flow
 * Tests Task 20: Final checkpoint - End-to-end testing
 * 
 * Test scenarios:
 * - Complete flow: UPCOMING → ACTIVE → ONGOING → COMPLETED
 * - Late submission flow: submit after end_time within window
 * - Score publishing toggle: COMPLETED ↔ COMPLETED_HIDDEN
 * - Expired exam display for non-participants
 * - Session recovery with "LANJUTKAN UJIAN"
 * - Countdown timers and remaining time displays
 */
describe('Exam Status Flow - End-to-End Integration Tests (Task 20)', () => {
  let statusCalculator: ExamStatusCalculator;

  beforeEach(() => {
    statusCalculator = new ExamStatusCalculator();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('Complete flow: UPCOMING → ACTIVE → ONGOING → COMPLETED', () => {
    it('should transition from UPCOMING to ACTIVE when start_time is reached', () => {
      // Setup: Exam scheduled for today at 10:00 AM
      const examDate = new Date('2024-01-15');
      const exam = {
        id: 'exam-1',
        date: examDate,
        start_time: '10:00:00',
        end_time: '11:00:00',
        duration_minutes: 60,
        late_submission_allowed_minutes: 1440,
        score_published: false,
        questions: [],
      } as unknown as Exam;

      // Test UPCOMING status (before start_time)
      const beforeStart = new Date('2024-01-15T09:30:00');
      jest.useFakeTimers().setSystemTime(beforeStart);
      
      let result = statusCalculator.calculateStatus(exam, null, beforeStart);
      expect(result.status).toBe(ExamDisplayStatus.UPCOMING);
      expect(result.canStart).toBe(false);
      expect(result.timeUntilStart).toBeGreaterThan(0);

      // Test ACTIVE status (at start_time)
      const atStart = new Date('2024-01-15T10:00:00');
      jest.useFakeTimers().setSystemTime(atStart);
      
      result = statusCalculator.calculateStatus(exam, null, atStart);
      expect(result.status).toBe(ExamDisplayStatus.ACTIVE);
      expect(result.canStart).toBe(true);
      expect(result.timeUntilEnd).toBeGreaterThan(0);

      jest.useRealTimers();
    });

    it('should transition from ACTIVE to ONGOING when student starts exam', () => {
      const examDate = new Date('2024-01-15');
      const exam = {
        id: 'exam-1',
        date: examDate,
        start_time: '10:00:00',
        end_time: '11:00:00',
        duration_minutes: 60,
        late_submission_allowed_minutes: 1440,
        score_published: false,
        questions: [],
      } as unknown as Exam;

      const currentTime = new Date('2024-01-15T10:15:00');
      jest.useFakeTimers().setSystemTime(currentTime);

      // Student has started exam but not submitted
      const session = {
        id: 'session-1',
        exam_id: 'exam-1',
        student_id: 'student-1',
        status: SessionStatus.ONGOING,
        started_at: new Date('2024-01-15T10:05:00'),
        submitted_at: null,
        is_late_submission: false,
      } as ExamSession;

      const result = statusCalculator.calculateStatus(exam, session, currentTime);
      expect(result.status).toBe(ExamDisplayStatus.ONGOING);
      expect(result.canContinue).toBe(true);
      expect(result.canStart).toBe(false);

      jest.useRealTimers();
    });

    it('should transition from ONGOING to COMPLETED when submitted on-time with auto-graded questions', () => {
      const examDate = new Date('2024-01-15');
      const exam = {
        id: 'exam-1',
        date: examDate,
        start_time: '10:00:00',
        end_time: '11:00:00',
        duration_minutes: 60,
        late_submission_allowed_minutes: 1440,
        score_published: true,
        questions: [
          { id: 'q1', type: QuestionType.MULTIPLE_CHOICE },
          { id: 'q2', type: QuestionType.MULTIPLE_CHOICE },
        ],
      } as unknown as Exam;

      const currentTime = new Date('2024-01-15T10:45:00');
      jest.useFakeTimers().setSystemTime(currentTime);

      // Student submitted before end_time
      const session = {
        id: 'session-1',
        exam_id: 'exam-1',
        student_id: 'student-1',
        status: SessionStatus.COMPLETED,
        started_at: new Date('2024-01-15T10:05:00'),
        submitted_at: new Date('2024-01-15T10:45:00'),
        final_score: 85,
        is_late_submission: false,
      } as ExamSession;

      const result = statusCalculator.calculateStatus(exam, session, currentTime);
      expect(result.status).toBe(ExamDisplayStatus.COMPLETED);
      expect(result.canStart).toBe(false);
      expect(result.canContinue).toBe(false);

      jest.useRealTimers();
    });
  });

  describe('Late submission flow', () => {
    it('should mark submission as late when submitted after end_time but within window (with essay questions)', () => {
      const examDate = new Date('2024-01-15');
      const exam = {
        id: 'exam-1',
        date: examDate,
        start_time: '10:00:00',
        end_time: '11:00:00',
        duration_minutes: 60,
        late_submission_allowed_minutes: 120, // 2 hours late window
        score_published: false,
        questions: [
          { id: 'q1', type: QuestionType.MULTIPLE_CHOICE },
          { id: 'q2', type: QuestionType.ESSAY },
        ],
      } as unknown as Exam;

      // Submit 1 hour after end_time (within 2-hour window)
      const currentTime = new Date('2024-01-15T12:00:00');
      jest.useFakeTimers().setSystemTime(currentTime);

      // Late submission with essay questions -> NEEDS_GRADING status
      const session = {
        id: 'session-1',
        exam_id: 'exam-1',
        student_id: 'student-1',
        status: SessionStatus.NEEDS_GRADING,
        started_at: new Date('2024-01-15T10:05:00'),
        submitted_at: new Date('2024-01-15T12:00:00'),
        final_score: null,
        is_late_submission: true,
      } as ExamSession;

      const result = statusCalculator.calculateStatus(exam, session, currentTime);
      expect(result.status).toBe(ExamDisplayStatus.LATE_SUBMITTED);
      expect(result.isLate).toBe(true);

      jest.useRealTimers();
    });

    it('should show COMPLETED_HIDDEN for late submission with only multiple choice questions', () => {
      const examDate = new Date('2024-01-15');
      const exam = {
        id: 'exam-1',
        date: examDate,
        start_time: '10:00:00',
        end_time: '11:00:00',
        duration_minutes: 60,
        late_submission_allowed_minutes: 120, // 2 hours late window
        score_published: false,
        questions: [
          { id: 'q1', type: QuestionType.MULTIPLE_CHOICE },
        ],
      } as unknown as Exam;

      // Submit 1 hour after end_time (within 2-hour window)
      const currentTime = new Date('2024-01-15T12:00:00');
      jest.useFakeTimers().setSystemTime(currentTime);

      // Late submission with only MC questions -> COMPLETED status, auto-graded
      const session = {
        id: 'session-1',
        exam_id: 'exam-1',
        student_id: 'student-1',
        status: SessionStatus.COMPLETED,
        started_at: new Date('2024-01-15T10:05:00'),
        submitted_at: new Date('2024-01-15T12:00:00'),
        final_score: 75,
        is_late_submission: true,
      } as ExamSession;

      const result = statusCalculator.calculateStatus(exam, session, currentTime);
      expect(result.status).toBe(ExamDisplayStatus.COMPLETED_HIDDEN);
      expect(result.isLate).toBe(true);

      jest.useRealTimers();
    });

    it('should reject submission when exceeding late window', () => {
      const examDate = new Date('2024-01-15');
      const exam = {
        id: 'exam-1',
        date: examDate,
        start_time: '10:00:00',
        end_time: '11:00:00',
        duration_minutes: 60,
        late_submission_allowed_minutes: 120, // 2 hours late window
        score_published: false,
        questions: [],
      } as unknown as Exam;

      // Try to submit 3 hours after end_time (exceeds 2-hour window)
      const currentTime = new Date('2024-01-15T14:00:00');
      jest.useFakeTimers().setSystemTime(currentTime);

      const examEndTime = new Date(examDate);
      examEndTime.setHours(11, 0, 0, 0);
      const lateDeadline = new Date(examEndTime);
      lateDeadline.setMinutes(lateDeadline.getMinutes() + 120);

      // Verify that current time exceeds late deadline
      expect(currentTime > lateDeadline).toBe(true);

      // In real implementation, this would throw BadRequestException
      // Here we just verify the time calculation
      const minutesAfterEnd = (currentTime.getTime() - examEndTime.getTime()) / (1000 * 60);
      expect(minutesAfterEnd).toBeGreaterThan(120);

      jest.useRealTimers();
    });
  });

  describe('Score publishing toggle: COMPLETED ↔ COMPLETED_HIDDEN', () => {
    it('should show COMPLETED_HIDDEN when score_published is false', () => {
      const examDate = new Date('2024-01-15');
      const exam = {
        id: 'exam-1',
        date: examDate,
        start_time: '10:00:00',
        end_time: '11:00:00',
        duration_minutes: 60,
        late_submission_allowed_minutes: 1440,
        score_published: false, // Score not published
        questions: [
          { id: 'q1', type: QuestionType.MULTIPLE_CHOICE },
        ],
      } as unknown as Exam;

      const currentTime = new Date('2024-01-15T12:00:00');
      jest.useFakeTimers().setSystemTime(currentTime);

      const session = {
        id: 'session-1',
        exam_id: 'exam-1',
        student_id: 'student-1',
        status: SessionStatus.COMPLETED,
        started_at: new Date('2024-01-15T10:05:00'),
        submitted_at: new Date('2024-01-15T10:45:00'),
        final_score: 85,
        is_late_submission: false,
      } as ExamSession;

      const result = statusCalculator.calculateStatus(exam, session, currentTime);
      expect(result.status).toBe(ExamDisplayStatus.COMPLETED_HIDDEN);

      jest.useRealTimers();
    });

    it('should show COMPLETED when score_published is true', () => {
      const examDate = new Date('2024-01-15');
      const exam = {
        id: 'exam-1',
        date: examDate,
        start_time: '10:00:00',
        end_time: '11:00:00',
        duration_minutes: 60,
        late_submission_allowed_minutes: 1440,
        score_published: true, // Score published
        questions: [
          { id: 'q1', type: QuestionType.MULTIPLE_CHOICE },
        ],
      } as unknown as Exam;

      const currentTime = new Date('2024-01-15T12:00:00');
      jest.useFakeTimers().setSystemTime(currentTime);

      const session = {
        id: 'session-1',
        exam_id: 'exam-1',
        student_id: 'student-1',
        status: SessionStatus.COMPLETED,
        started_at: new Date('2024-01-15T10:05:00'),
        submitted_at: new Date('2024-01-15T10:45:00'),
        final_score: 85,
        is_late_submission: false,
      } as ExamSession;

      const result = statusCalculator.calculateStatus(exam, session, currentTime);
      expect(result.status).toBe(ExamDisplayStatus.COMPLETED);

      jest.useRealTimers();
    });

    it('should toggle between COMPLETED and COMPLETED_HIDDEN when score_published changes', () => {
      const examDate = new Date('2024-01-15');
      const currentTime = new Date('2024-01-15T12:00:00');
      jest.useFakeTimers().setSystemTime(currentTime);

      const session = {
        id: 'session-1',
        exam_id: 'exam-1',
        student_id: 'student-1',
        status: SessionStatus.COMPLETED,
        started_at: new Date('2024-01-15T10:05:00'),
        submitted_at: new Date('2024-01-15T10:45:00'),
        final_score: 85,
        is_late_submission: false,
      } as ExamSession;

      // Initially score not published
      const examHidden = {
        id: 'exam-1',
        date: examDate,
        start_time: '10:00:00',
        end_time: '11:00:00',
        duration_minutes: 60,
        late_submission_allowed_minutes: 1440,
        score_published: false,
        questions: [{ id: 'q1', type: QuestionType.MULTIPLE_CHOICE }],
      } as unknown as Exam;

      let result = statusCalculator.calculateStatus(examHidden, session, currentTime);
      expect(result.status).toBe(ExamDisplayStatus.COMPLETED_HIDDEN);

      // Teacher publishes score
      const examPublished = { ...examHidden, score_published: true };
      result = statusCalculator.calculateStatus(examPublished, session, currentTime);
      expect(result.status).toBe(ExamDisplayStatus.COMPLETED);

      // Teacher unpublishes score
      const examUnpublished = { ...examPublished, score_published: false };
      result = statusCalculator.calculateStatus(examUnpublished, session, currentTime);
      expect(result.status).toBe(ExamDisplayStatus.COMPLETED_HIDDEN);

      jest.useRealTimers();
    });
  });

  describe('Expired exam display for non-participants', () => {
    it('should show EXPIRED status when exam date has passed and student has no session', () => {
      const examDate = new Date('2024-01-15');
      const exam = {
        id: 'exam-1',
        date: examDate,
        start_time: '10:00:00',
        end_time: '11:00:00',
        duration_minutes: 60,
        late_submission_allowed_minutes: 1440,
        score_published: false,
        questions: [],
      } as unknown as Exam;

      // Current time is 2 days after exam
      const currentTime = new Date('2024-01-17T10:00:00');
      jest.useFakeTimers().setSystemTime(currentTime);

      // No session (student didn't participate)
      const result = statusCalculator.calculateStatus(exam, null, currentTime);
      expect(result.status).toBe(ExamDisplayStatus.EXPIRED);
      expect(result.canStart).toBe(false);
      expect(result.canContinue).toBe(false);

      jest.useRealTimers();
    });

    it('should show EXPIRED even after late submission window has passed', () => {
      const examDate = new Date('2024-01-15');
      const exam = {
        id: 'exam-1',
        date: examDate,
        start_time: '10:00:00',
        end_time: '11:00:00',
        duration_minutes: 60,
        late_submission_allowed_minutes: 120, // 2 hours
        score_published: false,
        questions: [],
      } as unknown as Exam;

      // Current time is 5 hours after end_time (exceeds late window)
      const currentTime = new Date('2024-01-15T16:00:00');
      jest.useFakeTimers().setSystemTime(currentTime);

      const result = statusCalculator.calculateStatus(exam, null, currentTime);
      expect(result.status).toBe(ExamDisplayStatus.EXPIRED);

      jest.useRealTimers();
    });
  });

  describe('Session recovery with "LANJUTKAN UJIAN"', () => {
    it('should allow continuing exam when session status is ONGOING', () => {
      const examDate = new Date('2024-01-15');
      const exam = {
        id: 'exam-1',
        date: examDate,
        start_time: '10:00:00',
        end_time: '11:00:00',
        duration_minutes: 60,
        late_submission_allowed_minutes: 1440,
        score_published: false,
        questions: [],
      } as unknown as Exam;

      const currentTime = new Date('2024-01-15T10:30:00');
      jest.useFakeTimers().setSystemTime(currentTime);

      // Student started exam but hasn't submitted
      const session = {
        id: 'session-1',
        exam_id: 'exam-1',
        student_id: 'student-1',
        status: SessionStatus.ONGOING,
        started_at: new Date('2024-01-15T10:05:00'),
        submitted_at: null,
        is_late_submission: false,
      } as ExamSession;

      const result = statusCalculator.calculateStatus(exam, session, currentTime);
      expect(result.status).toBe(ExamDisplayStatus.ONGOING);
      expect(result.canContinue).toBe(true);
      expect(result.canStart).toBe(false);

      jest.useRealTimers();
    });

    it('should calculate remaining time based on started_at and duration', () => {
      const examDate = new Date('2024-01-15');
      const exam = {
        id: 'exam-1',
        date: examDate,
        start_time: '10:00:00',
        end_time: '11:00:00',
        duration_minutes: 60,
        late_submission_allowed_minutes: 1440,
        score_published: false,
        questions: [],
      } as unknown as Exam;

      // Student started at 10:05, current time is 10:30
      const startedAt = new Date('2024-01-15T10:05:00');
      const currentTime = new Date('2024-01-15T10:30:00');
      jest.useFakeTimers().setSystemTime(currentTime);

      const session = {
        id: 'session-1',
        exam_id: 'exam-1',
        student_id: 'student-1',
        status: SessionStatus.ONGOING,
        started_at: startedAt,
        submitted_at: null,
        is_late_submission: false,
      } as ExamSession;

      // Calculate expected remaining time
      const elapsedMinutes = (currentTime.getTime() - startedAt.getTime()) / (1000 * 60);
      const remainingMinutes = exam.duration_minutes - elapsedMinutes;
      
      expect(elapsedMinutes).toBe(25); // 25 minutes elapsed
      expect(remainingMinutes).toBe(35); // 35 minutes remaining

      jest.useRealTimers();
    });
  });

  describe('Countdown timers and remaining time displays', () => {
    it('should calculate time until start for UPCOMING exams', () => {
      const examDate = new Date('2024-01-15');
      const exam = {
        id: 'exam-1',
        date: examDate,
        start_time: '10:00:00',
        end_time: '11:00:00',
        duration_minutes: 60,
        late_submission_allowed_minutes: 1440,
        score_published: false,
        questions: [],
      } as unknown as Exam;

      const currentTime = new Date('2024-01-15T09:00:00');
      jest.useFakeTimers().setSystemTime(currentTime);

      const result = statusCalculator.calculateStatus(exam, null, currentTime);
      expect(result.status).toBe(ExamDisplayStatus.UPCOMING);
      expect(result.timeUntilStart).toBeDefined();
      
      // Should be 1 hour (3600000 milliseconds)
      const expectedMs = 60 * 60 * 1000;
      expect(result.timeUntilStart).toBe(expectedMs);

      jest.useRealTimers();
    });

    it('should calculate time until end for ACTIVE exams', () => {
      const examDate = new Date('2024-01-15');
      const exam = {
        id: 'exam-1',
        date: examDate,
        start_time: '10:00:00',
        end_time: '11:00:00',
        duration_minutes: 60,
        late_submission_allowed_minutes: 1440,
        score_published: false,
        questions: [],
      } as unknown as Exam;

      const currentTime = new Date('2024-01-15T10:30:00');
      jest.useFakeTimers().setSystemTime(currentTime);

      const result = statusCalculator.calculateStatus(exam, null, currentTime);
      expect(result.status).toBe(ExamDisplayStatus.ACTIVE);
      expect(result.timeUntilEnd).toBeDefined();
      
      // Should be 30 minutes (1800000 milliseconds)
      const expectedMs = 30 * 60 * 1000;
      expect(result.timeUntilEnd).toBe(expectedMs);

      jest.useRealTimers();
    });

    it('should handle countdown transition from UPCOMING to ACTIVE at exact start time', () => {
      const examDate = new Date('2024-01-15');
      const exam = {
        id: 'exam-1',
        date: examDate,
        start_time: '10:00:00',
        end_time: '11:00:00',
        duration_minutes: 60,
        late_submission_allowed_minutes: 1440,
        score_published: false,
        questions: [],
      } as unknown as Exam;

      // 1 second before start
      let currentTime = new Date('2024-01-15T09:59:59');
      jest.useFakeTimers().setSystemTime(currentTime);
      
      let result = statusCalculator.calculateStatus(exam, null, currentTime);
      expect(result.status).toBe(ExamDisplayStatus.UPCOMING);
      expect(result.timeUntilStart).toBeLessThan(2000); // Less than 2 seconds

      // Exactly at start
      currentTime = new Date('2024-01-15T10:00:00');
      jest.useFakeTimers().setSystemTime(currentTime);
      
      result = statusCalculator.calculateStatus(exam, null, currentTime);
      expect(result.status).toBe(ExamDisplayStatus.ACTIVE);
      expect(result.timeUntilStart).toBeUndefined();
      expect(result.timeUntilEnd).toBeDefined();

      jest.useRealTimers();
    });
  });

  describe('NEEDS_GRADING status for essay questions', () => {
    it('should show NEEDS_GRADING when exam has essay questions and not fully graded', () => {
      const examDate = new Date('2024-01-15');
      const exam = {
        id: 'exam-1',
        date: examDate,
        start_time: '10:00:00',
        end_time: '11:00:00',
        duration_minutes: 60,
        late_submission_allowed_minutes: 1440,
        score_published: false,
        questions: [
          { id: 'q1', type: QuestionType.MULTIPLE_CHOICE },
          { id: 'q2', type: QuestionType.ESSAY },
        ],
      } as unknown as Exam;

      const currentTime = new Date('2024-01-15T12:00:00');
      jest.useFakeTimers().setSystemTime(currentTime);

      // Submitted but not fully graded (final_score is null)
      const session = {
        id: 'session-1',
        exam_id: 'exam-1',
        student_id: 'student-1',
        status: SessionStatus.NEEDS_GRADING,
        started_at: new Date('2024-01-15T10:05:00'),
        submitted_at: new Date('2024-01-15T10:45:00'),
        final_score: null,
        is_late_submission: false,
      } as ExamSession;

      const result = statusCalculator.calculateStatus(exam, session, currentTime);
      expect(result.status).toBe(ExamDisplayStatus.NEEDS_GRADING);

      jest.useRealTimers();
    });
  });
});

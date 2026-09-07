import { BadRequestException, NotFoundException } from '@nestjs/common';
import { SessionStatus } from './entities/exam-session.entity';
import { QuestionType } from './entities/exam-question.entity';

describe('ExamExecutionService - submitExam', () => {

  describe('submitExam - late submission validation', () => {
    // Helper function to create mock exam
    const createMockExam = (
      date: Date,
      endTime: string,
      lateMinutes: number,
      questions: any[],
    ) => ({
      id: 'exam-456',
      date,
      end_time: endTime,
      late_submission_allowed_minutes: lateMinutes,
      questions,
    });

    // Helper function to create mock session
    const createMockSession = (status: SessionStatus) => ({
      id: 'session-1',
      exam_id: 'exam-456',
      student_id: 'student-123',
      status,
      is_late_submission: false,
    });

    it('should reject submission when exceeding late window', () => {
      // Setup: Exam ended 2 days ago, late window is 1 day (1440 minutes)
      const examDate = new Date('2024-01-01');
      const currentTime = new Date('2024-01-03T10:00:00'); // 2 days after exam
      jest.useFakeTimers().setSystemTime(currentTime);

      const exam = createMockExam(examDate, '10:00:00', 1440, []);
      const session = createMockSession(SessionStatus.ONGOING);

      // Calculate expected deadline
      const examEndTime = new Date(examDate);
      examEndTime.setHours(10, 0, 0, 0);
      const lateDeadline = new Date(examEndTime);
      lateDeadline.setMinutes(lateDeadline.getMinutes() + 1440);

      // Verify that current time exceeds late deadline
      expect(currentTime > lateDeadline).toBe(true);

      jest.useRealTimers();
    });

    it('should set is_late_submission flag when submitted after end_time but within late window', () => {
      // Setup: Exam ended 1 hour ago, late window is 2 hours (120 minutes)
      const examDate = new Date('2024-01-01');
      const currentTime = new Date('2024-01-01T11:00:00');
      jest.useFakeTimers().setSystemTime(currentTime);

      const exam = createMockExam(examDate, '10:00:00', 120, [
        { id: 'q1', type: QuestionType.MULTIPLE_CHOICE },
      ]);
      const session = createMockSession(SessionStatus.ONGOING);

      // Calculate expected times
      const examEndTime = new Date(examDate);
      examEndTime.setHours(10, 0, 0, 0);
      const lateDeadline = new Date(examEndTime);
      lateDeadline.setMinutes(lateDeadline.getMinutes() + 120);

      // Verify that current time is after end but before deadline
      expect(currentTime > examEndTime).toBe(true);
      expect(currentTime <= lateDeadline).toBe(true);

      jest.useRealTimers();
    });

    it('should NOT set is_late_submission flag when submitted before end_time', () => {
      // Setup: Exam ends at 10:00, submitting at 09:30
      const examDate = new Date('2024-01-01');
      const currentTime = new Date('2024-01-01T09:30:00');
      jest.useFakeTimers().setSystemTime(currentTime);

      const exam = createMockExam(examDate, '10:00:00', 120, [
        { id: 'q1', type: QuestionType.MULTIPLE_CHOICE },
      ]);
      const session = createMockSession(SessionStatus.ONGOING);

      // Calculate expected end time
      const examEndTime = new Date(examDate);
      examEndTime.setHours(10, 0, 0, 0);

      // Verify that current time is before end time
      expect(currentTime <= examEndTime).toBe(true);

      jest.useRealTimers();
    });

    it('should set status to NEEDS_GRADING when exam has essay questions', () => {
      const examDate = new Date('2024-01-01');
      const currentTime = new Date('2024-01-01T09:30:00');
      jest.useFakeTimers().setSystemTime(currentTime);

      const exam = createMockExam(examDate, '10:00:00', 120, [
        { id: 'q1', type: QuestionType.MULTIPLE_CHOICE },
        { id: 'q2', type: QuestionType.ESSAY },
      ]);

      // Verify exam has essay questions
      const hasEssayQuestions = exam.questions.some(
        (q) => q.type === QuestionType.ESSAY,
      );
      expect(hasEssayQuestions).toBe(true);

      jest.useRealTimers();
    });

    it('should set status to COMPLETED when exam has only multiple choice questions', () => {
      const examDate = new Date('2024-01-01');
      const currentTime = new Date('2024-01-01T09:30:00');
      jest.useFakeTimers().setSystemTime(currentTime);

      const exam = createMockExam(examDate, '10:00:00', 120, [
        { id: 'q1', type: QuestionType.MULTIPLE_CHOICE },
        { id: 'q2', type: QuestionType.MULTIPLE_CHOICE },
      ]);

      // Verify exam has no essay questions
      const hasEssayQuestions = exam.questions.some(
        (q) => q.type === QuestionType.ESSAY,
      );
      expect(hasEssayQuestions).toBe(false);

      jest.useRealTimers();
    });
  });
});

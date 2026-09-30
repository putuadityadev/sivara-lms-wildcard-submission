import { Injectable } from '@nestjs/common';
import { Exam } from '../entities/exam.entity';
import { ExamSession, SessionStatus } from '../entities/exam-session.entity';

export enum ExamDisplayStatus {
  UPCOMING = 'upcoming',
  ACTIVE = 'active',
  ONGOING = 'ongoing',
  LATE_SUBMITTED = 'late_submitted',
  NEEDS_GRADING = 'needs_grading',
  COMPLETED = 'completed',
  COMPLETED_HIDDEN = 'completed_hidden',
  EXPIRED = 'expired',
}

export interface ExamStatusResult {
  status: ExamDisplayStatus;
  canStart: boolean;
  canContinue: boolean;
  timeUntilStart?: number; // milliseconds
  timeUntilEnd?: number; // milliseconds
  isLate?: boolean;
}

@Injectable()
export class ExamStatusCalculator {
  /**
   * Calculate the display status of an exam based on current time, exam schedule, and session state
   * Implements the state machine logic defined in the design document
   */
  calculateStatus(
    exam: Exam,
    session: ExamSession | null,
    currentTime: Date = new Date(),
  ): ExamStatusResult {
    const examDateTime = this.combineDateTime(exam.date, exam.start_time);
    const examEndDateTime = this.combineDateTime(exam.date, exam.end_time);
    const lateSubmissionDeadline = new Date(
      examEndDateTime.getTime() +
        exam.late_submission_allowed_minutes * 60 * 1000,
    );

    // If student has a session, check session-based states
    if (session) {
      // ONGOING: Student started but hasn't submitted
      if (session.status === SessionStatus.ONGOING) {
        return {
          status: ExamDisplayStatus.ONGOING,
          canStart: false,
          canContinue: true,
          timeUntilEnd: this.calculateTimeUntilEnd(exam, currentTime),
          isLate: currentTime > examEndDateTime,
        };
      }

      // LATE_SUBMITTED: Submitted after end_time within late window
      if (session.submitted_at && session.is_late_submission) {
        // If still needs grading, show LATE_SUBMITTED
        if (session.status === SessionStatus.NEEDS_GRADING) {
          return {
            status: ExamDisplayStatus.LATE_SUBMITTED,
            canStart: false,
            canContinue: false,
            isLate: true,
          };
        }
        // If completed and graded, check score publishing
        if (session.status === SessionStatus.COMPLETED) {
          const status = exam.score_published
            ? ExamDisplayStatus.COMPLETED
            : ExamDisplayStatus.COMPLETED_HIDDEN;
          return {
            status,
            canStart: false,
            canContinue: false,
            isLate: true,
          };
        }
      }

      // NEEDS_GRADING: Submitted with essay questions, waiting for teacher grading
      if (session.status === SessionStatus.NEEDS_GRADING) {
        return {
          status: ExamDisplayStatus.NEEDS_GRADING,
          canStart: false,
          canContinue: false,
        };
      }

      // COMPLETED or COMPLETED_HIDDEN: Fully graded
      if (session.status === SessionStatus.COMPLETED) {
        const status = exam.score_published
          ? ExamDisplayStatus.COMPLETED
          : ExamDisplayStatus.COMPLETED_HIDDEN;
        return {
          status,
          canStart: false,
          canContinue: false,
        };
      }
    }

    // No session or session in NOT_STARTED state - check time-based states
    // EXPIRED: Past the late submission deadline and no session
    if (currentTime > lateSubmissionDeadline && !session) {
      return {
        status: ExamDisplayStatus.EXPIRED,
        canStart: false,
        canContinue: false,
      };
    }

    // UPCOMING: Before start time
    if (this.isExamUpcoming(exam, currentTime)) {
      return {
        status: ExamDisplayStatus.UPCOMING,
        canStart: false,
        canContinue: false,
        timeUntilStart: this.calculateTimeUntilStart(exam, currentTime),
      };
    }

    // ACTIVE: Between start_time and end_time, no session or NOT_STARTED session
    if (this.isExamActive(exam, currentTime)) {
      return {
        status: ExamDisplayStatus.ACTIVE,
        canStart: true,
        canContinue: false,
        timeUntilEnd: this.calculateTimeUntilEnd(exam, currentTime),
      };
    }

    // EXPIRED: Past end_time but before late deadline, no session
    return {
      status: ExamDisplayStatus.EXPIRED,
      canStart: false,
      canContinue: false,
    };
  }

  /**
   * Check if exam is currently active (between start_time and end_time)
   */
  isExamActive(exam: Exam, currentTime: Date = new Date()): boolean {
    const examDateTime = this.combineDateTime(exam.date, exam.start_time);
    const examEndDateTime = this.combineDateTime(exam.date, exam.end_time);

    return currentTime >= examDateTime && currentTime <= examEndDateTime;
  }

  /**
   * Check if exam is upcoming (before start_time)
   */
  isExamUpcoming(exam: Exam, currentTime: Date = new Date()): boolean {
    const examDateTime = this.combineDateTime(exam.date, exam.start_time);
    return currentTime < examDateTime;
  }

  /**
   * Check if exam is expired (past end_time + late submission window)
   */
  isExamExpired(exam: Exam, currentTime: Date = new Date()): boolean {
    const examEndDateTime = this.combineDateTime(exam.date, exam.end_time);
    const lateSubmissionDeadline = new Date(
      examEndDateTime.getTime() +
        exam.late_submission_allowed_minutes * 60 * 1000,
    );

    return currentTime > lateSubmissionDeadline;
  }

  /**
   * Calculate milliseconds until exam start time
   * Returns 0 if exam has already started
   */
  calculateTimeUntilStart(
    exam: Exam,
    currentTime: Date = new Date(),
  ): number {
    const examDateTime = this.combineDateTime(exam.date, exam.start_time);
    const diff = examDateTime.getTime() - currentTime.getTime();
    return Math.max(0, diff);
  }

  /**
   * Calculate milliseconds until exam end time
   * Returns 0 if exam has already ended
   */
  calculateTimeUntilEnd(exam: Exam, currentTime: Date = new Date()): number {
    const examEndDateTime = this.combineDateTime(exam.date, exam.end_time);
    const diff = examEndDateTime.getTime() - currentTime.getTime();
    return Math.max(0, diff);
  }

  /**
   * Helper method to combine exam date and time string into a Date object
   */
  public combineDateTime(date: Date | string, timeString: string): Date {
    const examDate = new Date(date);
    const [hours, minutes, seconds = '00'] = (timeString || '00:00:00').split(':');

    const combined = new Date(examDate);
    combined.setHours(parseInt(hours, 10));
    combined.setMinutes(parseInt(minutes, 10));
    combined.setSeconds(parseInt(seconds, 10));
    combined.setMilliseconds(0);

    return combined;
  }
}

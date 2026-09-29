import { ApiProperty } from '@nestjs/swagger';
import { QuestionBreakdownDto } from './question-breakdown.dto';
import { ExamSessionDto } from './exam-session.dto';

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

export class SubjectDto {
  @ApiProperty({
    description: 'Subject ID',
    example: 'uuid-string',
  })
  id: string;

  @ApiProperty({
    description: 'Subject name',
    example: 'Matematika',
  })
  name: string;
}

export class UserDto {
  @ApiProperty({
    description: 'User ID',
    example: 'uuid-string',
  })
  id: string;

  @ApiProperty({
    description: 'User full name',
    example: 'Dr. Ahmad Susanto',
  })
  name: string;
}

export class ExamWithStatusResponseDto {
  @ApiProperty({
    description: 'Exam ID',
    example: 'uuid-string',
  })
  id: string;

  @ApiProperty({
    description: 'Exam title',
    example: 'Ujian Tengah Semester Matematika',
  })
  title: string;

  @ApiProperty({
    description: 'Exam description',
    example: 'Ujian tengah semester untuk materi aljabar dan geometri',
    required: false,
    nullable: true,
  })
  description: string | null;

  @ApiProperty({
    description: 'Exam date in ISO format',
    example: '2024-01-15',
  })
  date: string;

  @ApiProperty({
    description: 'Exam start time in HH:MM format',
    example: '08:00',
  })
  start_time: string;

  @ApiProperty({
    description: 'Exam end time in HH:MM format',
    example: '10:00',
  })
  end_time: string;

  @ApiProperty({
    description: 'Exam duration in minutes',
    example: 90,
  })
  duration_minutes: number;

  @ApiProperty({
    description: 'Late submission allowed window in minutes',
    example: 1440,
  })
  late_submission_allowed_minutes: number;

  @ApiProperty({
    description: 'Whether the exam score has been published',
    example: false,
  })
  score_published: boolean;

  @ApiProperty({
    description: 'Whether this exam requires an entrance token to start',
    example: true,
  })
  has_token: boolean;

  @ApiProperty({
    description: 'Subject information',
    type: SubjectDto,
  })
  subject: SubjectDto;

  @ApiProperty({
    description: 'Teacher who created the exam',
    type: UserDto,
  })
  created_by: UserDto;

  @ApiProperty({
    description: 'Question breakdown by type',
    type: QuestionBreakdownDto,
  })
  questions: QuestionBreakdownDto;

  @ApiProperty({
    description: 'Student exam session information',
    type: ExamSessionDto,
    required: false,
    nullable: true,
  })
  session: ExamSessionDto | null;

  @ApiProperty({
    description: 'Calculated display status of the exam',
    enum: ExamDisplayStatus,
    example: ExamDisplayStatus.ACTIVE,
  })
  display_status: ExamDisplayStatus;

  @ApiProperty({
    description: 'Time until exam starts in milliseconds',
    example: 3600000,
    required: false,
    nullable: true,
  })
  time_until_start_ms: number | null;

  @ApiProperty({
    description: 'Time until exam ends in milliseconds',
    example: 7200000,
    required: false,
    nullable: true,
  })
  time_until_end_ms: number | null;
}

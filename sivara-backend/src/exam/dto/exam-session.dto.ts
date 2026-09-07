import { ApiProperty } from '@nestjs/swagger';
import { SessionStatus } from '../entities/exam-session.entity';

export class ExamSessionDto {
  @ApiProperty({
    description: 'Exam session ID',
    example: 'uuid-string',
  })
  id: string;

  @ApiProperty({
    description: 'Current status of the exam session',
    enum: SessionStatus,
    example: SessionStatus.ONGOING,
  })
  status: SessionStatus;

  @ApiProperty({
    description: 'Timestamp when the student started the exam',
    example: '2024-01-15T10:00:00.000Z',
    required: false,
    nullable: true,
  })
  started_at: string | null;

  @ApiProperty({
    description: 'Timestamp when the student submitted the exam',
    example: '2024-01-15T11:30:00.000Z',
    required: false,
    nullable: true,
  })
  submitted_at: string | null;

  @ApiProperty({
    description: 'Final score of the exam (0-100)',
    example: 85.5,
    required: false,
    nullable: true,
  })
  final_score: number | null;

  @ApiProperty({
    description: 'Whether the submission was late',
    example: false,
  })
  is_late_submission: boolean;
}

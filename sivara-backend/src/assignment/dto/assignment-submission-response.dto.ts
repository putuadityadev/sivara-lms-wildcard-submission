import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  AssignmentSubmission,
  SubmissionStatus,
} from '../entities/assignment-submission.entity';

export class AssignmentSubmissionResponseDto {
  @ApiProperty({ description: 'Submission ID' })
  id: string;

  @ApiProperty({ description: 'Assignment details' })
  assignment: {
    id: string;
    title: string;
    dueDate: Date;
    course?: {
      id: string;
      name: string;
    };
  };

  @ApiProperty({ description: 'Student details' })
  student: {
    id: string;
    fullName: string;
    email: string;
    nis?: string;
  };

  @ApiPropertyOptional({ description: 'Submission date' })
  submissionDate: Date | null;

  @ApiPropertyOptional({ description: 'File path' })
  filePath: string | null;

  @ApiPropertyOptional({ description: 'External link' })
  externalLink: string | null;

  @ApiPropertyOptional({ description: 'Submission text' })
  submissionText: string | null;

  @ApiProperty({ description: 'Submission status', enum: SubmissionStatus })
  status: SubmissionStatus;

  @ApiPropertyOptional({ description: 'Grade' })
  grade: number | null;

  @ApiPropertyOptional({ description: 'Feedback' })
  feedback: string | null;

  @ApiPropertyOptional({ description: 'Remarks' })
  remarks: string | null;

  @ApiProperty({ description: 'Creation timestamp' })
  createdAt: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  updatedAt: Date;

  constructor(submission: AssignmentSubmission) {
    this.id = submission.id;
    this.assignment = {
      id: submission.assignment.id,
      title: submission.assignment.title,
      dueDate: submission.assignment.dueDate,
    };

    // Add course info if available
    if (submission.assignment.course) {
      this.assignment.course = {
        id: submission.assignment.course.id,
        name: submission.assignment.course.name,
      };
    }

    this.student = {
      id: submission.student.id,
      fullName: submission.student.fullName,
      email: submission.student.email,
      nis: submission.student.IDNumber || (submission.student as any).idNumber || '',
    };

    this.submissionDate = submission.submissionDate;
    this.filePath = submission.filePath;
    this.externalLink = submission.externalLink;
    this.submissionText = submission.submissionText;
    this.status = submission.status;
    this.grade = submission.grade;
    this.feedback = submission.feedback;
    this.remarks = submission.remarks;
    this.createdAt = submission.createdAt;
    this.updatedAt = submission.updatedAt;
  }
}

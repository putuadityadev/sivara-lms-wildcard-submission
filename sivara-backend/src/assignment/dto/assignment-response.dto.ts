import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Assignment, SubmissionType } from '../entities/assignment.entity';

export class AcademicYearMetadataDto {
  @ApiProperty({ description: 'Academic year ID' })
  id: string;

  @ApiProperty({ description: 'Academic year name (e.g., "2023/2024")' })
  name: string;

  @ApiProperty({ description: 'Academic year start date' })
  start_date: Date;

  @ApiProperty({ description: 'Academic year end date' })
  end_date: Date;

  @ApiProperty({ description: 'Whether this is the active academic year' })
  is_active: boolean;
}

export class AssignmentResponseDto {
  @ApiProperty({ description: 'Assignment ID' })
  id: string;

  @ApiProperty({ description: 'Assignment title' })
  title: string;

  @ApiPropertyOptional({ description: 'Assignment description' })
  description?: string;

  @ApiProperty({ description: 'Due date for the assignment' })
  dueDate: Date;

  @ApiProperty({
    description: 'Submission type',
    enum: SubmissionType,
  })
  submissionType: SubmissionType;

  @ApiProperty({ description: 'Maximum score possible', default: 100 })
  maxScore: number;

  @ApiPropertyOptional({ description: 'Assignment instructions' })
  instructions?: string;

  @ApiProperty({ description: 'Whether students are auto-enrolled' })
  autoEnrollStudents: boolean;

  @ApiProperty({ description: 'Whether the assignment is active' })
  isActive: boolean;

  @ApiProperty({ description: 'Course ID' })
  courseId: string;

  @ApiPropertyOptional({ description: 'Course details' })
  course?: {
    id: string;
    name: string;
  };

  @ApiPropertyOptional({ description: 'Course Session ID (optional)' })
  sessionId?: string | null;

  @ApiPropertyOptional({ description: 'Session details' })
  session?: {
    id: string;
    sessionNumber: number;
    title?: string | null;
  };

  @ApiProperty({ description: 'Academic year ID' })
  academic_year_id: string;

  @ApiPropertyOptional({ description: 'Total enrolled submissions count' })
  totalSubmissions?: number;

  @ApiPropertyOptional({ description: 'Number of submitted assignments' })
  submittedCount?: number;

  @ApiPropertyOptional({ description: 'Number of graded assignments' })
  gradedCount?: number;

  @ApiPropertyOptional({ description: 'Academic year metadata' })
  academic_year?: AcademicYearMetadataDto;

  @ApiProperty({ description: 'Creation timestamp' })
  createdAt: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  updatedAt: Date;

  // Compatibility getters
  get course_id(): string {
    return this.courseId;
  }
  get session_id(): string | null | undefined {
    return this.sessionId;
  }
  get max_score(): number {
    return this.maxScore;
  }
  get due_date(): Date {
    return this.dueDate;
  }
  get submission_type(): SubmissionType {
    return this.submissionType;
  }
  get is_active(): boolean {
    return this.isActive;
  }
  get auto_enroll_students(): boolean {
    return this.autoEnrollStudents;
  }
  get created_at(): Date {
    return this.createdAt;
  }
  get updated_at(): Date {
    return this.updatedAt;
  }

  constructor(assignment: Assignment) {
    this.id = assignment.id;
    this.title = assignment.title;
    this.description = assignment.description;
    this.dueDate = assignment.dueDate;
    this.submissionType = assignment.submissionType;
    this.maxScore = assignment.maxScore ?? 100;
    this.instructions = assignment.instructions;
    this.autoEnrollStudents = assignment.autoEnrollStudents;
    this.isActive = assignment.isActive;
    this.courseId = assignment.courseId;
    this.sessionId = assignment.sessionId ?? null;
    this.academic_year_id = assignment.academic_year_id;
    this.createdAt = assignment.createdAt;
    this.updatedAt = assignment.updatedAt;

    if (assignment.submissions && Array.isArray(assignment.submissions)) {
      this.totalSubmissions = assignment.submissions.length;
      this.submittedCount = assignment.submissions.filter(
        (s) => s.status !== 'not_submitted',
      ).length;
      this.gradedCount = assignment.submissions.filter(
        (s) => s.status === 'graded' || s.score !== null,
      ).length;
    }

    if (assignment.course) {
      this.course = {
        id: assignment.course.id,
        name: assignment.course.name,
      };
    }

    if (assignment.session) {
      this.session = {
        id: assignment.session.id,
        sessionNumber: assignment.session.sessionNumber,
        title: assignment.session.title || null,
      };
    }

    if (assignment.academicYear) {
      this.academic_year = {
        id: assignment.academicYear.id,
        name: assignment.academicYear.name,
        start_date: assignment.academicYear.start_date,
        end_date: assignment.academicYear.end_date,
        is_active: assignment.academicYear.is_active,
      };
    }
  }
}

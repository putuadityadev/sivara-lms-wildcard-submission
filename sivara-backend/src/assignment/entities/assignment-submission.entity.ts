import { User } from '../../user/entities/user.entity';
import { Assignment } from './assignment.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum SubmissionStatus {
  NOT_SUBMITTED = 'not_submitted',
  SUBMITTED = 'submitted',
  LATE = 'late',
  GRADED = 'graded',
  RETURNED = 'returned',
  RESUBMITTED = 'resubmitted',
}

@Entity('assignment_submissions')
@Index(['assignmentId', 'studentId'], { unique: true })
export class AssignmentSubmission {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'assignment_id', type: 'uuid' })
  assignmentId: string;

  @ManyToOne(() => Assignment, (a) => a.submissions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'assignment_id' })
  assignment: Assignment;

  @Column({ name: 'student_id', type: 'uuid' })
  studentId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'student_id' })
  student: User;

  @Column({ name: 'submitted_at', type: 'timestamp', nullable: true })
  submittedAt: Date | null;

  @Column({ name: 'file_path', type: 'varchar', length: 500, nullable: true })
  filePath: string | null;

  @Column({ name: 'file_name', type: 'varchar', length: 255, nullable: true })
  fileName: string | null;

  @Column({ name: 'external_link', type: 'text', nullable: true })
  externalLink: string | null;

  @Column({ name: 'submission_text', type: 'text', nullable: true })
  submissionText: string | null;

  @Column({
    name: 'status',
    type: 'enum',
    enum: SubmissionStatus,
    default: SubmissionStatus.SUBMITTED,
  })
  status: SubmissionStatus;

  @Column({ name: 'score', type: 'int', nullable: true })
  score: number | null;

  @Column({ name: 'grade', type: 'numeric', nullable: true })
  gradeValue: number | null;

  @Column({ name: 'feedback', type: 'text', nullable: true })
  feedback: string | null;

  @Column({ name: 'remarks', type: 'text', nullable: true })
  remarks: string | null;

  @Column({ name: 'graded_at', type: 'timestamp', nullable: true })
  gradedAt: Date | null;

  @Column({ name: 'graded_by', type: 'uuid', nullable: true })
  gradedBy: string | null;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'graded_by' })
  grader?: User | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Backwards compatibility aliases
  get assignment_id(): string {
    return this.assignmentId;
  }
  set assignment_id(v: string) {
    this.assignmentId = v;
  }

  get student_id(): string {
    return this.studentId;
  }
  set student_id(v: string) {
    this.studentId = v;
  }

  get submission_date(): Date | null {
    return this.submittedAt;
  }
  set submission_date(v: Date | null) {
    this.submittedAt = v;
  }

  get submissionDate(): Date | null {
    return this.submittedAt;
  }
  set submissionDate(v: Date | null) {
    this.submittedAt = v;
  }

  get grade(): number | null {
    return this.score ?? (this.gradeValue !== null && this.gradeValue !== undefined ? Number(this.gradeValue) : null);
  }
  set grade(v: number | null) {
    this.score = v !== null ? Math.round(Number(v)) : null;
    this.gradeValue = v !== null ? Number(v) : null;
  }
}

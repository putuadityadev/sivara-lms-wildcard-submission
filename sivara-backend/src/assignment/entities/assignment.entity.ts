import { Course } from '../../course/entities/course.entity';
import { AcademicYear } from '../../academic-year/entities/academic-year.entity';
import { CourseSession } from '../../course/entities/course-session.entity';
import { AssignmentSubmission } from './assignment-submission.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum SubmissionType {
  FILE_UPLOAD = 'FILE_UPLOAD',
  EXTERNAL_LINK = 'EXTERNAL_LINK',
  BOTH = 'BOTH',
}

@Entity('assignments')
@Index(['courseId'])
@Index(['sessionId'])
export class Assignment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'title', type: 'varchar', length: 255 })
  title: string;

  @Column({ name: 'description', type: 'text', nullable: true })
  description?: string;

  @Column({ name: 'instructions', type: 'text', nullable: true })
  instructions?: string;

  @Column({ name: 'due_date', type: 'timestamp' })
  dueDate: Date;

  @Column({
    name: 'submission_type',
    type: 'enum',
    enum: SubmissionType,
    default: SubmissionType.FILE_UPLOAD,
  })
  submissionType: SubmissionType;

  @Column({ name: 'max_score', type: 'int', default: 100 })
  maxScore: number;

  @Column({ name: 'auto_enroll_students', type: 'boolean', default: false })
  autoEnrollStudents: boolean;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @Column({ name: 'course_id', type: 'uuid' })
  courseId: string;

  @ManyToOne(() => Course, (course) => course.assignments)
  @JoinColumn({ name: 'course_id' })
  course: Course;

  @Column({ name: 'academic_year_id', type: 'uuid' })
  academic_year_id: string;

  @ManyToOne(() => AcademicYear, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'academic_year_id' })
  academicYear: AcademicYear;

  @Column({ name: 'session_id', type: 'uuid', nullable: true })
  sessionId?: string | null;

  @ManyToOne(() => CourseSession, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'session_id' })
  session?: CourseSession | null;

  @OneToMany(() => AssignmentSubmission, (sub) => sub.assignment)
  submissions: AssignmentSubmission[];

  // Aliases for compatibility
  get course_id(): string {
    return this.courseId;
  }
  set course_id(val: string) {
    this.courseId = val;
  }

  get session_id(): string | null | undefined {
    return this.sessionId;
  }
  set session_id(val: string | null | undefined) {
    this.sessionId = val;
  }

  get due_date(): Date {
    return this.dueDate;
  }
  set due_date(val: Date) {
    this.dueDate = val;
  }

  get submission_type(): SubmissionType {
    return this.submissionType;
  }
  set submission_type(val: SubmissionType) {
    this.submissionType = val;
  }

  get max_score(): number {
    return this.maxScore;
  }
  set max_score(val: number) {
    this.maxScore = val;
  }

  get auto_enroll_students(): boolean {
    return this.autoEnrollStudents;
  }
  set auto_enroll_students(val: boolean) {
    this.autoEnrollStudents = val;
  }

  get is_active(): boolean {
    return this.isActive;
  }
  set is_active(val: boolean) {
    this.isActive = val;
  }

  get created_at(): Date {
    return this.createdAt;
  }
  set created_at(val: Date) {
    this.createdAt = val;
  }

  get updated_at(): Date {
    return this.updatedAt;
  }
  set updated_at(val: Date) {
    this.updatedAt = val;
  }
}

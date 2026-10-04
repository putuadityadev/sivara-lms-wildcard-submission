import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { Subject } from '../../subject/entities/subject.entity';
import { User } from '../../user/entities/user.entity';
import { ClassLevel } from '../../class/entities/class.entity';
import { AcademicYear } from '../../academic-year/entities/academic-year.entity';
import { Course } from '../../course/entities/course.entity';
import { CourseSession } from '../../course/entities/course-session.entity';
import { ExamQuestion } from './exam-question.entity';
import { ExamSession } from './exam-session.entity';
import { ExamGroup } from './exam-group.entity';

export enum ExamStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  COMPLETED = 'COMPLETED',
}

@Entity('exams')
export class Exam {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'enum', enum: ClassLevel, nullable: true })
  class_level: ClassLevel | null;

  @Column({ type: 'date' })
  date: Date;

  @Column({ type: 'time' })
  start_time: string; // HH:mm:ss

  @Column({ type: 'time' })
  end_time: string; // HH:mm:ss

  @Column({ type: 'int' })
  duration_minutes: number;

  @Column({ type: 'varchar', length: 6, unique: true, nullable: true })
  token: string | null;

  @Column({ type: 'enum', enum: ExamStatus, default: ExamStatus.DRAFT })
  status: ExamStatus;

  @Column({ type: 'boolean', default: false })
  is_active: boolean;

  @Column({ type: 'int', default: 1440 })
  late_submission_allowed_minutes: number;

  @Column({ type: 'boolean', default: false })
  score_published: boolean;

  @Column({ type: 'int', default: 75 })
  kkm: number;

  @Column({ type: 'varchar', length: 50, default: 'multiple_choice', nullable: true })
  exam_type: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // Foreign keys
  @Column({ type: 'uuid' })
  subject_id: string;

  @Column({ type: 'uuid' })
  created_by_id: string;

  @Column({ type: 'uuid' })
  academic_year_id: string;

  @Column({ type: 'uuid', nullable: true })
  course_id: string | null;

  // Relations
  @ManyToOne(() => Subject)
  @JoinColumn({ name: 'subject_id' })
  subject: Subject;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'created_by_id' })
  created_by: User;

  @ManyToOne(() => AcademicYear)
  @JoinColumn({ name: 'academic_year_id' })
  academic_year: AcademicYear;

  @ManyToOne(() => Course, { nullable: true })
  @JoinColumn({ name: 'course_id' })
  course: Course | null;

  @Column({ type: 'uuid', nullable: true })
  session_id: string | null;

  @ManyToOne(() => CourseSession, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'session_id' })
  session: CourseSession | null;

  get sessionId(): string | null | undefined {
    return this.session_id;
  }
  set sessionId(val: string | null | undefined) {
    this.session_id = val ?? null;
  }

  @Column({ type: 'uuid', nullable: true })
  exam_group_id: string | null;

  @ManyToOne(() => ExamGroup, (group) => group.exams, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'exam_group_id' })
  group: ExamGroup | null;

  @OneToMany(() => ExamQuestion, (question) => question.exam)
  questions: ExamQuestion[];

  @OneToMany(() => ExamSession, (session) => session.exam)
  sessions: ExamSession[];
}


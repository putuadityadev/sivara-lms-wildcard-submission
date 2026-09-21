import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
  Unique,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { Class } from '../../class/entities/class.entity';
import { AcademicYear } from './academic-year.entity';
import { Subject } from '../../subject/entities/subject.entity';
import { Course } from '../../course/entities/course.entity';

@Entity('student_semester_grades')
@Unique('uq_student_subject_term', ['student_id', 'subject_id', 'academic_year_id'])
@Index(['student_id', 'academic_year_id'])
@Index(['class_id', 'academic_year_id'])
export class StudentSemesterGrade {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  student_id: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'student_id' })
  student: User;

  @Column({ type: 'uuid' })
  class_id: string;

  @ManyToOne(() => Class, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'class_id' })
  class: Class;

  @Column({ type: 'uuid' })
  academic_year_id: string;

  @ManyToOne(() => AcademicYear, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'academic_year_id' })
  academicYear: AcademicYear;

  @Column({ type: 'uuid' })
  subject_id: string;

  @ManyToOne(() => Subject, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'subject_id' })
  subject: Subject;

  @Column({ type: 'uuid' })
  teacher_id: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'teacher_id' })
  teacher: User;

  @Column({ type: 'uuid' })
  course_id: string;

  @ManyToOne(() => Course, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'course_id' })
  course: Course;

  // Snapshot Nilai Rinci Terkomputasi
  @Column({ type: 'numeric', precision: 5, scale: 2, default: 0 })
  assignment_avg: number;

  @Column({ type: 'numeric', precision: 5, scale: 2, default: 0 })
  formative_score: number;

  @Column({ type: 'numeric', precision: 5, scale: 2, nullable: true })
  mid_exam_score: number | null;

  @Column({ type: 'numeric', precision: 5, scale: 2, default: 0 })
  final_exam_score: number;

  @Column({ type: 'numeric', precision: 5, scale: 2, default: 100 })
  attendance_rate: number;

  // Nilai Akhir & Predikat Kurikulum Merdeka
  @Column({ type: 'numeric', precision: 5, scale: 2 })
  final_score: number;

  @Column({ type: 'varchar', length: 5 })
  letter_grade: string;

  @Column({ type: 'text', nullable: true })
  competency_notes: string | null;

  // Status Kunci Hukum Akademis
  @Column({ type: 'boolean', default: true })
  is_frozen: boolean;

  @Column({ type: 'timestamp with time zone', default: () => 'CURRENT_TIMESTAMP' })
  frozen_at: Date;

  @Column({ type: 'uuid', nullable: true })
  frozen_by: string | null;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'frozen_by' })
  frozenByUser: User | null;

  @CreateDateColumn({ type: 'timestamp with time zone' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp with time zone' })
  updated_at: Date;
}

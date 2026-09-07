import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
  OneToMany,
} from 'typeorm';
import { AcademicYear } from '../../academic-year/entities/academic-year.entity';
import { Subject } from '../../subject/entities/subject.entity';
import { Class } from '../../class/entities/class.entity';
import { User } from '../../user/entities/user.entity';
import { Assignment } from '../../assignment/entities/assignment.entity';
import { CourseSchedule } from './course-schedule.entity';
import { CourseSession } from './course-session.entity';

export enum CourseStatus {
  PLANNED = 'PLANNED',
  ACTIVE = 'ACTIVE',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

@Entity('courses')
@Index(['academic_year_id', 'subject_id', 'class_id'], { unique: true })
export class Course {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100 })
  name: string; // Matematika Kelas 10A, IPA Kelas 11IPA1, etc.

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'varchar', length: 10, nullable: true })
  room: string; // Ruang kelas

  @Column({ type: 'varchar', length: 50, nullable: true })
  schedule: string; // Senin 08:00-09:30, etc.

  @Column({
    type: 'enum',
    enum: CourseStatus,
    default: CourseStatus.PLANNED,
  })
  status: CourseStatus;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  // Live course fields
  // Recurring time when course starts (e.g., "08:00:00")
  // Used with schedule field to determine when course is live
  @Column({ type: 'time', nullable: true })
  time_start: string;

  // Recurring time when course ends (e.g., "10:00:00")
  // Used with schedule field to determine when course is live
  @Column({ type: 'time', nullable: true })
  time_end: string;

  @Column({ type: 'boolean', default: false })
  is_live: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // Foreign Keys
  @Column({ type: 'uuid' })
  academic_year_id: string;

  @Column({ type: 'uuid' })
  subject_id: string;

  @Column({ type: 'uuid' })
  class_id: string;

  @Column({ type: 'uuid', nullable: true })
  teacher_id: string | null;

  // Relations
  @ManyToOne(() => AcademicYear, (academicYear) => academicYear.courses)
  @JoinColumn({ name: 'academic_year_id' })
  academic_year: AcademicYear;

  @ManyToOne(() => Subject, (subject) => subject.courses)
  @JoinColumn({ name: 'subject_id' })
  subject: Subject;

  @ManyToOne(() => Class, (classEntity) => classEntity.courses)
  @JoinColumn({ name: 'class_id' })
  class: Class;

  @Column({ name: 'total_planned_sessions', type: 'smallint', default: 14 })
  totalPlannedSessions: number;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'teacher_id' })
  teacher: User;

  @OneToMany(() => Assignment, (assignment) => assignment.course)
  assignments: Assignment[];

  @OneToMany(() => CourseSchedule, (schedule) => schedule.course, {
    cascade: true,
  })
  schedules: CourseSchedule[];

  @OneToMany(() => CourseSession, (session) => session.course, {
    cascade: true,
  })
  sessions: CourseSession[];
}

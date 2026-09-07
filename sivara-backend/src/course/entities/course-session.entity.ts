import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { Course } from './course.entity';
import { SessionMaterial } from './session-material.entity';
import { Attendance } from '../../attendance/entities/attendance.entity';

export enum SessionStatus {
  PLANNED = 'PLANNED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  RESCHEDULED = 'RESCHEDULED',
}

@Entity('course_sessions')
@Index(['courseId', 'sessionNumber'], { unique: true })
@Index(['courseId', 'date'])
export class CourseSession {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'session_number', type: 'smallint' })
  sessionNumber: number; // 1, 2, 3, ...

  @Column({ name: 'title', type: 'varchar', length: 255, nullable: true })
  title: string | null;

  @Column({ name: 'topic', type: 'text', nullable: true })
  topic: string | null;

  @Column({ name: 'description', type: 'text', nullable: true })
  description: string | null;

  @Column({ name: 'learning_objectives', type: 'text', nullable: true })
  learningObjectives: string | null;

  @Column({ name: 'date', type: 'date' })
  date: string | Date;

  @Column({ name: 'start_time', type: 'time', nullable: true })
  startTime: string | null;

  @Column({ name: 'end_time', type: 'time', nullable: true })
  endTime: string | null;

  @Column({ name: 'room', type: 'varchar', length: 50, nullable: true })
  room: string | null;

  @Column({
    name: 'status',
    type: 'enum',
    enum: SessionStatus,
    default: SessionStatus.PLANNED,
  })
  status: SessionStatus;

  @Column({ name: 'journal_notes', type: 'text', nullable: true })
  journalNotes: string | null;

  @Column({ name: 'completed_at', type: 'timestamp', nullable: true })
  completedAt: Date | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Foreign Key
  @Column({ name: 'course_id', type: 'uuid' })
  courseId: string;

  // Relations
  @ManyToOne(() => Course, (course) => course.sessions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'course_id' })
  course: Course;

  @OneToMany(() => SessionMaterial, (sm) => sm.session, { cascade: true })
  sessionMaterials: SessionMaterial[];

  @OneToMany(() => Attendance, (attendance) => attendance.session)
  attendances: Attendance[];
}

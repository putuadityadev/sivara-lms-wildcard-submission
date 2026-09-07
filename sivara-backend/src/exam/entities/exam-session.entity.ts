import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { Exam } from './exam.entity';
import { User } from '../../user/entities/user.entity';
import { ExamResponse } from './exam-response.entity';

export enum SessionStatus {
  NOT_STARTED = 'not_started',
  ONGOING = 'ongoing',
  NEEDS_GRADING = 'needs_grading', // Automatically set if exam has essay
  COMPLETED = 'completed',
}

@Entity('exam_sessions')
@Index(['exam_id', 'student_id'], { unique: true })
export class ExamSession {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'enum',
    enum: SessionStatus,
    default: SessionStatus.NOT_STARTED,
  })
  status: SessionStatus;

  @Column({ type: 'timestamp', nullable: true })
  started_at: Date | null;

  @Column({ type: 'timestamp', nullable: true })
  submitted_at: Date | null;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  final_score: number | null;

  @Column({ type: 'boolean', default: false })
  is_late_submission: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @Column({ type: 'uuid' })
  exam_id: string;

  @Column({ type: 'uuid' })
  student_id: string;

  @ManyToOne(() => Exam, (exam) => exam.sessions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'exam_id' })
  exam: Exam;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'student_id' })
  student: User;

  @OneToMany(() => ExamResponse, (response) => response.session)
  responses: ExamResponse[];
}

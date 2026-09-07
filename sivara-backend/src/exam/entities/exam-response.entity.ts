import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { ExamSession } from './exam-session.entity';
import { ExamQuestion } from './exam-question.entity';

@Entity('exam_responses')
@Index(['session_id', 'question_id'], { unique: true })
export class ExamResponse {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'text', nullable: true })
  answer: string | null; // For PG, this is option id. For essay, this is text.

  @Column({ type: 'boolean', nullable: true })
  is_correct: boolean | null;

  @Column({ type: 'boolean', default: false })
  is_flagged: boolean;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  score: number | null; // Awarded score. Useful for essay manual grading

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @Column({ type: 'uuid' })
  session_id: string;

  @Column({ type: 'uuid' })
  question_id: string;

  @ManyToOne(() => ExamSession, (session) => session.responses, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'session_id' })
  session: ExamSession;

  @ManyToOne(() => ExamQuestion, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'question_id' })
  question: ExamQuestion;
}

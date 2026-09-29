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
import { Exam } from './exam.entity';

export enum QuestionType {
  MULTIPLE_CHOICE = 'multiple_choice',
  ESSAY = 'essay',
}

@Entity('exam_questions')
@Index(['exam_id', 'order'])
export class ExamQuestion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'enum', enum: QuestionType })
  type: QuestionType;

  @Column({ type: 'text' })
  text: string;

  @Column({ type: 'text', nullable: true })
  image_url: string | null;

  // JSONB for options: [{ id: 'a', text: 'Option A' }, ...]
  @Column({ type: 'jsonb', nullable: true })
  options: any;

  // Store the correct option ID (e.g., 'a') or null for essays
  @Column({ type: 'varchar', length: 50, nullable: true })
  correct_answer: string | null;

  @Column({ type: 'int' })
  weight: number; // For max score of 100

  @Column({ type: 'int' })
  order: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @Column({ type: 'uuid' })
  exam_id: string;

  @ManyToOne(() => Exam, (exam) => exam.questions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'exam_id' })
  exam: Exam;
}

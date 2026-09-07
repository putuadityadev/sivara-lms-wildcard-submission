import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';
import { Supervision } from './supervision.entity';

/**
 * SupervisionResponse Entity
 *
 * Stores responses to supervision template indicators.
 * Renamed from SupervisionRubric to align with new template-based system.
 *
 * Key Changes:
 * - Added indicatorId: UUID reference to indicator in template JSON
 * - Added responseValue: The actual response (e.g., "2", "Yes", "Ada")
 * - Added responseScore: Numeric score for the response
 * - Kept notes for backward compatibility
 * - Removed old fields: category, criterion, description, score, recommendations, isCompleted
 */
@Entity('supervision_responses')
@Index(['supervisionId', 'indicatorId'])
export class SupervisionResponse {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Indicator ID from template JSON structure
  @Column({ type: 'varchar', length: 255 })
  @Index()
  indicatorId: string;

  // Response value (e.g., "2", "Yes", "Ada", or custom text)
  @Column({ type: 'varchar', length: 500 })
  responseValue: string;

  // Numeric score for this response
  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  responseScore: number;

  // Optional notes for this response
  @Column({ type: 'text', nullable: true })
  notes?: string;

  // Relationship with Supervision
  @ManyToOne(() => Supervision, (supervision) => supervision.responses, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'supervisionId' })
  supervision: Supervision;

  @Column({ type: 'uuid' })
  supervisionId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

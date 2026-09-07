import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Supervision } from './supervision.entity';

export interface ScoreBreakdownSection {
  sectionId: string;
  sectionName: string;
  score: number;
  maxScore: number;
  percentage: number;
}

export interface ScoreBreakdown {
  sections: ScoreBreakdownSection[];
}

/**
 * SupervisionScore Entity
 *
 * Stores calculated scores for completed supervisions.
 * Has a 1:1 relationship with Supervision entity.
 *
 * Fields:
 * - totalScore: Sum of all response scores
 * - maxScore: Maximum possible score based on template
 * - percentage: (totalScore / maxScore) * 100
 * - category: Category name based on scoring rules (e.g., "Sangat Baik", "Baik")
 * - categoryColor: Hex color code for the category
 * - breakdown: JSONB containing score breakdown per section
 * - calculatedAt: Timestamp when score was calculated
 */
@Entity('supervision_scores')
@Index(['supervisionId'], { unique: true })
export class SupervisionScore {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Relationship with Supervision (1:1)
  @ManyToOne(() => Supervision, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'supervisionId' })
  supervision: Supervision;

  @Column({ type: 'uuid', unique: true })
  supervisionId: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  totalScore: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  maxScore: number;

  @Column({ type: 'decimal', precision: 5, scale: 2 })
  percentage: number;

  @Column({ type: 'varchar', length: 100 })
  category: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  categoryColor?: string;

  @Column({ type: 'jsonb', nullable: true })
  @Index('IDX_supervision_scores_breakdown', { synchronize: false })
  breakdown?: ScoreBreakdown;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  calculatedAt: Date;
}

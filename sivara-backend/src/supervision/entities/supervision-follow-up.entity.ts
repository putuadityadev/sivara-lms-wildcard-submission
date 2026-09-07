import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Supervision } from './supervision.entity';

export enum FollowUpType {
  IMPROVEMENT_PLAN = 'IMPROVEMENT_PLAN',
  TRAINING_RECOMMENDATION = 'TRAINING_RECOMMENDATION',
  MENTORING = 'MENTORING',
  RESOURCE_PROVISION = 'RESOURCE_PROVISION',
  FOLLOW_UP_MEETING = 'FOLLOW_UP_MEETING',
  OTHER = 'OTHER',
}

export enum FollowUpStatus {
  PLANNED = 'PLANNED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum FollowUpPriority {
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW',
}

@Entity('supervision_follow_ups')
export class SupervisionFollowUp {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({
    type: 'enum',
    enum: FollowUpType,
    default: FollowUpType.IMPROVEMENT_PLAN,
  })
  type: FollowUpType;

  @Column({
    type: 'enum',
    enum: FollowUpStatus,
    default: FollowUpStatus.PLANNED,
  })
  status: FollowUpStatus;

  @Column({
    type: 'enum',
    enum: FollowUpPriority,
    default: FollowUpPriority.MEDIUM,
  })
  priority: FollowUpPriority;

  @Column({ type: 'date' })
  dueDate: Date;

  @Column({ type: 'date', nullable: true })
  completedDate: Date;

  @Column({ type: 'text', nullable: true })
  actionTaken: string;

  @Column({ type: 'text', nullable: true })
  results: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  // Relasi dengan Supervision
  @ManyToOne(() => Supervision, (supervision) => supervision.followUps, {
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

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';

export enum NotificationType {
  ASSIGNMENT_NEW = 'ASSIGNMENT_NEW',
  ASSIGNMENT_GRADED = 'ASSIGNMENT_GRADED',
  ASSIGNMENT_DUE_SOON = 'ASSIGNMENT_DUE_SOON',
  MATERIAL_NEW = 'MATERIAL_NEW',
  EXAM_SCHEDULED = 'EXAM_SCHEDULED',
  SCHEDULE_TODAY = 'SCHEDULE_TODAY',
  GENERAL = 'GENERAL',
}

@Entity('notifications')
@Index(['userId'])
@Index(['userId', 'isRead'])
@Index(['createdAt'])
export class Notification {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({
    type: 'enum',
    enum: NotificationType,
    default: NotificationType.GENERAL,
  })
  type: NotificationType;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text' })
  body: string;

  @Column({ type: 'jsonb', nullable: true })
  data: Record<string, any> | null;

  @Column({ name: 'is_read', type: 'boolean', default: false })
  isRead: boolean;

  @Column({ name: 'read_at', type: 'timestamp with time zone', nullable: true })
  readAt: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp with time zone' })
  createdAt: Date;
}


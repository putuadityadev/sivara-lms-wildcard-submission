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

export enum EvidenceType {
  VIDEO = 'VIDEO',
  PHOTO = 'PHOTO',
}

@Entity('teaching_evidence')
@Index(['supervisionId'])
export class TeachingEvidence {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Supervision, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'supervisionId' })
  supervision: Supervision;

  @Column({ type: 'uuid' })
  supervisionId: string;

  @Column({
    type: 'enum',
    enum: EvidenceType,
  })
  evidenceType: EvidenceType;

  @Column({ type: 'varchar', length: 2048 })
  url: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  videoId?: string;

  @Column({ type: 'text' })
  description: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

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
import { User } from '../../user/entities/user.entity';
import { AcademicYear } from '../../academic-year/entities/academic-year.entity';

export enum TemplateType {
  WEEKLY_MONITORING = 'WEEKLY_MONITORING',
  FORMAL_SUPERVISION = 'FORMAL_SUPERVISION',
}

export enum ScoringType {
  SCALE_0_2 = 'SCALE_0_2', // 0, 1, 2
  YES_NO = 'YES_NO', // Ya, Tidak
  EXISTS = 'EXISTS', // Ada, Tidak Ada
  CUSTOM_TEXT = 'CUSTOM_TEXT', // Free text
}

export interface TemplateIndicator {
  id: string;
  name: string;
  description?: string;
  scoringType: ScoringType;
  orderIndex: number;
  isRequired: boolean;
}

export interface TemplateSection {
  id: string;
  name: string;
  description?: string;
  orderIndex: number;
  indicators: TemplateIndicator[];
}

export interface TemplateStructure {
  sections: TemplateSection[];
}

export interface ScoringRule {
  minPercentage: number;
  maxPercentage: number;
  categoryName: string;
  categoryColor: string;
  orderIndex: number;
}

export interface ScoringRules {
  rules: ScoringRule[];
}

@Entity('supervision_templates')
@Index(['name', 'academicYearId'], { unique: true })
@Index(['type'])
@Index(['isActive'])
@Index(['academicYearId'])
@Index(['createdBy'])
export class SupervisionTemplate {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({
    type: 'enum',
    enum: TemplateType,
  })
  type: TemplateType;

  @Column({ type: 'jsonb' })
  @Index('IDX_supervision_templates_structure', { synchronize: false })
  structure: TemplateStructure;

  @Column({ type: 'jsonb' })
  scoringRules: ScoringRules;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @Column({ type: 'boolean', default: false })
  evidenceRequired: boolean;

  // Created by relationship (Principal/Admin)
  @ManyToOne(() => User, { eager: true })
  @JoinColumn({ name: 'createdBy' })
  createdByUser: User;

  @Column({ type: 'uuid' })
  createdBy: string;

  // Academic Year relationship
  @ManyToOne(() => AcademicYear, { eager: true })
  @JoinColumn({ name: 'academicYearId' })
  academicYear: AcademicYear;

  @Column({ type: 'uuid' })
  academicYearId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

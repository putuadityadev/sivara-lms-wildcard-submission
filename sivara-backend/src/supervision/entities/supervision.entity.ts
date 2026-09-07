import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { AcademicYear } from '../../academic-year/entities/academic-year.entity';
import { Course } from '../../course/entities/course.entity';
import { SupervisionTemplate } from './supervision-template.entity';
import { LessonPlan } from './lesson-plan.entity';
import { SupervisionResponse } from './supervision-response.entity';
import { SupervisionFollowUp } from './supervision-follow-up.entity';

export enum SupervisionStatus {
  SCHEDULED = 'SCHEDULED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  RESCHEDULED = 'RESCHEDULED',
}

export enum SupervisionType {
  WEEKLY_MONITORING = 'WEEKLY_MONITORING',
  FORMAL_SUPERVISION = 'FORMAL_SUPERVISION',
}

export enum WeeklySupervisionStatus {
  PENDING_REVIEW = 'PENDING_REVIEW',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  SKIPPED = 'SKIPPED',
}

export interface AutoCheckData {
  has_rpp: boolean;
  has_material: boolean;
  has_attendance: boolean;
  has_assignment: boolean;
  material_count: number;
  attendance_percentage: number;
  assignment_count: number;
}

@Entity('supervisions')
@Index(['teacher_id', 'courseId', 'weekNumber', 'academicYearId'], {
  unique: true,
})
@Index(['templateId'])
@Index(['lessonPlanId'])
@Index(['weekNumber', 'academicYearId'])
export class Supervision {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({
    type: 'enum',
    enum: SupervisionType,
    default: SupervisionType.WEEKLY_MONITORING,
  })
  type: SupervisionType;

  @Column({
    type: 'enum',
    enum: SupervisionStatus,
    default: SupervisionStatus.SCHEDULED,
  })
  status: SupervisionStatus;

  @Column({ name: 'scheduled_date', type: 'date' })
  scheduledDate: Date;

  get scheduled_date(): Date {
    return this.scheduledDate;
  }
  set scheduled_date(val: Date) {
    this.scheduledDate = val;
  }

  @Column({ name: 'completed_date', type: 'date', nullable: true })
  completedDate: Date;

  get completed_date(): Date {
    return this.completedDate;
  }
  set completed_date(val: Date) {
    this.completedDate = val;
  }

  @Column({ type: 'text', nullable: true })
  notes: string;

  // Weekly Supervision Fields
  @Column({ name: 'week_number', type: 'int', nullable: true })
  weekNumber?: number;

  get week_number(): number | undefined {
    return this.weekNumber;
  }
  set week_number(val: number | undefined) {
    this.weekNumber = val;
  }

  @Column({ name: 'week_start_date', type: 'date', nullable: true })
  weekStartDate?: Date;

  get week_start_date(): Date | undefined {
    return this.weekStartDate;
  }
  set week_start_date(val: Date | undefined) {
    this.weekStartDate = val;
  }

  @Column({ name: 'week_end_date', type: 'date', nullable: true })
  weekEndDate?: Date;

  get week_end_date(): Date | undefined {
    return this.weekEndDate;
  }
  set week_end_date(val: Date | undefined) {
    this.weekEndDate = val;
  }

  @Column({ name: 'auto_check_data', type: 'jsonb', nullable: true })
  @Index('IDX_supervisions_auto_check_data', { synchronize: false })
  autoCheckData?: AutoCheckData;

  get auto_check_data(): AutoCheckData | undefined {
    return this.autoCheckData;
  }
  set auto_check_data(val: AutoCheckData | undefined) {
    this.autoCheckData = val;
  }

  // Template relationship
  @ManyToOne(() => SupervisionTemplate, { nullable: true })
  @JoinColumn({ name: 'template_id' })
  template?: SupervisionTemplate;

  @Column({ name: 'template_id', type: 'uuid', nullable: true })
  templateId?: string;

  get template_id(): string | undefined {
    return this.templateId;
  }
  set template_id(val: string | undefined) {
    this.templateId = val;
  }

  // Course relationship
  @ManyToOne(() => Course, { nullable: true })
  @JoinColumn({ name: 'course_id' })
  course?: Course;

  @Column({ name: 'course_id', type: 'uuid', nullable: true })
  courseId?: string;

  get course_id(): string | undefined {
    return this.courseId;
  }
  set course_id(val: string | undefined) {
    this.courseId = val;
  }

  // Lesson Plan relationship
  @ManyToOne(() => LessonPlan, { nullable: true })
  @JoinColumn({ name: 'lesson_plan_id' })
  lessonPlan?: LessonPlan;

  @Column({ name: 'lesson_plan_id', type: 'uuid', nullable: true })
  lessonPlanId?: string;

  get lesson_plan_id(): string | undefined {
    return this.lessonPlanId;
  }
  set lesson_plan_id(val: string | undefined) {
    this.lessonPlanId = val;
  }

  // Principal relationship (points to users.id)
  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'principal_id' })
  principal?: User;

  @Column({ name: 'principal_id', type: 'uuid', nullable: true })
  principalId?: string;

  get principal_id(): string | undefined {
    return this.principalId;
  }
  set principal_id(val: string | undefined) {
    this.principalId = val;
  }

  // Teacher relationship (points to users.id)
  @ManyToOne(() => User)
  @JoinColumn({ name: 'teacher_id' })
  teacher: User;

  @Column({ name: 'teacher_id', type: 'uuid' })
  teacher_id: string;

  get teacherId(): string {
    return this.teacher_id;
  }
  set teacherId(val: string) {
    this.teacher_id = val;
  }

  // Academic Year relationship
  @ManyToOne(() => AcademicYear)
  @JoinColumn({ name: 'academic_year_id' })
  academicYear: AcademicYear;

  @Column({ name: 'academic_year_id', type: 'uuid' })
  academicYearId: string;

  get academic_year_id(): string {
    return this.academicYearId;
  }
  set academic_year_id(val: string) {
    this.academicYearId = val;
  }

  // Relasi One-to-Many dengan responses
  @OneToMany(() => SupervisionResponse, (response) => response.supervision, {
    cascade: true,
  })
  responses: SupervisionResponse[];

  // Relasi One-to-Many dengan tindak lanjut
  @OneToMany(() => SupervisionFollowUp, (followUp) => followUp.supervision, {
    cascade: true,
  })
  followUps: SupervisionFollowUp[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  get created_at(): Date {
    return this.createdAt;
  }
  set created_at(val: Date) {
    this.createdAt = val;
  }

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  get updated_at(): Date {
    return this.updatedAt;
  }
  set updated_at(val: Date) {
    this.updatedAt = val;
  }
}

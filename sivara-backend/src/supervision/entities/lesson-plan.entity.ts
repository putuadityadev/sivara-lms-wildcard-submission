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
import { Subject } from '../../subject/entities/subject.entity';
import { AcademicYear } from '../../academic-year/entities/academic-year.entity';

@Entity('lesson_plans')
@Index(['teacher_id', 'subject_id', 'academic_year_id'])
@Index(['teacher_id'])
@Index(['subject_id'])
@Index(['academic_year_id'])
export class LessonPlan {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Teacher relationship (Points to users.id)
  @ManyToOne(() => User, { eager: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'teacher_id' })
  teacher: User;

  @Column({ name: 'teacher_id', type: 'uuid', nullable: true })
  teacher_id: string;

  get teacherId(): string {
    return this.teacher_id;
  }
  set teacherId(val: string) {
    this.teacher_id = val;
  }

  // Subject relationship
  @ManyToOne(() => Subject, { eager: true })
  @JoinColumn({ name: 'subject_id' })
  subject: Subject;

  @Column({ name: 'subject_id', type: 'uuid' })
  subject_id: string;

  get subjectId(): string {
    return this.subject_id;
  }
  set subjectId(val: string) {
    this.subject_id = val;
  }

  // Academic Year relationship
  @ManyToOne(() => AcademicYear, { eager: true })
  @JoinColumn({ name: 'academic_year_id' })
  academicYear: AcademicYear;

  @Column({ name: 'academic_year_id', type: 'uuid' })
  academic_year_id: string;

  get academicYearId(): string {
    return this.academic_year_id;
  }
  set academicYearId(val: string) {
    this.academic_year_id = val;
  }

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ name: 'file_path', type: 'varchar', length: 500 })
  filePath: string;

  get file_path(): string {
    return this.filePath;
  }
  set file_path(val: string) {
    this.filePath = val;
  }

  @Column({ name: 'file_name', type: 'varchar', length: 255 })
  fileName: string;

  get file_name(): string {
    return this.fileName;
  }
  set file_name(val: string) {
    this.fileName = val;
  }

  @Column({ name: 'file_size', type: 'bigint' })
  fileSize: number;

  get file_size(): number {
    return this.fileSize;
  }
  set file_size(val: number) {
    this.fileSize = val;
  }

  @Column({ name: 'mime_type', type: 'varchar', length: 50 })
  mimeType: string;

  get mime_type(): string {
    return this.mimeType;
  }
  set mime_type(val: string) {
    this.mimeType = val;
  }

  @Column({ type: 'varchar', length: 50, default: 'VERIFIED' })
  status: string;

  @Column({ type: 'text', nullable: true })
  feedback?: string;

  @Column({ name: 'verified_by', type: 'uuid', nullable: true })
  verifiedBy?: string;

  get verified_by(): string | undefined {
    return this.verifiedBy;
  }
  set verified_by(val: string | undefined) {
    this.verifiedBy = val;
  }

  @Column({ name: 'verified_at', type: 'timestamp', nullable: true })
  verifiedAt?: Date;

  get verified_at(): Date | undefined {
    return this.verifiedAt;
  }
  set verified_at(val: Date | undefined) {
    this.verifiedAt = val;
  }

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

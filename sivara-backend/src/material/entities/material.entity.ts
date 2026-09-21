import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { Subject } from '../../subject/entities/subject.entity';
import { MaterialDetail } from './material-detail.entity';
import { AcademicYear } from '../../academic-year/entities/academic-year.entity';
import { Course } from '../../course/entities/course.entity';
import { User } from '../../user/entities/user.entity';
import { SessionMaterial } from '../../course/entities/session-material.entity';

export enum MaterialStatus {
  COMPLETED = 'COMPLETED',
  INCOMPLETE = 'INCOMPLETE',
}

@Entity('materials')
@Index(['subject_id'])
@Index(['course_id'])
@Index(['created_by'])
export class Material {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Field Wajib: Judul materi/bab
  @Column({ type: 'varchar', length: 255 })
  title: string;

  // Field Opsional: Deskripsi singkat
  @Column({ type: 'text', nullable: true })
  description?: string;

  // Field Opsional: Status materi (Selesai/Belum Selesai)
  @Column({
    type: 'enum',
    enum: MaterialStatus,
    default: MaterialStatus.INCOMPLETE,
  })
  status: MaterialStatus;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // Field Wajib: Subject ID (dari dropdown)
  @Column({ type: 'uuid' })
  subject_id: string;

  @ManyToOne(() => Subject, (subject) => subject.materials, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'subject_id' })
  subject: Subject;

  // Academic Year relationship (nullable to allow curriculum materials reusability)
  @ManyToOne(() => AcademicYear, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'academic_year_id' })
  academicYear?: AcademicYear | null;

  @Column({ type: 'uuid', nullable: true })
  academic_year_id?: string | null;

  // Optional course scoping (null = global subject material)
  @Column({ type: 'uuid', nullable: true })
  course_id?: string | null;

  @ManyToOne(() => Course, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'course_id' })
  course?: Course | null;

  // Creator / Teacher ownership
  @Column({ type: 'uuid' })
  created_by: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'created_by' })
  creator: User;

  // Relasi ke MaterialDetail
  @OneToMany(
    () => MaterialDetail,
    (materialDetail) => materialDetail.material,
    {
      cascade: true,
    },
  )
  materialDetails: MaterialDetail[];

  // Relasi ke SessionMaterial bridge
  @OneToMany(() => SessionMaterial, (sm) => sm.material)
  sessionMaterials: SessionMaterial[];

  // Aliases for camelCase compatibility
  get subjectId(): string {
    return this.subject_id;
  }
  set subjectId(val: string) {
    this.subject_id = val;
  }

  get academicYearId(): string | null | undefined {
    return this.academic_year_id;
  }
  set academicYearId(val: string | null | undefined) {
    this.academic_year_id = val;
  }

  get courseId(): string | null | undefined {
    return this.course_id;
  }
  set courseId(val: string | null | undefined) {
    this.course_id = val;
  }

  get createdBy(): string {
    return this.created_by;
  }
  set createdBy(val: string) {
    this.created_by = val;
  }

  get isActive(): boolean {
    return this.is_active;
  }
  set isActive(val: boolean) {
    this.is_active = val;
  }
}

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
import { AcademicYear } from '../../academic-year/entities/academic-year.entity';
import { User } from '../../user/entities/user.entity';

export enum ClassLevel {
  GRADE_7 = '7',
  GRADE_8 = '8',
  GRADE_9 = '9',
}

@Entity('classes')
@Index(['academic_year_id', 'name'], { unique: true })
export class Class {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 50 })
  name: string; // 7A, 8B, 9C, etc.

  @Column({
    type: 'enum',
    enum: ClassLevel,
  })
  level: ClassLevel;

  @Column({ type: 'varchar', length: 100, nullable: true })
  room?: string | null;

  @Column({ type: 'smallint', default: 30 })
  max_students: number;

  @Column({ type: 'smallint', default: 0 })
  current_students: number;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // Foreign Keys
  @Column({ type: 'uuid' })
  academic_year_id: string;

  @Column({ type: 'uuid', nullable: true })
  homeroom_teacher_id: string | null;

  // Relations
  @ManyToOne(() => AcademicYear, (academicYear) => academicYear.classes)
  @JoinColumn({ name: 'academic_year_id' })
  academic_year: AcademicYear;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'homeroom_teacher_id' })
  homeroom_teacher: User;

  // Using lazy loading to avoid circular imports
  @OneToMany('ClassEnrollment', 'class', { lazy: true })
  enrollments: Promise<any[]>;

  @OneToMany('Course', 'class', { lazy: true })
  courses: Promise<any[]>;
}

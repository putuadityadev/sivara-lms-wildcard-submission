import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Index,
} from 'typeorm';

@Entity('academic_years')
@Index(['year', 'semester'], { unique: true })
export class AcademicYear {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 9 })
  year: string; // Format: 2024/2025

  @Column({ type: 'smallint' })
  semester: number; // 1 = Ganjil, 2 = Genap

  @Column({ type: 'varchar', length: 100 })
  name: string; // Tahun Ajaran 2024/2025 Semester Ganjil

  @Column({ type: 'date' })
  start_date: Date;

  @Column({ type: 'date' })
  end_date: Date;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'boolean', default: false })
  is_active: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // Relations - menggunakan lazy loading untuk menghindari circular imports
  @OneToMany('Class', 'academic_year')
  classes: Promise<any[]>;

  @OneToMany('Course', 'academic_year')
  courses: Promise<any[]>;
}

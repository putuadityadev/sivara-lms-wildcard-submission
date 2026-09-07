import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Index,
} from 'typeorm';

export enum SubjectType {
  CORE = 'CORE',
  ELECTIVE = 'ELECTIVE',
  PRACTICAL = 'PRACTICAL',
}

@Entity('subjects')
@Index(['code'], { unique: true })
export class Subject {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 20, unique: true })
  code: string; // MTK001, IPA002, etc.

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({
    type: 'enum',
    enum: SubjectType,
    default: SubjectType.CORE,
  })
  type: SubjectType;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // Relations - menggunakan string untuk menghindari circular imports
  @OneToMany('Course', 'subject')
  courses: Promise<any[]>;

  @OneToMany('Material', 'subject')
  materials: Promise<any[]>;
}

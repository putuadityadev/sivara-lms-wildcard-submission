import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
} from 'typeorm';
import { TeacherProfile } from '../../teacher/entities/teacher-profile.entity';
import { StudentProfile } from '../../student/entities/student-profile.entity';

// Define UserRole enum for type safety
export enum UserRole {
  ADMIN = 'ADMIN',
  PRINCIPAL = 'PRINCIPAL',
  TEACHER = 'TEACHER',
  STUDENT = 'STUDENT',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'full_name', type: 'varchar', length: 100 })
  fullName: string;

  get full_name(): string {
    return this.fullName;
  }
  set full_name(val: string) {
    this.fullName = val;
  }

  @Column({ unique: true, type: 'varchar' })
  email: string;

  @Column({ type: 'varchar' })
  password: string;

  @Column({ type: 'enum', enum: UserRole })
  role: UserRole;

  @Column({ name: 'id_number', unique: true, type: 'varchar' })
  IDNumber: string;

  get idNumber(): string {
    return this.IDNumber;
  }
  set idNumber(val: string) {
    this.IDNumber = val;
  }

  get id_number(): string {
    return this.IDNumber;
  }
  set id_number(val: string) {
    this.IDNumber = val;
  }

  @Column({ name: 'avatar_url', type: 'varchar', length: 500, nullable: true })
  avatarUrl: string | null;

  get avatar_url(): string | null {
    return this.avatarUrl;
  }
  set avatar_url(val: string | null) {
    this.avatarUrl = val;
  }

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  get is_active(): boolean {
    return this.isActive;
  }
  set is_active(val: boolean) {
    this.isActive = val;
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

  @OneToOne(() => TeacherProfile, (profile) => profile.user)
  teacherProfile?: TeacherProfile;

  @OneToOne(() => StudentProfile, (profile) => profile.user)
  studentProfile?: StudentProfile;
}

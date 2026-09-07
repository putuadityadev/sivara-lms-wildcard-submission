import {
  Entity,
  PrimaryColumn,
  Column,
  OneToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';

export enum TeacherStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  ON_LEAVE = 'ON_LEAVE',
  RETIRED = 'RETIRED',
}

@Entity('teacher_profiles')
export class TeacherProfile {
  // Primary key is user_id (1:1 with users.id)
  @PrimaryColumn({ name: 'user_id', type: 'uuid' })
  userId: string;

  // Aliases for user_id and id for compatibility
  get user_id(): string {
    return this.userId;
  }
  set user_id(val: string) {
    this.userId = val;
  }

  get id(): string {
    return this.userId;
  }
  set id(val: string) {
    this.userId = val;
  }

  @OneToOne(() => User, (user) => user.teacherProfile, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({
    name: 'employee_number',
    type: 'varchar',
    length: 20,
    unique: true,
    nullable: true,
  })
  employeeNumber: string | null;

  get employee_number(): string | null {
    return this.employeeNumber;
  }
  set employee_number(val: string | null) {
    this.employeeNumber = val;
  }

  @Column({ name: 'department', type: 'varchar', length: 100, nullable: true })
  department: string | null;

  @Column({
    name: 'specialization',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  specialization: string | null;

  @Column({
    name: 'status',
    type: 'enum',
    enum: TeacherStatus,
    default: TeacherStatus.ACTIVE,
  })
  status: TeacherStatus;

  @Column({
    name: 'education_level',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  educationLevel: string | null;

  get education_level(): string | null {
    return this.educationLevel;
  }
  set education_level(val: string | null) {
    this.educationLevel = val;
  }

  @Column({
    name: 'certification',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  certification: string | null;

  @Column({ name: 'hire_date', type: 'date', nullable: true })
  hireDate: Date | null;

  get hire_date(): Date | null {
    return this.hireDate;
  }
  set hire_date(val: Date | null) {
    this.hireDate = val;
  }

  @Column({ name: 'years_of_experience', type: 'int', nullable: true })
  yearsOfExperience: number | null;

  get years_of_experience(): number | null {
    return this.yearsOfExperience;
  }
  set years_of_experience(val: number | null) {
    this.yearsOfExperience = val;
  }

  @Column({ name: 'date_of_birth', type: 'date', nullable: true })
  dateOfBirth: Date | null;

  get date_of_birth(): Date | null {
    return this.dateOfBirth;
  }
  set date_of_birth(val: Date | null) {
    this.dateOfBirth = val;
  }

  @Column({ name: 'gender', type: 'varchar', length: 10, nullable: true })
  gender: string | null;

  @Column({ name: 'address', type: 'text', nullable: true })
  address: string | null;

  @Column({ name: 'phone_number', type: 'varchar', length: 15, nullable: true })
  phoneNumber: string | null;

  get phone_number(): string | null {
    return this.phoneNumber;
  }
  set phone_number(val: string | null) {
    this.phoneNumber = val;
  }

  @Column({
    name: 'emergency_contact',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  emergencyContact: string | null;

  get emergency_contact(): string | null {
    return this.emergencyContact;
  }
  set emergency_contact(val: string | null) {
    this.emergencyContact = val;
  }

  @Column({
    name: 'emergency_phone',
    type: 'varchar',
    length: 15,
    nullable: true,
  })
  emergencyPhone: string | null;

  get emergency_phone(): string | null {
    return this.emergencyPhone;
  }
  set emergency_phone(val: string | null) {
    this.emergencyPhone = val;
  }

  @Column({ name: 'skills', type: 'text', nullable: true })
  skills: string | null;

  @Column({ name: 'achievements', type: 'text', nullable: true })
  achievements: string | null;

  @Column({ name: 'notes', type: 'text', nullable: true })
  notes: string | null;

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

// Re-export as Teacher for backward compatibility
export { TeacherProfile as Teacher };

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

// Enum for student grade levels
export enum StudentGrade {
  GRADE_7 = '7',
  GRADE_8 = '8',
  GRADE_9 = '9',
}

// Enum for student enrollment status
export enum EnrollmentStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  TRANSFERRED = 'TRANSFERRED',
  GRADUATED = 'GRADUATED',
  DROPPED = 'DROPPED',
}

@Entity('student_profiles')
export class StudentProfile {
  // Primary key is user_id (1:1 with users.id)
  @PrimaryColumn({ name: 'user_id', type: 'uuid' })
  userId: string;

  // Compatibility aliases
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

  @OneToOne(() => User, (user) => user.studentProfile, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({
    name: 'grade',
    type: 'enum',
    enum: StudentGrade,
    nullable: true,
  })
  grade: StudentGrade | null;

  @Column({
    name: 'enrollment_status',
    type: 'enum',
    enum: EnrollmentStatus,
    default: EnrollmentStatus.ACTIVE,
  })
  enrollmentStatus: EnrollmentStatus;

  get enrollment_status(): EnrollmentStatus {
    return this.enrollmentStatus;
  }
  set enrollment_status(val: EnrollmentStatus) {
    this.enrollmentStatus = val;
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

  @Column({ name: 'parent_name', type: 'varchar', length: 100, nullable: true })
  parentName: string | null;

  get parent_name(): string | null {
    return this.parentName;
  }
  set parent_name(val: string | null) {
    this.parentName = val;
  }

  @Column({ name: 'parent_phone', type: 'varchar', length: 15, nullable: true })
  parentPhone: string | null;

  get parent_phone(): string | null {
    return this.parentPhone;
  }
  set parent_phone(val: string | null) {
    this.parentPhone = val;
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

// Re-export as Student for backward compatibility
export { StudentProfile as Student };

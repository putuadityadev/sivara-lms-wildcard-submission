import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { CourseSession } from '../../course/entities/course-session.entity';
import { Course } from '../../course/entities/course.entity';
import { User } from '../../user/entities/user.entity';
import { AcademicYear } from '../../academic-year/entities/academic-year.entity';

export enum AttendanceStatus {
  PRESENT = 'PRESENT',
  ABSENT = 'ABSENT',
  LATE = 'LATE',
  EXCUSED = 'EXCUSED',
  SICK = 'SICK',
}

@Entity('attendances')
@Index(['sessionId', 'studentId'])
export class Attendance {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'enum',
    enum: AttendanceStatus,
    default: AttendanceStatus.ABSENT,
  })
  status: AttendanceStatus;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Column({ name: 'marked_at', type: 'timestamp', nullable: true })
  markedAt: Date | null;

  get marked_at(): Date | null {
    return this.markedAt;
  }
  set marked_at(val: Date | null) {
    this.markedAt = val;
  }

  @Column({ name: 'marked_by', type: 'uuid', nullable: true })
  markedBy: string | null;

  get marked_by(): string | null {
    return this.markedBy;
  }
  set marked_by(val: string | null) {
    this.markedBy = val;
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

  // Session-bound Foreign Key
  @Column({ name: 'session_id', type: 'uuid', nullable: true })
  sessionId: string | null;

  get session_id(): string | null {
    return this.sessionId;
  }
  set session_id(val: string | null) {
    this.sessionId = val;
  }

  // Student Foreign Key
  @Column({ name: 'student_id', type: 'uuid' })
  studentId: string;

  get student_id(): string {
    return this.studentId;
  }
  set student_id(val: string) {
    this.studentId = val;
  }

  // Legacy fields for backward compatibility
  @Column({ name: 'course_id', type: 'uuid', nullable: true })
  course_id?: string;

  @Column({ name: 'academic_year_id', type: 'uuid', nullable: true })
  academic_year_id?: string;

  @Column({ name: 'session_date', type: 'date', nullable: true })
  session_date?: Date;

  @Column({ name: 'session_start', type: 'timestamp', nullable: true })
  session_start?: Date;

  @Column({ name: 'session_end', type: 'timestamp', nullable: true })
  session_end?: Date;

  // Relations
  @ManyToOne(() => CourseSession, (session) => session.attendances, {
    onDelete: 'CASCADE',
    nullable: true,
  })
  @JoinColumn({ name: 'session_id' })
  session: CourseSession;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'student_id' })
  student: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'marked_by' })
  markedByTeacher: User;

  @ManyToOne(() => Course, { nullable: true })
  @JoinColumn({ name: 'course_id' })
  course?: Course;

  @ManyToOne(() => AcademicYear, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'academic_year_id' })
  academicYear?: AcademicYear;
}

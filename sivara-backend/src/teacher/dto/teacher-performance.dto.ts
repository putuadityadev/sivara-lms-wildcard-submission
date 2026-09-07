import {
  IsString,
  IsNumber,
  IsDate,
  IsOptional,
  IsEnum,
} from 'class-validator';
import { Type } from 'class-transformer';

export enum TeacherStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  ON_LEAVE = 'on_leave',
}

export enum CourseStatus {
  ONGOING = 'ongoing',
  COMPLETED = 'completed',
  SCHEDULED = 'scheduled',
}

export class TeacherPerformanceDto {
  @IsString()
  teacherId: string;

  @IsString()
  teacherName: string;

  @IsString()
  employeeNumber: string;

  @IsString()
  @IsOptional()
  department?: string;

  @IsEnum(TeacherStatus)
  status: TeacherStatus;

  @IsNumber()
  totalCourses: number;

  @IsNumber()
  activeCourses: number;

  @IsNumber()
  totalStudents: number;

  @IsNumber()
  attendanceRate: number; // Percentage

  @IsNumber()
  materialUploadCount: number;

  @IsNumber()
  assignmentCount: number;

  @Type(() => Date)
  @IsDate()
  @IsOptional()
  lastActivity?: Date;

  @IsNumber()
  supervisionScore: number; // Average score from supervisions

  @IsNumber()
  supervisionCount: number;
}

export class CoursePerformanceDto {
  @IsString()
  courseId: string;

  @IsString()
  courseName: string;

  @IsString()
  subjectName: string;

  @IsString()
  className: string;

  @IsString()
  teacherId: string;

  @IsString()
  teacherName: string;

  @IsEnum(CourseStatus)
  status: CourseStatus;

  @IsNumber()
  totalStudents: number;

  @IsNumber()
  attendanceRate: number;

  @IsNumber()
  materialCount: number;

  @IsNumber()
  assignmentCount: number;

  @Type(() => Date)
  @IsDate()
  @IsOptional()
  lastActivity?: Date;

  @Type(() => Date)
  @IsDate()
  @IsOptional()
  nextSchedule?: Date;
}

export class TeacherPerformanceOverviewDto {
  @IsNumber()
  totalTeachers: number;

  @IsNumber()
  activeTeachers: number;

  @IsNumber()
  inactiveTeachers: number;

  @IsNumber()
  averageAttendanceRate: number;

  @IsNumber()
  totalCourses: number;

  @IsNumber()
  activeCourses: number;

  @IsNumber()
  totalSupervisions: number;

  @IsNumber()
  averageSupervisionScore: number;

  teachers: TeacherPerformanceDto[];
}

export class TeacherPerformanceDetailDto extends TeacherPerformanceDto {
  courses: CoursePerformanceDto[];

  @IsNumber()
  @IsOptional()
  weeklyMaterialUploads?: number;

  @IsNumber()
  @IsOptional()
  weeklyAssignments?: number;

  @IsNumber()
  @IsOptional()
  studentEngagementRate?: number;
}

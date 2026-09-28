import {
  IsEnum,
  IsString,
  IsUUID,
  IsOptional,
  IsArray,
  ValidateNested,
  IsDateString,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AttendanceStatus } from '../entities/live-course-attendance.entity';

export class AcademicYearMetadataDto {
  @ApiProperty({ description: 'Academic year ID' })
  id: string;

  @ApiProperty({ description: 'Academic year name (e.g., "2023/2024")' })
  name: string;

  @ApiProperty({ description: 'Academic year start date' })
  start_date: Date;

  @ApiProperty({ description: 'Academic year end date' })
  end_date: Date;

  @ApiProperty({ description: 'Whether this is the active academic year' })
  is_active: boolean;
}

export class AttendanceRecordDto {
  @IsUUID()
  studentId: string;

  @IsEnum(AttendanceStatus)
  status: AttendanceStatus;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class BulkAttendanceDto {
  @IsUUID()
  courseId: string;

  @IsDateString()
  sessionDate: string; // YYYY-MM-DD format

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AttendanceRecordDto)
  attendanceRecords: AttendanceRecordDto[];
}

export class AttendanceResponseDto {
  @ApiProperty({ description: 'Attendance record ID' })
  id: string;

  @ApiProperty({ description: 'Course ID' })
  courseId: string;

  @ApiProperty({ description: 'Student ID' })
  studentId: string;

  @ApiProperty({ description: 'Student name' })
  studentName: string;

  @ApiPropertyOptional({ description: 'Course name' })
  courseName?: string;

  @ApiPropertyOptional({ description: 'Subject name' })
  subjectName?: string;

  @ApiProperty({ description: 'Session date' })
  sessionDate: string;

  @ApiProperty({ description: 'Session start time' })
  sessionStart: Date;

  @ApiProperty({ description: 'Session end time' })
  sessionEnd: Date;

  @ApiProperty({ description: 'Attendance status', enum: AttendanceStatus })
  status: AttendanceStatus;

  @ApiPropertyOptional({ description: 'Additional notes' })
  notes?: string | null;

  @ApiPropertyOptional({ description: 'Session number' })
  sessionNumber?: number | null;

  @ApiPropertyOptional({ description: 'Session topic' })
  sessionTopic?: string | null;

  @ApiPropertyOptional({ description: 'When attendance was marked' })
  markedAt: Date | null;

  @ApiPropertyOptional({ description: 'Who marked the attendance' })
  markedBy: string | null;

  @ApiProperty({ description: 'Teacher name' })
  teacherName: string;

  @ApiProperty({ description: 'Academic year ID' })
  academic_year_id: string;

  @ApiPropertyOptional({ description: 'Academic year metadata' })
  academic_year?: AcademicYearMetadataDto;

  constructor(attendance: any) {
    this.id = attendance.id;
    this.courseId = attendance.session?.course_id || attendance.courseId || attendance.course_id;
    this.studentId = attendance.studentId || attendance.student_id;
    this.studentName = attendance.student?.fullName || attendance.student?.name || 'Unknown';
    this.courseName = attendance.session?.course?.name || attendance.course?.name || 'Unknown';
    this.subjectName = attendance.session?.course?.subject?.name || attendance.course?.subject?.name || 'Unknown';
    this.sessionNumber = attendance.session?.session_number ?? attendance.session?.sessionNumber ?? null;
    this.sessionTopic = attendance.session?.topic || attendance.session?.title || null;
    const dateVal = attendance.session?.date || attendance.session_date;
    this.sessionDate =
      dateVal instanceof Date
        ? dateVal.toISOString().split('T')[0]
        : dateVal
        ? String(dateVal).split('T')[0]
        : '';
    this.sessionStart = attendance.session?.start_time || attendance.session_start;
    this.sessionEnd = attendance.session?.end_time || attendance.session_end;
    this.status = attendance.status;
    this.notes = attendance.notes;
    this.markedAt = attendance.markedAt || attendance.marked_at;
    this.markedBy = attendance.markedBy || attendance.marked_by;
    this.teacherName =
      attendance.markedByTeacher?.fullName ||
      attendance.teacher?.fullName ||
      attendance.teacher?.name ||
      'Unknown';
    this.academic_year_id =
      attendance.session?.course?.academic_year_id || attendance.academic_year_id;

    const ay = attendance.session?.course?.academic_year || attendance.academicYear;
    if (ay) {
      this.academic_year = {
        id: ay.id,
        name: ay.name,
        start_date: ay.start_date,
        end_date: ay.end_date,
        is_active: ay.is_active,
      };
    }
  }
}

export class AttendanceSummaryDto {
  totalSessions: number;
  students: StudentAttendanceSummaryDto[];
}

export class StudentAttendanceSummaryDto {
  studentId: string;
  studentName: string;
  totalPresent: number;
  totalAbsent: number;
  attendanceRate: number; // Percentage
}

export class LiveCourseDto {
  id: string;
  name: string;
  description?: string;
  room?: string;
  schedule?: string;
  time_start: string; // TIME format: "HH:MM:SS"
  time_end: string; // TIME format: "HH:MM:SS"
  is_live: boolean;
  status: string;
  is_active: boolean;
  academic_year_id: string;
  subject_id: string;
  class_id: string;
  teacher_id: string;
  created_at: Date;
  updated_at: Date;
  subject: {
    id: string;
    name: string;
  };
  class: {
    id: string;
    name: string;
  };
  academic_year: {
    id: string;
    year: string;
  };
  teacher: {
    id: string;
    name: string;
  };

  constructor(course: any) {
    this.id = course.id;
    this.name = course.name;
    this.description = course.description;
    const primarySchedule = course.schedules?.[0];
    const dayMap: Record<string, string> = {
      MONDAY: 'Senin',
      TUESDAY: 'Selasa',
      WEDNESDAY: 'Rabu',
      THURSDAY: 'Kamis',
      FRIDAY: 'Jumat',
      SATURDAY: 'Sabtu',
      SUNDAY: 'Minggu',
    };
    const dayLabel = primarySchedule ? (dayMap[primarySchedule.dayOfWeek] || primarySchedule.dayOfWeek) : '';
    this.room = primarySchedule?.room || course.room || 'Lapangan';
    this.schedule = primarySchedule
      ? `${dayLabel} ${primarySchedule.startTime?.slice(0, 5)}-${primarySchedule.endTime?.slice(0, 5)}`
      : undefined;
    this.time_start = primarySchedule?.startTime;
    this.time_end = primarySchedule?.endTime;
    this.is_live = course.is_live;
    this.status = course.status;
    this.is_active = course.is_active;
    this.academic_year_id = course.academic_year_id;
    this.subject_id = course.subject_id;
    this.class_id = course.class_id;
    this.teacher_id = course.teacher_id;
    this.created_at = course.created_at;
    this.updated_at = course.updated_at;

    // Nested objects to match frontend expectations
    this.subject = {
      id: course.subject?.id || course.subject_id,
      name: course.subject?.name || 'Unknown Subject',
    };

    this.class = {
      id: course.class?.id || course.class_id,
      name: course.class?.name || 'Unknown Class',
    };

    this.academic_year = {
      id: course.academic_year?.id || course.academic_year_id,
      year: course.academic_year?.name || 'Unknown Year',
    };

    this.teacher = {
      id: course.teacher?.id || course.teacher_id,
      name:
        course.teacher?.fullName || course.teacher?.name || 'Unknown Teacher',
    };
  }
}

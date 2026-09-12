import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Course, CourseStatus } from '../entities/course.entity';
import { AcademicYearResponseDto } from '../../academic-year/dto/academic-year-response.dto';
import { SubjectResponseDto } from '../../subject/dto/subject-response.dto';
import { ClassResponseDto } from '../../class/dto/class-response.dto';
import { UserResponseDto } from '../../user/dto/user-response.dto';

export class CourseResponseDto {
  @ApiProperty({
    description: 'Course ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Course name',
    example: 'Matematika Kelas 10A',
  })
  name: string;

  @ApiPropertyOptional({
    description: 'Course description',
    example: 'Mata pelajaran matematika untuk kelas 10A semester ganjil',
  })
  description?: string;

  @ApiPropertyOptional({
    description: 'Classroom/room number',
    example: 'R101',
  })
  room?: string;

  @ApiPropertyOptional({
    description: 'Class schedule',
    example: 'Senin 08:00-09:30',
  })
  schedule?: string;

  @ApiProperty({
    description: 'Course status',
    enum: CourseStatus,
  })
  status: CourseStatus;

  @ApiProperty({
    description: 'Is course active',
  })
  is_active: boolean;

  @ApiProperty({
    description: 'Academic Year ID',
  })
  academic_year_id: string;

  @ApiProperty({
    description: 'Subject ID',
  })
  subject_id: string;

  @ApiProperty({
    description: 'Class ID',
  })
  class_id: string;

  @ApiPropertyOptional({
    description: 'Teacher ID',
  })
  teacher_id?: string | null;

  @ApiPropertyOptional({
    description: 'Recurring course start time (TIME format)',
    example: '08:00:00',
  })
  time_start?: string;

  @ApiPropertyOptional({
    description: 'Recurring course end time (TIME format)',
    example: '09:30:00',
  })
  time_end?: string;

  @ApiPropertyOptional({
    description: 'Is course currently live',
  })
  is_live?: boolean;

  @ApiProperty({
    description: 'Creation timestamp',
  })
  created_at: Date;

  @ApiProperty({
    description: 'Last update timestamp',
  })
  updated_at: Date;

  @ApiPropertyOptional({
    description: 'Academic year details',
    type: AcademicYearResponseDto,
  })
  academic_year?: AcademicYearResponseDto;

  @ApiPropertyOptional({
    description: 'Subject details',
    type: SubjectResponseDto,
  })
  subject?: SubjectResponseDto;

  @ApiPropertyOptional({
    description: 'Class details',
    type: ClassResponseDto,
  })
  class?: ClassResponseDto;

  @ApiPropertyOptional({
    description: 'Teacher details',
    type: UserResponseDto,
  })
  teacher?: UserResponseDto;

  @ApiPropertyOptional({
    description: 'Total planned sessions for this course',
    example: 14,
  })
  total_planned_sessions?: number;

  @ApiPropertyOptional({
    description: 'Routine weekly schedules',
  })
  schedules?: any[];

  constructor(course: Course) {
    this.id = course.id;
    this.name = course.name;
    this.description = course.description;
    this.status = course.status;
    this.is_active = course.is_active;
    this.total_planned_sessions = course.totalPlannedSessions || 14;
    this.academic_year_id = course.academic_year_id;
    this.subject_id = course.subject_id;
    this.class_id = course.class_id;
    this.teacher_id = course.teacher_id;
    this.is_live = course.is_live;
    this.created_at = course.created_at;
    this.updated_at = course.updated_at;

    // Include related data if loaded
    if (course.academic_year) {
      this.academic_year = new AcademicYearResponseDto(course.academic_year);
    }
    if (course.subject) {
      this.subject = new SubjectResponseDto(course.subject);
    }
    if (course.class) {
      this.class = new ClassResponseDto(course.class);
    }
    if (course.teacher) {
      this.teacher = new UserResponseDto(course.teacher);
    }
    if (course.schedules) {
      this.schedules = course.schedules.map((s) => ({
        id: s.id,
        dayOfWeek: s.dayOfWeek,
        startTime: s.startTime,
        endTime: s.endTime,
        room: s.room,
        isActive: s.isActive,
      }));
    } else {
      this.schedules = [];
    }

    const primarySchedule = this.schedules?.[0];
    const dayMap: Record<string, string> = {
      MONDAY: 'Senin',
      TUESDAY: 'Selasa',
      WEDNESDAY: 'Rabu',
      THURSDAY: 'Kamis',
      FRIDAY: 'Jumat',
      SATURDAY: 'Sabtu',
      SUNDAY: 'Minggu',
    };
    const dayLabel = primarySchedule ? (dayMap[primarySchedule.dayOfWeek] || primarySchedule.dayOfWeek) : null;

    this.schedule = primarySchedule
      ? `${dayLabel} ${primarySchedule.startTime.substring(0, 5)}-${primarySchedule.endTime.substring(0, 5)}`
      : undefined;
    this.time_start = primarySchedule ? primarySchedule.startTime : undefined;
    this.time_end = primarySchedule ? primarySchedule.endTime : undefined;
    this.room = primarySchedule?.room || course.room || 'Lapangan';
  }
}

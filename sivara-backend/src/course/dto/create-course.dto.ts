import {
  IsString,
  IsUUID,
  IsOptional,
  IsEnum,
  IsBoolean,
  IsDateString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CourseStatus } from '../entities/course.entity';

export class CreateCourseDto {
  @ApiProperty({
    description: 'Course name',
    example: 'Matematika Kelas 10A',
    maxLength: 100,
  })
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  name: string;

  @ApiPropertyOptional({
    description: 'Course description',
    example: 'Mata pelajaran matematika untuk kelas 10A semester ganjil',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'Classroom/room number',
    example: 'R101',
    maxLength: 10,
  })
  @IsOptional()
  @IsString()
  @MaxLength(10)
  room?: string;

  @ApiPropertyOptional({
    description: 'Class schedule',
    example: 'Senin 08:00-09:30',
    maxLength: 50,
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  schedule?: string;

  @ApiPropertyOptional({
    description: 'Course status',
    enum: CourseStatus,
    default: CourseStatus.PLANNED,
  })
  @IsOptional()
  @IsEnum(CourseStatus)
  status?: CourseStatus;

  @ApiPropertyOptional({
    description: 'Is course active',
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @ApiProperty({
    description: 'Academic Year ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  academic_year_id: string;

  @ApiProperty({
    description: 'Subject ID',
    example: '123e4567-e89b-12d3-a456-426614174001',
  })
  @IsUUID()
  subject_id: string;

  @ApiProperty({
    description: 'Class ID',
    example: '123e4567-e89b-12d3-a456-426614174002',
  })
  @IsUUID()
  class_id: string;

  @ApiPropertyOptional({
    description: 'Teacher ID',
    example: '123e4567-e89b-12d3-a456-426614174003',
  })
  @IsOptional()
  @IsUUID()
  teacher_id?: string;

  @ApiPropertyOptional({
    description: 'Recurring course start time (TIME format)',
    example: '08:00:00',
  })
  @IsOptional()
  @IsString()
  time_start?: string;

  @ApiPropertyOptional({
    description: 'Recurring course end time (TIME format)',
    example: '09:30:00',
  })
  @IsOptional()
  @IsString()
  time_end?: string;
}

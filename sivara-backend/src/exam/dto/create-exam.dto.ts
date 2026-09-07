import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsDateString,
  IsOptional,
  IsInt,
  IsUUID,
  Min,
} from 'class-validator';
import { ClassLevel } from '../../class/entities/class.entity';

export class CreateExamDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(ClassLevel)
  @IsOptional()
  class_level?: ClassLevel;

  // Optional: link exam to a specific course (teacher + class + subject)
  // If provided, class_level & subject_id are auto-derived from the course
  @IsUUID()
  @IsOptional()
  course_id?: string;

  @IsUUID()
  @IsOptional()
  session_id?: string;

  @IsString()
  @IsNotEmpty()
  academic_year_id: string;

  @IsString()
  @IsOptional()
  subject_id?: string;

  @IsDateString()
  date: string;

  @IsString()
  start_time: string;

  @IsString()
  end_time: string;

  @IsInt()
  @Min(1)
  duration_minutes: number;
}

import { IsEnum, IsNotEmpty, IsOptional, IsString, IsUUID, MaxLength, ValidateIf } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { DayOfWeek } from '../entities/course-schedule.entity';

export class AssignPlottingDto {
  @ApiProperty({ description: 'Academic Year ID' })
  @IsUUID()
  @IsNotEmpty()
  academic_year_id: string;

  @ApiProperty({ description: 'Subject ID' })
  @IsUUID()
  @IsNotEmpty()
  subject_id: string;

  @ApiProperty({ description: 'Class ID' })
  @IsUUID()
  @IsNotEmpty()
  class_id: string;

  @ApiPropertyOptional({
    description: 'Teacher ID (null to unassign)',
    nullable: true,
  })
  @Transform(({ value }) => (!value || value === '' ? null : value))
  @IsOptional()
  @ValidateIf(
    (o) =>
      o.teacher_id !== null &&
      o.teacher_id !== undefined &&
      o.teacher_id !== '',
  )
  @IsUUID()
  teacher_id?: string | null;

  @ApiPropertyOptional({
    description: 'Day of week for recurring class schedule',
    enum: DayOfWeek,
    nullable: true,
  })
  @Transform(({ value }) => (!value || value === '' ? null : value))
  @IsOptional()
  @ValidateIf((o) => Boolean(o.day_of_week))
  @IsEnum(DayOfWeek)
  day_of_week?: DayOfWeek | null;

  @ApiPropertyOptional({
    description: 'Schedule start time (e.g. 07:30 or 07:30:00)',
    example: '07:30',
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @MaxLength(8)
  start_time?: string | null;

  @ApiPropertyOptional({
    description: 'Schedule end time (e.g. 09:00 or 09:00:00)',
    example: '09:00',
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @MaxLength(8)
  end_time?: string | null;

  @ApiPropertyOptional({
    description: 'Room or classroom location',
    example: 'Ruang Teori 101',
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  room?: string | null;
}

export class BatchAssignPlottingDto {
  @ApiProperty({ description: 'Academic Year ID' })
  @IsUUID()
  @IsNotEmpty()
  academic_year_id: string;

  @ApiProperty({ description: 'Subject ID' })
  @IsUUID()
  @IsNotEmpty()
  subject_id: string;

  @ApiProperty({ description: 'List of Class IDs', type: [String] })
  @IsNotEmpty()
  class_ids: string[];

  @ApiProperty({ description: 'Teacher ID' })
  @IsUUID()
  @IsNotEmpty()
  teacher_id: string;

  @ApiPropertyOptional({
    description: 'Day of week for recurring class schedule',
    enum: DayOfWeek,
    nullable: true,
  })
  @Transform(({ value }) => (!value || value === '' ? null : value))
  @IsOptional()
  @ValidateIf((o) => Boolean(o.day_of_week))
  @IsEnum(DayOfWeek)
  day_of_week?: DayOfWeek | null;

  @ApiPropertyOptional({
    description: 'Schedule start time (e.g. 07:30 or 07:30:00)',
    example: '07:30',
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @MaxLength(8)
  start_time?: string | null;

  @ApiPropertyOptional({
    description: 'Schedule end time (e.g. 09:00 or 09:00:00)',
    example: '09:00',
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @MaxLength(8)
  end_time?: string | null;

  @ApiPropertyOptional({
    description: 'Room or classroom location',
    example: 'Ruang Teori 101',
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  room?: string | null;
}

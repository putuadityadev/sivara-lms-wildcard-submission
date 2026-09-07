import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsUUID,
  IsDateString,
  IsInt,
  Min,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { SupervisionType } from '../../entities/supervision.entity';

export class CreateSupervisionDto {
  @ApiProperty({
    description: 'Supervision title',
    example: 'Supervisi Mingguan Minggu ke-1',
  })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({
    description: 'Supervision description',
    example: 'Supervisi mingguan untuk minggu pertama semester genap',
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    description: 'Supervision type',
    enum: SupervisionType,
    example: SupervisionType.WEEKLY_MONITORING,
  })
  @IsEnum(SupervisionType)
  @IsNotEmpty()
  type: SupervisionType;

  @ApiProperty({
    description: 'Scheduled date (YYYY-MM-DD)',
    example: '2024-03-15',
  })
  @IsDateString()
  @IsNotEmpty()
  scheduledDate: string;

  @ApiProperty({
    description: 'Teacher ID',
    example: 'uuid-teacher-id',
  })
  @IsUUID()
  @IsNotEmpty()
  teacherId: string;

  @ApiProperty({
    description: 'Academic Year ID',
    example: 'uuid-academic-year-id',
  })
  @IsUUID()
  @IsNotEmpty()
  academicYearId: string;

  @ApiProperty({
    description: 'Template ID (optional)',
    example: 'uuid-template-id',
    required: false,
  })
  @IsUUID()
  @IsOptional()
  templateId?: string;

  @ApiProperty({
    description: 'Course ID (for weekly monitoring)',
    example: 'uuid-course-id',
    required: false,
  })
  @IsUUID()
  @IsOptional()
  courseId?: string;

  @ApiProperty({
    description: 'Week number (for weekly monitoring)',
    example: 1,
    required: false,
  })
  @IsInt()
  @Min(1)
  @IsOptional()
  weekNumber?: number;

  @ApiProperty({
    description: 'Week start date (YYYY-MM-DD)',
    example: '2024-03-11',
    required: false,
  })
  @IsDateString()
  @IsOptional()
  weekStartDate?: string;

  @ApiProperty({
    description: 'Week end date (YYYY-MM-DD)',
    example: '2024-03-17',
    required: false,
  })
  @IsDateString()
  @IsOptional()
  weekEndDate?: string;
}

import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsDateString,
  IsEnum,
  IsUUID,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { SupervisionType } from '../entities/supervision.entity';

export class CreateSupervisionDto {
  @ApiProperty({
    description: 'Supervision title',
    example: 'Supervisi Administrasi Pembelajaran Q1 2024',
  })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({
    description: 'Supervision description',
    example:
      'Supervisi administrasi pembelajaran untuk kuartal pertama tahun 2024',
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
    description: 'Scheduled date for supervision',
    example: '2024-03-15',
  })
  @IsDateString()
  @IsNotEmpty()
  scheduledDate: Date;

  @ApiProperty({
    description: 'Teacher ID to be supervised',
    example: 'uuid-string',
  })
  @IsUUID()
  @IsNotEmpty()
  teacherId: string;

  @ApiProperty({ description: 'Academic Year ID', example: 'uuid-string' })
  @IsUUID()
  @IsNotEmpty()
  academicYearId: string;

  @ApiProperty({
    description: 'Additional notes',
    example: 'Fokus pada kelengkapan RPP dan silabus',
    required: false,
  })
  @IsString()
  @IsOptional()
  notes?: string;
}

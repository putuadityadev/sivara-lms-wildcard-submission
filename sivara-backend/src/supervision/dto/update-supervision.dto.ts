import { IsString, IsOptional, IsDateString, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import {
  SupervisionStatus,
  SupervisionType,
} from '../entities/supervision.entity';

export class UpdateSupervisionDto {
  @ApiProperty({
    description: 'Supervision title',
    example: 'Supervisi Administrasi Pembelajaran Q1 2024',
    required: false,
  })
  @IsString()
  @IsOptional()
  title?: string;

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
    required: false,
  })
  @IsEnum(SupervisionType)
  @IsOptional()
  type?: SupervisionType;

  @ApiProperty({
    description: 'Supervision status',
    enum: SupervisionStatus,
    example: SupervisionStatus.IN_PROGRESS,
    required: false,
  })
  @IsEnum(SupervisionStatus)
  @IsOptional()
  status?: SupervisionStatus;

  @ApiProperty({
    description: 'Scheduled date for supervision',
    example: '2024-03-15',
    required: false,
  })
  @IsDateString()
  @IsOptional()
  scheduledDate?: Date;

  @ApiProperty({
    description: 'Completed date for supervision',
    example: '2024-03-20',
    required: false,
  })
  @IsDateString()
  @IsOptional()
  completedDate?: Date;

  @ApiProperty({
    description: 'Additional notes',
    example: 'Supervisi telah selesai dengan hasil memuaskan',
    required: false,
  })
  @IsString()
  @IsOptional()
  notes?: string;
}

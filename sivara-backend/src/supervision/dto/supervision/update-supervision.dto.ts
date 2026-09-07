import { IsString, IsOptional, IsEnum, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { SupervisionStatus } from '../../entities/supervision.entity';

export class UpdateSupervisionDto {
  @ApiProperty({
    description: 'Supervision title',
    example: 'Supervisi Mingguan Minggu ke-1 (Updated)',
    required: false,
  })
  @IsString()
  @IsOptional()
  title?: string;

  @ApiProperty({
    description: 'Supervision description',
    example: 'Updated description',
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    description: 'Supervision status',
    enum: SupervisionStatus,
    example: SupervisionStatus.COMPLETED,
    required: false,
  })
  @IsEnum(SupervisionStatus)
  @IsOptional()
  status?: SupervisionStatus;

  @ApiProperty({
    description: 'Completed date (YYYY-MM-DD)',
    example: '2024-03-20',
    required: false,
  })
  @IsDateString()
  @IsOptional()
  completedDate?: string;

  @ApiProperty({
    description: 'Notes',
    example: 'Supervisi selesai dengan baik',
    required: false,
  })
  @IsString()
  @IsOptional()
  notes?: string;
}

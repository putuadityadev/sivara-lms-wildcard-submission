import { IsString, IsOptional, IsEnum, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import {
  FollowUpStatus,
  FollowUpPriority,
} from '../../entities/supervision-follow-up.entity';

export class UpdateFollowUpDto {
  @ApiProperty({
    description: 'Follow-up title',
    example: 'Perbaikan RPP (Updated)',
    required: false,
  })
  @IsString()
  @IsOptional()
  title?: string;

  @ApiProperty({
    description: 'Follow-up description',
    example: 'Updated description',
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    description: 'Follow-up status',
    enum: FollowUpStatus,
    example: FollowUpStatus.COMPLETED,
    required: false,
  })
  @IsEnum(FollowUpStatus)
  @IsOptional()
  status?: FollowUpStatus;

  @ApiProperty({
    description: 'Follow-up priority',
    enum: FollowUpPriority,
    example: FollowUpPriority.MEDIUM,
    required: false,
  })
  @IsEnum(FollowUpPriority)
  @IsOptional()
  priority?: FollowUpPriority;

  @ApiProperty({
    description: 'Due date (YYYY-MM-DD)',
    example: '2024-04-15',
    required: false,
  })
  @IsDateString()
  @IsOptional()
  dueDate?: string;

  @ApiProperty({
    description: 'Completed date (YYYY-MM-DD)',
    example: '2024-04-01',
    required: false,
  })
  @IsDateString()
  @IsOptional()
  completedDate?: string;

  @ApiProperty({
    description: 'Action taken',
    example: 'RPP sudah diperbaiki sesuai saran',
    required: false,
  })
  @IsString()
  @IsOptional()
  actionTaken?: string;

  @ApiProperty({
    description: 'Results',
    example: 'RPP sudah sesuai dengan standar',
    required: false,
  })
  @IsString()
  @IsOptional()
  results?: string;

  @ApiProperty({
    description: 'Notes',
    example: 'Catatan tambahan',
    required: false,
  })
  @IsString()
  @IsOptional()
  notes?: string;
}

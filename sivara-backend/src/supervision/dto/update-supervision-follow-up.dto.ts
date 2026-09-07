import { IsString, IsOptional, IsDateString, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import {
  FollowUpStatus,
  FollowUpType,
  FollowUpPriority,
} from '../entities/supervision-follow-up.entity';

export class UpdateSupervisionFollowUpDto {
  @ApiProperty({
    description: 'Follow-up title',
    example: 'Perbaikan RPP Matematika',
    required: false,
  })
  @IsString()
  @IsOptional()
  title?: string;

  @ApiProperty({
    description: 'Follow-up description',
    example: 'Memperbaiki indikator pembelajaran pada RPP Matematika',
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    description: 'Follow-up type',
    enum: FollowUpType,
    example: FollowUpType.IMPROVEMENT_PLAN,
    required: false,
  })
  @IsEnum(FollowUpType)
  @IsOptional()
  type?: FollowUpType;

  @ApiProperty({
    description: 'Follow-up status',
    enum: FollowUpStatus,
    example: FollowUpStatus.IN_PROGRESS,
    required: false,
  })
  @IsEnum(FollowUpStatus)
  @IsOptional()
  status?: FollowUpStatus;

  @ApiProperty({
    description: 'Follow-up priority',
    enum: FollowUpPriority,
    example: FollowUpPriority.HIGH,
    required: false,
  })
  @IsEnum(FollowUpPriority)
  @IsOptional()
  priority?: FollowUpPriority;

  @ApiProperty({
    description: 'Due date',
    example: '2024-04-01',
    required: false,
  })
  @IsDateString()
  @IsOptional()
  dueDate?: Date;

  @ApiProperty({
    description: 'Completed date',
    example: '2024-03-28',
    required: false,
  })
  @IsDateString()
  @IsOptional()
  completedDate?: Date;

  @ApiProperty({
    description: 'Action taken',
    example: 'Guru telah memperbaiki indikator pembelajaran',
    required: false,
  })
  @IsString()
  @IsOptional()
  actionTaken?: string;

  @ApiProperty({
    description: 'Results achieved',
    example: 'RPP sudah sesuai dengan standar yang ditetapkan',
    required: false,
  })
  @IsString()
  @IsOptional()
  results?: string;

  @ApiProperty({
    description: 'Additional notes',
    example: 'Perlu monitoring lebih lanjut',
    required: false,
  })
  @IsString()
  @IsOptional()
  notes?: string;
}

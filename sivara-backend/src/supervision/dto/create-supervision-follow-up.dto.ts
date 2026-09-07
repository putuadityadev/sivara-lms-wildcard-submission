import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsDateString,
  IsEnum,
  IsUUID,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import {
  FollowUpType,
  FollowUpPriority,
} from '../entities/supervision-follow-up.entity';

export class CreateSupervisionFollowUpDto {
  @ApiProperty({
    description: 'Follow-up title',
    example: 'Perbaikan RPP Matematika',
  })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({
    description: 'Follow-up description',
    example: 'Memperbaiki indikator pembelajaran pada RPP Matematika',
  })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({
    description: 'Follow-up type',
    enum: FollowUpType,
    example: FollowUpType.IMPROVEMENT_PLAN,
  })
  @IsEnum(FollowUpType)
  @IsNotEmpty()
  type: FollowUpType;

  @ApiProperty({
    description: 'Follow-up priority',
    enum: FollowUpPriority,
    example: FollowUpPriority.HIGH,
  })
  @IsEnum(FollowUpPriority)
  @IsNotEmpty()
  priority: FollowUpPriority;

  @ApiProperty({ description: 'Due date', example: '2024-04-01' })
  @IsDateString()
  @IsNotEmpty()
  dueDate: Date;

  @ApiProperty({
    description: 'Additional notes',
    example: 'Perlu monitoring lebih lanjut',
    required: false,
  })
  @IsString()
  @IsOptional()
  notes?: string;

  @ApiProperty({ description: 'Supervision ID', example: 'uuid-string' })
  @IsUUID()
  @IsNotEmpty()
  supervisionId: string;
}

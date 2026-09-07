import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsDateString,
  IsOptional,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import {
  FollowUpType,
  FollowUpPriority,
} from '../../entities/supervision-follow-up.entity';

export class CreateFollowUpDto {
  @ApiProperty({
    description: 'Follow-up title',
    example: 'Perbaikan RPP',
  })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({
    description: 'Follow-up description',
    example: 'Memperbaiki indikator pembelajaran pada RPP',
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

  @ApiProperty({
    description: 'Due date (YYYY-MM-DD)',
    example: '2024-04-01',
  })
  @IsDateString()
  @IsNotEmpty()
  dueDate: string;

  @ApiProperty({
    description: 'Notes',
    example: 'Catatan tambahan',
    required: false,
  })
  @IsString()
  @IsOptional()
  notes?: string;
}

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsUUID,
  IsEnum,
  IsOptional,
  IsDateString,
  IsString,
  MaxLength,
} from 'class-validator';
import { EnrollmentStatus } from '../entities/class-enrollment.entity';

export class CreateClassEnrollmentDto {
  @ApiProperty({
    description: 'Student ID (UUID)',
    format: 'uuid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  student_id: string;

  @ApiProperty({
    description: 'Class ID (UUID)',
    format: 'uuid',
    example: '123e4567-e89b-12d3-a456-426614174001',
  })
  @IsUUID()
  class_id: string;

  @ApiProperty({
    description: 'Student number/identifier',
    example: 'STD2024001',
  })
  @IsString()
  @MaxLength(20)
  student_number: string;

  @ApiPropertyOptional({
    description: 'Enrollment status',
    enum: EnrollmentStatus,
    default: EnrollmentStatus.ACTIVE,
  })
  @IsOptional()
  @IsEnum(EnrollmentStatus)
  status?: EnrollmentStatus;

  @ApiPropertyOptional({
    description: 'Enrollment date (ISO string)',
    type: String,
    format: 'date-time',
    example: '2024-01-15T00:00:00.000Z',
  })
  @IsOptional()
  @IsDateString()
  enrollment_date?: string;

  @ApiPropertyOptional({
    description: 'End date (ISO string)',
    type: String,
    format: 'date-time',
    example: '2024-12-15T00:00:00.000Z',
  })
  @IsOptional()
  @IsDateString()
  end_date?: string;

  @ApiPropertyOptional({
    description: 'Additional notes',
    example: 'Transfer student from Class 10B',
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}

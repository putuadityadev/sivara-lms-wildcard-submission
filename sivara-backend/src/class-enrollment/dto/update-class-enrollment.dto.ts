import { PartialType, ApiPropertyOptional } from '@nestjs/swagger';
import { CreateClassEnrollmentDto } from './create-class-enrollment.dto';
import {
  IsEnum,
  IsOptional,
  IsDateString,
  IsString,
  MaxLength,
} from 'class-validator';
import { EnrollmentStatus } from '../entities/class-enrollment.entity';

export class UpdateClassEnrollmentDto extends PartialType(
  CreateClassEnrollmentDto,
) {
  @ApiPropertyOptional({
    description: 'Enrollment status',
    enum: EnrollmentStatus,
  })
  @IsOptional()
  @IsEnum(EnrollmentStatus)
  status?: EnrollmentStatus;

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
    example: 'Updated enrollment status',
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}

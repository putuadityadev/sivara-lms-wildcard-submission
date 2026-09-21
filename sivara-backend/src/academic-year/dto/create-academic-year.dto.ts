import {
  IsNotEmpty,
  IsString,
  IsDateString,
  IsOptional,
  MaxLength,
  IsNumber,
  Min,
  Max,
  IsBoolean,
  IsEnum,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateAcademicYearDto {
  @ApiProperty({
    description: 'Academic year (e.g., "2024/2025")',
    example: '2024/2025',
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(9)
  year: string;

  @ApiProperty({
    description: 'Semester (1 = Ganjil, 2 = Genap)',
    example: 1,
  })
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Min(1)
  @Max(2)
  semester: number;

  @ApiProperty({
    description: 'Academic year display name',
    example: 'Tahun Ajaran 2024/2025 Semester Ganjil',
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  name: string;

  @ApiProperty({
    description: 'Start date of academic year',
    example: '2024-07-01',
  })
  @IsNotEmpty()
  @IsDateString()
  start_date: string;

  @ApiProperty({
    description: 'End date of academic year',
    example: '2025-06-30',
  })
  @IsNotEmpty()
  @IsDateString()
  end_date: string;

  @ApiProperty({
    description: 'Description of academic year',
    example: 'Academic year 2024/2025 semester 1',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @ApiProperty({
    description: 'Whether the academic year is currently active',
    example: true,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @ApiProperty({
    description: 'Lifecycle status of the academic year',
    enum: ['PLANNED', 'ACTIVE', 'GRADING_LOCKED', 'ARCHIVED'],
    example: 'PLANNED',
    required: false,
  })
  @IsOptional()
  @IsEnum(['PLANNED', 'ACTIVE', 'GRADING_LOCKED', 'ARCHIVED'])
  status?: string;
}

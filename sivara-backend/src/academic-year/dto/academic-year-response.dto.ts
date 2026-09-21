import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AcademicYear } from '../entities/academic-year.entity';

export class AcademicYearResponseDto {
  @ApiProperty({
    description: 'Academic Year ID',
    format: 'uuid',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  id: string;

  @ApiProperty({
    description: 'Academic year (format: YYYY/YYYY)',
    example: '2024/2025',
  })
  year: string;

  @ApiProperty({
    description: 'Semester number (1 = Ganjil, 2 = Genap)',
    example: 1,
    minimum: 1,
    maximum: 2,
  })
  semester: number;

  @ApiProperty({
    description: 'Academic year display name',
    example: 'Tahun Ajaran 2024/2025 Semester Ganjil',
  })
  name: string;

  @ApiProperty({
    description: 'Start date (date-only)',
    type: String,
    format: 'date',
    example: '2024-07-01',
  })
  start_date: Date;

  @ApiProperty({
    description: 'End date (date-only)',
    type: String,
    format: 'date',
    example: '2025-06-30',
  })
  end_date: Date;

  @ApiPropertyOptional({
    description: 'Optional description',
    example: 'Academic year 2024/2025 semester 1',
  })
  description?: string;

  @ApiProperty({
    description: 'Active flag',
    example: false,
  })
  is_active: boolean;

  @ApiProperty({
    description: 'Lifecycle status',
    enum: ['PLANNED', 'ACTIVE', 'GRADING_LOCKED', 'ARCHIVED'],
    example: 'ACTIVE',
  })
  status: string;

  @ApiProperty({
    description: 'Created timestamp',
    type: String,
    format: 'date-time',
    example: '2026-01-14T00:00:00.000Z',
  })
  created_at: Date;

  @ApiProperty({
    description: 'Updated timestamp',
    type: String,
    format: 'date-time',
    example: '2026-01-14T00:00:00.000Z',
  })
  updated_at: Date;

  constructor(academicYear: AcademicYear) {
    this.id = academicYear.id;
    this.year = academicYear.year;
    this.semester = academicYear.semester;
    this.name = academicYear.name;
    this.start_date = academicYear.start_date;
    this.end_date = academicYear.end_date;
    this.description = academicYear.description;
    this.is_active = academicYear.is_active;
    this.status = academicYear.status || (academicYear.is_active ? 'ACTIVE' : 'ARCHIVED');
    this.created_at = academicYear.created_at;
    this.updated_at = academicYear.updated_at;
  }
}

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ClassEnrollment,
  EnrollmentStatus,
} from '../entities/class-enrollment.entity';
import { ClassResponseDto } from '../../class/dto/class-response.dto';
import { UserResponseDto } from '../../user/dto/user-response.dto';

export class ClassEnrollmentResponseDto {
  @ApiProperty({
    description: 'Enrollment ID',
    format: 'uuid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Student number',
    example: 'STD2024001',
  })
  student_number: string;

  @ApiProperty({
    description: 'Enrollment status',
    enum: EnrollmentStatus,
  })
  status: EnrollmentStatus;

  @ApiProperty({
    description: 'Enrollment date',
    type: String,
    format: 'date-time',
    example: '2024-01-15T00:00:00.000Z',
  })
  enrollment_date: Date;

  @ApiPropertyOptional({
    description: 'End date',
    type: String,
    format: 'date-time',
    example: '2024-12-15T00:00:00.000Z',
  })
  end_date?: Date;

  @ApiPropertyOptional({
    description: 'Additional notes',
    example: 'Transfer student from Class 10B',
  })
  notes?: string;

  @ApiProperty({
    description: 'Class ID',
    format: 'uuid',
    example: '123e4567-e89b-12d3-a456-426614174001',
  })
  class_id: string;

  @ApiProperty({
    description: 'Student ID',
    format: 'uuid',
    example: '123e4567-e89b-12d3-a456-426614174002',
  })
  student_id: string;

  @ApiProperty({
    description: 'Created timestamp',
    type: String,
    format: 'date-time',
    example: '2024-01-15T10:30:00.000Z',
  })
  created_at: Date;

  @ApiProperty({
    description: 'Updated timestamp',
    type: String,
    format: 'date-time',
    example: '2024-01-15T10:30:00.000Z',
  })
  updated_at: Date;

  @ApiPropertyOptional({
    description: 'Class details (if included)',
    type: ClassResponseDto,
  })
  class?: ClassResponseDto;

  @ApiPropertyOptional({
    description: 'Student details (if included)',
    type: UserResponseDto,
  })
  student?: UserResponseDto;

  constructor(enrollment: ClassEnrollment) {
    this.id = enrollment.id;
    this.student_number = enrollment.student_number;
    this.status = enrollment.status;
    this.enrollment_date = enrollment.enrollment_date;
    this.end_date = enrollment.end_date;
    this.notes = enrollment.notes;
    this.class_id = enrollment.class_id;
    this.student_id = enrollment.student_id;
    this.created_at = enrollment.created_at;
    this.updated_at = enrollment.updated_at;

    // Include related data if loaded
    if (enrollment.class) {
      this.class = new ClassResponseDto(enrollment.class);
    }
    if (enrollment.student) {
      this.student = new UserResponseDto({
        ...enrollment.student,
        profile: enrollment.student.studentProfile || (enrollment.student as any).profile
      });
    }
  }
}

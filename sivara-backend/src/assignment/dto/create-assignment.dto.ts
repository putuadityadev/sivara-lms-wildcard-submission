import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsDateString,
  IsEnum,
  IsBoolean,
  IsUUID,
  IsInt,
  Min,
  Max,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { SubmissionType } from '../entities/assignment.entity';

export class CreateAssignmentDto {
  @ApiProperty({ description: 'Assignment title' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional({ description: 'Assignment description' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: 'Due date for assignment' })
  @IsDateString()
  @IsNotEmpty()
  dueDate: Date;

  @ApiPropertyOptional({
    enum: SubmissionType,
    default: SubmissionType.FILE_UPLOAD,
  })
  @IsEnum(SubmissionType)
  @IsOptional()
  submissionType?: SubmissionType;

  @ApiPropertyOptional({ description: 'Max score', default: 100 })
  @IsInt()
  @Min(1)
  @Max(1000)
  @IsOptional()
  maxScore?: number;

  @ApiPropertyOptional({ description: 'Instructions' })
  @IsString()
  @IsOptional()
  instructions?: string;

  @ApiPropertyOptional({
    description: 'Auto enroll students',
    default: false,
  })
  @IsBoolean()
  @IsOptional()
  autoEnrollStudents?: boolean;

  @ApiProperty({ description: 'Course ID' })
  @IsUUID()
  @IsOptional()
  courseId?: string;

  @ApiPropertyOptional({ description: 'Alias for courseId (snake_case)' })
  @IsUUID()
  @IsOptional()
  course_id?: string;

  @ApiPropertyOptional({ description: 'Optional Course Session ID' })
  @IsUUID()
  @IsOptional()
  sessionId?: string;

  @ApiPropertyOptional({ description: 'Alias for sessionId (snake_case)' })
  @IsUUID()
  @IsOptional()
  session_id?: string;
}

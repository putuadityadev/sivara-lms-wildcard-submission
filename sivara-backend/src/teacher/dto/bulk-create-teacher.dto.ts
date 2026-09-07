import { IsArray, ValidateNested, ArrayMinSize } from 'class-validator';
import { Type } from 'class-transformer';
import { CreateTeacherWithDetailsDto } from './create-teacher-with-details.dto';
import { UserResponseDto } from '../../user/dto/user-response.dto';

export class BulkCreateTeacherDto {
  @IsArray()
  @ArrayMinSize(1, { message: 'At least one teacher must be provided' })
  @ValidateNested({ each: true })
  @Type(() => CreateTeacherWithDetailsDto)
  teachers: CreateTeacherWithDetailsDto[];
}

export interface TeacherError {
  index: number;
  teacher: CreateTeacherWithDetailsDto;
  errors: string[];
}

export class BulkCreateResponseDto {
  success: boolean;
  message: string;
  totalProcessed: number;
  successCount: number;
  failureCount: number;
  createdTeachers: UserResponseDto[];
  errors: TeacherError[];
  timestamp: string;

  constructor(
    successCount: number,
    failureCount: number,
    createdTeachers: UserResponseDto[],
    errors: TeacherError[] = [],
  ) {
    this.success = failureCount === 0;
    this.totalProcessed = successCount + failureCount;
    this.successCount = successCount;
    this.failureCount = failureCount;
    this.createdTeachers = createdTeachers;
    this.errors = errors;
    this.timestamp = new Date().toISOString();

    if (failureCount === 0) {
      this.message = `Successfully created ${successCount} teacher(s)`;
    } else if (successCount === 0) {
      this.message = `Failed to create all ${failureCount} teacher(s)`;
    } else {
      this.message = `Created ${successCount} teacher(s), failed ${failureCount}`;
    }
  }
}

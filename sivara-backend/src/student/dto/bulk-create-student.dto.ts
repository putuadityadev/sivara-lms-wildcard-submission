import { IsArray, ValidateNested, IsNotEmpty } from 'class-validator';
import { Type } from 'class-transformer';
import { CreateStudentDto } from './create-student.dto';

export class BulkCreateStudentDto {
  @IsArray()
  @IsNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => CreateStudentDto)
  students: CreateStudentDto[];
}

export class BulkCreateResponseDto {
  totalStudents: number;
  successfulCreations: number;
  failedCreations: number;
  errors: Array<{
    row: number;
    student: Partial<CreateStudentDto>;
    error: string;
  }>;
  createdStudents: Array<{
    row: number;
    studentId: string;
    fullName: string;
    email: string;
    IDNumber: string;
  }>;
}

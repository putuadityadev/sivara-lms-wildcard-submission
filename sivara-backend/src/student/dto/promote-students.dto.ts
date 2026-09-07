import { IsUUID, IsArray, IsOptional, ArrayNotEmpty } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * DTO for promoting students to the next academic year
 */
export class PromoteStudentsDto {
  @IsUUID()
  targetAcademicYearId: string;

  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  @Type(() => String)
  excludeStudentIds?: string[];
}

/**
 * Response DTO for student promotion results
 */
export class PromoteStudentsResponseDto {
  totalStudents: number;
  promoted: number;
  graduated: number;
  excluded: number;
  promotedStudents: Array<{
    originalId: string;
    newId: string;
    userId: string;
    previousGrade: string;
    newGrade: string;
  }>;
  graduatedStudents: Array<{
    id: string;
    userId: string;
    grade: string;
  }>;
}

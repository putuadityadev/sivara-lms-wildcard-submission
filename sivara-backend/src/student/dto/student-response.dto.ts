import { Expose } from 'class-transformer';
import { StudentGrade } from '../entities/student.entity';

export class AcademicYearMetadataDto {
  @Expose()
  id: string;

  @Expose()
  name: string;

  @Expose()
  start_date: Date;

  @Expose()
  end_date: Date;

  @Expose()
  is_active: boolean;
}

export class StudentResponseDto {
  @Expose()
  id: string;

  @Expose()
  fullName: string;

  @Expose()
  email: string;

  @Expose()
  IDNumber: string;

  @Expose()
  role: string;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;

  // Student-specific fields
  @Expose()
  studentNumber?: string;

  @Expose()
  grade?: StudentGrade;

  @Expose()
  classId?: string;

  @Expose()
  enrollmentStatus?: string;

  @Expose()
  dateOfBirth?: Date;

  @Expose()
  gender?: string;

  @Expose()
  address?: string;

  @Expose()
  phoneNumber?: string;

  @Expose()
  parentName?: string;

  @Expose()
  parentPhone?: string;

  @Expose()
  emergencyContact?: string;

  @Expose()
  emergencyPhone?: string;

  // Academic year metadata
  @Expose()
  academic_year?: AcademicYearMetadataDto;
}

import { CourseResponseDto } from './course-response.dto';

export class EnrolledStudentDto {
  id: string;
  fullName: string;
  email: string;
  studentNumber?: string;
}

export class CourseWithStudentsResponseDto extends CourseResponseDto {
  enrolled_students: EnrolledStudentDto[];
}

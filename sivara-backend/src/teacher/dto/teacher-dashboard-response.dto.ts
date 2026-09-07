import { ApiProperty } from '@nestjs/swagger';

export class ClassDataDto {
  @ApiProperty({ description: 'Class ID', example: 'uuid-string' })
  id: string;

  @ApiProperty({ description: 'Class name', example: 'XII IPA 1' })
  name: string;

  @ApiProperty({ description: 'Class level', example: 'GRADE_12' })
  level: string;

  @ApiProperty({ description: 'Current students count', example: 25 })
  currentStudents: number;

  @ApiProperty({ description: 'Maximum students capacity', example: 30 })
  maxStudents: number;

  @ApiProperty({ description: 'Academic year', example: '2024/2025' })
  academicYear: string;
}

export class CourseDataDto {
  @ApiProperty({ description: 'Course ID', example: 'uuid-string' })
  id: string;

  @ApiProperty({ description: 'Course name', example: 'Matematika Wajib' })
  name: string;

  @ApiProperty({ description: 'Course code', example: 'MAT001' })
  code: string;

  @ApiProperty({ description: 'Subject name', example: 'Matematika' })
  subject: string;

  @ApiProperty({ description: 'Class name', example: 'XII IPA 1' })
  className: string;

  @ApiProperty({ description: 'Academic year', example: '2024/2025' })
  academicYear: string;
}

export class EnrollmentRequestDto {
  @ApiProperty({ description: 'Enrollment ID', example: 'uuid-string' })
  id: string;

  @ApiProperty({ description: 'Student name', example: 'John Doe' })
  studentName: string;

  @ApiProperty({ description: 'Student email', example: 'john@example.com' })
  studentEmail: string;

  @ApiProperty({ description: 'Class name', example: 'XII IPA 1' })
  className: string;

  @ApiProperty({ description: 'Request date', example: '2024-01-15T10:30:00Z' })
  requestDate: Date;

  @ApiProperty({ description: 'Enrollment status', example: 'PENDING' })
  status: string;
}

export class TeacherDashboardResponseDto {
  @ApiProperty({ description: 'Total courses created by teacher', example: 5 })
  totalClasses: number;

  @ApiProperty({
    description: 'Total students across all teacher courses',
    example: 150,
  })
  totalStudents: number;

  @ApiProperty({
    description: 'Number of assignments from teacher courses',
    example: 3,
  })
  pendingAssignments: number;

  @ApiProperty({
    description: 'Total materials created by teacher',
    example: 12,
  })
  totalMaterials: number;

  @ApiProperty({
    description: 'List of active classes',
    type: [ClassDataDto],
  })
  activeClasses: ClassDataDto[];

  @ApiProperty({
    description: 'List of recent courses',
    type: [CourseDataDto],
  })
  recentCourses: CourseDataDto[];

  @ApiProperty({
    description: 'List of enrollment requests',
    type: [EnrollmentRequestDto],
  })
  enrollmentRequests: EnrollmentRequestDto[];
}

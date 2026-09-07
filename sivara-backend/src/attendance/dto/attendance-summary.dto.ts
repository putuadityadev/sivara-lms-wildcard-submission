import { ApiProperty } from '@nestjs/swagger';

export class StudentAttendanceSummaryDto {
  @ApiProperty()
  studentId: string;

  @ApiProperty()
  studentName: string;

  @ApiProperty({ nullable: true })
  idNumber: string | null;

  @ApiProperty({ example: 12 })
  presentCount: number;

  @ApiProperty({ example: 0 })
  absentCount: number;

  @ApiProperty({ example: 1 })
  lateCount: number;

  @ApiProperty({ example: 1 })
  excusedCount: number;

  @ApiProperty({ example: 0 })
  sickCount: number;

  @ApiProperty({ example: 85.7 })
  attendancePercentage: number;
}

export class CourseAttendanceSummaryDto {
  @ApiProperty()
  courseId: string;

  @ApiProperty()
  courseName: string;

  @ApiProperty({ example: 14 })
  totalPlannedSessions: number;

  @ApiProperty({ example: 8 })
  completedSessionsCount: number;

  @ApiProperty({ type: [StudentAttendanceSummaryDto] })
  students: StudentAttendanceSummaryDto[];
}

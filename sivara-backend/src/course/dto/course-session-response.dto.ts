import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { SessionStatus } from '../entities/course-session.entity';

export class SessionMaterialResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  materialId: string;

  @ApiProperty()
  title: string;

  @ApiProperty()
  sortOrder: number;
}

export class CourseSessionResponseDto {
  @ApiProperty({ example: '3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  id: string;

  @ApiProperty({ example: 1 })
  sessionNumber: number;

  @ApiProperty({ example: 'Pertemuan 1: Pengenalan Atletik', nullable: true })
  title: string | null;

  @ApiProperty({ example: 'Teknik dasar start jongkok', nullable: true })
  topic: string | null;

  @ApiProperty({ nullable: true })
  description: string | null;

  @ApiProperty({ nullable: true })
  learningObjectives: string | null;

  @ApiProperty({ example: '2026-09-08' })
  date: string | Date;

  @ApiProperty({ example: '07:30:00', nullable: true })
  startTime: string | null;

  @ApiProperty({ example: '09:00:00', nullable: true })
  endTime: string | null;

  @ApiProperty({ example: 'Lapangan Utama', nullable: true })
  room: string | null;

  @ApiProperty({ enum: SessionStatus, example: SessionStatus.PLANNED })
  status: SessionStatus;

  @ApiProperty({ nullable: true })
  journalNotes: string | null;

  @ApiProperty({ nullable: true })
  completedAt: Date | null;

  @ApiProperty({ example: '19eef423-357b-4153-bedc-bd958cada90d' })
  courseId: string;

  @ApiProperty({ type: [SessionMaterialResponseDto] })
  materials?: SessionMaterialResponseDto[];

  @ApiProperty({ example: 0 })
  attendanceCount?: number;

  @ApiPropertyOptional({
    description: 'Attendance summary counts breakdown for completed session',
    example: { Hadir: 30, Izin: 1, Sakit: 1, Alpa: 0, total: 32 }
  })
  attendanceSummary?: {
    Hadir: number;
    Izin: number;
    Sakit: number;
    Alpa: number;
    total: number;
  } | null;

  @ApiPropertyOptional({
    description: 'Course relation data including class, subject, and teacher'
  })
  course?: any;

  @ApiPropertyOptional({
    description: 'Detailed list of student attendance records for this session'
  })
  attendances?: any[];

  @ApiProperty({ example: '2026-09-07T00:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-09-07T00:00:00.000Z' })
  updatedAt: Date;
}



import { ApiProperty } from '@nestjs/swagger';

export class TodaySessionItemDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  courseId: string;

  @ApiProperty()
  courseName: string;

  @ApiProperty()
  className: string;

  @ApiProperty()
  subjectName: string;

  @ApiProperty({ nullable: true })
  teacherName?: string;

  @ApiProperty({ example: '07:30:00' })
  timeStart: string;

  @ApiProperty({ example: '09:00:00' })
  timeEnd: string;

  @ApiProperty({ example: 'Lapangan', nullable: true })
  room: string | null;

  @ApiProperty({ example: 'PLANNED' })
  status: string;

  @ApiProperty({ example: 1, nullable: true })
  sessionNumber?: number | null;

  @ApiProperty({ example: 'Pertemuan 1', nullable: true })
  sessionTitle?: string | null;

  @ApiProperty({ example: false })
  isLive: boolean;

  @ApiProperty({ example: 32, nullable: true })
  studentCount?: number;
}

export class TodayScheduleResponseDto {
  @ApiProperty({ example: '2026-09-08' })
  date: string;

  @ApiProperty({ example: 'TUESDAY' })
  dayOfWeek: string;

  @ApiProperty({ type: [TodaySessionItemDto] })
  currentSessions: TodaySessionItemDto[];

  @ApiProperty({ type: [TodaySessionItemDto] })
  upcomingSessions: TodaySessionItemDto[];

  @ApiProperty({ type: [TodaySessionItemDto] })
  completedSessions: TodaySessionItemDto[];
}

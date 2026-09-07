import { ApiProperty } from '@nestjs/swagger';
import { DayOfWeek } from '../entities/course-schedule.entity';

export class CourseScheduleResponseDto {
  @ApiProperty({ example: 'b56d34e2-a63b-48bb-a083-ef1f6305a2ef' })
  id: string;

  @ApiProperty({ enum: DayOfWeek, example: DayOfWeek.MONDAY })
  dayOfWeek: DayOfWeek;

  @ApiProperty({ example: '07:30:00' })
  startTime: string;

  @ApiProperty({ example: '09:00:00' })
  endTime: string;

  @ApiProperty({ example: 'Lab IPA 1', nullable: true })
  room: string | null;

  @ApiProperty({ example: true })
  isActive: boolean;

  @ApiProperty({ example: '19eef423-357b-4153-bedc-bd958cada90d' })
  courseId: string;

  @ApiProperty({ example: '2026-09-07T00:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-09-07T00:00:00.000Z' })
  updatedAt: Date;
}

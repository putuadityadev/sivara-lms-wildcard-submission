import {
  IsArray,
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { SessionStatus } from '../entities/course-session.entity';

export class UpdateCourseSessionDto {
  @ApiPropertyOptional({
    description: 'Session title',
    example: 'Pertemuan 1: Pengenalan Atletik',
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  title?: string;

  @ApiPropertyOptional({
    description: 'Topic summary',
  })
  @IsOptional()
  @IsString()
  topic?: string;

  @ApiPropertyOptional({
    description: 'Detailed description',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'Learning objectives',
  })
  @IsOptional()
  @IsString()
  learningObjectives?: string;

  @ApiPropertyOptional({
    description: 'Execution date in YYYY-MM-DD format',
    example: '2026-09-08',
  })
  @IsOptional()
  @IsDateString()
  date?: string;

  @ApiPropertyOptional({
    description: 'Start time in HH:mm or HH:mm:ss format',
    example: '07:30:00',
  })
  @IsOptional()
  @IsString()
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)(:[0-5]\d)?$/, {
    message: 'startTime must be in HH:mm or HH:mm:ss format',
  })
  startTime?: string;

  @ApiPropertyOptional({
    description: 'End time in HH:mm or HH:mm:ss format',
    example: '09:00:00',
  })
  @IsOptional()
  @IsString()
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)(:[0-5]\d)?$/, {
    message: 'endTime must be in HH:mm or HH:mm:ss format',
  })
  endTime?: string;

  @ApiPropertyOptional({
    description: 'Room or classroom override',
    example: 'Lapangan Utama',
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  room?: string;

  @ApiPropertyOptional({
    description: 'Session status',
    enum: SessionStatus,
  })
  @IsOptional()
  @IsEnum(SessionStatus)
  status?: SessionStatus;

  @ApiPropertyOptional({
    description: 'Teacher journal notes for this session',
    example: 'KBM berjalan lancar, seluruh siswa hadir dan antusias mencoba teknik start jongkok.',
  })
  @IsOptional()
  @IsString()
  journalNotes?: string;

  @ApiPropertyOptional({
    description: 'Completed timestamp (set automatically when completing)',
  })
  @IsOptional()
  @IsDateString()
  completedAt?: Date;

  @ApiPropertyOptional({
    description: 'Attached material IDs from material bank (replaces existing)',
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  materialIds?: string[];
}

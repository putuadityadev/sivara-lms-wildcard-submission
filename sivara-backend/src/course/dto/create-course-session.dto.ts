import {
  IsArray,
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { SessionStatus } from '../entities/course-session.entity';

export class CreateCourseSessionDto {
  @ApiProperty({
    description: 'Session sequence number (1, 2, ...)',
    example: 1,
  })
  @IsInt()
  @Min(1)
  @IsNotEmpty()
  sessionNumber: number;

  @ApiPropertyOptional({
    description: 'Session title',
    example: 'Pertemuan 1: Pengenalan Atletik dan Lari Jarak Pendek',
    maxLength: 255,
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  title?: string;

  @ApiPropertyOptional({
    description: 'Topic summary',
    example: 'Teknik dasar start jongkok dan aba-aba lari',
  })
  @IsOptional()
  @IsString()
  topic?: string;

  @ApiPropertyOptional({
    description: 'Detailed session description/notes',
    example: 'Siswa mempraktikkan teknik start di lintasan lari sekolah',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'Learning objectives (TP - Tujuan Pembelajaran)',
    example: 'Peserta didik dapat memahami dan mempraktikkan gerak spesifik start jongkok',
  })
  @IsOptional()
  @IsString()
  learningObjectives?: string;

  @ApiProperty({
    description: 'Execution date in YYYY-MM-DD format',
    example: '2026-09-08',
  })
  @IsDateString()
  @IsNotEmpty()
  date: string;

  @ApiPropertyOptional({
    description: 'Session start time (HH:mm or HH:mm:ss)',
    example: '07:30:00',
  })
  @IsOptional()
  @IsString()
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)(:[0-5]\d)?$/, {
    message: 'startTime must be in HH:mm or HH:mm:ss format',
  })
  startTime?: string;

  @ApiPropertyOptional({
    description: 'Session end time (HH:mm or HH:mm:ss)',
    example: '09:00:00',
  })
  @IsOptional()
  @IsString()
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)(:[0-5]\d)?$/, {
    message: 'endTime must be in HH:mm or HH:mm:ss format',
  })
  endTime?: string;

  @ApiPropertyOptional({
    description: 'Room or location override',
    example: 'Lapangan Utama',
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  room?: string;

  @ApiPropertyOptional({
    description: 'Session status',
    enum: SessionStatus,
    default: SessionStatus.PLANNED,
  })
  @IsOptional()
  @IsEnum(SessionStatus)
  status?: SessionStatus;

  @ApiPropertyOptional({
    description: 'Attached material IDs from material bank',
    type: [String],
    example: ['d290f1ee-6c54-4b01-90e6-d701748f0851'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  materialIds?: string[];
}

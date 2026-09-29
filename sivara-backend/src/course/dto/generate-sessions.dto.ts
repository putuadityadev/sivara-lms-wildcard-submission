import {
  IsArray,
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class GenerateSessionsDto {
  @ApiPropertyOptional({
    description: 'Start date of the semester or teaching period (YYYY-MM-DD). If omitted, falls back to academic year start date or current date.',
    example: '2026-09-08',
  })
  @IsOptional()
  @Transform(({ value }) => (!value ? undefined : value))
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({
    description:
      'Total sessions to generate. Defaults to course.totalPlannedSessions (14)',
    example: 14,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(50)
  totalSessions?: number;

  @ApiPropertyOptional({
    description:
      'List of holiday / non-teaching dates to skip in YYYY-MM-DD format',
    type: [String],
    example: ['2026-09-15', '2026-10-01'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  skipHolidays?: string[];
}


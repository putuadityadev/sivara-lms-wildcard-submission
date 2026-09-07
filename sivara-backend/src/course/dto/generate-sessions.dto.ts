import {
  IsArray,
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class GenerateSessionsDto {
  @ApiProperty({
    description: 'Start date of the semester or teaching period (YYYY-MM-DD)',
    example: '2026-09-08',
  })
  @IsDateString()
  @IsNotEmpty()
  startDate: string;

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

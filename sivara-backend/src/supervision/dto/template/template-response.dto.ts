import { ApiProperty } from '@nestjs/swagger';
import { TemplateType } from '../../entities/supervision-template.entity';
import type {
  TemplateStructure,
  ScoringRules,
} from '../../entities/supervision-template.entity';

export class TemplateResponseDto {
  @ApiProperty({
    description: 'Template ID',
    example: 'uuid-string',
  })
  id: string;

  @ApiProperty({
    description: 'Template name',
    example: 'Template Supervisi Mingguan 2024',
  })
  name: string;

  @ApiProperty({
    description: 'Template description',
    example: 'Template untuk supervisi monitoring mingguan',
    required: false,
  })
  description?: string;

  @ApiProperty({
    description: 'Template type',
    enum: TemplateType,
    example: TemplateType.WEEKLY_MONITORING,
  })
  type: TemplateType;

  @ApiProperty({
    description: 'Template structure with sections and indicators',
  })
  structure: TemplateStructure;

  @ApiProperty({
    description: 'Scoring rules for calculating categories',
  })
  scoringRules: ScoringRules;

  @ApiProperty({
    description: 'Whether the template is active',
    example: true,
  })
  isActive: boolean;

  @ApiProperty({
    description: 'Created by user ID',
    example: 'uuid-string',
  })
  createdBy: string;

  @ApiProperty({
    description: 'Academic Year ID',
    example: 'uuid-string',
  })
  academicYearId: string;

  @ApiProperty({
    description: 'Creation timestamp',
    example: '2024-01-15T10:00:00Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Last update timestamp',
    example: '2024-01-15T10:00:00Z',
  })
  updatedAt: Date;

  @ApiProperty({
    description: 'Number of sections in the template',
    example: 3,
  })
  sectionsCount?: number;

  @ApiProperty({
    description: 'Total number of indicators across all sections',
    example: 12,
  })
  indicatorsCount?: number;
}

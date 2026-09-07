import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsUUID,
  IsObject,
  ValidateNested,
  IsArray,
  IsBoolean,
  IsNumber,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import {
  TemplateType,
  ScoringType,
} from '../../entities/supervision-template.entity';

export class TemplateIndicatorDto {
  @ApiProperty({
    description: 'Unique identifier for the indicator',
    example: 'uuid-1-1',
  })
  @IsString()
  @IsNotEmpty()
  id: string;

  @ApiProperty({
    description: 'Indicator name',
    example: 'Tujuan Pembelajaran',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'Indicator description',
    example: 'Tujuan pembelajaran jelas dan terukur',
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    description: 'Scoring type for this indicator',
    enum: ScoringType,
    example: ScoringType.SCALE_0_2,
  })
  @IsEnum(ScoringType)
  @IsNotEmpty()
  scoringType: ScoringType;

  @ApiProperty({
    description: 'Order index for sorting',
    example: 1,
  })
  @IsNumber()
  @Min(1)
  orderIndex: number;

  @ApiProperty({
    description: 'Whether this indicator is required',
    example: true,
  })
  @IsBoolean()
  isRequired: boolean;
}

export class TemplateSectionDto {
  @ApiProperty({
    description: 'Unique identifier for the section',
    example: 'uuid-1',
  })
  @IsString()
  @IsNotEmpty()
  id: string;

  @ApiProperty({
    description: 'Section name',
    example: 'Modul Ajar',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'Section description',
    example: 'Kelengkapan modul ajar',
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    description: 'Order index for sorting',
    example: 1,
  })
  @IsNumber()
  @Min(1)
  orderIndex: number;

  @ApiProperty({
    description: 'List of indicators in this section',
    type: [TemplateIndicatorDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TemplateIndicatorDto)
  indicators: TemplateIndicatorDto[];
}

export class TemplateStructureDto {
  @ApiProperty({
    description: 'List of sections in the template',
    type: [TemplateSectionDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TemplateSectionDto)
  sections: TemplateSectionDto[];
}

export class ScoringRuleDto {
  @ApiProperty({
    description: 'Minimum percentage for this category',
    example: 90,
  })
  @IsNumber()
  @Min(0)
  @Max(100)
  minPercentage: number;

  @ApiProperty({
    description: 'Maximum percentage for this category',
    example: 100,
  })
  @IsNumber()
  @Min(0)
  @Max(100)
  maxPercentage: number;

  @ApiProperty({
    description: 'Category name',
    example: 'Sangat Baik',
  })
  @IsString()
  @IsNotEmpty()
  categoryName: string;

  @ApiProperty({
    description: 'Category color (hex)',
    example: '#10b981',
  })
  @IsString()
  @IsNotEmpty()
  categoryColor: string;

  @ApiProperty({
    description: 'Order index for sorting',
    example: 1,
  })
  @IsNumber()
  @Min(1)
  orderIndex: number;
}

export class ScoringRulesDto {
  @ApiProperty({
    description: 'List of scoring rules',
    type: [ScoringRuleDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ScoringRuleDto)
  rules: ScoringRuleDto[];
}

export class CreateTemplateDto {
  @ApiProperty({
    description: 'Template name',
    example: 'Template Supervisi Mingguan 2024',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'Template description',
    example: 'Template untuk supervisi monitoring mingguan',
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    description: 'Template type',
    enum: TemplateType,
    example: TemplateType.WEEKLY_MONITORING,
  })
  @IsEnum(TemplateType)
  @IsNotEmpty()
  type: TemplateType;

  @ApiProperty({
    description: 'Academic Year ID',
    example: 'uuid-string',
  })
  @IsUUID()
  @IsNotEmpty()
  academicYearId: string;

  @ApiProperty({
    description: 'Template structure with sections and indicators',
    type: TemplateStructureDto,
  })
  @IsObject()
  @ValidateNested()
  @Type(() => TemplateStructureDto)
  structure: TemplateStructureDto;

  @ApiProperty({
    description: 'Scoring rules for calculating categories',
    type: ScoringRulesDto,
  })
  @IsObject()
  @ValidateNested()
  @Type(() => ScoringRulesDto)
  scoringRules: ScoringRulesDto;

  @ApiProperty({
    description: 'Whether evidence submission is required for this template',
    example: false,
    required: false,
    default: false,
  })
  @IsBoolean()
  @IsOptional()
  evidenceRequired?: boolean;
}

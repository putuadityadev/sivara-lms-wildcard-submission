import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class SupervisionResponseItemDto {
  @ApiProperty({
    description: 'Indicator ID from template',
    example: 'indicator-1-1',
  })
  @IsString()
  @IsNotEmpty()
  indicatorId: string;

  @ApiProperty({
    description: 'Response value (e.g., "2", "Yes", "Ada")',
    example: '2',
  })
  @IsString()
  @IsNotEmpty()
  responseValue: string;

  @ApiProperty({
    description: 'Response score (calculated)',
    example: 2,
  })
  @IsNumber()
  @IsNotEmpty()
  responseScore: number;

  @ApiProperty({
    description: 'Optional notes for this response',
    example: 'Sudah baik',
    required: false,
  })
  @IsString()
  @IsOptional()
  notes?: string;
}

export class SaveResponsesDto {
  @ApiProperty({
    description: 'Array of supervision responses',
    type: [SupervisionResponseItemDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SupervisionResponseItemDto)
  responses: SupervisionResponseItemDto[];
}

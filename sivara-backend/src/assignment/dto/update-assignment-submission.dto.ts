import { ApiProperty } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  IsNumber,
  Min,
  Max,
  IsUrl,
} from 'class-validator';

export class UpdateAssignmentSubmissionDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  externalLink?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  submissionText?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  remarks?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  grade?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  feedback?: string;
}

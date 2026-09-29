import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  IsUUID,
  IsOptional,
} from "class-validator";

export class CreateAssignmentSubmissionDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsUUID()
  assignmentId: string;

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
}

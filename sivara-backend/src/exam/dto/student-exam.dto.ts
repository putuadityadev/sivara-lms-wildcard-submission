import { IsString, IsNotEmpty, IsBoolean, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

export class TokenVerificationDto {
  @IsString()
  @IsNotEmpty()
  token: string;
}

export class SyncDraftDto {
  @IsString()
  @IsNotEmpty()
  question_id: string;

  @IsString()
  @IsNotEmpty()
  answer: string;

  @IsBoolean()
  @IsOptional()
  is_flagged?: boolean;
}

export class SubmitExamDto {
  @IsString()
  @IsNotEmpty()
  tenantId: string;
}

import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsOptional,
  IsInt,
  Min,
  Max,
  IsArray,
  ValidateIf,
} from 'class-validator';
import { QuestionType } from '../entities/exam-question.entity';

export class OptionDto {
  @IsString()
  id: string;

  @IsString()
  text: string;
}

export class CreateQuestionDto {
  @IsString()
  @IsOptional()
  type?: string;

  @IsString()
  @IsNotEmpty()
  text: string;

  @IsArray()
  @IsOptional()
  options?: any[];

  @IsOptional()
  correct_answer?: any;

  @IsOptional()
  weight?: number;

  @IsOptional()
  @IsInt()
  order?: number;
}

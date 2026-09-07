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
  @IsEnum(QuestionType)
  type: QuestionType;

  @IsString()
  @IsNotEmpty()
  text: string;

  @IsArray()
  @ValidateIf((o) => o.type === QuestionType.MULTIPLE_CHOICE)
  options?: OptionDto[];

  @IsString()
  @ValidateIf((o) => o.type === QuestionType.MULTIPLE_CHOICE)
  correct_answer?: string;

  @IsInt()
  @Min(1)
  @Max(100)
  weight: number;

  @IsOptional()
  @IsInt()
  order?: number;
}

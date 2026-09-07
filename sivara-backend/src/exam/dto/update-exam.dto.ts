import { PartialType } from '@nestjs/mapped-types';
import { CreateExamDto } from './create-exam.dto';
import { IsOptional, IsUUID } from 'class-validator';

export class UpdateExamDto extends PartialType(CreateExamDto) {
  @IsUUID()
  @IsOptional()
  course_id?: string;
}

import { ApiProperty } from '@nestjs/swagger';

export class QuestionBreakdownDto {
  @ApiProperty({
    description: 'Total number of questions in the exam',
    example: 25,
  })
  total: number;

  @ApiProperty({
    description: 'Number of multiple choice questions',
    example: 20,
  })
  multiple_choice: number;

  @ApiProperty({
    description: 'Number of essay questions',
    example: 5,
  })
  essay: number;
}

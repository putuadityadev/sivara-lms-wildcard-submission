import { IsString, IsOptional, MinLength, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateTeachingEvidenceDto {
  @ApiProperty({
    description:
      'Updated description of the evidence item explaining its context and significance',
    example:
      'This video demonstrates my teaching approach for introducing algebraic concepts to 8th grade students.',
    minLength: 10,
    maxLength: 1000,
    required: false,
  })
  @IsOptional()
  @IsString()
  @MinLength(10, {
    message: 'Description must be at least 10 characters long',
  })
  @MaxLength(1000, {
    message: 'Description must not exceed 1000 characters',
  })
  description?: string;
}

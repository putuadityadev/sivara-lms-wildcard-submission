import { IsString, IsNotEmpty, MinLength, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePhotoEvidenceDto {
  @ApiProperty({
    description:
      'Description of the photo evidence explaining its context and significance',
    example:
      'This photo shows the classroom setup for the group activity on scientific method.',
    minLength: 10,
    maxLength: 1000,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(10, {
    message: 'Description must be at least 10 characters long',
  })
  @MaxLength(1000, {
    message: 'Description must not exceed 1000 characters',
  })
  description: string;
}

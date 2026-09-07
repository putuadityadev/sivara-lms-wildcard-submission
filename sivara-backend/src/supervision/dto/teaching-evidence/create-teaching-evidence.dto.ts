import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsUrl,
  Matches,
  MinLength,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { EvidenceType } from '../../entities/teaching-evidence.entity';

export class CreateTeachingEvidenceDto {
  @ApiProperty({
    description: 'Type of evidence being submitted',
    enum: EvidenceType,
    example: EvidenceType.VIDEO,
  })
  @IsEnum(EvidenceType)
  @IsNotEmpty()
  evidenceType: EvidenceType;

  @ApiProperty({
    description:
      'YouTube video URL (required when evidenceType is VIDEO). Accepts youtube.com/watch, youtu.be/, or youtube.com/embed formats',
    example: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    required: false,
  })
  @ValidateIf((o) => o.evidenceType === EvidenceType.VIDEO)
  @IsString()
  @IsNotEmpty()
  @IsUrl({}, { message: 'URL must be a valid URL format' })
  @Matches(
    /^(https?:\/\/)?(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)[\w-]+/,
    {
      message:
        'Invalid YouTube URL format. Accepted formats: youtube.com/watch?v=, youtu.be/, youtube.com/embed/',
    },
  )
  url?: string;

  @ApiProperty({
    description:
      'Description of the evidence item explaining its context and significance',
    example:
      'This video demonstrates my teaching approach for introducing algebraic concepts to 8th grade students.',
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

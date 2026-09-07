import { ApiProperty } from '@nestjs/swagger';
import {
  TeachingEvidence,
  EvidenceType,
} from '../../entities/teaching-evidence.entity';

export class TeachingEvidenceResponseDto {
  @ApiProperty({
    description: 'Evidence item ID',
    example: 'uuid-evidence-id',
  })
  id: string;

  @ApiProperty({
    description: 'Supervision ID this evidence belongs to',
    example: 'uuid-supervision-id',
  })
  supervisionId: string;

  @ApiProperty({
    description: 'Type of evidence',
    enum: EvidenceType,
    example: EvidenceType.VIDEO,
  })
  evidenceType: EvidenceType;

  @ApiProperty({
    description:
      'URL of the evidence (YouTube URL for videos, R2 URL for photos)',
    example: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  })
  url: string;

  @ApiProperty({
    description: 'Extracted YouTube video ID (only for video evidence)',
    example: 'dQw4w9WgXcQ',
    required: false,
  })
  videoId?: string;

  @ApiProperty({
    description: 'Description explaining the context and significance',
    example:
      'This video demonstrates my teaching approach for introducing algebraic concepts to 8th grade students.',
  })
  description: string;

  @ApiProperty({
    description: 'Timestamp when the evidence was created',
    example: '2024-03-15T08:00:00Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Timestamp when the evidence was last updated',
    example: '2024-03-15T08:30:00Z',
  })
  updatedAt: Date;

  static fromEntity(evidence: TeachingEvidence): TeachingEvidenceResponseDto {
    const dto = new TeachingEvidenceResponseDto();
    dto.id = evidence.id;
    dto.supervisionId = evidence.supervisionId;
    dto.evidenceType = evidence.evidenceType;
    dto.url = evidence.url;
    dto.videoId = evidence.videoId;
    dto.description = evidence.description;
    dto.createdAt = evidence.createdAt;
    dto.updatedAt = evidence.updatedAt;
    return dto;
  }
}

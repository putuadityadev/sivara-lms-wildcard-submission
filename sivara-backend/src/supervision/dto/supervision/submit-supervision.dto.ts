import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SubmitSupervisionDto {
  @ApiProperty({
    description: 'Final notes for the supervision',
    example:
      'Supervisi selesai dengan baik. Guru sudah memenuhi semua indikator.',
    required: false,
  })
  @IsString()
  @IsOptional()
  notes?: string;
}

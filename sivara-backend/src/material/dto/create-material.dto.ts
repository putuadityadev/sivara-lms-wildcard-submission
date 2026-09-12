import {
  IsString,
  IsNotEmpty,
  IsOptional,
  MaxLength,
  IsEnum,
  IsUUID,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { MaterialStatus } from '../entities/material.entity';

export class CreateMaterialDto {
  @ApiProperty({
    description: 'Judul materi/bab (wajib)',
    example: 'BAB 1: Rantai Makanan',
    maxLength: 255,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title: string;

  @ApiPropertyOptional({
    description: 'Deskripsi singkat materi (opsional)',
    example: 'Materi tentang rantai makanan dalam ekosistem',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'Status materi (opsional)',
    enum: MaterialStatus,
    example: MaterialStatus.INCOMPLETE,
  })
  @IsOptional()
  @IsEnum(MaterialStatus)
  status?: MaterialStatus;

  @ApiPropertyOptional({
    description: 'Tipe materi (opsional, untuk fleksibilitas klien)',
    example: 'pdf',
  })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiProperty({
    description: 'ID Subject yang terkait (wajib)',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsNotEmpty()
  @IsUUID()
  subject_id: string;

  @ApiPropertyOptional({
    description: 'ID Course untuk materi yang ter-scope ke kelas/KBM tertentu (opsional, jika null maka materi global)',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsOptional()
  @IsUUID()
  course_id?: string;
}


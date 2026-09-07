import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsNumber,
  IsUUID,
  MaxLength,
  IsUrl,
} from 'class-validator';
import { MaterialDetailContentType } from '../entities/material-detail.entity';

export class CreateMaterialDetailDto {
  @ApiProperty({
    description: 'ID material yang terkait',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsNotEmpty()
  @IsUUID()
  material_id: string;

  @ApiProperty({
    description: 'Jenis konten material',
    enum: MaterialDetailContentType,
    example: MaterialDetailContentType.PDF,
  })
  @IsNotEmpty()
  @IsEnum(MaterialDetailContentType)
  content_type: MaterialDetailContentType;

  @ApiProperty({
    description: 'Judul konten',
    example: 'Materi Rantai Makanan - Bab 1',
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  title: string;

  @ApiPropertyOptional({
    description: 'Deskripsi konten',
    example: 'Penjelasan lengkap tentang rantai makanan dalam ekosistem',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'Path file untuk PDF',
    example: '/uploads/materials/rantai-makanan.pdf',
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  file_path?: string;

  @ApiPropertyOptional({
    description: 'URL eksternal',
    example: 'https://example.com/learning-material',
  })
  @IsOptional()
  @IsUrl()
  @MaxLength(1000)
  external_url?: string;

  @ApiPropertyOptional({
    description: 'URL YouTube',
    example: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  })
  @IsOptional()
  @IsUrl()
  @MaxLength(500)
  youtube_url?: string;

  @ApiPropertyOptional({
    description: 'YouTube Video ID',
    example: 'dQw4w9WgXcQ',
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  youtube_video_id?: string;

  @ApiPropertyOptional({
    description: 'Ukuran file dalam bytes',
    example: 1024000,
  })
  @IsOptional()
  @IsNumber()
  file_size?: number;

  @ApiPropertyOptional({
    description: 'Tipe file',
    example: 'application/pdf',
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  file_type?: string;

  @ApiPropertyOptional({
    description: 'Urutan konten',
    example: 1,
  })
  @IsOptional()
  @IsNumber()
  order_index?: number;
}

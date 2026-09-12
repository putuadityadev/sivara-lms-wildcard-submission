import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  MaterialDetail,
  MaterialDetailContentType,
} from '../entities/material-detail.entity';

export class MaterialDetailResponseDto {
  @ApiProperty({
    description: 'ID material detail',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'ID material yang terkait',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  material_id: string;

  @ApiProperty({
    description: 'Jenis konten material',
    enum: MaterialDetailContentType,
    example: MaterialDetailContentType.PDF,
  })
  content_type: MaterialDetailContentType;

  @ApiProperty({
    description: 'Judul konten',
    example: 'Materi Rantai Makanan - Bab 1',
  })
  title: string;

  @ApiPropertyOptional({
    description: 'Deskripsi konten',
    example: 'Penjelasan lengkap tentang rantai makanan dalam ekosistem',
  })
  description?: string;

  @ApiPropertyOptional({
    description: 'Path file untuk PDF',
    example: '/uploads/materials/rantai-makanan.pdf',
  })
  file_path?: string;

  @ApiPropertyOptional({
    description: 'URL eksternal',
    example: 'https://example.com/learning-material',
  })
  external_url?: string;

  @ApiPropertyOptional({
    description: 'URL YouTube',
    example: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  })
  youtube_url?: string;

  @ApiPropertyOptional({
    description: 'YouTube Video ID',
    example: 'dQw4w9WgXcQ',
  })
  youtube_video_id?: string;

  @ApiPropertyOptional({
    description: 'Ukuran file dalam bytes',
    example: 1024000,
  })
  file_size?: number;

  @ApiPropertyOptional({
    description: 'Tipe file',
    example: 'application/pdf',
  })
  file_type?: string;

  @ApiPropertyOptional({
    description: 'URL akses file (langsung atau streaming proxy)',
    example: '/api/material-details/123e4567-e89b-12d3-a456-426614174000/download',
  })
  file_url?: string;

  @ApiProperty({
    description: 'Urutan konten',
    example: 1,
  })
  order_index: number;

  @ApiProperty({
    description: 'Status aktif',
    example: true,
  })
  is_active: boolean;

  @ApiProperty({
    description: 'Tanggal dibuat',
    example: '2024-01-15T10:30:00Z',
  })
  created_at: Date;

  @ApiProperty({
    description: 'Tanggal diupdate',
    example: '2024-01-15T10:30:00Z',
  })
  updated_at: Date;

  constructor(materialDetail: MaterialDetail) {
    this.id = materialDetail.id;
    this.material_id = materialDetail.material_id;
    this.content_type = materialDetail.content_type;
    this.title = materialDetail.title;
    this.description = materialDetail.description;
    this.file_path = materialDetail.file_path;
    this.file_url = materialDetail.file_path
      ? materialDetail.file_path.startsWith('http')
        ? materialDetail.file_path
        : `/api/material-details/${materialDetail.id}/download`
      : undefined;
    this.external_url = materialDetail.external_url;
    this.youtube_url = materialDetail.youtube_url;
    this.youtube_video_id = materialDetail.youtube_video_id;
    this.file_size = materialDetail.file_size;
    this.file_type = materialDetail.file_type;
    this.order_index = materialDetail.order_index;
    this.is_active = materialDetail.is_active;
    this.created_at = materialDetail.created_at;
    this.updated_at = materialDetail.updated_at;
  }
}

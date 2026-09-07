import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Subject, SubjectType } from '../entities/subject.entity';

export class SubjectResponseDto {
  @ApiProperty({
    description: 'ID mata pelajaran',
    format: 'uuid',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  id: string;

  @ApiProperty({
    description: 'Nama mata pelajaran',
    example: 'Matematika',
  })
  name: string;

  @ApiProperty({
    description: 'Kode mata pelajaran',
    example: 'MTK001',
  })
  code: string;

  @ApiPropertyOptional({
    description: 'Deskripsi mata pelajaran',
    example: 'Mata pelajaran matematika untuk tingkat SMA',
  })
  description?: string;

  @ApiProperty({
    description: 'Tipe mata pelajaran',
    enum: SubjectType,
    example: SubjectType.CORE,
  })
  type: SubjectType;

  @ApiProperty({
    description: 'Status aktif mata pelajaran',
    example: true,
  })
  is_active: boolean;

  @ApiProperty({
    description: 'Tanggal dibuat',
    type: String,
    format: 'date-time',
    example: '2024-01-15T10:30:00.000Z',
  })
  created_at: Date;

  @ApiProperty({
    description: 'Tanggal diupdate',
    type: String,
    format: 'date-time',
    example: '2024-01-15T10:30:00.000Z',
  })
  updated_at: Date;

  @ApiPropertyOptional({
    description: 'Jumlah kelas yang menggunakan mata pelajaran ini',
    example: 3,
  })
  class_count?: number;

  @ApiPropertyOptional({
    description: 'Jumlah materi yang tersedia untuk mata pelajaran ini',
    example: 5,
  })
  material_count?: number;

  constructor(subject: Subject, classCount?: number, materialCount?: number) {
    this.id = subject.id;
    this.name = subject.name;
    this.code = subject.code;
    this.description = subject.description;
    this.type = subject.type;
    this.is_active = subject.is_active;
    this.created_at = subject.created_at;
    this.updated_at = subject.updated_at;
    this.class_count = classCount;
    this.material_count = materialCount;
  }
}

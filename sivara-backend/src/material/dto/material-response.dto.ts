import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Material, MaterialStatus } from '../entities/material.entity';
import { MaterialDetailResponseDto } from './material-detail-response.dto';

export class AcademicYearMetadataDto {
  @ApiProperty({ description: 'Academic year ID' })
  id: string;

  @ApiProperty({ description: 'Academic year name (e.g., "2023/2024")' })
  name: string;

  @ApiProperty({ description: 'Academic year start date' })
  start_date: Date;

  @ApiProperty({ description: 'Academic year end date' })
  end_date: Date;

  @ApiProperty({ description: 'Whether this is the active academic year' })
  is_active: boolean;
}

export class MaterialResponseDto {
  @ApiProperty({
    description: 'ID material',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Judul materi/bab',
    example: 'BAB 1: Rantai Makanan',
  })
  title: string;

  @ApiPropertyOptional({
    description: 'Deskripsi singkat materi',
    example: 'Materi tentang rantai makanan dalam ekosistem',
  })
  description?: string;

  @ApiProperty({
    description: 'Status materi',
    enum: MaterialStatus,
    example: MaterialStatus.INCOMPLETE,
  })
  status: MaterialStatus;

  @ApiProperty({
    description: 'Status aktif',
    example: true,
  })
  is_active: boolean;

  @ApiProperty({
    description: 'ID Subject yang terkait',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  subject_id: string;

  @ApiPropertyOptional({
    description: 'Academic year ID (nullable for reusable curriculum materials)',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  academic_year_id?: string | null;

  @ApiPropertyOptional({
    description: 'Academic year metadata',
  })
  academic_year?: AcademicYearMetadataDto;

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

  @ApiPropertyOptional({
    description: 'Course ID (null jika materi global)',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  course_id?: string | null;

  @ApiProperty({
    description: 'ID Guru/User pembuat materi',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  created_by: string;

  @ApiPropertyOptional({
    description: 'Informasi guru pembuat materi',
  })
  creator?: {
    id: string;
    fullName: string;
    avatarUrl?: string | null;
  };

  @ApiPropertyOptional({
    description: 'Informasi mata pelajaran',
  })
  subject?: {
    id: string;
    name: string;
    code?: string;
  };

  @ApiPropertyOptional({
    description: 'Detail konten materi',
    type: [MaterialDetailResponseDto],
  })
  materialDetails?: MaterialDetailResponseDto[];

  constructor(material: Material) {
    this.id = material.id;
    this.title = material.title;
    this.description = material.description;
    this.status = material.status;
    this.is_active = material.is_active;
    this.subject_id = material.subject_id;
    this.academic_year_id = material.academic_year_id ?? null;
    this.course_id = material.course_id ?? null;
    this.created_by = material.created_by;
    this.created_at = material.created_at;
    this.updated_at = material.updated_at;

    if (material.creator) {
      this.creator = {
        id: material.creator.id,
        fullName: material.creator.fullName || (material.creator as any).name || '',
        avatarUrl: material.creator.avatarUrl,
      };
    }

    if (material.subject) {
      this.subject = {
        id: material.subject.id,
        name: material.subject.name,
        code: material.subject.code,
      };
    }

    this.materialDetails = material.materialDetails?.map(
      (detail) => new MaterialDetailResponseDto(detail),
    );

    if (material.academicYear) {
      this.academic_year = {
        id: material.academicYear.id,
        name: material.academicYear.name,
        start_date: material.academicYear.start_date,
        end_date: material.academicYear.end_date,
        is_active: material.academicYear.is_active,
      };
    }
  }
}


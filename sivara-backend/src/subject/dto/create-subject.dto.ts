import {
  IsString,
  IsNotEmpty,
  IsOptional,
  MaxLength,
  IsEnum,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { SubjectType } from '../entities/subject.entity';

export class CreateSubjectDto {
  @ApiProperty({
    description: 'Nama mata pelajaran',
    example: 'Matematika',
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @ApiProperty({
    description: 'Kode mata pelajaran (unik)',
    example: 'MTK001',
    maxLength: 20,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  code: string;

  @ApiPropertyOptional({
    description: 'Deskripsi mata pelajaran',
    example: 'Mata pelajaran matematika untuk tingkat SMP',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'Jenis mata pelajaran',
    enum: SubjectType,
    example: SubjectType.CORE,
  })
  @IsOptional()
  @IsEnum(SubjectType)
  type?: SubjectType;
}

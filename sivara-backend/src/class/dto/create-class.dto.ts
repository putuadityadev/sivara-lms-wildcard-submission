import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsUUID,
  MaxLength,
  IsInt,
  Min,
  Max,
  IsEnum,
  IsBoolean,
  ValidateIf,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type, Transform } from 'class-transformer';
import { ClassLevel } from '../entities/class.entity';

export class CreateClassDto {
  @ApiProperty({
    description: 'Nama kelas',
    example: '7A',
    maxLength: 50,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  name: string;

  @ApiProperty({
    description: 'Level/tingkat kelas',
    example: ClassLevel.GRADE_7,
    enum: ClassLevel,
  })
  @IsEnum(ClassLevel)
  level: ClassLevel;

  @ApiPropertyOptional({
    description: 'Alokasi ruang kelas / gedung',
    example: 'Ruang Teori 101',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  room?: string;

  @ApiProperty({
    description: 'Kapasitas maksimal siswa',
    example: 30,
    minimum: 1,
    maximum: 50,
    default: 30,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(50)
  @Type(() => Number)
  max_students?: number;

  @ApiPropertyOptional({
    description: 'Status aktif kelas',
    example: true,
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @ApiProperty({
    description: 'ID Academic Year',
    example: 'uuid-string',
  })
  @IsUUID()
  @IsNotEmpty()
  academic_year_id: string;

  @ApiPropertyOptional({
    description: 'ID Guru Wali Kelas',
    example: 'uuid-string',
    nullable: true,
  })
  @Transform(({ value }) => (!value || value === '' ? null : value))
  @IsOptional()
  @ValidateIf(
    (o) =>
      o.homeroom_teacher_id !== null &&
      o.homeroom_teacher_id !== undefined &&
      o.homeroom_teacher_id !== '',
  )
  @IsUUID()
  homeroom_teacher_id?: string | null;
}

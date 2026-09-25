import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Class, ClassLevel } from '../entities/class.entity';
import { AcademicYearResponseDto } from '../../academic-year/dto/academic-year-response.dto';

export class ClassResponseDto {
  @ApiProperty({
    description: 'ID kelas',
    example: 'uuid-string',
  })
  id: string;

  @ApiProperty({
    description: 'Nama kelas',
    example: '7A',
  })
  name: string;

  @ApiProperty({
    description: 'Level/tingkat kelas',
    example: ClassLevel.GRADE_7,
    enum: ClassLevel,
  })
  level: ClassLevel;

  @ApiProperty({
    description: 'Kapasitas maksimal siswa',
    example: 30,
  })
  max_students: number;

  @ApiPropertyOptional({
    description: 'Nama atau alokasi ruang kelas',
    example: 'Ruang Teori 101',
    nullable: true,
  })
  room?: string | null;

  @ApiProperty({
    description: 'Jumlah siswa terdaftar saat ini',
    example: 25,
  })
  current_students: number;

  @ApiProperty({
    description: 'Status aktif kelas',
    example: true,
  })
  is_active: boolean;

  @ApiProperty({
    description: 'ID Academic Year',
    example: 'uuid-string',
  })
  academic_year_id: string;

  @ApiPropertyOptional({
    description: 'ID Guru Wali Kelas',
    example: 'uuid-string',
    nullable: true,
  })
  homeroom_teacher_id?: string | null;

  @ApiPropertyOptional({
    description: 'Data Academic Year',
    type: () => AcademicYearResponseDto,
  })
  academic_year?: AcademicYearResponseDto;

  @ApiPropertyOptional({
    description: 'Data Guru Wali Kelas',
  })
  homeroom_teacher?: {
    id: string;
    fullName: string;
    email?: string;
    id_number?: string;
  } | null;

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

  constructor(classEntity: Class) {
    this.id = classEntity.id;
    this.name = classEntity.name;
    this.level = classEntity.level;
    this.max_students = classEntity.max_students;
    this.room = classEntity.room || null;
    this.current_students = classEntity.current_students;
    this.is_active = classEntity.is_active;
    this.academic_year_id = classEntity.academic_year_id;
    this.homeroom_teacher_id = classEntity.homeroom_teacher_id;
    this.created_at = classEntity.created_at;
    this.updated_at = classEntity.updated_at;

    // Include related data if loaded
    if (classEntity.academic_year) {
      this.academic_year = new AcademicYearResponseDto(
        classEntity.academic_year,
      );
    }

    if (classEntity.homeroom_teacher) {
      this.homeroom_teacher = {
        id: classEntity.homeroom_teacher.id,
        fullName: classEntity.homeroom_teacher.fullName,
        email: classEntity.homeroom_teacher.email,
        id_number: classEntity.homeroom_teacher.id_number,
      };
    }
  }
}

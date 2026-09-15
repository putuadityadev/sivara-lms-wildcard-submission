import { IsString, IsOptional, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateSchoolSettingDto {
  @ApiPropertyOptional({ example: '50103456' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  npsn?: string;

  @ApiPropertyOptional({ example: 'SMP Negeri 6 Denpasar' })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  schoolName?: string;

  @ApiPropertyOptional({ example: 'Sekolah Menengah Pertama (SMP)' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  educationLevel?: string;

  @ApiPropertyOptional({ example: 'Negeri' })
  @IsOptional()
  @IsString()
  @MaxLength(30)
  schoolStatus?: string;

  @ApiPropertyOptional({ example: 'A (Unggul)' })
  @IsOptional()
  @IsString()
  @MaxLength(30)
  accreditation?: string;

  @ApiPropertyOptional({ example: 'Dra. Hj. Sri Wahyuni, M.Pd.' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  headmasterName?: string;

  @ApiPropertyOptional({ example: '196805121994032001' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  headmasterNip?: string;

  @ApiPropertyOptional({ example: 'Jl. Pendidikan No. 45' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ example: 'Kertajaya' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  village?: string;

  @ApiPropertyOptional({ example: 'Padalarang' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  district?: string;

  @ApiPropertyOptional({ example: 'Kota Denpasar' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  city?: string;

  @ApiPropertyOptional({ example: 'Bali' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  province?: string;

  @ApiPropertyOptional({ example: '80111' })
  @IsOptional()
  @IsString()
  @MaxLength(10)
  postalCode?: string;

  @ApiPropertyOptional({ example: '(0361) 223456' })
  @IsOptional()
  @IsString()
  @MaxLength(30)
  phone?: string;

  @ApiPropertyOptional({ example: 'tatausaha@smpn6denpasar.sch.id' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  email?: string;

  @ApiPropertyOptional({ example: 'https://smpn6denpasar.sch.id' })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  website?: string;

  @ApiPropertyOptional({ example: 'https://cdn.example.com/logo.png' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  logoUrl?: string;

  @ApiPropertyOptional({ example: 'https://cdn.example.com/bg.png' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  backgroundUrl?: string;
}

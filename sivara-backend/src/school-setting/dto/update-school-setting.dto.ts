import { IsString, IsOptional, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateSchoolSettingDto {
  @ApiPropertyOptional({ example: '50103456' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  npsn?: string;

  @ApiPropertyOptional({ example: 'SMP Negeri 1 Nusantara' })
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

  @ApiPropertyOptional({ example: 'Drs. Budi Santoso, M.Pd.' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  headmasterName?: string;

  @ApiPropertyOptional({ example: '196805121994032001' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  headmasterNip?: string;

  @ApiPropertyOptional({ example: 'Jl. Pendidikan No. 1' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  address?: string;

  @ApiPropertyOptional({ example: 'Sukamaju' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  village?: string;

  @ApiPropertyOptional({ example: 'Cilandak' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  district?: string;

  @ApiPropertyOptional({ example: 'Jakarta Selatan' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  city?: string;

  @ApiPropertyOptional({ example: 'DKI Jakarta' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  province?: string;

  @ApiPropertyOptional({ example: '12430' })
  @IsOptional()
  @IsString()
  @MaxLength(10)
  postalCode?: string;

  @ApiPropertyOptional({ example: '(021) 7654321' })
  @IsOptional()
  @IsString()
  @MaxLength(30)
  phone?: string;

  @ApiPropertyOptional({ example: 'tatausaha@sekolah.sch.id' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  email?: string;

  @ApiPropertyOptional({ example: 'https://sekolah.sch.id' })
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

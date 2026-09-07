import {
  IsString,
  IsNotEmpty,
  IsEmail,
  IsOptional,
  MinLength,
  MaxLength,
  Matches,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * DTO for creating a new tenant
 * Requirements: 4.1 - Validate tenant slug is unique and URL-safe
 */
export class CreateTenantDto {
  @ApiProperty({
    description: 'Name of the school/organization',
    example: 'SMA Negeri 1 Jakarta',
    minLength: 3,
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty({ message: 'Name is required' })
  @MinLength(3, { message: 'Name must be at least 3 characters' })
  @MaxLength(100, { message: 'Name must not exceed 100 characters' })
  name: string;

  @ApiProperty({
    description:
      'URL-safe slug for the tenant (lowercase letters, numbers, hyphens)',
    example: 'sman1-jakarta',
    minLength: 3,
    maxLength: 50,
  })
  @IsString()
  @IsNotEmpty({ message: 'Slug is required' })
  @MinLength(3, { message: 'Slug must be at least 3 characters' })
  @MaxLength(50, { message: 'Slug must not exceed 50 characters' })
  @Matches(/^[a-z0-9][a-z0-9-]*[a-z0-9]$|^[a-z0-9]$/, {
    message:
      'Slug must be URL-safe: lowercase letters, numbers, and hyphens only. Must start and end with a letter or number.',
  })
  slug: string;

  @ApiProperty({
    description: 'Email address for the tenant admin',
    example: 'admin@sman1jakarta.sch.id',
  })
  @IsEmail({}, { message: 'Please provide a valid email address' })
  @IsNotEmpty({ message: 'Admin email is required' })
  adminEmail: string;

  @ApiProperty({
    description: 'Full name of the tenant admin',
    example: 'Dr. Budi Santoso',
    minLength: 2,
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty({ message: 'Admin name is required' })
  @MinLength(2, { message: 'Admin name must be at least 2 characters' })
  @MaxLength(100, { message: 'Admin name must not exceed 100 characters' })
  adminName: string;

  @ApiPropertyOptional({
    description:
      'Optional password for the admin (auto-generated if not provided)',
    example: 'SecureP@ss123',
    minLength: 8,
  })
  @IsOptional()
  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  adminPassword?: string;

  @ApiPropertyOptional({
    description: 'Database host (defaults to environment DB_HOST)',
    example: 'localhost',
  })
  @IsOptional()
  @IsString()
  databaseHost?: string;

  @ApiPropertyOptional({
    description: 'Database port (defaults to environment DB_PORT)',
    example: 5432,
  })
  @IsOptional()
  databasePort?: number;
}

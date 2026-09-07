import {
  IsString,
  IsOptional,
  IsEmail,
  MinLength,
  MaxLength,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

/**
 * DTO for updating a tenant
 * Requirements: 4.3 - Tenant CRUD operations
 */
export class UpdateTenantDto {
  @ApiPropertyOptional({
    description: 'Updated name of the school/organization',
    example: 'SMA Negeri 1 Jakarta Pusat',
    minLength: 3,
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MinLength(3, { message: 'Name must be at least 3 characters' })
  @MaxLength(100, { message: 'Name must not exceed 100 characters' })
  name?: string;

  @ApiPropertyOptional({
    description: 'Updated email address for the tenant admin',
    example: 'newadmin@sman1jakarta.sch.id',
  })
  @IsOptional()
  @IsEmail({}, { message: 'Please provide a valid email address' })
  adminEmail?: string;

  @ApiPropertyOptional({
    description: 'Updated full name of the tenant admin',
    example: 'Dr. Siti Rahayu',
    minLength: 2,
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MinLength(2, { message: 'Admin name must be at least 2 characters' })
  @MaxLength(100, { message: 'Admin name must not exceed 100 characters' })
  adminName?: string;
}

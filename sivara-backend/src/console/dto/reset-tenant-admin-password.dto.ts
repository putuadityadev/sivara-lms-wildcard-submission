import { IsString, IsNotEmpty, IsOptional, MinLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ResetTenantAdminPasswordDto {
  @ApiProperty({
    description: 'UUID of the admin user in the tenant database',
    example: 'uuid-string',
  })
  @IsString()
  @IsNotEmpty({ message: 'adminUserId is required' })
  adminUserId: string;

  @ApiPropertyOptional({
    description: 'Optional new password (auto-generated if omitted)',
    example: 'NewSecureP@ss123',
    minLength: 8,
  })
  @IsOptional()
  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  newPassword?: string;
}


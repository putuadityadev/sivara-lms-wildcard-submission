import { ApiProperty } from '@nestjs/swagger';

export class SuperAdminResponseDto {
  @ApiProperty({ example: 'uuid-string' })
  id: string;

  @ApiProperty({ example: 'Super Admin' })
  fullName: string;

  @ApiProperty({ example: 'admin@sivara.id' })
  email: string;

  @ApiProperty({ example: 'SUPER_ADMIN' })
  role: string;

  @ApiProperty({ example: true })
  isActive: boolean;

  @ApiProperty({ example: '2026-01-14T00:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-01-14T00:00:00.000Z' })
  updatedAt: Date;

  constructor(partial: Partial<SuperAdminResponseDto>) {
    Object.assign(this, partial);
    this.role = 'SUPER_ADMIN';
  }
}

export class ConsoleAuthResponseDto {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ example: 'Login successful' })
  message: string;

  @ApiProperty({
    description: 'JWT access token with console-specific claims',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  access_token: string;

  @ApiProperty({
    description: 'JWT refresh token',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  refresh_token: string;

  @ApiProperty({ type: () => SuperAdminResponseDto })
  user: SuperAdminResponseDto;

  @ApiProperty({
    description: 'Access token expiry in seconds',
    example: 900,
  })
  expires_in: number;

  @ApiProperty({ example: 'Bearer' })
  token_type: string;

  @ApiProperty({
    description: 'Response generation time (ISO 8601)',
    example: '2026-01-14T00:00:00.000Z',
  })
  timestamp: string;

  constructor(
    access_token: string,
    refresh_token: string,
    user: SuperAdminResponseDto,
    expires_in: number,
  ) {
    this.success = true;
    this.message = 'Login successful';
    this.access_token = access_token;
    this.refresh_token = refresh_token;
    this.user = user;
    this.expires_in = expires_in;
    this.token_type = 'Bearer';
    this.timestamp = new Date().toISOString();
  }
}


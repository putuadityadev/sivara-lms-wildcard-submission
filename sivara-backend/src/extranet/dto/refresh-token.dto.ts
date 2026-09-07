import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RefreshTokenDto {
  @ApiProperty({
    description: 'JWT refresh token',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.refresh.payload.signature',
  })
  @IsString({ message: 'Refresh token must be a string.' })
  @IsNotEmpty({ message: 'Refresh token cannot be empty.' })
  refresh_token: string;
}

export class ExtranetRefreshTokenResponseDto {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ example: 'Token refreshed successfully' })
  message: string;

  @ApiProperty({
    description: 'New JWT access token',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.access.payload.signature',
  })
  access_token: string;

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

  constructor(access_token: string, expires_in: number = 900) {
    this.success = true;
    this.message = 'Token refreshed successfully';
    this.access_token = access_token;
    this.expires_in = expires_in;
    this.token_type = 'Bearer';
    this.timestamp = new Date().toISOString();
  }
}

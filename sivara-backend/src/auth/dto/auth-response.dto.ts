import { UserResponseDto } from '../../user/dto/user-response.dto';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AuthResponseDto {
  @ApiProperty({ example: true })
  success: boolean;
  @ApiProperty({ example: 'Login successful' })
  message: string;
  @ApiProperty({
    description: 'JWT access token',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.access.payload.signature',
  })
  access_token: string;
  @ApiProperty({
    description: 'JWT refresh token',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.refresh.payload.signature',
  })
  refresh_token: string;
  @ApiProperty({ type: () => UserResponseDto })
  user: UserResponseDto;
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
    user: UserResponseDto,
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

export class RefreshTokenResponseDto {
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

export class ValidateTokenResponseDto {
  @ApiProperty({ example: true })
  success: boolean;
  @ApiProperty({
    example: 'Token is valid',
    description:
      'Message varies depending on valid flag: valid/invalid or expired.',
  })
  message: string;
  @ApiProperty({ example: true })
  valid: boolean;
  @ApiPropertyOptional({ type: () => UserResponseDto })
  user?: UserResponseDto;
  @ApiProperty({
    description: 'Response generation time (ISO 8601)',
    example: '2026-01-14T00:00:00.000Z',
  })
  timestamp: string;

  constructor(valid: boolean, user?: UserResponseDto) {
    this.success = true;
    this.message = valid ? 'Token is valid' : 'Token is invalid or expired';
    this.valid = valid;
    this.user = user;
    this.timestamp = new Date().toISOString();
  }
}

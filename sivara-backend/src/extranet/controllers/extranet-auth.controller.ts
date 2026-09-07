import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { ExtranetAuthService } from '../services/extranet-auth.service';
import { ExtranetLoginDto } from '../dto/extranet-login.dto';
import { ExtranetAuthResponseDto } from '../dto/extranet-auth-response.dto';
import {
  RefreshTokenDto,
  ExtranetRefreshTokenResponseDto,
} from '../dto/refresh-token.dto';

/**
 * ExtranetAuthController handles authentication endpoints for super admins
 * Requirements: 5.1 - Extranet domain requires authentication with SUPER_ADMIN role
 */
@ApiTags('Extranet Authentication')
@Controller('extranet/auth')
export class ExtranetAuthController {
  constructor(private readonly extranetAuthService: ExtranetAuthService) {}

  /**
   * Login endpoint for super admins
   * Requirements: 5.1 - Extranet domain requires authentication
   */
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Super admin login',
    description:
      'Authenticates a super admin and returns JWT tokens with extranet-specific claims',
  })
  @ApiBody({ type: ExtranetLoginDto })
  @ApiResponse({
    status: 200,
    description: 'Login successful',
    type: ExtranetAuthResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid credentials',
  })
  async login(
    @Body() loginDto: ExtranetLoginDto,
  ): Promise<ExtranetAuthResponseDto> {
    return this.extranetAuthService.login(loginDto);
  }

  /**
   * Token refresh endpoint for super admins
   * Requirements: 5.1 - Extranet authentication support
   */
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Refresh access token',
    description: 'Generates a new access token using a valid refresh token',
  })
  @ApiBody({ type: RefreshTokenDto })
  @ApiResponse({
    status: 200,
    description: 'Token refreshed successfully',
    type: ExtranetRefreshTokenResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid or expired refresh token',
  })
  async refreshToken(
    @Body() refreshTokenDto: RefreshTokenDto,
  ): Promise<ExtranetRefreshTokenResponseDto> {
    return this.extranetAuthService.refreshToken(refreshTokenDto.refresh_token);
  }
}

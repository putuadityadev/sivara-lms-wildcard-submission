import {
  Controller,
  Post,
  Get,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { ConsoleAuthService } from '../services/console-auth.service';
import { ConsoleLoginDto } from '../dto/console-login.dto';
import {
  ConsoleAuthResponseDto,
  SuperAdminResponseDto,
} from '../dto/console-auth-response.dto';
import {
  RefreshTokenDto,
  ConsoleRefreshTokenResponseDto,
} from '../dto/refresh-token.dto';
import { ConsoleGuard } from '../guards/console.guard';
import { CurrentSuperAdmin } from '../decorators/current-super-admin.decorator';

@ApiTags('Console Authentication')
@Controller('api/console/auth')
export class ConsoleAuthController {
  constructor(private readonly consoleAuthService: ConsoleAuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Super admin login',
    description:
      'Authenticates a super admin and returns JWT tokens with console-specific claims',
  })
  @ApiBody({ type: ConsoleLoginDto })
  @ApiResponse({
    status: 200,
    description: 'Login successful',
    type: ConsoleAuthResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid credentials',
  })
  async login(
    @Body() loginDto: ConsoleLoginDto,
  ): Promise<ConsoleAuthResponseDto> {
    return this.consoleAuthService.login(loginDto);
  }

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
    type: ConsoleRefreshTokenResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid or expired refresh token',
  })
  async refreshToken(
    @Body() refreshTokenDto: RefreshTokenDto,
  ): Promise<ConsoleRefreshTokenResponseDto> {
    return this.consoleAuthService.refreshToken(refreshTokenDto.refresh_token);
  }

  @Get('me')
  @UseGuards(ConsoleGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get current super admin profile',
  })
  @ApiResponse({
    status: 200,
    description: 'Current profile retrieved successfully',
  })
  async getProfile(@CurrentSuperAdmin() user: any) {
    return {
      success: true,
      data: {
        id: user.sub,
        email: user.email,
        role: user.role,
      },
    };
  }
}

// Alias for transition
export const ExtranetAuthController = ConsoleAuthController;


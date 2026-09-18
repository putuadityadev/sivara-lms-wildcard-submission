import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Request,
  UseGuards,
  ValidationPipe,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import type { Request as ExpressRequest } from 'express';
import { AuthService } from './auth.service';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { LoginDto } from './dto/login.dto';
import {
  AuthResponseDto,
  RefreshTokenResponseDto,
  ValidateTokenResponseDto,
} from './dto/auth-response.dto';
import { SuccessResponseDto } from '../common/dto/base-response.dto';
import { UserResponseDto } from '../user/dto/user-response.dto';
import { plainToClass } from 'class-transformer';
import { TenantContext } from '../multi-tenant/decorators/tenant-context.decorator';
import type {
  ITenantContext,
  RequestTenantContext,
} from '../multi-tenant/interfaces/tenant-context.interface';
import { isTenantContext } from '../multi-tenant/interfaces/tenant-context.interface';
import { TenantGuard } from '../multi-tenant/guards/tenant.guard';
import { TenantUserService } from '../user/tenant-user.service';

type AuthenticatedRequest = ExpressRequest & { user: UserResponseDto };

/**
 * Multi-tenant authentication controller
 *
 * Handles login, token refresh, and user authentication validation.
 * Supports both tenant-scoped and extranet (central DB) authentication.
 *
 * This controller enforces tenant context validation via TenantGuard.
 * The guard allows extranet requests to pass, so both tenant and extranet
 * authentication endpoints work correctly.
 *
 * Requirements: 7.1 - Apply TenantGuard to tenant-scoped controllers
 */
@ApiTags('Auth')
@Controller('auth')
@UseGuards(TenantGuard) // Requirement 7.1: Enforce tenant context validation (allows extranet)
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly tenantUserService: TenantUserService,
  ) {}

  @UseGuards(LocalAuthGuard)
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiConsumes('application/json')
  @ApiOperation({
    summary: 'Login',
    description:
      'Validates user credentials and returns access/refresh tokens.',
  })
  @ApiBody({
    type: LoginDto,
    examples: {
      valid: {
        summary: 'Valid credentials',
        value: {
          email: 'principal@school.edu',
          password: 'P@ssw0rd123!',
        },
      },
    },
  })
  @ApiOkResponse({
    description: 'Login successful',
    type: AuthResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Validation error (missing/invalid fields)',
    schema: {
      example: {
        message: ['Email cannot be empty.'],
        error: 'Bad Request',
        statusCode: 400,
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Invalid email or password',
    schema: {
      example: {
        message: 'Invalid email or password',
        error: 'Unauthorized',
        statusCode: 401,
      },
    },
  })
  login(
    @Body(ValidationPipe) loginDto: LoginDto,
    @TenantContext() tenantContext: RequestTenantContext,
  ): Promise<AuthResponseDto> {
    // Pass tenant context to auth service for multi-tenant JWT generation
    // Requirements: 6.1, 6.2 - Authenticate against tenant's database and include tenant identifier in JWT
    const context = isTenantContext(tenantContext) ? tenantContext : undefined;
    return this.authService.login(loginDto, context);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiConsumes('application/json')
  @ApiOperation({
    summary: 'Refresh access token',
    description:
      'Exchanges a refresh token for a new access token. Refresh token is a JWT signed with the same secret.',
  })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['refresh_token'],
      example: {
        refresh_token:
          'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.refresh.payload.signature',
      },
      properties: {
        refresh_token: {
          type: 'string',
          description: 'Refresh token (JWT)',
          example:
            'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.refresh.payload.signature',
        },
      },
    },
  })
  @ApiOkResponse({
    description: 'Token refreshed successfully',
    type: RefreshTokenResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'refresh_token is required',
    schema: {
      example: {
        message: 'Refresh token is required',
        error: 'Bad Request',
        statusCode: 400,
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Invalid refresh token or user not found',
    schema: {
      examples: {
        invalidRefreshToken: {
          summary: 'Invalid refresh token',
          value: {
            message: 'Invalid refresh token',
            error: 'Unauthorized',
            statusCode: 401,
          },
        },
        userNotFound: {
          summary: 'User referenced by token not found',
          value: {
            message: 'User not found',
            error: 'Unauthorized',
            statusCode: 401,
          },
        },
      },
    },
  })
  async refreshToken(
    @Body('refresh_token') refreshToken: string,
    @TenantContext() tenantContext: RequestTenantContext,
  ): Promise<RefreshTokenResponseDto> {
    if (!refreshToken) {
      throw new BadRequestException('Refresh token is required');
    }
    // Pass tenant context for cross-tenant token validation
    // Requirements: 6.3, 6.4 - Verify token's tenant claim matches request domain
    const context = isTenantContext(tenantContext) ? tenantContext : undefined;
    const result = await this.authService.refreshToken(refreshToken, context);
    return new RefreshTokenResponseDto(result.access_token);
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Get profile',
    description:
      'Returns the authenticated user profile based on the access token.',
  })
  @ApiOkResponse({
    description: 'Profile retrieved successfully',
    schema: {
      example: {
        success: true,
        message: 'Profile retrieved successfully',
        data: {
          id: 'uuid-string',
          fullName: 'Dr. Siti Nurhaliza',
          email: 'principal@school.edu',
          role: 'PRINCIPAL',
          IDNumber: 'ID-12345',
          createdAt: '2026-01-14T00:00:00.000Z',
          updatedAt: '2026-01-14T00:00:00.000Z',
        },
        timestamp: '2026-01-14T00:00:00.000Z',
        statusCode: 200,
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Missing/invalid/expired token, or user validation failed',
    schema: {
      examples: {
        invalidOrExpired: {
          summary: 'Invalid or expired token',
          value: {
            message: 'Invalid or expired token',
            error: 'Unauthorized',
            statusCode: 401,
          },
        },
        userNotFound: {
          summary: 'User not found',
          value: {
            message: 'User not found!',
            error: 'Unauthorized',
            statusCode: 401,
          },
        },
        emailMismatch: {
          summary: 'Token email does not match user email',
          value: {
            message: 'Your Email is not register yet!',
            error: 'Unauthorized',
            statusCode: 401,
          },
        },
      },
    },
  })
  getProfile(
    @Request() req: AuthenticatedRequest,
  ): SuccessResponseDto<UserResponseDto> {
    const user = plainToClass(UserResponseDto, req.user, {
      excludeExtraneousValues: false,
    });
    return new SuccessResponseDto('Profile retrieved successfully', user);
  }

  @Post('validate')
  @HttpCode(HttpStatus.OK)
  @ApiConsumes('application/json')
  @ApiOperation({
    summary: 'Validate token',
    description:
      'Validates a JWT token and returns a boolean flag. Always responds with HTTP 200 when token is provided.',
  })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['token'],
      example: {
        token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.access.payload.signature',
      },
      properties: {
        token: {
          type: 'string',
          description: 'JWT token to validate',
          example:
            'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.access.payload.signature',
        },
      },
    },
  })
  @ApiOkResponse({
    description: 'Token validation result',
    type: ValidateTokenResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'token is required',
    schema: {
      example: {
        message: 'Token is required',
        error: 'Bad Request',
        statusCode: 400,
      },
    },
  })
  async validateToken(
    @Body('token') token: string,
    @TenantContext() tenantContext: RequestTenantContext,
  ): Promise<ValidateTokenResponseDto> {
    if (!token) {
      throw new BadRequestException('Token is required');
    }

    try {
      // Pass tenant context for cross-tenant token validation
      // Requirements: 6.3, 6.4 - Verify token's tenant claim matches request domain
      const context = isTenantContext(tenantContext) ? tenantContext : undefined;
      const user = await this.authService.validateToken(token, context);
      const userResponse = plainToClass(UserResponseDto, user, {
        excludeExtraneousValues: false,
      });
      return new ValidateTokenResponseDto(true, userResponse);
    } catch {
      return new ValidateTokenResponseDto(false);
    }
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Logout',
    description:
      'No server-side token revocation is performed. This endpoint returns the authenticated email for confirmation.',
  })
  @ApiOkResponse({
    description: 'Logged out successfully',
    schema: {
      example: {
        success: true,
        message: 'Logged out successfully',
        data: { email: 'principal@school.edu' },
        timestamp: '2026-01-14T00:00:00.000Z',
        statusCode: 200,
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Missing/invalid/expired token',
    schema: {
      example: {
        message: 'Invalid or expired token',
        error: 'Unauthorized',
        statusCode: 401,
      },
    },
  })
  logout(
    @Request() req: AuthenticatedRequest,
  ): SuccessResponseDto<{ email: string }> {
    return new SuccessResponseDto('Logged out successfully', {
      email: req.user.email,
    });
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Get current user',
    description:
      'Returns the authenticated user details along with profile based on the access token.',
  })
  async getCurrentUser(
    @Request() req: AuthenticatedRequest,
  ): Promise<SuccessResponseDto<UserResponseDto>> {
    const requestTenantContext = req.tenantContext;
    let userResponse: UserResponseDto;

    if (isTenantContext(requestTenantContext)) {
      try {
        userResponse = await this.tenantUserService.findOneWithProfile(
          req.user.id,
        );
      } catch {
        userResponse = plainToClass(UserResponseDto, req.user, {
          excludeExtraneousValues: false,
        });
      }
    } else {
      userResponse = plainToClass(UserResponseDto, req.user, {
        excludeExtraneousValues: false,
      });
    }

    return new SuccessResponseDto(
      'User authenticated successfully',
      userResponse,
    );
  }
}

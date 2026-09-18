import {
  Injectable,
  UnauthorizedException,
  Scope,
  Inject,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user.service';
import { TenantUserService } from '../user/tenant-user.service';
import { LoginDto } from './dto/login.dto';
import { AuthResponseDto } from './dto/auth-response.dto';
import { UserResponseDto } from '../user/dto/user-response.dto';
import { User } from '../user/entities/user.entity';
import { plainToClass } from 'class-transformer';
import { ITenantContext } from '../multi-tenant/interfaces/tenant-context.interface';
import { REQUEST } from '@nestjs/core';
import type { Request } from 'express';

/**
 * JWT Payload interface with tenant support
 * Requirements: 6.1, 6.2 - Include tenant identifier in JWT token payload
 */
export interface JwtPayload {
  sub: string;
  email: string;
  role: string;
  tenantId?: string;
  tenantSlug?: string;
  iat?: number;
  exp?: number;
}

@Injectable({ scope: Scope.REQUEST })
export class AuthService {
  constructor(
    private userService: UserService,
    private jwtService: JwtService,
    private tenantUserService: TenantUserService,
    @Inject(REQUEST) private readonly request: Request,
  ) {}

  async validateUser(
    email: string,
    password: string,
  ): Promise<Omit<User, 'password'> | null> {
    // Determine which user service to use based on tenant context
    const tenantContext = this.request.tenantContext;
    const isConsoleContext = (tenantContext as any)?.isConsole || tenantContext?.isExtranet;
    const currentUserService = isConsoleContext
      ? this.userService
      : this.tenantUserService;

    const user = await currentUserService.findByEmail(email);

    if (!user) {
      return null;
    }

    const isPasswordValid = await currentUserService.validatePassword(
      password,
      user.password,
    );

    if (!isPasswordValid) {
      return null;
    }

    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword as Omit<User, 'password'>;
  }

  /**
   * Login with tenant context support
   * Requirements: 6.1, 6.2 - Authenticate against tenant's database and include tenant identifier in JWT
   *
   * @param loginDto - Login credentials
   * @param tenantContext - Optional tenant context for multi-tenant authentication
   * @returns Authentication response with tokens
   */
  async login(
    loginDto: LoginDto,
    tenantContext?: ITenantContext,
  ): Promise<AuthResponseDto> {
    const { email, password } = loginDto;

    const user = await this.validateUser(email, password);
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Build JWT payload with tenant information if available
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    // Include tenant identifier in JWT payload for multi-tenant support
    // Requirements: 6.2 - Include tenant identifier in JWT token payload
    if (tenantContext && !(tenantContext as any).isConsole && !tenantContext.isExtranet) {
      payload.tenantId = tenantContext.tenantId;
      payload.tenantSlug = tenantContext.slug;
    }

    const accessToken = this.jwtService.sign(payload, {
      expiresIn: '8h',
    });

    const refreshToken = this.jwtService.sign(payload, {
      expiresIn: '7d',
    });

    const expiresIn = 8 * 3600;
    const userResponse = plainToClass(UserResponseDto, user, {
      excludeExtraneousValues: false,
    });

    return new AuthResponseDto(
      accessToken,
      refreshToken,
      userResponse,
      expiresIn,
    );
  }

  /**
   * Refresh token with tenant context support
   * Requirements: 6.2 - Maintain tenant identifier in refreshed tokens
   *
   * @param refreshToken - The refresh token
   * @param tenantContext - Optional tenant context for validation
   * @returns New access token
   */
  async refreshToken(
    refreshToken: string,
    tenantContext?: ITenantContext,
  ): Promise<{ access_token: string }> {
    try {
      const payload = this.jwtService.verify<JwtPayload>(refreshToken);

      // Validate tenant claim matches request domain if tenant context is provided
      // Requirements: 6.3, 6.4 - Verify token's tenant claim matches request domain
      if (tenantContext && !(tenantContext as any).isConsole && !tenantContext.isExtranet) {
        if (payload.tenantId && payload.tenantId !== tenantContext.tenantId) {
          throw new UnauthorizedException('Token not valid for this tenant');
        }
        if (payload.tenantSlug && payload.tenantSlug !== tenantContext.slug) {
          throw new UnauthorizedException('Token not valid for this tenant');
        }
      }

      // Determine which user service to use
      const requestTenantContext = this.request.tenantContext;
      const isReqConsole = (requestTenantContext as any)?.isConsole || requestTenantContext?.isExtranet;
      const currentUserService = isReqConsole
        ? this.userService
        : this.tenantUserService;

      const user = await currentUserService.findByEmail(payload.email);
      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      // Build new payload with tenant information
      const newPayload: JwtPayload = {
        sub: user.id,
        email: user.email,
        role: user.role,
      };

      // Preserve tenant information in refreshed token
      if (tenantContext && !(tenantContext as any).isConsole && !tenantContext.isExtranet) {
        newPayload.tenantId = tenantContext.tenantId;
        newPayload.tenantSlug = tenantContext.slug;
      }

      const accessToken = this.jwtService.sign(newPayload, {
        expiresIn: '8h',
      });

      return { access_token: accessToken };
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  /**
   * Validate token with tenant context support
   * Requirements: 6.3, 6.4 - Verify token's tenant claim matches request domain
   *
   * @param token - The JWT token to validate
   * @param tenantContext - Optional tenant context for validation
   * @returns User without password
   */
  async validateToken(
    token: string,
    tenantContext?: ITenantContext,
  ): Promise<Omit<User, 'password'>> {
    try {
      const payload = this.jwtService.verify<JwtPayload>(token);

      // Validate tenant claim matches request domain if tenant context is provided
      // Requirements: 6.3, 6.4 - Reject cross-tenant tokens
      if (tenantContext && !(tenantContext as any).isConsole && !tenantContext.isExtranet) {
        if (payload.tenantId && payload.tenantId !== tenantContext.tenantId) {
          throw new UnauthorizedException('Token not valid for this tenant');
        }
        if (payload.tenantSlug && payload.tenantSlug !== tenantContext.slug) {
          throw new UnauthorizedException('Token not valid for this tenant');
        }
      }

      // Determine which user service to use
      const requestTenantContext = this.request.tenantContext;
      const isReqConsole = (requestTenantContext as any)?.isConsole || requestTenantContext?.isExtranet;
      const currentUserService = isReqConsole
        ? this.userService
        : this.tenantUserService;

      const user = await currentUserService.findByEmail(payload.email);

      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      const { password: _, ...userWithoutPassword } = user;
      return userWithoutPassword as Omit<User, 'password'>;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException('Invalid token');
    }
  }
}

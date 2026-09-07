import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { SuperAdmin } from '../entities/super-admin.entity';
import { ExtranetLoginDto } from '../dto/extranet-login.dto';
import {
  ExtranetAuthResponseDto,
  SuperAdminResponseDto,
} from '../dto/extranet-auth-response.dto';
import { ExtranetRefreshTokenResponseDto } from '../dto/refresh-token.dto';

/**
 * JWT payload interface for extranet tokens
 * Contains extranet-specific claims as per Requirements 5.5
 */
export interface ExtranetJwtPayload {
  sub: string;
  email: string;
  role: 'SUPER_ADMIN';
  isExtranet: true;
  iat?: number;
  exp?: number;
}

/**
 * ExtranetAuthService handles authentication for super admins
 * against the central database as per Requirements 5.2, 5.4, 5.5
 */
@Injectable()
export class ExtranetAuthService {
  constructor(
    @InjectRepository(SuperAdmin, 'central')
    private readonly superAdminRepository: Repository<SuperAdmin>,
    private readonly jwtService: JwtService,
  ) {}

  /**
   * Validates super admin credentials against the central database
   * Requirements: 5.4 - Extranet authentication SHALL validate against Central_Database only
   */
  async validateSuperAdmin(
    email: string,
    password: string,
  ): Promise<Omit<SuperAdmin, 'password'> | null> {
    const superAdmin = await this.superAdminRepository.findOne({
      where: { email },
    });

    if (!superAdmin) {
      return null;
    }

    // Check if super admin is active
    if (!superAdmin.isActive) {
      return null;
    }

    const isPasswordValid = await bcrypt.compare(password, superAdmin.password);

    if (!isPasswordValid) {
      return null;
    }

    const { password: _, ...adminWithoutPassword } = superAdmin;
    return adminWithoutPassword;
  }

  /**
   * Authenticates super admin and generates JWT tokens with extranet-specific claims
   * Requirements: 5.2 - Use same JWT-based authentication as main LMS
   * Requirements: 5.5 - Generate JWT tokens with extranet-specific claims
   */
  async login(loginDto: ExtranetLoginDto): Promise<ExtranetAuthResponseDto> {
    const { email, password } = loginDto;

    const superAdmin = await this.validateSuperAdmin(email, password);
    if (!superAdmin) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Create payload with extranet-specific claims
    const payload: ExtranetJwtPayload = {
      sub: superAdmin.id,
      email: superAdmin.email,
      role: 'SUPER_ADMIN',
      isExtranet: true,
    };

    const accessToken = this.jwtService.sign(payload, {
      expiresIn: '15m',
    });

    const refreshToken = this.jwtService.sign(payload, {
      expiresIn: '7d',
    });

    const expiresIn = 15 * 60; // 15 minutes in seconds

    const userResponse = new SuperAdminResponseDto({
      id: superAdmin.id,
      fullName: superAdmin.fullName,
      email: superAdmin.email,
      isActive: superAdmin.isActive,
      createdAt: superAdmin.createdAt,
      updatedAt: superAdmin.updatedAt,
    });

    return new ExtranetAuthResponseDto(
      accessToken,
      refreshToken,
      userResponse,
      expiresIn,
    );
  }

  /**
   * Refreshes access token using a valid refresh token
   * Requirements: 5.2 - Use same JWT-based authentication as main LMS
   */
  async refreshToken(
    refreshToken: string,
  ): Promise<ExtranetRefreshTokenResponseDto> {
    try {
      const payload = this.jwtService.verify<ExtranetJwtPayload>(refreshToken);

      // Verify this is an extranet token
      if (!payload.isExtranet || payload.role !== 'SUPER_ADMIN') {
        throw new UnauthorizedException('Invalid extranet token');
      }

      // Verify super admin still exists and is active
      const superAdmin = await this.superAdminRepository.findOne({
        where: { email: payload.email },
      });

      if (!superAdmin || !superAdmin.isActive) {
        throw new UnauthorizedException('Super admin not found or inactive');
      }

      // Generate new access token with extranet-specific claims
      const newPayload: ExtranetJwtPayload = {
        sub: superAdmin.id,
        email: superAdmin.email,
        role: 'SUPER_ADMIN',
        isExtranet: true,
      };

      const accessToken = this.jwtService.sign(newPayload, {
        expiresIn: '15m',
      });

      return new ExtranetRefreshTokenResponseDto(accessToken, 15 * 60);
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  /**
   * Validates an extranet token and returns the super admin
   */
  async validateToken(
    token: string,
  ): Promise<Omit<SuperAdmin, 'password'> | null> {
    try {
      const payload = this.jwtService.verify<ExtranetJwtPayload>(token);

      // Verify this is an extranet token
      if (!payload.isExtranet || payload.role !== 'SUPER_ADMIN') {
        return null;
      }

      const superAdmin = await this.superAdminRepository.findOne({
        where: { email: payload.email },
      });

      if (!superAdmin || !superAdmin.isActive) {
        return null;
      }

      const { password: _, ...adminWithoutPassword } = superAdmin;
      return adminWithoutPassword;
    } catch {
      return null;
    }
  }
}

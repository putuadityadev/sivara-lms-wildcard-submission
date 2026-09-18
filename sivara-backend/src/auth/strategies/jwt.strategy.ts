import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UserService } from '../../user/user.service';
import type { Request } from 'express';
import { JwtPayload } from '../auth.service';

/**
 * JWT Strategy with tenant validation support
 *
 * Migration Status: ✅ COMPLETED - Phase 1 (Security Lockdown)
 * Migration Date: 2024-01-17
 * Updated: 2024-01-17 - Removed TenantUserService injection to avoid scope conflict
 *
 * This strategy validates JWT tokens against tenant context to prevent cross-tenant access.
 * Requirements: 2.1, 2.2, 2.3, 2.4 - JWT tenant validation and security logging
 *
 * Note: Uses singleton scope (default) with only singleton dependencies:
 * - Passport requires strategies to be registered once at application startup
 * - Only injects UserService (singleton) to avoid scope conflicts
 * - TenantUserService will be resolved dynamically in AuthService
 * - Request context is accessible via passReqToCallback: true
 * - Tenant validation happens in validate() method which receives request
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  private readonly logger = new Logger(JwtStrategy.name);

  constructor(private readonly userService: UserService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'your-secret-key-here',
      // Pass request to validate callback for tenant context access
      passReqToCallback: true,
    });

    this.logger.log('JwtStrategy initialized successfully');
    this.logger.debug(`UserService injected: ${!!userService}`);
  }

  /**
   * Validate JWT payload with tenant context
   *
   * Requirements:
   * - 2.1: Extract tenantId claim from token
   * - 2.2: Reject tokens when tenantId doesn't match request context
   * - 2.3: Skip validation for extranet requests
   * - 2.4: Log cross-tenant token rejection attempts
   *
   * Note: This method only validates the JWT token structure and tenant claims.
   * User lookup is delegated to the controller/service layer where TenantUserService
   * can be properly resolved in request scope.
   *
   * @param req - Express request with tenant context
   * @param payload - JWT payload with tenant claims
   * @returns JWT payload if validation succeeds
   * @throws UnauthorizedException if tenant validation fails
   */
  async validate(req: Request, payload: JwtPayload) {
    this.logger.debug(
      `[validate] Called with userId: ${payload.sub}, email: ${payload.email}`,
    );

    const { sub: userId, email, tenantId, tenantSlug } = payload;
    const tenantContext = req.tenantContext;

    this.logger.debug(
      `[validate] Tenant context: ${JSON.stringify({
        isConsole: (tenantContext as any)?.isConsole,
        tenantId: tenantContext?.tenantId,
        slug: tenantContext?.slug,
      })}`,
    );
    this.logger.debug(
      `[validate] Token claims: ${JSON.stringify({ tenantId, tenantSlug })}`,
    );

    // Skip tenant validation for console requests
    if ((tenantContext as any)?.isConsole || tenantContext?.isExtranet) {
      this.logger.debug(`[Console] JWT validation for user ${userId}`);

      // For console, validate user exists in central database
      const user = await this.userService.findOne(userId);
      if (!user) {
        this.logger.error(`[Console] User not found: ${userId}`);
        throw new UnauthorizedException('User not found!');
      }

      if (user.email !== email) {
        this.logger.error(`[Console] Email mismatch for user ${userId}`);
        throw new UnauthorizedException('Your Email is not register yet!');
      }

      const { password, ...userWithoutPassword } = user;
      this.logger.debug(`[Console] Validation successful for user ${userId}`);
      return userWithoutPassword;
    }

    // Requirement 2.1: Extract and validate tenantId from token
    // Requirement 2.2: Reject tokens when tenantId doesn't match
    if (tenantContext && !(tenantContext as any)?.isConsole && !tenantContext.isExtranet) {
      // Token must have tenant claims for tenant requests
      if (!tenantId) {
        this.logger.warn(
          `[Security] JWT token missing tenantId claim for tenant request. ` +
            `User: ${userId}, Tenant: ${tenantContext.slug}`,
        );
        throw new UnauthorizedException('Token not valid for this tenant');
      }

      // Validate tenantId matches request context
      if (tenantId !== tenantContext.tenantId) {
        // Requirement 2.4: Log cross-tenant access attempts
        this.logger.error(
          `[Security Alert] Cross-tenant token usage detected! ` +
            `Token tenantId: ${tenantId}, Request tenant: ${tenantContext.slug} (${tenantContext.tenantId}), ` +
            `User: ${userId}, Path: ${req.path}`,
        );
        throw new UnauthorizedException(
          `Token not valid for this tenant: ${tenantContext.slug}`,
        );
      }

      // Additional validation: check tenant slug if present
      if (tenantSlug && tenantSlug !== tenantContext.slug) {
        this.logger.error(
          `[Security Alert] Cross-tenant token usage detected (slug mismatch)! ` +
            `Token slug: ${tenantSlug}, Request slug: ${tenantContext.slug}, ` +
            `User: ${userId}, Path: ${req.path}`,
        );
        throw new UnauthorizedException(
          `Token not valid for this tenant: ${tenantContext.slug}`,
        );
      }

      this.logger.debug(
        `[Tenant: ${tenantContext.slug}] JWT tenant validation successful for user ${userId}`,
      );
    }

    // Return payload with validated tenant context
    // User will be attached to request by Passport and can be used in controllers
    this.logger.debug(
      `[validate] Token validation successful, returning payload`,
    );
    return {
      id: userId,
      email: email,
      role: payload.role,
      tenantId: tenantId,
      tenantSlug: tenantSlug,
    };
  }
}

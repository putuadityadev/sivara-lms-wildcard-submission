import { UnauthorizedException } from '@nestjs/common';

/**
 * CrossTenantAccessException
 *
 * Thrown when a JWT token's tenantId does not match the request's tenant context.
 * This is a critical security violation indicating an attempt to access
 * one tenant's data using another tenant's credentials.
 *
 * Requirements: 2.4, 7.4
 * - Extends UnauthorizedException (HTTP 401)
 * - Includes tenant slug and token details in error message
 * - Logged as security alert for monitoring
 */
export class CrossTenantAccessException extends UnauthorizedException {
  constructor(
    public readonly requestTenantSlug: string,
    public readonly tokenTenantId: string,
    public readonly userId?: string,
  ) {
    const message = `Token not valid for this tenant: ${requestTenantSlug}`;
    const details = userId
      ? ` (User: ${userId}, Token Tenant: ${tokenTenantId})`
      : ` (Token Tenant: ${tokenTenantId})`;

    super({
      statusCode: 401,
      errorCode: 'CROSS_TENANT_ACCESS_DENIED',
      message: message + details,
      timestamp: new Date().toISOString(),
    });

    this.name = 'CrossTenantAccessException';
  }
}

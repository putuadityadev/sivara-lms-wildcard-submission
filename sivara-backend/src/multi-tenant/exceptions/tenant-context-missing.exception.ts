import { HttpException, HttpStatus } from '@nestjs/common';

/**
 * TenantContextMissingException
 *
 * Thrown when a request to a tenant-scoped endpoint lacks tenant context.
 * This typically occurs when:
 * - TenantMiddleware failed to extract tenant information
 * - Request is made to a tenant endpoint without proper domain/headers
 * - Tenant context was not properly propagated through the request chain
 *
 * Requirements: 7.4
 * - HTTP Status: 400 Bad Request
 * - Includes tenant context details in error message
 */
export class TenantContextMissingException extends HttpException {
  constructor(
    public readonly requestPath?: string,
    public readonly requestMethod?: string,
  ) {
    const message = 'Tenant context is required for this endpoint';
    const details =
      requestPath && requestMethod ? ` (${requestMethod} ${requestPath})` : '';

    super(
      {
        statusCode: HttpStatus.BAD_REQUEST,
        errorCode: 'TENANT_CONTEXT_MISSING',
        message: message + details,
        timestamp: new Date().toISOString(),
      },
      HttpStatus.BAD_REQUEST,
    );

    this.name = 'TenantContextMissingException';
  }
}

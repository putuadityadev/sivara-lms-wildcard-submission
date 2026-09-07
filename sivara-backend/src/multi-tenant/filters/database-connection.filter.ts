import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpStatus,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { Response } from 'express';

/**
 * Custom error class for database connection failures
 *
 * Requirements: 9.2, 9.3
 * - Includes tenant slug and error details
 * - Provides logging for connection failures
 * - Maintains original error for debugging
 */
export class DatabaseConnectionException extends Error {
  constructor(
    public readonly tenantSlug: string,
    public readonly originalError: Error,
    message?: string,
  ) {
    super(message || `Database connection failed for tenant: ${tenantSlug}`);
    this.name = 'DatabaseConnectionException';

    // Log connection failure immediately
    const logger = new Logger('DatabaseConnectionException');
    logger.error(`Database connection failed for tenant: ${tenantSlug}`, {
      tenantSlug,
      errorName: originalError.name,
      errorMessage: originalError.message,
      stack: originalError.stack,
    });
  }
}

/**
 * Custom error class for database connection timeout
 */
export class DatabaseConnectionTimeoutException extends DatabaseConnectionException {
  constructor(tenantSlug: string, timeoutMs: number) {
    super(
      tenantSlug,
      new Error(`Connection timeout after ${timeoutMs}ms`),
      `Database connection timeout for tenant: ${tenantSlug}`,
    );
    this.name = 'DatabaseConnectionTimeoutException';
  }
}

/**
 * Custom error class for database authentication failure
 */
export class DatabaseAuthenticationException extends DatabaseConnectionException {
  constructor(tenantSlug: string, originalError: Error) {
    super(
      tenantSlug,
      originalError,
      `Database authentication failed for tenant: ${tenantSlug}`,
    );
    this.name = 'DatabaseAuthenticationException';
  }
}

/**
 * DatabaseConnectionExceptionFilter
 * Catches database connection errors and returns appropriate HTTP responses
 *
 * Requirements: 7.4, 7.5
 * - Returns 503 Service Unavailable for connection failures
 * - Provides meaningful error messages without exposing sensitive details
 */
@Catch(DatabaseConnectionException, ServiceUnavailableException)
export class DatabaseConnectionExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(DatabaseConnectionExceptionFilter.name);

  catch(
    exception: DatabaseConnectionException | ServiceUnavailableException,
    host: ArgumentsHost,
  ): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let statusCode = HttpStatus.SERVICE_UNAVAILABLE;
    let errorCode = 'DB_CONNECTION_FAILED';
    let message =
      'Database service is temporarily unavailable. Please try again later.';

    if (exception instanceof DatabaseConnectionTimeoutException) {
      errorCode = 'DB_CONNECTION_TIMEOUT';
      message = 'Database connection timeout. Please try again later.';
      this.logger.error(
        `Database connection timeout for tenant: ${exception.tenantSlug}`,
        exception.stack,
      );
    } else if (exception instanceof DatabaseAuthenticationException) {
      errorCode = 'DB_AUTH_FAILED';
      message = 'Database authentication failed. Please contact support.';
      statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
      this.logger.error(
        `Database authentication failed for tenant: ${exception.tenantSlug}`,
        exception.stack,
      );
    } else if (exception instanceof DatabaseConnectionException) {
      errorCode = 'DB_CONNECTION_REFUSED';
      message = 'Unable to connect to database. Please try again later.';
      this.logger.error(
        `Database connection failed for tenant: ${exception.tenantSlug}`,
        exception.stack,
      );
    } else if (exception instanceof ServiceUnavailableException) {
      // Handle NestJS ServiceUnavailableException
      message = exception.message || message;
      this.logger.error(`Service unavailable: ${message}`, exception.stack);
    }

    response.status(statusCode).json({
      statusCode,
      errorCode,
      message,
      timestamp: new Date().toISOString(),
    });
  }
}

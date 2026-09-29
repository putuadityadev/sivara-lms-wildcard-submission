import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ITenantContext } from '../interfaces/tenant-context.interface';

/**
 * TenantAwareExceptionFilter
 *
 * Global exception filter that adds tenant context to all error responses.
 * This ensures that all errors include tenant information for debugging
 * and monitoring purposes.
 *
 * Requirements: 9.2, 12.1, 12.2
 * - Extracts tenant context from request
 * - Includes tenant info in all error responses
 * - Logs errors with tenant context
 * - Handles both HTTP and non-HTTP exceptions
 */
@Catch()
export class TenantAwareExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(TenantAwareExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();

    // Extract tenant context from request
    const tenantContext = request['tenantContext'] as
      | ITenantContext
      | undefined;
    const tenantInfo = this.getTenantInfo(tenantContext);

    // Determine status code and error details
    const { statusCode, errorResponse } = this.getErrorDetails(exception);

    // Log error with tenant context
    this.logError(exception, request, tenantInfo);

    // Build response with tenant context
    const errorResponseWithTenant = {
      ...errorResponse,
      tenant: tenantInfo,
      path: request.url,
      method: request.method,
      timestamp: new Date().toISOString(),
    };

    response.status(statusCode).json(errorResponseWithTenant);
  }

  /**
   * Extract tenant information from context
   */
  private getTenantInfo(tenantContext?: ITenantContext): string {
    if (!tenantContext) {
      return 'unknown';
    }

    if (tenantContext.isConsole || tenantContext.isExtranet) {
      return 'console';
    }

    return tenantContext.slug || 'unknown';
  }

  /**
   * Get error details from exception
   */
  private getErrorDetails(exception: unknown): {
    statusCode: number;
    errorResponse: any;
  } {
    if (exception instanceof HttpException) {
      const statusCode = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      // Handle both string and object responses
      const errorResponse =
        typeof exceptionResponse === 'string'
          ? {
              statusCode,
              message: exceptionResponse,
              error: exception.name,
            }
          : exceptionResponse;

      return { statusCode, errorResponse };
    }

    // Handle non-HTTP exceptions
    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let message =
      'Terjadi kendala pada server saat memproses data. Silakan coba beberapa saat lagi.';
    let error = 'Internal Server Error';

    if (exception instanceof Error) {
      const errName = exception.name || '';
      const rawMsg = exception.message || '';
      const errCode = (exception as any).code || '';

      if (
        errCode === '23505' ||
        rawMsg.includes('duplicate key') ||
        rawMsg.includes('UNIQUE constraint')
      ) {
        statusCode = HttpStatus.CONFLICT;
        error = 'Conflict';
        if (rawMsg.toLowerCase().includes('email')) {
          message = 'Alamat email tersebut sudah terdaftar di sistem sekolah.';
        } else if (
          rawMsg.toLowerCase().includes('id_number') ||
          rawMsg.toLowerCase().includes('nip') ||
          rawMsg.toLowerCase().includes('nis')
        ) {
          message =
            'Nomor identitas (NIP/NIS) tersebut sudah terdaftar di sistem sekolah.';
        } else {
          message =
            'Data dengan informasi identitas tersebut sudah terdaftar di sistem.';
        }
      } else if (
        errCode === '23503' ||
        rawMsg.includes('foreign key constraint') ||
        rawMsg.includes('FOREIGN KEY constraint')
      ) {
        statusCode = HttpStatus.BAD_REQUEST;
        error = 'Bad Request';
        message =
          'Operasi tidak dapat diselesaikan karena data masih terhubung dengan data lain.';
      } else if (
        errName === 'EntityNotFoundError' ||
        rawMsg.includes('Could not find any entity of type')
      ) {
        statusCode = HttpStatus.NOT_FOUND;
        error = 'Not Found';
        message = 'Data yang diminta tidak ditemukan di sistem.';
      } else {
        statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
        error = 'Internal Server Error';
        message =
          'Terjadi kendala pada sistem server saat memproses data. Silakan hubungi administrator atau coba beberapa saat lagi.';
      }
    }

    const errorResponse = {
      statusCode,
      message,
      error,
    };

    return { statusCode, errorResponse };
  }

  /**
   * Log error with tenant context
   */
  private logError(
    exception: unknown,
    request: Request,
    tenantInfo: string,
  ): void {
    const errorMessage =
      exception instanceof Error ? exception.message : 'Unknown error';

    const errorName = exception instanceof Error ? exception.name : 'Error';

    const logContext = {
      tenant: tenantInfo,
      method: request.method,
      path: request.url,
      errorName,
      errorMessage,
      userId: (request['user'] as any)?.id,
    };

    // Log with appropriate level based on status code
    if (exception instanceof HttpException) {
      const statusCode = exception.getStatus();

      if (statusCode >= 500) {
        this.logger.error(
          `[Tenant: ${tenantInfo}] ${errorName}: ${errorMessage}`,
          exception instanceof Error ? exception.stack : undefined,
          logContext,
        );
      } else if (statusCode >= 400) {
        this.logger.warn(
          `[Tenant: ${tenantInfo}] ${errorName}: ${errorMessage}`,
          logContext,
        );
      }
    } else {
      // Non-HTTP exceptions are always errors
      this.logger.error(
        `[Tenant: ${tenantInfo}] ${errorName}: ${errorMessage}`,
        exception instanceof Error ? exception.stack : undefined,
        logContext,
      );
    }
  }
}

import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

/**
 * GlobalExceptionFilter
 *
 * Catches all unhandled exceptions and returns a standard error envelope:
 * { success: false, message, error, statusCode, timestamp, path }
 *
 * Handles both HttpException (known errors) and unknown errors (500).
 */
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] =
      'Terjadi kendala pada server saat memproses data. Silakan coba beberapa saat lagi.';
    let error = 'Internal Server Error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (typeof exceptionResponse === 'object') {
        const resp = exceptionResponse as any;
        message = resp.message || exception.message;
        error = resp.error || HttpStatus[status] || 'Error';
      }

      // Humanize generic HTTP exception messages
      if (status === HttpStatus.NOT_FOUND && message === 'Not Found') {
        message = 'Halaman atau data yang diminta tidak ditemukan.';
      } else if (
        status === HttpStatus.FORBIDDEN &&
        (message === 'Forbidden' || message === 'Forbidden resource')
      ) {
        message = 'Anda tidak memiliki hak akses untuk tindakan ini.';
      } else if (
        status === HttpStatus.UNAUTHORIZED &&
        message === 'Unauthorized'
      ) {
        message = 'Sesi autentikasi tidak valid atau telah berakhir.';
      }
    } else if (exception instanceof Error) {
      const errName = exception.name || '';
      const rawMsg = exception.message || '';
      const errCode = (exception as any).code || '';

      // Log full internal error stack for server diagnostics
      this.logger.error(
        `Unhandled server error [${errName}]: ${rawMsg}`,
        exception.stack,
      );

      // 1. Unique constraint violation (Postgres 23505 or SQLite UNIQUE)
      if (
        errCode === '23505' ||
        rawMsg.includes('duplicate key') ||
        rawMsg.includes('UNIQUE constraint')
      ) {
        status = HttpStatus.CONFLICT;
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
      }
      // 2. Foreign key violation (Postgres 23503)
      else if (
        errCode === '23503' ||
        rawMsg.includes('foreign key constraint') ||
        rawMsg.includes('FOREIGN KEY constraint')
      ) {
        status = HttpStatus.BAD_REQUEST;
        error = 'Bad Request';
        message =
          'Operasi tidak dapat diselesaikan karena data masih terhubung dengan data lain.';
      }
      // 3. TypeORM Entity Not Found
      else if (
        errName === 'EntityNotFoundError' ||
        rawMsg.includes('Could not find any entity of type')
      ) {
        status = HttpStatus.NOT_FOUND;
        error = 'Not Found';
        message = 'Data yang diminta tidak ditemukan di sistem.';
      }
      // 4. Any other internal ORM / TypeORM / Syntax error
      else {
        status = HttpStatus.INTERNAL_SERVER_ERROR;
        error = 'Internal Server Error';
        // In production, NEVER leak query / property / stack info
        message =
          'Terjadi kendala pada sistem server saat memproses data. Silakan hubungi administrator atau coba beberapa saat lagi.';
      }
    }

    // Normalize message to string (ValidationPipe returns arrays)
    const normalizedMessage = Array.isArray(message) ? message[0] : message;

    response.status(status).json({
      success: false,
      message: normalizedMessage,
      errors: Array.isArray(message) ? message : undefined,
      error,
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      stack:
        process.env.NODE_ENV !== 'production'
          ? (exception as any)?.stack
          : undefined,
    });
  }
}

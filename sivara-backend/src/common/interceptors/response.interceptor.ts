import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginationMeta;
  timestamp: string;
  statusCode: number;
}

/**
 * ResponseInterceptor
 *
 * Wraps all successful responses in a standard envelope:
 * { success: true, message, data, meta?, timestamp, statusCode }
 *
 * If the controller already returns a BaseResponseDto or SuccessResponseDto
 * (i.e. has `success` and `timestamp` fields), it passes through unchanged
 * to avoid double-wrapping.
 */
@Injectable()
export class ResponseInterceptor<T>
  implements NestInterceptor<T, ApiResponse<T>>
{
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ApiResponse<T>> {
    const ctx = context.switchToHttp();
    const response = ctx.getResponse();

    return next.handle().pipe(
      map((data) => {
        // If response is already committed (e.g. streaming or sendFile)
        if (response.headersSent) {
          return data;
        }

        // Pass-through: Controller already returns a wrapped response
        // (e.g. SuccessResponseDto, BaseResponseDto, or ApiResponseDto)
        if (
          data &&
          typeof data === 'object' &&
          !Array.isArray(data) &&
          'success' in data
        ) {
          return {
            statusCode: (data as any).statusCode ?? response.statusCode,
            timestamp: (data as any).timestamp ?? new Date().toISOString(),
            ...(data as any),
          };
        }

        // If data has pagination shape { data: T[], meta: {...} }
        if (data && data.data !== undefined && data.meta) {
          return {
            success: true,
            message: 'Request successful',
            data: data.data,
            meta: data.meta,
            timestamp: new Date().toISOString(),
            statusCode: response.statusCode,
          };
        }

        return {
          success: true,
          message: 'Request successful',
          data,
          timestamp: new Date().toISOString(),
          statusCode: response.statusCode,
        };
      }),
    );
  }
}

import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { ExtranetJwtPayload } from '../services/extranet-auth.service';

/**
 * ExtranetGuard validates that requests to extranet endpoints
 * are made by authenticated super admins with SUPER_ADMIN role
 *
 * Requirements: 5.1 - Extranet domain requires authentication with SUPER_ADMIN role
 * Requirements: 5.3 - Non-SUPER_ADMIN users receive 403 Forbidden
 */
@Injectable()
export class ExtranetGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const token = this.extractTokenFromHeader(request);

    if (!token) {
      throw new UnauthorizedException('Authentication required');
    }

    try {
      const payload = this.jwtService.verify<ExtranetJwtPayload>(token);

      // Validate extranet-specific claims
      // Requirements: 5.3 - Non-SUPER_ADMIN users receive 403 Forbidden
      if (!payload.isExtranet) {
        throw new ForbiddenException('Access denied: Not an extranet token');
      }

      if (payload.role !== 'SUPER_ADMIN') {
        throw new ForbiddenException(
          'Access denied: SUPER_ADMIN role required',
        );
      }

      // Attach the payload to the request for downstream use
      request['user'] = payload;

      return true;
    } catch (error) {
      if (error instanceof ForbiddenException) {
        throw error;
      }
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      // JWT verification errors (expired, invalid signature, etc.)
      throw new UnauthorizedException('Invalid or expired token');
    }
  }

  /**
   * Extracts the Bearer token from the Authorization header
   */
  private extractTokenFromHeader(request: Request): string | undefined {
    const authHeader = request.headers.authorization;
    if (!authHeader) {
      return undefined;
    }

    const [type, token] = authHeader.split(' ');
    return type === 'Bearer' ? token : undefined;
  }
}

import {
  Injectable,
  CanActivate,
  ExecutionContext,
  SetMetadata,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '../../user/entities/user.entity';

export const Roles = (...roles: UserRole[]) => {
  return SetMetadata('roles', roles);
};

@Injectable()
export class RolesGuard implements CanActivate {
  private readonly logger = new Logger(RolesGuard.name);

  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(
      'roles',
      [context.getHandler(), context.getClass()],
    );

    if (!requiredRoles) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();

    if (!user) {
      this.logger.warn('No authenticated user found in request');
      throw new ForbiddenException(
        'Akses ditolak: Autentikasi diperlukan untuk mengakses resource ini.',
      );
    }

    const hasRole = requiredRoles.some((role) => user.role === role);

    if (!hasRole) {
      this.logger.debug(
        `Access denied: User role "${user.role}" does not match required roles [${requiredRoles.join(', ')}]`,
      );
      throw new ForbiddenException(
        'Anda tidak memiliki hak akses untuk melakukan tindakan ini.',
      );
    }

    return true;
  }
}

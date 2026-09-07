import {
  Injectable,
  CanActivate,
  ExecutionContext,
  SetMetadata,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '../../user/entities/user.entity';

export const Roles = (...roles: UserRole[]) => {
  return SetMetadata('roles', roles);
};

@Injectable()
export class RolesGuard implements CanActivate {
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
      console.log('[RolesGuard] No user found in request');
      throw new ForbiddenException('RolesGuard: No user found in request');
    }
    const hasRole = requiredRoles.some((role) => user.role === role);
    console.log(
      `[RolesGuard] Checking role: User Role = ${user.role}, Required Roles = ${JSON.stringify(requiredRoles)}, Result = ${hasRole}`,
    );
    if (!hasRole) {
      throw new ForbiddenException(
        `RolesGuard: User has role ${user.role} but needs ${requiredRoles.join(',')}`,
      );
    }
    return true;
  }
}

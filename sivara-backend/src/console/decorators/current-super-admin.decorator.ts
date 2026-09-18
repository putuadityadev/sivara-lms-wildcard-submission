import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * Decorator to extract the current authenticated super admin from request
 */
export const CurrentSuperAdmin = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);

// Alias for backward compatibility within console module
export const CurrentAdmin = CurrentSuperAdmin;


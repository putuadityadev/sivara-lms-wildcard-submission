import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { ExtranetJwtPayload } from '../services/extranet-auth.service';

/**
 * Decorator to extract the current super admin from the request
 * Use this in controllers protected by ExtranetGuard
 */
export const CurrentAdmin = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): ExtranetJwtPayload => {
    const request = ctx.switchToHttp().getRequest();
    return request.user as ExtranetJwtPayload;
  },
);

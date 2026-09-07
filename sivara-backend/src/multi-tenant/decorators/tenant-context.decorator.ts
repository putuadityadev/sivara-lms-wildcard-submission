import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { RequestTenantContext } from '../interfaces/tenant-context.interface';

/**
 * Decorator to extract tenant context from the request
 * Usage: @TenantContext() context: ITenantContext
 */
export const TenantContext = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): RequestTenantContext => {
    const request = ctx.switchToHttp().getRequest();
    return request.tenantContext;
  },
);

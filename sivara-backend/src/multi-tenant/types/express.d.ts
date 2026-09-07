import { RequestTenantContext } from '../interfaces/tenant-context.interface';

declare global {
  namespace Express {
    interface Request {
      tenantContext?: RequestTenantContext;
      user?: {
        id: string;
        email: string;
        role?: string;
        tenantId?: string;
        tenantSlug?: string;
      };
    }
  }
}

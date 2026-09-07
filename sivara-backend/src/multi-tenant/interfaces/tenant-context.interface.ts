/**
 * Tenant context interface
 * Attached to each request after tenant resolution
 */
export interface ITenantContext {
  tenantId: string;
  slug: string;
  databaseName: string;
  databaseHost: string;
  databasePort: number;
  isExtranet: boolean;
}

/**
 * Extranet context - used when accessing the central admin portal
 */
export interface IExtranetContext {
  isExtranet: true;
  tenantId?: undefined;
  slug?: undefined;
  databaseName?: undefined;
  databaseHost?: undefined;
  databasePort?: undefined;
}

/**
 * Union type for request context
 */
export type RequestTenantContext = ITenantContext | IExtranetContext;

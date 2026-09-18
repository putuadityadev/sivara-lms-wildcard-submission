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
  isConsole: boolean;
  isExtranet?: boolean;
}

/**
 * Console context - used when accessing the central admin console portal
 */
export interface IConsoleContext {
  isConsole: true;
  isExtranet?: true;
  tenantId?: undefined;
  slug?: undefined;
  databaseName?: undefined;
  databaseHost?: undefined;
  databasePort?: undefined;
}

// Alias for legacy compatibility
export type IExtranetContext = IConsoleContext;

/**
 * Union type for request context
 */
export type RequestTenantContext = ITenantContext | IConsoleContext;

/**
 * Type guard to check if a context is an authentic tenant context
 */
export function isTenantContext(
  context?: RequestTenantContext,
): context is ITenantContext {
  return (
    context !== undefined &&
    !context.isConsole &&
    !context.isExtranet &&
    typeof context.tenantId === 'string'
  );
}

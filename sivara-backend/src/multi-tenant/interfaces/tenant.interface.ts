/**
 * Tenant status enumeration
 * Represents the lifecycle states of a tenant
 */
export enum TenantStatus {
  PENDING = 'pending',
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
}

/**
 * Tenant interface
 * Represents a tenant/school organization in the multi-tenant system
 */
export interface ITenant {
  id: string;
  name: string;
  slug: string;
  domain: string;
  databaseName: string;
  databaseHost: string;
  databasePort: number;
  status: TenantStatus;
  adminEmail: string;
  adminName: string;
  createdAt: Date;
  updatedAt: Date;
}

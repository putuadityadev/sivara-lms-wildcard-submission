import { NotFoundException } from '@nestjs/common';

/**
 * TenantEntityNotFoundException
 *
 * Thrown when an entity is not found within a tenant's database scope.
 * This provides clear feedback that the entity either doesn't exist
 * or doesn't belong to the current tenant's data.
 *
 * Requirements: 4.5, 7.4
 * - Extends NotFoundException (HTTP 404)
 * - Includes entity type, ID, and tenant slug in error message
 * - Helps distinguish between missing entities and cross-tenant access attempts
 */
export class TenantEntityNotFoundException extends NotFoundException {
  constructor(
    public readonly entityType: string,
    public readonly entityId: string | number,
    public readonly tenantSlug: string,
  ) {
    const message = `${entityType} with ID ${entityId} not found in tenant ${tenantSlug}`;

    super({
      statusCode: 404,
      errorCode: 'TENANT_ENTITY_NOT_FOUND',
      message,
      entityType,
      entityId,
      tenantSlug,
      timestamp: new Date().toISOString(),
    });

    this.name = 'TenantEntityNotFoundException';
  }
}

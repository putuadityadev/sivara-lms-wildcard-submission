import { Inject } from '@nestjs/common';
import { EntityTarget, ObjectLiteral } from 'typeorm';

/**
 * Token prefix for tenant repository injection
 */
const TENANT_REPOSITORY_TOKEN_PREFIX = 'TENANT_REPOSITORY_';

/**
 * Gets the injection token for a tenant repository
 *
 * @param entity - The entity class
 * @returns The injection token string
 */
export function getTenantRepositoryToken<T extends ObjectLiteral>(
  entity: EntityTarget<T>,
): string {
  const entityName =
    typeof entity === 'function' ? entity.name : String(entity);
  return `${TENANT_REPOSITORY_TOKEN_PREFIX}${entityName}`;
}

/**
 * Decorator for injecting a tenant-scoped repository
 */
export function InjectTenantRepository<T extends ObjectLiteral>(
  entity: EntityTarget<T>,
): ParameterDecorator {
  return Inject(getTenantRepositoryToken(entity));
}

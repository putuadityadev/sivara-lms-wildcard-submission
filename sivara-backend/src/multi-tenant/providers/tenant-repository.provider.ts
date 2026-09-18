import { Provider, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { EntityTarget, Repository, ObjectLiteral } from 'typeorm';
import { TenantDatabaseService } from '../services/tenant-database.service';
import { ITenantContext } from '../interfaces/tenant-context.interface';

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
 * Creates a request-scoped provider for a tenant repository
 * The repository is dynamically created based on the tenant context in the request
 *
 * Requirements: 3.3
 * - Provides request-scoped repository injection
 * - Ensures database queries go to the correct tenant database
 *
 * @param entity - The entity class for which to create the repository provider
 * @returns Provider configuration for NestJS dependency injection
 */
export function createTenantRepositoryProvider<T extends ObjectLiteral>(
  entity: EntityTarget<T>,
): Provider {
  return {
    provide: getTenantRepositoryToken(entity),
    useFactory: async (
      tenantDatabaseService: TenantDatabaseService,
      request: Request,
    ): Promise<Repository<T>> => {
      const tenantContext = request?.tenantContext as ITenantContext;

      if (!tenantContext) {
        throw new Error(
          'Tenant context not found in request. Ensure TenantMiddleware is applied.',
        );
      }

      if (tenantContext.isConsole || tenantContext.isExtranet) {
        throw new Error(
          'Cannot inject tenant repository for console requests. ' +
            'Use @InjectRepository with "central" connection instead.',
        );
      }

      const dataSource =
        await tenantDatabaseService.getDataSource(tenantContext);
      return dataSource.getRepository(entity);
    },
    inject: [TenantDatabaseService, REQUEST],
    scope: Scope.REQUEST,
  };
}

/**
 * Creates multiple tenant repository providers at once
 *
 * @param entities - Array of entity classes
 * @returns Array of provider configurations
 */
export function createTenantRepositoryProviders(
  entities: EntityTarget<ObjectLiteral>[],
): Provider[] {
  return entities.map((entity) => createTenantRepositoryProvider(entity));
}

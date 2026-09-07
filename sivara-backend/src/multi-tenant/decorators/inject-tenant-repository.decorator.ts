import { Inject } from '@nestjs/common';
import { EntityTarget, ObjectLiteral } from 'typeorm';
import { getTenantRepositoryToken } from '../providers/tenant-repository.provider';

/**
 * Decorator for injecting a tenant-scoped repository
 *
 * This decorator is used to inject repositories that are dynamically
 * connected to the tenant's database based on the request context.
 *
 * Requirements: 3.3
 * - Provides request-scoped repository injection
 * - Ensures database queries go to the correct tenant database
 *
 * Usage:
 * ```typescript
 * @Injectable()
 * export class UserService {
 *   constructor(
 *     @InjectTenantRepository(User)
 *     private readonly userRepository: Repository<User>,
 *   ) {}
 * }
 * ```
 *
 * Note: Services using this decorator must be request-scoped or
 * the repository must be accessed through a request-scoped provider.
 *
 * @param entity - The entity class for which to inject the repository
 * @returns Parameter decorator
 */
export function InjectTenantRepository<T extends ObjectLiteral>(
  entity: EntityTarget<T>,
): ParameterDecorator {
  return Inject(getTenantRepositoryToken(entity));
}

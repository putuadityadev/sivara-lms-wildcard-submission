import {
  Repository,
  FindOptionsWhere,
  FindManyOptions,
  FindOneOptions,
  ObjectLiteral,
} from 'typeorm';
import { AcademicYearContextService } from '../../academic-year/services/academic-year-context.service';

/**
 * YearScopedRepository
 *
 * Base repository class that automatically adds academic_year_id filtering to all queries.
 * This ensures that all data access is properly scoped to the current academic year context.
 *
 * Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8, 4.9, 4.10
 * - Automatically injects academic_year_id filter into queries
 * - Provides year-scoped query methods
 * - Auto-injects academic_year_id when creating entities
 * - Works with AsyncLocalStorage context from AcademicYearContextService
 *
 * Usage:
 * Services should use the year-scoped methods (findYearScoped, findOneYearScoped, etc.)
 * instead of the standard TypeORM methods to ensure academic year filtering.
 *
 * @template T - The entity type this repository manages
 */
export abstract class YearScopedRepository<
  T extends ObjectLiteral,
> extends Repository<T> {
  /**
   * Adds academic_year_id filter to query conditions.
   * Retrieves the academic year ID from the current request context.
   *
   * @param where - The base query conditions
   * @returns Query conditions with academic_year_id added
   * @throws Error if academic year context is not set
   *
   * Requirements: 4.2, 4.3 - Inject academic_year_id into repository queries
   */
  protected addYearScope(
    where: FindOptionsWhere<T> | FindOptionsWhere<T>[],
  ): FindOptionsWhere<T> | FindOptionsWhere<T>[] {
    const academicYearId = AcademicYearContextService.getAcademicYearId();

    // Handle array of where conditions
    if (Array.isArray(where)) {
      return where.map(
        (condition) =>
          ({
            ...condition,
            academic_year_id: academicYearId,
          }) as FindOptionsWhere<T>,
      );
    }

    // Handle single where condition
    return {
      ...where,
      academic_year_id: academicYearId,
    } as FindOptionsWhere<T>;
  }

  /**
   * Find entities with automatic academic year scoping.
   *
   * @param options - Find options (where, relations, order, etc.)
   * @returns Array of entities filtered by academic year
   *
   * Requirements: 4.4, 4.5, 4.6, 4.7, 4.8, 4.9, 4.10 - Filter queries by academic_year_id
   */
  async findYearScoped(options?: FindManyOptions<T>): Promise<T[]> {
    const { where, ...restOptions } = options || {};

    return this.find({
      ...restOptions,
      where: where
        ? this.addYearScope(where as FindOptionsWhere<T>)
        : ({
            academic_year_id: AcademicYearContextService.getAcademicYearId(),
          } as any),
    });
  }

  /**
   * Find one entity with automatic academic year scoping.
   *
   * @param options - Find options (where, relations, etc.)
   * @returns Single entity or null if not found
   *
   * Requirements: 4.4, 4.5, 4.6, 4.7, 4.8, 4.9, 4.10 - Filter queries by academic_year_id
   */
  async findOneYearScoped(options: FindOneOptions<T>): Promise<T | null> {
    const { where, ...restOptions } = options;

    return this.findOne({
      ...restOptions,
      where: where
        ? this.addYearScope(where as FindOptionsWhere<T>)
        : ({
            academic_year_id: AcademicYearContextService.getAcademicYearId(),
          } as any),
    });
  }

  /**
   * Count entities with automatic academic year scoping.
   *
   * @param options - Find options (where, etc.)
   * @returns Count of entities filtered by academic year
   *
   * Requirements: 4.4, 4.5, 4.6, 4.7, 4.8, 4.9, 4.10 - Filter queries by academic_year_id
   */
  async countYearScoped(options?: FindManyOptions<T>): Promise<number> {
    const { where, ...restOptions } = options || {};

    return this.count({
      ...restOptions,
      where: where
        ? this.addYearScope(where as FindOptionsWhere<T>)
        : ({
            academic_year_id: AcademicYearContextService.getAcademicYearId(),
          } as any),
    });
  }

  /**
   * Create entity with automatic academic_year_id injection.
   * The academic year ID is automatically added from the current request context.
   *
   * @param entityData - Partial entity data
   * @returns Created entity instance (not yet saved to database)
   *
   * Requirements: 4.3, 10.4 - Auto-inject academic_year_id when creating records
   */
  createYearScoped(entityData: Partial<T>): T {
    const academicYearId = AcademicYearContextService.getAcademicYearId();

    return this.create({
      ...entityData,
      academic_year_id: academicYearId,
    } as any) as unknown as T;
  }

  /**
   * Create multiple entities with automatic academic_year_id injection.
   * The academic year ID is automatically added to all entities from the current request context.
   *
   * @param entityDataArray - Array of partial entity data
   * @returns Array of created entity instances (not yet saved to database)
   *
   * Requirements: 4.3, 10.4 - Auto-inject academic_year_id when creating records
   */
  createManyYearScoped(entityDataArray: Partial<T>[]): T[] {
    const academicYearId = AcademicYearContextService.getAcademicYearId();

    const entitiesWithYear = entityDataArray.map(
      (entityData) =>
        ({
          ...entityData,
          academic_year_id: academicYearId,
        }) as any,
    );

    // TypeScript workaround: create() can return T or T[] depending on input
    const result = this.create(entitiesWithYear) as unknown as T[];
    return result;
  }
}

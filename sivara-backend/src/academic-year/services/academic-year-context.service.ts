import { Injectable } from '@nestjs/common';
import { AsyncLocalStorage } from 'async_hooks';
import { IAcademicYearContext } from '../interfaces/academic-year-context.interface';

/**
 * AcademicYearContextService
 *
 * Manages academic year context for each request using AsyncLocalStorage.
 * This service provides request-scoped storage for academic year information,
 * ensuring that all operations within a request use the correct academic year.
 *
 * Requirements: 4.1, 4.2, 12.2, 12.3, 12.4
 * - Stores academic year context in AsyncLocalStorage
 * - Provides methods to set and retrieve context
 * - Ensures academic year is available throughout request lifecycle
 * - Throws errors when context is missing for year-scoped operations
 *
 * Usage:
 * - Middleware sets context at the start of each request
 * - Services retrieve context to filter queries by academic year
 * - Repositories use context to automatically scope data
 */
@Injectable()
export class AcademicYearContextService {
  private static storage = new AsyncLocalStorage<IAcademicYearContext>();

  /**
   * Sets the academic year context for the current async execution context.
   * This should be called by middleware at the start of each request.
   *
   * @param context - The academic year context to store
   *
   * Requirements: 12.2 - Store academic_year_id in AsyncLocalStorage
   */
  static setContext(context: IAcademicYearContext): void {
    this.storage.enterWith(context);
  }

  /**
   * Retrieves the academic year context for the current async execution context.
   * Returns undefined if no context has been set.
   *
   * @returns The academic year context or undefined
   *
   * Requirements: 12.3 - Make academic_year_id available to services
   */
  static getContext(): IAcademicYearContext | undefined {
    return this.storage.getStore();
  }

  /**
   * Retrieves the academic year ID from the current context.
   * Throws an error if the context is not set or academicYearId is missing.
   *
   * @returns The academic year ID
   * @throws Error if academic year context is not set
   *
   * Requirements: 4.2, 12.4 - Extract academic_year_id from request context
   */
  static getAcademicYearId(): string {
    const context = this.getContext();
    if (!context?.academicYearId) {
      throw new Error(
        'Academic year context not set. Ensure academic year middleware is properly configured.',
      );
    }
    return context.academicYearId;
  }

  /**
   * Retrieves the academic year ID from the current context without throwing.
   * Returns null if context is not set.
   */
  static getAcademicYearIdOrNull(): string | null {
    return this.getContext()?.academicYearId || null;
  }

  /**
   * Retrieves the academic year lifecycle status from the current context.
   * Returns undefined if context is not set.
   */
  static getStatus(): any {
    return this.getContext()?.status;
  }

  /**
   * Retrieves the tenant ID from the current context.
   * Throws an error if the context is not set or tenantId is missing.
   *
   * @returns The tenant ID
   * @throws Error if tenant context is not set
   *
   * Requirements: 10.1, 10.2 - Enforce both tenant_id and academic_year_id filtering
   */
  static getTenantId(): string {
    const context = this.getContext();
    if (!context?.tenantId) {
      throw new Error(
        'Tenant context not set. Ensure tenant middleware is properly configured.',
      );
    }
    return context.tenantId;
  }

  /**
   * Retrieves the user ID from the current context.
   * Throws an error if the context is not set or userId is missing.
   *
   * @returns The user ID
   * @throws Error if user context is not set
   */
  static getUserId(): string {
    const context = this.getContext();
    if (!context?.userId) {
      throw new Error(
        'User context not set. Ensure authentication middleware is properly configured.',
      );
    }
    return context.userId;
  }

  /**
   * Validates that the full context is set and returns it.
   * Throws an error if any required context field is missing.
   *
   * @returns The complete academic year context
   * @throws Error if request context is not fully initialized
   *
   * Requirements: 12.4 - Throw error if academic_year_id not available
   */
  static requireContext(): IAcademicYearContext {
    const context = this.getContext();
    if (!context) {
      throw new Error(
        'Request context not initialized. Ensure middleware is properly configured.',
      );
    }
    if (!context.academicYearId) {
      throw new Error('Academic year ID is required but not set in context.');
    }
    if (!context.tenantId) {
      throw new Error('Tenant ID is required but not set in context.');
    }
    if (!context.userId) {
      throw new Error('User ID is required but not set in context.');
    }
    return context;
  }
}

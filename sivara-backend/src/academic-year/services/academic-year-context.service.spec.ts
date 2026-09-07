import { Test, TestingModule } from '@nestjs/testing';
import { AcademicYearContextService } from './academic-year-context.service';
import { IAcademicYearContext } from '../interfaces/academic-year-context.interface';

describe('AcademicYearContextService', () => {
  let service: AcademicYearContextService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AcademicYearContextService],
    }).compile();

    service = module.get<AcademicYearContextService>(
      AcademicYearContextService,
    );
  });

  afterEach(() => {
    // Clear any context after each test
    // Note: AsyncLocalStorage doesn't have a clear method, but context is scoped per execution
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('setContext and getContext', () => {
    it('should store and retrieve context', (done) => {
      // Run in isolated async context
      setImmediate(() => {
        const context: IAcademicYearContext = {
          academicYearId: 'year-123',
          tenantId: 'tenant-456',
          userId: 'user-789',
        };

        AcademicYearContextService.setContext(context);
        const retrieved = AcademicYearContextService.getContext();

        expect(retrieved).toEqual(context);
        done();
      });
    });

    it('should return undefined when no context is set', (done) => {
      // Run in isolated async context
      setImmediate(() => {
        const retrieved = AcademicYearContextService.getContext();
        expect(retrieved).toBeUndefined();
        done();
      });
    });

    it('should overwrite previous context when set again', (done) => {
      // Run in isolated async context
      setImmediate(() => {
        const context1: IAcademicYearContext = {
          academicYearId: 'year-123',
          tenantId: 'tenant-456',
          userId: 'user-789',
        };

        const context2: IAcademicYearContext = {
          academicYearId: 'year-999',
          tenantId: 'tenant-888',
          userId: 'user-777',
        };

        AcademicYearContextService.setContext(context1);
        AcademicYearContextService.setContext(context2);
        const retrieved = AcademicYearContextService.getContext();

        expect(retrieved).toEqual(context2);
        done();
      });
    });
  });

  describe('getAcademicYearId', () => {
    it('should return academic year ID when context is set', (done) => {
      setImmediate(() => {
        const context: IAcademicYearContext = {
          academicYearId: 'year-123',
          tenantId: 'tenant-456',
          userId: 'user-789',
        };

        AcademicYearContextService.setContext(context);
        const academicYearId = AcademicYearContextService.getAcademicYearId();

        expect(academicYearId).toBe('year-123');
        done();
      });
    });

    it('should throw error when context is not set', (done) => {
      setImmediate(() => {
        expect(() => {
          AcademicYearContextService.getAcademicYearId();
        }).toThrow('Academic year context not set');
        done();
      });
    });

    it('should throw error when academicYearId is missing from context', (done) => {
      setImmediate(() => {
        const context = {
          academicYearId: '',
          tenantId: 'tenant-456',
          userId: 'user-789',
        } as IAcademicYearContext;

        AcademicYearContextService.setContext(context);

        expect(() => {
          AcademicYearContextService.getAcademicYearId();
        }).toThrow('Academic year context not set');
        done();
      });
    });
  });

  describe('getTenantId', () => {
    it('should return tenant ID when context is set', (done) => {
      setImmediate(() => {
        const context: IAcademicYearContext = {
          academicYearId: 'year-123',
          tenantId: 'tenant-456',
          userId: 'user-789',
        };

        AcademicYearContextService.setContext(context);
        const tenantId = AcademicYearContextService.getTenantId();

        expect(tenantId).toBe('tenant-456');
        done();
      });
    });

    it('should throw error when context is not set', (done) => {
      setImmediate(() => {
        expect(() => {
          AcademicYearContextService.getTenantId();
        }).toThrow('Tenant context not set');
        done();
      });
    });

    it('should throw error when tenantId is missing from context', (done) => {
      setImmediate(() => {
        const context = {
          academicYearId: 'year-123',
          tenantId: '',
          userId: 'user-789',
        } as IAcademicYearContext;

        AcademicYearContextService.setContext(context);

        expect(() => {
          AcademicYearContextService.getTenantId();
        }).toThrow('Tenant context not set');
        done();
      });
    });
  });

  describe('getUserId', () => {
    it('should return user ID when context is set', (done) => {
      setImmediate(() => {
        const context: IAcademicYearContext = {
          academicYearId: 'year-123',
          tenantId: 'tenant-456',
          userId: 'user-789',
        };

        AcademicYearContextService.setContext(context);
        const userId = AcademicYearContextService.getUserId();

        expect(userId).toBe('user-789');
        done();
      });
    });

    it('should throw error when context is not set', (done) => {
      setImmediate(() => {
        expect(() => {
          AcademicYearContextService.getUserId();
        }).toThrow('User context not set');
        done();
      });
    });

    it('should throw error when userId is missing from context', (done) => {
      setImmediate(() => {
        const context = {
          academicYearId: 'year-123',
          tenantId: 'tenant-456',
          userId: '',
        } as IAcademicYearContext;

        AcademicYearContextService.setContext(context);

        expect(() => {
          AcademicYearContextService.getUserId();
        }).toThrow('User context not set');
        done();
      });
    });
  });

  describe('requireContext', () => {
    it('should return full context when all fields are set', (done) => {
      setImmediate(() => {
        const context: IAcademicYearContext = {
          academicYearId: 'year-123',
          tenantId: 'tenant-456',
          userId: 'user-789',
        };

        AcademicYearContextService.setContext(context);
        const required = AcademicYearContextService.requireContext();

        expect(required).toEqual(context);
        done();
      });
    });

    it('should throw error when context is not set', (done) => {
      setImmediate(() => {
        expect(() => {
          AcademicYearContextService.requireContext();
        }).toThrow('Request context not initialized');
        done();
      });
    });

    it('should throw error when academicYearId is missing', (done) => {
      setImmediate(() => {
        const context = {
          academicYearId: '',
          tenantId: 'tenant-456',
          userId: 'user-789',
        } as IAcademicYearContext;

        AcademicYearContextService.setContext(context);

        expect(() => {
          AcademicYearContextService.requireContext();
        }).toThrow('Academic year ID is required but not set in context');
        done();
      });
    });

    it('should throw error when tenantId is missing', (done) => {
      setImmediate(() => {
        const context = {
          academicYearId: 'year-123',
          tenantId: '',
          userId: 'user-789',
        } as IAcademicYearContext;

        AcademicYearContextService.setContext(context);

        expect(() => {
          AcademicYearContextService.requireContext();
        }).toThrow('Tenant ID is required but not set in context');
        done();
      });
    });

    it('should throw error when userId is missing', (done) => {
      setImmediate(() => {
        const context = {
          academicYearId: 'year-123',
          tenantId: 'tenant-456',
          userId: '',
        } as IAcademicYearContext;

        AcademicYearContextService.setContext(context);

        expect(() => {
          AcademicYearContextService.requireContext();
        }).toThrow('User ID is required but not set in context');
        done();
      });
    });
  });

  describe('AsyncLocalStorage behavior', () => {
    it('should maintain context isolation across async operations', async () => {
      const context1: IAcademicYearContext = {
        academicYearId: 'year-111',
        tenantId: 'tenant-111',
        userId: 'user-111',
      };

      const context2: IAcademicYearContext = {
        academicYearId: 'year-222',
        tenantId: 'tenant-222',
        userId: 'user-222',
      };

      // Simulate two concurrent async operations
      const operation1 = new Promise<string>((resolve) => {
        AcademicYearContextService.setContext(context1);
        setTimeout(() => {
          const id = AcademicYearContextService.getAcademicYearId();
          resolve(id);
        }, 10);
      });

      const operation2 = new Promise<string>((resolve) => {
        AcademicYearContextService.setContext(context2);
        setTimeout(() => {
          const id = AcademicYearContextService.getAcademicYearId();
          resolve(id);
        }, 5);
      });

      const [result1, result2] = await Promise.all([operation1, operation2]);

      // Each operation should maintain its own context
      expect(result1).toBe('year-111');
      expect(result2).toBe('year-222');
    });
  });
});

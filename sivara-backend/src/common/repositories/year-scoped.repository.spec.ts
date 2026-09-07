import {
  Repository,
  FindManyOptions,
  FindOneOptions,
  ObjectLiteral,
  DataSource,
} from 'typeorm';
import { YearScopedRepository } from './year-scoped.repository';
import { AcademicYearContextService } from '../../academic-year/services/academic-year-context.service';

// Mock entity for testing
interface TestEntity extends ObjectLiteral {
  id: string;
  name: string;
  academic_year_id: string;
}

// Concrete implementation for testing
class TestYearScopedRepository extends YearScopedRepository<TestEntity> {}

describe('YearScopedRepository', () => {
  let repository: TestYearScopedRepository;
  let dataSource: DataSource;
  const mockAcademicYearId = 'test-academic-year-id';
  const mockTenantId = 'test-tenant-id';
  const mockUserId = 'test-user-id';

  beforeEach(() => {
    // Create a mock data source
    dataSource = {
      createEntityManager: jest.fn().mockReturnValue({}),
    } as any;

    // Create repository instance
    repository = new TestYearScopedRepository(
      {} as any,
      dataSource.createEntityManager(),
    );

    // Mock the base Repository methods
    repository.find = jest.fn().mockResolvedValue([]);
    repository.findOne = jest.fn().mockResolvedValue(null);
    repository.count = jest.fn().mockResolvedValue(0);

    // Mock create to handle both single and array inputs
    (repository as any).create = jest.fn((data: any) => {
      if (Array.isArray(data)) {
        return data as TestEntity[];
      }
      return data as TestEntity;
    });

    // Set up academic year context
    AcademicYearContextService.setContext({
      academicYearId: mockAcademicYearId,
      tenantId: mockTenantId,
      userId: mockUserId,
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('addYearScope', () => {
    it('should add academic_year_id to single where condition', () => {
      const where = { name: 'test' };
      const result = (repository as any).addYearScope(where);

      expect(result).toEqual({
        name: 'test',
        academic_year_id: mockAcademicYearId,
      });
    });

    it('should add academic_year_id to array of where conditions', () => {
      const where = [{ name: 'test1' }, { name: 'test2' }];
      const result = (repository as any).addYearScope(where);

      expect(result).toEqual([
        { name: 'test1', academic_year_id: mockAcademicYearId },
        { name: 'test2', academic_year_id: mockAcademicYearId },
      ]);
    });

    it('should throw error when academic year context is not set', () => {
      // Clear context
      AcademicYearContextService.setContext({
        academicYearId: '',
        tenantId: mockTenantId,
        userId: mockUserId,
      });

      expect(() => {
        (repository as any).addYearScope({ name: 'test' });
      }).toThrow('Academic year context not set');
    });
  });

  describe('findYearScoped', () => {
    it('should call find with academic_year_id filter', async () => {
      const options: FindManyOptions<TestEntity> = {
        where: { name: 'test' },
        relations: ['relation1'],
      };

      await repository.findYearScoped(options);

      expect(repository.find).toHaveBeenCalledWith({
        where: {
          name: 'test',
          academic_year_id: mockAcademicYearId,
        },
        relations: ['relation1'],
      });
    });

    it('should handle empty options', async () => {
      await repository.findYearScoped();

      expect(repository.find).toHaveBeenCalledWith({
        where: { academic_year_id: mockAcademicYearId },
      });
    });

    it('should handle options without where clause', async () => {
      const options: FindManyOptions<TestEntity> = {
        relations: ['relation1'],
        order: { name: 'ASC' },
      };

      await repository.findYearScoped(options);

      expect(repository.find).toHaveBeenCalledWith({
        where: { academic_year_id: mockAcademicYearId },
        relations: ['relation1'],
        order: { name: 'ASC' },
      });
    });
  });

  describe('findOneYearScoped', () => {
    it('should call findOne with academic_year_id filter', async () => {
      const options: FindOneOptions<TestEntity> = {
        where: { id: 'test-id' },
        relations: ['relation1'],
      };

      await repository.findOneYearScoped(options);

      expect(repository.findOne).toHaveBeenCalledWith({
        where: {
          id: 'test-id',
          academic_year_id: mockAcademicYearId,
        },
        relations: ['relation1'],
      });
    });

    it('should handle options without where clause', async () => {
      const options: FindOneOptions<TestEntity> = {
        relations: ['relation1'],
      };

      await repository.findOneYearScoped(options);

      expect(repository.findOne).toHaveBeenCalledWith({
        where: { academic_year_id: mockAcademicYearId },
        relations: ['relation1'],
      });
    });
  });

  describe('countYearScoped', () => {
    it('should call count with academic_year_id filter', async () => {
      const options: FindManyOptions<TestEntity> = {
        where: { name: 'test' },
      };

      await repository.countYearScoped(options);

      expect(repository.count).toHaveBeenCalledWith({
        where: {
          name: 'test',
          academic_year_id: mockAcademicYearId,
        },
      });
    });

    it('should handle empty options', async () => {
      await repository.countYearScoped();

      expect(repository.count).toHaveBeenCalledWith({
        where: { academic_year_id: mockAcademicYearId },
      });
    });
  });

  describe('createYearScoped', () => {
    it('should create entity with academic_year_id injected', () => {
      const entityData = { name: 'test' };

      repository.createYearScoped(entityData);

      expect((repository as any).create).toHaveBeenCalledWith({
        name: 'test',
        academic_year_id: mockAcademicYearId,
      });
    });

    it('should not override existing academic_year_id', () => {
      const entityData = {
        name: 'test',
        academic_year_id: 'different-year-id',
      };

      repository.createYearScoped(entityData);

      // The method should inject the context academic year ID
      expect((repository as any).create).toHaveBeenCalledWith({
        name: 'test',
        academic_year_id: mockAcademicYearId,
      });
    });

    it('should throw error when academic year context is not set', () => {
      // Clear context
      AcademicYearContextService.setContext({
        academicYearId: '',
        tenantId: mockTenantId,
        userId: mockUserId,
      });

      expect(() => {
        repository.createYearScoped({ name: 'test' });
      }).toThrow('Academic year context not set');
    });
  });

  describe('createManyYearScoped', () => {
    it('should create multiple entities with academic_year_id injected', () => {
      const entityDataArray = [{ name: 'test1' }, { name: 'test2' }];

      repository.createManyYearScoped(entityDataArray);

      expect((repository as any).create).toHaveBeenCalledWith([
        { name: 'test1', academic_year_id: mockAcademicYearId },
        { name: 'test2', academic_year_id: mockAcademicYearId },
      ]);
    });

    it('should handle empty array', () => {
      const result = repository.createManyYearScoped([]);

      expect(result).toEqual([]);
      expect((repository as any).create).toHaveBeenCalledWith([]);
    });

    it('should throw error when academic year context is not set', () => {
      // Clear context
      AcademicYearContextService.setContext({
        academicYearId: '',
        tenantId: mockTenantId,
        userId: mockUserId,
      });

      expect(() => {
        repository.createManyYearScoped([{ name: 'test' }]);
      }).toThrow('Academic year context not set');
    });
  });
});

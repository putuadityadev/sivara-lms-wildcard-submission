import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  Scope,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { Class } from './entities/class.entity';
import { CreateClassDto } from './dto/create-class.dto';
import { UpdateClassDto } from './dto/update-class.dto';
import { ClassResponseDto } from './dto/class-response.dto';
import { AcademicYear } from '../academic-year/entities/academic-year.entity';
import { User } from '../user/entities/user.entity';
import { Subject } from '../subject/entities/subject.entity';
import { InjectTenantRepository } from '../multi-tenant/decorators';
import { AcademicYearContextService } from '../academic-year/services/academic-year-context.service';
import { ClassQueryDto } from './dto/class-query.dto';
import { PaginatedResponse } from '../common/dto/pagination.dto';

/**
 * ClassService - Tenant-aware and Academic Year-scoped service
 *
 * Migration Status: ✅ COMPLETED
 * Migration Date: 2025-01-17
 * Phase: 3 (Medium Modules)
 *
 * Academic Year Scoping: ✅ COMPLETED
 * Scoping Date: 2025-01-25
 *
 * This service uses tenant-scoped repositories to ensure data isolation.
 * All queries are automatically scoped to the current tenant's database
 * and filtered by the current academic year context.
 *
 * Dependencies: AcademicYearModule, SubjectModule, UserModule
 * Dependents: ClassEnrollmentModule, CourseModule
 */
@Injectable({ scope: Scope.REQUEST })
export class ClassService {
  constructor(
    @InjectTenantRepository(Class)
    private readonly classRepository: Repository<Class>,
    @InjectTenantRepository(AcademicYear)
    private readonly academicYearRepository: Repository<AcademicYear>,
    @InjectTenantRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectTenantRepository(Subject)
    private readonly subjectRepository: Repository<Subject>,
  ) {}

  async create(createClassDto: CreateClassDto): Promise<ClassResponseDto> {
    try {
      // Validate academic year exists
      const academicYear = await this.academicYearRepository.findOne({
        where: { id: createClassDto.academic_year_id },
      });
      if (!academicYear) {
        throw new NotFoundException(
          `Academic year with ID '${createClassDto.academic_year_id}' not found`,
        );
      }

      // Validate homeroom teacher if provided
      if (createClassDto.homeroom_teacher_id) {
        const teacher = await this.userRepository.findOne({
          where: { id: createClassDto.homeroom_teacher_id },
        });
        if (!teacher) {
          throw new NotFoundException(
            `Teacher with ID '${createClassDto.homeroom_teacher_id}' not found`,
          );
        }
      }

      // Check if class name already exists in the same academic year
      const existingClass = await this.classRepository.findOne({
        where: {
          name: createClassDto.name,
          academic_year_id: createClassDto.academic_year_id,
        },
      });
      if (existingClass) {
        throw new ConflictException(
          `Class with name '${createClassDto.name}' already exists in this academic year`,
        );
      }

      const classEntity = this.classRepository.create({
        ...createClassDto,
        current_students: 0,
        max_students: createClassDto.max_students || 30,
        is_active: createClassDto.is_active ?? true,
      });
      const savedClass = await this.classRepository.save(classEntity);
      return new ClassResponseDto(savedClass);
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ConflictException
      ) {
        throw error;
      }
      throw new BadRequestException('Failed to create class');
    }
  }

  async findAll(
    includeRelations = false,
    customAcademicYearId?: string,
  ): Promise<ClassResponseDto[]> {
    // Try to get academic year from parameter or context (optional)
    let academicYearId: string | null = customAcademicYearId || null;
    if (!academicYearId) {
      try {
        academicYearId = AcademicYearContextService.getAcademicYearId();
      } catch (error) {
        // Academic year context not set - will return all classes
        console.log('Academic year context not set, returning all classes');
      }
    }

    const relations = ['academic_year', 'homeroom_teacher'];

    // Filter by academic year if context is available
    const whereCondition = academicYearId
      ? { academic_year_id: academicYearId }
      : {};

    const classes = await this.classRepository.find({
      where: whereCondition,
      relations,
      order: { name: 'ASC' },
    });
    return classes.map((classEntity) => new ClassResponseDto(classEntity));
  }

  async findAllPaginated(
    queryDto: ClassQueryDto,
    includeRelations = false,
  ): Promise<PaginatedResponse<ClassResponseDto>> {
    const { page = 1, limit = 10, search, level } = queryDto;
    const targetAcademicYearId =
      queryDto.academic_year_id || queryDto.academicYearId;

    // Try to get academic year from queryDto or context (optional)
    let academicYearId: string | null = targetAcademicYearId || null;
    if (!academicYearId) {
      try {
        academicYearId = AcademicYearContextService.getAcademicYearId();
      } catch (error) {
        // Academic year context not set - will return all classes
        console.log('Academic year context not set, returning all classes');
      }
    }

    const queryBuilder = this.classRepository
      .createQueryBuilder('class')
      .leftJoinAndSelect('class.academic_year', 'academic_year')
      .leftJoinAndSelect('class.homeroom_teacher', 'homeroom_teacher');

    if (academicYearId) {
      queryBuilder.andWhere('class.academic_year_id = :academicYearId', {
        academicYearId,
      });
    }

    if (search) {
      queryBuilder.andWhere(
        '(LOWER(class.name) LIKE LOWER(:search) OR LOWER(class.level) LIKE LOWER(:search) OR LOWER(homeroom_teacher.fullName) LIKE LOWER(:search))',
        { search: `%${search}%` },
      );
    }

    if (level) {
      queryBuilder.andWhere('class.level = :level', { level });
    }

    queryBuilder.orderBy('class.name', 'ASC');

    const total = await queryBuilder.getCount();
    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    const classes = await queryBuilder.getMany();
    const data = classes.map((c) => new ClassResponseDto(c));

    const totalPages = Math.ceil(total / limit);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    };
  }

  async findOne(
    id: string,
    includeRelations = false,
  ): Promise<ClassResponseDto> {
    const relations = includeRelations
      ? ['academic_year', 'homeroom_teacher']
      : [];
    const classEntity = await this.classRepository.findOne({
      where: { id },
      relations,
    });

    if (!classEntity) {
      throw new NotFoundException(`Class with ID '${id}' not found`);
    }

    return new ClassResponseDto(classEntity);
  }

  async update(
    id: string,
    updateClassDto: UpdateClassDto,
  ): Promise<ClassResponseDto> {
    const classEntity = await this.classRepository.findOne({
      where: { id },
    });

    if (!classEntity) {
      throw new NotFoundException(`Class with ID '${id}' not found`);
    }

    // Validate academic year if being updated
    if (updateClassDto.academic_year_id) {
      const academicYear = await this.academicYearRepository.findOne({
        where: { id: updateClassDto.academic_year_id },
      });
      if (!academicYear) {
        throw new NotFoundException(
          `Academic year with ID '${updateClassDto.academic_year_id}' not found`,
        );
      }
    }

    // Validate homeroom teacher if being updated
    if (updateClassDto.homeroom_teacher_id) {
      const teacher = await this.userRepository.findOne({
        where: { id: updateClassDto.homeroom_teacher_id },
      });
      if (!teacher) {
        throw new NotFoundException(
          `Teacher with ID '${updateClassDto.homeroom_teacher_id}' not found`,
        );
      }
    }

    // Check if name is being updated and already exists in the same academic year
    if (updateClassDto.name && updateClassDto.name !== classEntity.name) {
      const academicYearId =
        updateClassDto.academic_year_id || classEntity.academic_year_id;
      const existingClass = await this.classRepository.findOne({
        where: {
          name: updateClassDto.name,
          academic_year_id: academicYearId,
        },
      });
      if (existingClass) {
        throw new ConflictException(
          `Class with name '${updateClassDto.name}' already exists in this academic year`,
        );
      }
    }

    try {
      await this.classRepository.update(id, updateClassDto);
      const updatedClass = await this.classRepository.findOne({
        where: { id },
      });
      return new ClassResponseDto(updatedClass!);
    } catch {
      throw new BadRequestException('Failed to update class');
    }
  }

  async remove(id: string): Promise<void> {
    const classEntity = await this.classRepository.findOne({
      where: { id },
    });

    if (!classEntity) {
      throw new NotFoundException(`Class with ID '${id}' not found`);
    }

    try {
      await this.classRepository.remove(classEntity);
    } catch {
      throw new BadRequestException('Failed to delete class');
    }
  }

  async findByAcademicYear(
    academicYearId: string,
  ): Promise<ClassResponseDto[]> {
    const classes = await this.classRepository.find({
      where: { academic_year_id: academicYearId },
      relations: ['homeroom_teacher'],
      order: { name: 'ASC' },
    });
    return classes.map((classEntity) => new ClassResponseDto(classEntity));
  }

  async findByLevel(level: string): Promise<ClassResponseDto[]> {
    const classes = await this.classRepository.find({
      where: { level: level as any },
      relations: ['academic_year'],
      order: { name: 'ASC' },
    });
    return classes.map((classEntity) => new ClassResponseDto(classEntity));
  }

  async updateStudentCount(classId: string): Promise<void> {
    const result = await this.classRepository
      .createQueryBuilder('class')
      .leftJoin('class.enrollments', 'enrollment')
      .select('COUNT(enrollment.id)', 'count')
      .where('class.id = :classId', { classId })
      .andWhere('enrollment.status = :status', { status: 'active' })
      .getRawOne();

    const count = parseInt(result.count) || 0;

    console.log(
      `[class.service.ts] updateStudentCount for class ${classId}: ${count}`,
    );

    await this.classRepository.update(classId, {
      current_students: count,
    });
  }

  async toggleActive(id: string): Promise<ClassResponseDto> {
    const classEntity = await this.classRepository.findOne({
      where: { id },
    });

    if (!classEntity) {
      throw new NotFoundException(`Class with ID '${id}' not found`);
    }

    await this.classRepository.update(id, {
      is_active: !classEntity.is_active,
    });

    const updatedClass = await this.classRepository.findOne({
      where: { id },
    });
    return new ClassResponseDto(updatedClass!);
  }

  async findBySubject(subjectId: string): Promise<ClassResponseDto[]> {
    // Validate subject exists
    const subject = await this.subjectRepository.findOne({
      where: { id: subjectId },
    });
    if (!subject) {
      throw new NotFoundException(`Subject with ID '${subjectId}' not found`);
    }

    // Find classes that have courses with this subject
    const classes = await this.classRepository
      .createQueryBuilder('class')
      .leftJoin('class.courses', 'course')
      .leftJoin('course.subject', 'subject')
      .where('subject.id = :subjectId', { subjectId })
      .getMany();

    return classes.map((classEntity) => new ClassResponseDto(classEntity));
  }

  async updateEnrollmentCount(id: string): Promise<void> {
    const classEntity = await this.classRepository.findOne({
      where: { id },
    });

    if (!classEntity) {
      throw new NotFoundException(`Class with ID '${id}' not found`);
    }

    // Count current active enrollments - FIXED: Count enrollments, not classes
    const result = await this.classRepository
      .createQueryBuilder('class')
      .leftJoin('class.enrollments', 'enrollment')
      .select('COUNT(enrollment.id)', 'count')
      .where('class.id = :id', { id })
      .andWhere('enrollment.status = :status', { status: 'active' })
      .getRawOne();

    const enrollmentCount = parseInt(result.count) || 0;

    console.log(
      `[class.service.ts] Updating class ${id} enrollment count to ${enrollmentCount}`,
    );

    // Update current_students count
    await this.classRepository.update(id, {
      current_students: enrollmentCount,
    });
  }
}

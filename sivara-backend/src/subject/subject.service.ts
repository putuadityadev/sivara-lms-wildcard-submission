import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  Scope,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { Subject } from './entities/subject.entity';
import { CreateSubjectDto } from './dto/create-subject.dto';
import { UpdateSubjectDto } from './dto/update-subject.dto';
import { SubjectResponseDto } from './dto/subject-response.dto';
import { Course } from '../course/entities/course.entity';
import { Material } from '../material/entities/material.entity';
import { InjectTenantRepository } from '../multi-tenant/decorators';

/**
 * SubjectService - Tenant-aware service
 *
 * Migration Status: ✅ COMPLETED
 * Migration Date: 2024-01-17
 * Phase: 2 (Simple Modules)
 *
 * This service uses tenant-scoped repositories to ensure data isolation.
 * All queries are automatically scoped to the current tenant's database.
 *
 * Dependencies: Course, Material (for statistics)
 * Dependents: CourseModule, MaterialModule
 *
 * Requirements: 3.2, 3.3 - Simple module migration with tenant-aware repositories
 */
@Injectable({ scope: Scope.REQUEST })
export class SubjectService {
  constructor(
    @InjectTenantRepository(Subject)
    private readonly subjectRepository: Repository<Subject>,
    @InjectTenantRepository(Course)
    private readonly courseRepository: Repository<Course>,
    @InjectTenantRepository(Material)
    private readonly materialRepository: Repository<Material>,
  ) {}

  async create(
    createSubjectDto: CreateSubjectDto,
  ): Promise<SubjectResponseDto> {
    try {
      // Check if subject code already exists
      const existingSubject = await this.subjectRepository.findOne({
        where: { code: createSubjectDto.code },
      });

      if (existingSubject) {
        throw new ConflictException(
          `Subject with code '${createSubjectDto.code}' already exists`,
        );
      }

      const subject = this.subjectRepository.create(createSubjectDto);
      const savedSubject = await this.subjectRepository.save(subject);
      return new SubjectResponseDto(savedSubject);
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }
      throw new BadRequestException('Failed to create subject');
    }
  }

  async findAll(): Promise<SubjectResponseDto[]> {
    const subjects = await this.subjectRepository.find({
      order: { name: 'ASC' },
    });

    // Calculate statistics for each subject
    const subjectsWithStats = await Promise.all(
      subjects.map(async (subject) => {
        // Count unique classes that have courses with this subject
        const classCount = await this.courseRepository
          .createQueryBuilder('course')
          .select('COUNT(DISTINCT course.class_id)', 'count')
          .where('course.subject_id = :subjectId', { subjectId: subject.id })
          .andWhere('course.is_active = :isActive', { isActive: true })
          .getRawOne();

        // Count materials for this subject
        const materialCount = await this.materialRepository
          .createQueryBuilder('material')
          .select('COUNT(material.id)', 'count')
          .where('material.subject_id = :subjectId', { subjectId: subject.id })
          .andWhere('material.is_active = :isActive', { isActive: true })
          .getRawOne();

        return new SubjectResponseDto(
          subject,
          parseInt(classCount.count) || 0,
          parseInt(materialCount.count) || 0,
        );
      }),
    );

    return subjectsWithStats;
  }

  async findOne(id: string): Promise<SubjectResponseDto> {
    const subject = await this.subjectRepository.findOne({
      where: { id },
    });

    if (!subject) {
      throw new NotFoundException(`Subject with ID '${id}' not found`);
    }

    return new SubjectResponseDto(subject);
  }

  async update(
    id: string,
    updateSubjectDto: UpdateSubjectDto,
  ): Promise<SubjectResponseDto> {
    const subject = await this.subjectRepository.findOne({
      where: { id },
    });

    if (!subject) {
      throw new NotFoundException(`Subject with ID '${id}' not found`);
    }

    // Check if code is being updated and already exists
    if (updateSubjectDto.code && updateSubjectDto.code !== subject.code) {
      const existingSubject = await this.subjectRepository.findOne({
        where: { code: updateSubjectDto.code },
      });

      if (existingSubject) {
        throw new ConflictException(
          `Subject with code '${updateSubjectDto.code}' already exists`,
        );
      }
    }

    try {
      await this.subjectRepository.update(id, updateSubjectDto);
      const updatedSubject = await this.subjectRepository.findOne({
        where: { id },
      });
      return new SubjectResponseDto(updatedSubject!);
    } catch {
      throw new BadRequestException('Failed to update subject');
    }
  }

  async remove(id: string): Promise<void> {
    const subject = await this.subjectRepository.findOne({
      where: { id },
    });

    if (!subject) {
      throw new NotFoundException(`Subject with ID '${id}' not found`);
    }

    try {
      await this.subjectRepository.remove(subject);
    } catch {
      throw new BadRequestException('Failed to delete subject');
    }
  }

  async findByCode(code: string): Promise<SubjectResponseDto | null> {
    const subject = await this.subjectRepository.findOne({
      where: { code },
    });

    return subject ? new SubjectResponseDto(subject) : null;
  }
}

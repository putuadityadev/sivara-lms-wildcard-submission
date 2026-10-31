import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  Scope,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { Material, MaterialStatus } from './entities/material.entity';
import {
  StudentMaterialProgress,
  StudentLearningStatus,
} from './entities/student-material-progress.entity';
import { Subject } from '../subject/entities/subject.entity';
import { Course } from '../course/entities/course.entity';
import {
  CreateMaterialDto,
  UpdateMaterialDto,
  MaterialResponseDto,
} from './dto';
import { InjectTenantRepository } from '../multi-tenant/decorators';
import { NotificationService } from '../notification/notification.service';
import { NotificationType } from '../notification/entities/notification.entity';
import { AcademicYearContextService } from '../academic-year/services/academic-year-context.service';

/**
 * MaterialService - Tenant-aware and Academic Year-scoped service
 * with Material Ownership & Course Scoping.
 */
@Injectable({ scope: Scope.REQUEST })
export class MaterialService {
  constructor(
    @InjectTenantRepository(Material)
    private readonly materialRepository: Repository<Material>,
    @InjectTenantRepository(Subject)
    private readonly subjectRepository: Repository<Subject>,
    @InjectTenantRepository(Course)
    private readonly courseRepository: Repository<Course>,
    @InjectTenantRepository(StudentMaterialProgress)
    private readonly progressRepository: Repository<StudentMaterialProgress>,
    private readonly notificationService: NotificationService,
  ) {}

  async create(
    createMaterialDto: CreateMaterialDto,
    userId?: string,
  ): Promise<MaterialResponseDto> {
    try {
      const academicYearId = AcademicYearContextService.getAcademicYearId();

      // Verify that the subject exists
      const subject = await this.subjectRepository.findOne({
        where: { id: createMaterialDto.subject_id },
      });

      if (!subject) {
        throw new NotFoundException(
          `Subject with ID '${createMaterialDto.subject_id}' not found`,
        );
      }

      // If course_id is provided, verify that the course exists
      if (createMaterialDto.course_id) {
        const course = await this.courseRepository.findOne({
          where: { id: createMaterialDto.course_id },
        });
        if (!course) {
          throw new NotFoundException(
            `Course with ID '${createMaterialDto.course_id}' not found`,
          );
        }
      }

      // Create material with academic_year_id, created_by, and course_id
      const material = this.materialRepository.create({
        ...createMaterialDto,
        academic_year_id: academicYearId,
        course_id: createMaterialDto.course_id || null,
        created_by: userId || (createMaterialDto as any).created_by,
      });

      const savedMaterial = await this.materialRepository.save(material);

      if (createMaterialDto.course_id) {
        try {
          const course = await this.courseRepository.findOne({
            where: { id: createMaterialDto.course_id },
          });
          if (course?.class_id) {
            await this.notificationService.sendToClass(course.class_id, {
              type: NotificationType.MATERIAL_NEW,
              title: `Materi Baru: ${savedMaterial.title}`,
              body: `Bahan ajar baru telah ditambahkan untuk mata pelajaran ${subject?.name || 'ini'}.`,
              data: {
                materialId: savedMaterial.id,
                route: '/materials',
              },
            });
          }
        } catch {
          // Non-blocking notification dispatch
        }
      }

      return this.findOne(savedMaterial.id);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(
        error.message || 'Failed to create material',
      );
    }
  }

  async findAll(options?: {
    subjectId?: string;
    courseId?: string;
    createdBy?: string;
  }): Promise<MaterialResponseDto[]> {
    let academicYearId: string | null = null;
    try {
      academicYearId = AcademicYearContextService.getAcademicYearId();
    } catch {
      // Academic year context not set
    }

    const queryBuilder = this.materialRepository
      .createQueryBuilder('material')
      .leftJoinAndSelect('material.subject', 'subject')
      .leftJoinAndSelect('material.creator', 'creator')
      .leftJoinAndSelect(
        'material.materialDetails',
        'materialDetail',
        'materialDetail.is_active = :isActive',
        { isActive: true },
      )
      .where('material.is_active = :isActive', { isActive: true });

    if (academicYearId) {
      queryBuilder.andWhere('material.academic_year_id = :academicYearId', {
        academicYearId,
      });
    }

    if (options?.subjectId) {
      queryBuilder.andWhere('material.subject_id = :subjectId', {
        subjectId: options.subjectId,
      });
    }

    if (options?.courseId) {
      queryBuilder.andWhere('material.course_id = :courseId', {
        courseId: options.courseId,
      });
    }

    if (options?.createdBy) {
      queryBuilder.andWhere('material.created_by = :createdBy', {
        createdBy: options.createdBy,
      });
    }

    const materials = await queryBuilder
      .orderBy('material.created_at', 'DESC')
      .addOrderBy('materialDetail.order_index', 'ASC')
      .getMany();

    return materials.map((material) => new MaterialResponseDto(material));
  }

  async findBySubject(subjectId: string): Promise<MaterialResponseDto[]> {
    return this.findAll({ subjectId });
  }

  /**
   * Find materials available for a specific course:
   * 1. Materials directly scoped to this course (course_id = :courseId)
   * 2. Global materials for this course's subject (subject_id = :subjectId AND course_id IS NULL)
   */
  async findForCourse(courseId: string): Promise<MaterialResponseDto[]> {
    const course = await this.courseRepository.findOne({
      where: { id: courseId },
    });

    if (!course) {
      throw new NotFoundException(`Course with ID '${courseId}' not found`);
    }

    const queryBuilder = this.materialRepository
      .createQueryBuilder('material')
      .leftJoinAndSelect('material.subject', 'subject')
      .leftJoinAndSelect('material.creator', 'creator')
      .leftJoinAndSelect(
        'material.materialDetails',
        'materialDetail',
        'materialDetail.is_active = :isActive',
        { isActive: true },
      )
      .where('material.is_active = :isActive', { isActive: true })
      .andWhere(
        '(material.course_id = :courseId OR (material.subject_id = :subjectId AND material.course_id IS NULL))',
        {
          courseId,
          subjectId: course.subject_id,
        },
      )
      .orderBy('material.created_at', 'DESC')
      .addOrderBy('materialDetail.order_index', 'ASC');

    const materials = await queryBuilder.getMany();
    return materials.map((m) => new MaterialResponseDto(m));
  }

  async findOne(id: string): Promise<MaterialResponseDto> {
    let academicYearId: string | null = null;
    try {
      academicYearId = AcademicYearContextService.getAcademicYearId();
    } catch {
      // optional
    }

    const queryBuilder = this.materialRepository
      .createQueryBuilder('material')
      .leftJoinAndSelect('material.subject', 'subject')
      .leftJoinAndSelect('material.creator', 'creator')
      .leftJoinAndSelect(
        'material.materialDetails',
        'materialDetail',
        'materialDetail.is_active = :isActive',
        { isActive: true },
      )
      .where('material.id = :id', { id });

    if (academicYearId) {
      queryBuilder.andWhere('material.academic_year_id = :academicYearId', {
        academicYearId,
      });
    }

    const material = await queryBuilder
      .orderBy('materialDetail.order_index', 'ASC')
      .getOne();

    if (!material) {
      throw new NotFoundException(`Material with ID '${id}' not found`);
    }

    return new MaterialResponseDto(material);
  }

  async update(
    id: string,
    updateMaterialDto: UpdateMaterialDto,
    userId?: string,
    userRole?: string,
  ): Promise<MaterialResponseDto> {
    const material = await this.materialRepository.findOne({
      where: { id },
    });

    if (!material) {
      throw new NotFoundException(`Material with ID '${id}' not found`);
    }

    // Ownership check: TEACHER can only edit materials they created
    if (
      userRole === 'TEACHER' &&
      userId &&
      material.created_by !== userId
    ) {
      throw new ForbiddenException(
        'You do not have permission to edit this material',
      );
    }

    try {
      await this.materialRepository.update({ id }, updateMaterialDto);
      return this.findOne(id);
    } catch {
      throw new BadRequestException('Failed to update material');
    }
  }

  async remove(
    id: string,
    userId?: string,
    userRole?: string,
  ): Promise<void> {
    const material = await this.materialRepository.findOne({
      where: { id },
    });

    if (!material) {
      throw new NotFoundException(`Material with ID '${id}' not found`);
    }

    // Ownership check: TEACHER can only delete materials they created
    if (
      userRole === 'TEACHER' &&
      userId &&
      material.created_by !== userId
    ) {
      throw new ForbiddenException(
        'You do not have permission to delete this material',
      );
    }

    try {
      await this.materialRepository.remove(material);
    } catch {
      throw new BadRequestException('Failed to delete material');
    }
  }

  async toggleStatus(id: string): Promise<MaterialResponseDto> {
    const material = await this.materialRepository.findOne({
      where: { id },
    });

    if (!material) {
      throw new NotFoundException(`Material with ID '${id}' not found`);
    }

    try {
      const newStatus = !material.is_active;
      await this.materialRepository.update({ id }, { is_active: newStatus });
      return this.findOne(id);
    } catch {
      throw new BadRequestException('Failed to toggle material status');
    }
  }

  async toggleCompletionStatus(id: string): Promise<MaterialResponseDto> {
    const material = await this.materialRepository.findOne({
      where: { id },
    });

    if (!material) {
      throw new NotFoundException(`Material with ID '${id}' not found`);
    }

    try {
      const newStatus =
        material.status === MaterialStatus.COMPLETED
          ? MaterialStatus.INCOMPLETE
          : MaterialStatus.COMPLETED;
      await this.materialRepository.update({ id }, { status: newStatus });
      return this.findOne(id);
    } catch {
      throw new BadRequestException(
        'Failed to toggle material completion status',
      );
    }
  }

  /**
   * Persist or update a student's learning progress for a specific material (ISS-011)
   */
  async updateStudentProgress(
    studentId: string,
    materialId: string,
    status: StudentLearningStatus,
  ): Promise<StudentMaterialProgress> {
    const material = await this.materialRepository.findOne({
      where: { id: materialId },
    });
    if (!material) {
      throw new NotFoundException(`Material with ID '${materialId}' not found`);
    }

    let progress = await this.progressRepository.findOne({
      where: { student_id: studentId, material_id: materialId },
    });

    if (progress) {
      progress.status = status;
      progress.last_accessed_at = new Date();
      return this.progressRepository.save(progress);
    }

    progress = this.progressRepository.create({
      student_id: studentId,
      material_id: materialId,
      status,
      last_accessed_at: new Date(),
    });

    return this.progressRepository.save(progress);
  }

  /**
   * Retrieve map of all material progress for the current student
   */
  async getStudentProgress(
    studentId: string,
  ): Promise<Record<string, StudentLearningStatus>> {
    const records = await this.progressRepository.find({
      where: { student_id: studentId },
    });

    const progressMap: Record<string, StudentLearningStatus> = {};
    for (const r of records) {
      progressMap[r.material_id] = r.status;
    }
    return progressMap;
  }

  /**
   * Toggle student completion between COMPLETED and IN_PROGRESS
   */
  async toggleStudentCompletion(
    studentId: string,
    materialId: string,
  ): Promise<{ materialId: string; status: StudentLearningStatus }> {
    const material = await this.materialRepository.findOne({
      where: { id: materialId },
    });
    if (!material) {
      throw new NotFoundException(`Material with ID '${materialId}' not found`);
    }

    let progress = await this.progressRepository.findOne({
      where: { student_id: studentId, material_id: materialId },
    });

    const nextStatus =
      progress && progress.status === StudentLearningStatus.COMPLETED
        ? StudentLearningStatus.IN_PROGRESS
        : StudentLearningStatus.COMPLETED;

    if (progress) {
      progress.status = nextStatus;
      progress.last_accessed_at = new Date();
      await this.progressRepository.save(progress);
    } else {
      progress = this.progressRepository.create({
        student_id: studentId,
        material_id: materialId,
        status: nextStatus,
        last_accessed_at: new Date(),
      });
      await this.progressRepository.save(progress);
    }

    return { materialId, status: nextStatus };
  }

  /**
   * Analytics: Teacher/Admin view of student engagement on a material
   */
  async getMaterialAnalytics(materialId: string) {
    const material = await this.materialRepository.findOne({
      where: { id: materialId },
    });
    if (!material) {
      throw new NotFoundException(`Material with ID '${materialId}' not found`);
    }

    const records = await this.progressRepository.find({
      where: { material_id: materialId },
      relations: ['student'],
      order: { last_accessed_at: 'DESC' },
    });

    const completed = records.filter(
      (r) => r.status === StudentLearningStatus.COMPLETED,
    ).length;
    const inProgress = records.filter(
      (r) => r.status === StudentLearningStatus.IN_PROGRESS,
    ).length;

    return {
      materialId,
      totalTracked: records.length,
      completedCount: completed,
      inProgressCount: inProgress,
      students: records.map((r) => ({
        studentId: r.student_id,
        name: r.student?.fullName || 'Siswa',
        status: r.status,
        lastAccessedAt: r.last_accessed_at,
      })),
    };
  }
}

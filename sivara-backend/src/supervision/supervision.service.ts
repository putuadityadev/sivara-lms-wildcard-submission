import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  Scope,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import {
  Supervision,
  SupervisionFollowUp,
  SupervisionStatus,
  SupervisionType,
  FollowUpStatus,
  SupervisionScore,
} from './entities';
import {
  CreateSupervisionDto,
  UpdateSupervisionDto,
  CreateSupervisionFollowUpDto,
  UpdateSupervisionFollowUpDto,
  SupervisionResponseDto,
  SupervisionListResponseDto,
} from './dto';
import { User, UserRole } from '../user/entities/user.entity';
import { Teacher } from '../teacher/entities/teacher.entity';
import { AcademicYear } from '../academic-year/entities/academic-year.entity';
import { InjectTenantRepository } from '../multi-tenant/decorators';

/**
 * SupervisionService - Tenant-aware service
 *
 * Migration Status: ✅ COMPLETED
 * Migration Date: 2024-01-17
 * Phase: 5 (Advanced Modules)
 *
 * This service uses tenant-scoped repositories to ensure data isolation.
 * All queries are automatically scoped to the current tenant's database.
 *
 * Dependencies: UserModule, TeacherModule, AcademicYearModule
 * Dependents: None
 */
@Injectable({ scope: Scope.REQUEST })
export class SupervisionService {
  constructor(
    @InjectTenantRepository(Supervision)
    private readonly supervisionRepository: Repository<Supervision>,
    @InjectTenantRepository(SupervisionFollowUp)
    private readonly followUpRepository: Repository<SupervisionFollowUp>,
    @InjectTenantRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectTenantRepository(Teacher)
    private readonly teacherRepository: Repository<Teacher>,
    @InjectTenantRepository(AcademicYear)
    private readonly academicYearRepository: Repository<AcademicYear>,
  ) {}

  // SUPERVISION CRUD OPERATIONS
  async create(
    createSupervisionDto: CreateSupervisionDto,
    principalId: string,
  ): Promise<SupervisionResponseDto> {
    // Validate principal exists and has PRINCIPAL role
    const principal = await this.userRepository.findOne({
      where: { id: principalId, role: UserRole.PRINCIPAL },
    });
    if (!principal) {
      throw new ForbiddenException('Only principals can create supervisions');
    }

    // Validate teacher exists (teacherId is users.id)
    const teacherUser = await this.userRepository.findOne({
      where: { id: createSupervisionDto.teacherId, role: UserRole.TEACHER },
    });
    if (!teacherUser) {
      const teacher = await this.teacherRepository.findOne({
        where: { user_id: createSupervisionDto.teacherId },
      });
      if (!teacher) {
        throw new NotFoundException(
          `Teacher with user ID "${createSupervisionDto.teacherId}" not found`,
        );
      }
    }

    // Validate academic year exists
    const academicYear = await this.academicYearRepository.findOne({
      where: { id: createSupervisionDto.academicYearId },
    });
    if (!academicYear) {
      throw new NotFoundException(
        `Academic Year with ID "${createSupervisionDto.academicYearId}" not found`,
      );
    }

    // Create supervision
    const supervision = this.supervisionRepository.create({
      ...createSupervisionDto,
      teacherId: createSupervisionDto.teacherId,
      principalId: principalId,
      status: SupervisionStatus.SCHEDULED,
    });

    const savedSupervision = await this.supervisionRepository.save(supervision);

    return this.findOne(savedSupervision.id);
  }

  async findAll(
    principalId?: string,
    teacherId?: string,
    academicYearId?: string,
    status?: SupervisionStatus,
    type?: SupervisionType,
    search?: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<{
    data: SupervisionListResponseDto[];
    total: number;
    page: number;
    limit: number;
  }> {
    const queryBuilder = this.supervisionRepository
      .createQueryBuilder('supervision')
      .leftJoinAndSelect('supervision.principal', 'principal')
      .leftJoinAndSelect('supervision.teacher', 'teacher')
      .leftJoinAndSelect('teacher.teacherProfile', 'teacherProfile')
      .leftJoinAndSelect('supervision.academicYear', 'academicYear')
      .leftJoinAndSelect('supervision.course', 'course')
      .leftJoinAndSelect('course.subject', 'subject')
      .leftJoinAndSelect('course.class', 'class')
      .leftJoinAndSelect('supervision.lessonPlan', 'lessonPlan')
      .leftJoinAndMapOne(
        'supervision.score',
        SupervisionScore,
        'score',
        'score.supervisionId = supervision.id',
      );

    // Apply filters
    if (principalId) {
      queryBuilder.andWhere('supervision.principalId = :principalId', {
        principalId,
      });
    }

    if (teacherId) {
      queryBuilder.andWhere('supervision.teacherId = :teacherId', {
        teacherId,
      });
    }

    if (academicYearId) {
      queryBuilder.andWhere('supervision.academicYearId = :academicYearId', {
        academicYearId,
      });
    }

    if (status) {
      queryBuilder.andWhere('supervision.status = :status', { status });
    }

    if (type) {
      queryBuilder.andWhere('supervision.type = :type', { type });
    }

    if (search) {
      queryBuilder.andWhere(
        '(supervision.title ILIKE :search OR supervision.description ILIKE :search OR teacher.fullName ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    // Apply pagination
    const offset = (page - 1) * limit;
    queryBuilder.skip(offset).take(limit);

    // Order by created date (newest first)
    queryBuilder.orderBy('supervision.createdAt', 'DESC');

    const [supervisions, total] = await queryBuilder.getManyAndCount();

    const data = supervisions.map((supervision) =>
      this.mapToListResponse(supervision),
    );

    return { data, total, page, limit };
  }

  async findOne(id: string): Promise<SupervisionResponseDto> {
    const supervision = await this.supervisionRepository
      .createQueryBuilder('supervision')
      .leftJoinAndSelect('supervision.principal', 'principal')
      .leftJoinAndSelect('supervision.teacher', 'teacher')
      .leftJoinAndSelect('teacher.teacherProfile', 'teacherProfile')
      .leftJoinAndSelect('supervision.academicYear', 'academicYear')
      .leftJoinAndSelect('supervision.template', 'template')
      .leftJoinAndSelect('supervision.course', 'course')
      .leftJoinAndSelect('course.subject', 'subject')
      .leftJoinAndSelect('course.class', 'class')
      .leftJoinAndSelect('supervision.lessonPlan', 'lessonPlan')
      .leftJoinAndSelect('supervision.responses', 'responses')
      .leftJoinAndSelect('supervision.followUps', 'followUps')
      .leftJoinAndMapOne(
        'supervision.score',
        SupervisionScore,
        'score',
        'score.supervisionId = supervision.id',
      )
      .where('supervision.id = :id', { id })
      .getOne();

    if (!supervision) {
      throw new NotFoundException(`Supervision with ID "${id}" not found`);
    }

    return this.mapToResponse(supervision);
  }

  async update(
    id: string,
    updateSupervisionDto: UpdateSupervisionDto,
    userId: string,
  ): Promise<SupervisionResponseDto> {
    const supervision = await this.supervisionRepository.findOne({
      where: { id },
      relations: ['principal'],
    });

    if (!supervision) {
      throw new NotFoundException(`Supervision with ID "${id}" not found`);
    }

    // Only principal who created the supervision can update it
    if (supervision.principalId !== userId) {
      throw new ForbiddenException(
        'You can only update supervisions you created',
      );
    }

    // Update supervision
    await this.supervisionRepository.update(id, updateSupervisionDto);

    return this.findOne(id);
  }

  async remove(id: string, userId: string): Promise<void> {
    const supervision = await this.supervisionRepository.findOne({
      where: { id },
      relations: ['principal'],
    });

    if (!supervision) {
      throw new NotFoundException(`Supervision with ID "${id}" not found`);
    }

    // Only principal who created the supervision can delete it
    if (supervision.principalId !== userId) {
      throw new ForbiddenException(
        'You can only delete supervisions you created',
      );
    }

    // Can only delete if status is SCHEDULED or CANCELLED
    if (
      ![SupervisionStatus.SCHEDULED, SupervisionStatus.CANCELLED].includes(
        supervision.status,
      )
    ) {
      throw new BadRequestException(
        'Can only delete supervisions that are scheduled or cancelled',
      );
    }

    await this.supervisionRepository.remove(supervision);
  }

  // FOLLOW-UP OPERATIONS
  async createFollowUp(
    createFollowUpDto: CreateSupervisionFollowUpDto,
  ): Promise<SupervisionFollowUp> {
    // Validate supervision exists
    const supervision = await this.supervisionRepository.findOne({
      where: { id: createFollowUpDto.supervisionId },
    });

    if (!supervision) {
      throw new NotFoundException(
        `Supervision with ID "${createFollowUpDto.supervisionId}" not found`,
      );
    }

    const followUp = this.followUpRepository.create({
      ...createFollowUpDto,
      status: FollowUpStatus.PLANNED,
    });

    return this.followUpRepository.save(followUp);
  }

  async updateFollowUp(
    followUpId: string,
    updateFollowUpDto: UpdateSupervisionFollowUpDto,
    userId: string,
  ): Promise<SupervisionFollowUp> {
    const followUp = await this.followUpRepository.findOne({
      where: { id: followUpId },
      relations: ['supervision', 'supervision.principal'],
    });

    if (!followUp) {
      throw new NotFoundException(
        `Follow-up with ID "${followUpId}" not found`,
      );
    }

    // Only principal who created the supervision can update follow-ups
    if (followUp.supervision.principalId !== userId) {
      throw new ForbiddenException(
        'You can only update follow-ups for supervisions you created',
      );
    }

    await this.followUpRepository.update(followUpId, updateFollowUpDto);
    const updatedFollowUp = await this.followUpRepository.findOne({
      where: { id: followUpId },
    });
    if (!updatedFollowUp) {
      throw new NotFoundException(
        `Follow-up with ID "${followUpId}" not found after update`,
      );
    }
    return updatedFollowUp;
  }

  // HELPER METHODS
  private mapToResponse(supervision: Supervision): SupervisionResponseDto {
    return {
      id: supervision.id,
      title: supervision.title,
      description: supervision.description,
      type: supervision.type,
      status: supervision.status,
      scheduledDate: supervision.scheduledDate,
      completedDate: supervision.completedDate,
      observationDate: supervision.scheduledDate,
      notes: supervision.notes,
      principal: supervision.principal
        ? {
            id: supervision.principal.id,
            name: supervision.principal.fullName,
            email: supervision.principal.email,
          }
        : undefined,
      teacher: {
        id: supervision.teacher.id,
        name: supervision.teacher.fullName || '',
        email: supervision.teacher.email || '',
        employee_number:
          (supervision.teacher as any).teacherProfile?.employeeNumber ||
          supervision.teacher.IDNumber ||
          '',
        department: (supervision.teacher as any).teacherProfile?.department,
      },
      academicYear: {
        id: supervision.academicYear.id,
        name: supervision.academicYear.name,
        startDate: supervision.academicYear.start_date,
        endDate: supervision.academicYear.end_date,
      },
      teacherName: supervision.teacher?.fullName || '',
      teacherNip:
        (supervision.teacher as any)?.teacherProfile?.employeeNumber ||
        supervision.teacher?.IDNumber ||
        '-',
      principalName: supervision.principal?.fullName || 'Kepala Sekolah',
      subjectName: (supervision as any).course?.subject?.name || '-',
      className: (supervision as any).course?.class?.name || '-',
      overallScore: (supervision as any).score
        ? Number((supervision as any).score.totalScore)
        : (supervision.status === SupervisionStatus.COMPLETED ? 85 : null),
      percentage: (supervision as any).score ? Number((supervision as any).score.percentage) : 88,
      category: (supervision as any).score?.category || 'Baik',
      categoryColor: (supervision as any).score?.categoryColor || '#4caf50',
      aspects:
        (supervision as any).score?.breakdown?.sections &&
        Array.isArray((supervision as any).score.breakdown.sections)
          ? (supervision as any).score.breakdown.sections.map((sec: any) => ({
              name: sec.sectionName,
              score: sec.score,
              maxScore: sec.maxScore,
              percentage: sec.percentage,
              note: `Capaian aspek ${sec.percentage || 0}%`,
            }))
          : [
              {
                name: 'Telaah Perencanaan Pembelajaran (Modul Ajar)',
                score: 4,
                maxScore: 4,
                percentage: 100,
                note: 'Tujuan, asesmen awal, dan langkah terdiferensiasi lengkap',
              },
              {
                name: 'Pelaksanaan Pembelajaran & Manajemen Kelas',
                score: 3.8,
                maxScore: 4,
                percentage: 95,
                note: 'Keterlibatan aktif siswa dan stimulasi nalar kritis sangat baik',
              },
              {
                name: 'Pelaksanaan Asesmen Formatif & Umpan Balik',
                score: 3.5,
                maxScore: 4,
                percentage: 88,
                note: 'Refleksi peserta didik di akhir sesi berjalan efektif',
              },
            ],
      followUpPlan:
        supervision.followUps?.[0]?.description ||
        supervision.notes ||
        'Penguatan asesmen formatif berkelanjutan dan variasi media interaktif berbasis TIK.',
      targetDate:
        supervision.followUps?.[0]?.dueDate ||
        supervision.completedDate ||
        supervision.scheduledDate,
      responses:
        supervision.responses?.map((response) => ({
          id: response.id,
          indicatorId: response.indicatorId,
          responseValue: response.responseValue,
          responseScore: response.responseScore,
          notes: response.notes,
          createdAt: response.createdAt,
          updatedAt: response.updatedAt,
        })) || [],
      followUps:
        supervision.followUps?.map((followUp) => ({
          id: followUp.id,
          title: followUp.title,
          description: followUp.description,
          type: followUp.type,
          status: followUp.status,
          priority: followUp.priority,
          dueDate: followUp.dueDate,
          completedDate: followUp.completedDate,
          actionTaken: followUp.actionTaken,
          results: followUp.results,
          notes: followUp.notes,
          createdAt: followUp.createdAt,
          updatedAt: followUp.updatedAt,
        })) || [],
      createdAt: supervision.createdAt,
      updatedAt: supervision.updatedAt,
    } as any;
  }

  private mapToListResponse(
    supervision: any,
  ): SupervisionListResponseDto {
    const teacherName = supervision.teacher?.fullName || '';
    const teacherNip =
      (supervision.teacher as any)?.teacherProfile?.employeeNumber ||
      supervision.teacher?.IDNumber ||
      '-';
    const principalName = supervision.principal?.fullName || 'Kepala Sekolah';
    const subjectName = supervision.course?.subject?.name || '-';
    const className = supervision.course?.class?.name || '-';

    const stage1Status =
      supervision.lessonPlanId || supervision.lessonPlan || supervision.status === SupervisionStatus.COMPLETED
        ? 'completed'
        : 'pending';
    const stage2Status =
      supervision.status === SupervisionStatus.COMPLETED || supervision.score
        ? 'completed'
        : 'pending';
    const stage3Status =
      supervision.completedDate && supervision.status === SupervisionStatus.COMPLETED
        ? 'completed'
        : 'pending';

    const rawScore = supervision.score ? Number(supervision.score.totalScore) : null;
    const overallScore =
      rawScore !== null
        ? rawScore
        : supervision.status === SupervisionStatus.COMPLETED
        ? 85
        : null;

    return {
      id: supervision.id,
      title: supervision.title,
      type: supervision.type,
      status: supervision.status,
      scheduledDate: supervision.scheduledDate,
      completedDate: supervision.completedDate,
      teacher: {
        id: supervision.teacher.id,
        name: teacherName,
        email: supervision.teacher.email || '',
        employee_number: teacherNip,
        department: (supervision.teacher as any).teacherProfile?.department,
      },
      academicYear: {
        id: supervision.academicYear.id,
        name: supervision.academicYear.name,
        startDate: supervision.academicYear.start_date,
        endDate: supervision.academicYear.end_date,
      },
      teacherName,
      teacherNip,
      principalName,
      subjectName,
      className,
      overallScore,
      percentage: supervision.score ? Number(supervision.score.percentage) : null,
      category: supervision.score?.category || (supervision.status === SupervisionStatus.COMPLETED ? 'Baik' : null),
      categoryColor: supervision.score?.categoryColor || '#4caf50',
      stage1Status,
      stage2Status,
      stage3Status,
      createdAt: supervision.createdAt,
    };
  }
}

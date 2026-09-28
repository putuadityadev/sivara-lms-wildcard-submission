import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  Scope,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  Supervision,
  SupervisionStatus,
  SupervisionType,
} from '../entities/supervision.entity';
import { SupervisionResponse } from '../entities/supervision-response.entity';
import { SupervisionFollowUp } from '../entities/supervision-follow-up.entity';
import { SupervisionTemplate } from '../entities/supervision-template.entity';
import { LessonPlan } from '../entities/lesson-plan.entity';
import { SupervisionScore } from '../entities/supervision-score.entity';
import { User, UserRole } from '../../user/entities/user.entity';
import { Teacher } from '../../teacher/entities/teacher.entity';
import { AcademicYear } from '../../academic-year/entities/academic-year.entity';
import { Course } from '../../course/entities/course.entity';
import { InjectTenantRepository } from '../../multi-tenant/decorators';
import { ScoringService, ScoreResult } from './scoring.service';
import {
  CreateSupervisionDto,
  UpdateSupervisionDto,
  SaveResponsesDto,
  SubmitSupervisionDto,
  SupervisionResponseDto,
} from '../dto/supervision';

/**
 * WeeklySupervisionService - Tenant-aware service for weekly supervision
 *
 * This service manages weekly supervision with template-based scoring.
 * All queries are automatically scoped to the current tenant's database.
 */
@Injectable({ scope: Scope.REQUEST })
export class WeeklySupervisionService {
  constructor(
    @InjectTenantRepository(Supervision)
    private readonly supervisionRepository: Repository<Supervision>,
    @InjectTenantRepository(SupervisionResponse)
    private readonly responseRepository: Repository<SupervisionResponse>,
    @InjectTenantRepository(SupervisionFollowUp)
    private readonly followUpRepository: Repository<SupervisionFollowUp>,
    @InjectTenantRepository(SupervisionTemplate)
    private readonly templateRepository: Repository<SupervisionTemplate>,
    @InjectTenantRepository(LessonPlan)
    private readonly lessonPlanRepository: Repository<LessonPlan>,
    @InjectTenantRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectTenantRepository(Teacher)
    private readonly teacherRepository: Repository<Teacher>,
    @InjectTenantRepository(AcademicYear)
    private readonly academicYearRepository: Repository<AcademicYear>,
    @InjectTenantRepository(Course)
    private readonly courseRepository: Repository<Course>,
    private readonly scoringService: ScoringService,
  ) {}

  /**
   * Helper method to check if user can modify a supervision
   * Principals can modify:
   * - Auto-generated supervisions (principalId = null)
   * - Supervisions they created (principalId = userId)
   */
  private async canModifySupervision(
    supervision: Supervision,
    userId: string,
  ): Promise<boolean> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      return false;
    }

    // Teachers cannot modify supervisions
    if (user.role === UserRole.TEACHER) {
      return false;
    }

    // Principals can modify auto-generated supervisions or their own
    if (user.role === UserRole.PRINCIPAL) {
      // Auto-generated supervision (no principal assigned)
      if (!supervision.principalId) {
        return true;
      }
      // Own supervision
      if (supervision.principalId === userId) {
        return true;
      }
    }

    return false;
  }

  /**
   * Create a new supervision
   */
  async create(
    createSupervisionDto: CreateSupervisionDto,
    principalId: string,
  ): Promise<SupervisionResponseDto> {
    // Validate principal exists
    const principal = await this.userRepository.findOne({
      where: { id: principalId, role: UserRole.PRINCIPAL },
    });
    if (!principal) {
      throw new ForbiddenException('Only principals can create supervisions');
    }

    // Validate teacher exists - accept both user_id and teacher_id
    // First try to find by teacher.id
    let teacher = await this.teacherRepository.findOne({
      where: { id: createSupervisionDto.teacherId },
    });

    // If not found, try to find by user_id (for compatibility with frontend)
    if (!teacher) {
      teacher = await this.teacherRepository.findOne({
        where: { user_id: createSupervisionDto.teacherId },
      });
    }

    if (!teacher) {
      throw new NotFoundException(
        `Teacher with ID "${createSupervisionDto.teacherId}" not found`,
      );
    }

    // Use the actual teacher.id for the supervision record
    const actualTeacherId = teacher.id;

    // Validate academic year exists
    const academicYear = await this.academicYearRepository.findOne({
      where: { id: createSupervisionDto.academicYearId },
    });
    if (!academicYear) {
      throw new NotFoundException(
        `Academic Year with ID "${createSupervisionDto.academicYearId}" not found`,
      );
    }

    // Validate template if provided
    if (createSupervisionDto.templateId) {
      const template = await this.templateRepository.findOne({
        where: { id: createSupervisionDto.templateId },
      });
      if (!template) {
        throw new NotFoundException(
          `Template with ID "${createSupervisionDto.templateId}" not found`,
        );
      }
      // Validate template has a valid structure
      if (
        !template.structure ||
        !template.structure.sections ||
        template.structure.sections.length === 0
      ) {
        throw new BadRequestException(
          `Template "${template.name}" does not have a valid structure. Please use a complete template.`,
        );
      }
    }

    // Validate course if provided
    if (createSupervisionDto.courseId) {
      const course = await this.courseRepository.findOne({
        where: { id: createSupervisionDto.courseId },
      });
      if (!course) {
        throw new NotFoundException(
          `Course with ID "${createSupervisionDto.courseId}" not found`,
        );
      }
    }

    // Check for duplicate supervision (same teacher, course, week, academic year)
    if (createSupervisionDto.weekNumber && createSupervisionDto.courseId) {
      const existingSupervision = await this.supervisionRepository.findOne({
        where: {
          teacherId: actualTeacherId,
          courseId: createSupervisionDto.courseId,
          weekNumber: createSupervisionDto.weekNumber,
          academicYearId: createSupervisionDto.academicYearId,
        },
      });
      if (existingSupervision) {
        throw new BadRequestException(
          `Supervision already exists for this teacher, course, and week`,
        );
      }
    }

    // Create supervision with the actual teacher.id
    const supervision = this.supervisionRepository.create({
      ...createSupervisionDto,
      teacherId: actualTeacherId, // Use the actual teacher.id from teachers table
      principalId,
      status: SupervisionStatus.SCHEDULED,
    });

    const savedSupervision = await this.supervisionRepository.save(supervision);

    return this.findOne(savedSupervision.id);
  }

  /**
   * Find all supervisions with filters and pagination
   */
  async findAll(
    principalId?: string,
    teacherId?: string,
    academicYearId?: string,
    status?: SupervisionStatus,
    type?: SupervisionType,
    search?: string,
    page: number = 1,
    limit: number = 10,
    currentUserId?: string,
    currentUserRole?: UserRole,
  ): Promise<{
    data: SupervisionResponseDto[];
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
      );

    // If user is a teacher, only show their own supervisions
    if (currentUserRole === UserRole.TEACHER) {
      queryBuilder.andWhere('supervision.teacher_id = :currentUserId', {
        currentUserId,
      });
    }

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

    // Order by scheduled date (newest first)
    queryBuilder.orderBy('supervision.scheduledDate', 'DESC');

    const [supervisions, total] = await queryBuilder.getManyAndCount();

    const data = supervisions.map((supervision) => {
      // Calculate score if supervision is completed and has template
      let score: ScoreResult | undefined = undefined;
      if (
        supervision.status === SupervisionStatus.COMPLETED &&
        supervision.template &&
        supervision.responses &&
        supervision.responses.length > 0
      ) {
        const indicatorResponses = supervision.responses.map((r) => ({
          indicatorId: r.indicatorId,
          responseValue: r.responseValue,
          responseScore: Number(r.responseScore),
        }));

        score = this.scoringService.calculateScore(
          supervision.template.structure,
          supervision.template.scoringRules,
          indicatorResponses,
        );
      }

      return SupervisionResponseDto.fromEntity(supervision, score);
    });

    return { data, total, page, limit };
  }

  /**
   * Find a single supervision by ID with full relations
   */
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

    // Calculate score if supervision is completed and has template
    let score: ScoreResult | undefined = undefined;
    if (
      supervision.status === SupervisionStatus.COMPLETED &&
      supervision.template &&
      supervision.responses &&
      supervision.responses.length > 0
    ) {
      const indicatorResponses = supervision.responses.map((r) => ({
        indicatorId: r.indicatorId,
        responseValue: r.responseValue,
        responseScore: Number(r.responseScore),
      }));

      score = this.scoringService.calculateScore(
        supervision.template.structure,
        supervision.template.scoringRules,
        indicatorResponses,
      );
    }

    return SupervisionResponseDto.fromEntity(supervision, score);
  }

  /**
   * Update supervision (save draft)
   */
  async update(
    id: string,
    updateSupervisionDto: UpdateSupervisionDto,
    userId: string,
  ): Promise<SupervisionResponseDto> {
    const supervision = await this.supervisionRepository.findOne({
      where: { id },
    });

    if (!supervision) {
      throw new NotFoundException(`Supervision with ID "${id}" not found`);
    }

    // Check if user can modify this supervision
    const canModify = await this.canModifySupervision(supervision, userId);
    if (!canModify) {
      throw new ForbiddenException(
        'You can only update supervisions you created or auto-generated supervisions',
      );
    }

    // Update fields
    if (updateSupervisionDto.title) {
      supervision.title = updateSupervisionDto.title;
    }
    if (updateSupervisionDto.description !== undefined) {
      supervision.description = updateSupervisionDto.description;
    }
    if (updateSupervisionDto.status) {
      supervision.status = updateSupervisionDto.status;
    }
    if (updateSupervisionDto.completedDate) {
      supervision.completedDate = new Date(updateSupervisionDto.completedDate);
    }
    if (updateSupervisionDto.notes !== undefined) {
      supervision.notes = updateSupervisionDto.notes;
    }

    await this.supervisionRepository.save(supervision);

    return this.findOne(id);
  }

  /**
   * Save responses (bulk save)
   */
  async saveResponses(
    id: string,
    saveResponsesDto: SaveResponsesDto,
    userId: string,
  ): Promise<SupervisionResponseDto> {
    // Load supervision WITHOUT responses relation to avoid entity tracking issues
    const supervision = await this.supervisionRepository.findOne({
      where: { id },
      relations: ['template'],
    });

    if (!supervision) {
      throw new NotFoundException(`Supervision with ID "${id}" not found`);
    }

    // Check if user can modify this supervision
    const canModify = await this.canModifySupervision(supervision, userId);
    if (!canModify) {
      throw new ForbiddenException(
        'You can only save responses for supervisions you created or auto-generated supervisions',
      );
    }

    // Validate template exists
    if (!supervision.template) {
      throw new BadRequestException('Cannot save responses without a template');
    }

    // Validate all indicator IDs exist in template
    const templateIndicatorIds = new Set<string>();
    for (const section of supervision.template.structure.sections) {
      for (const indicator of section.indicators) {
        templateIndicatorIds.add(indicator.id);
      }
    }

    for (const response of saveResponsesDto.responses) {
      if (!templateIndicatorIds.has(response.indicatorId)) {
        throw new BadRequestException(
          `Indicator ID "${response.indicatorId}" not found in template`,
        );
      }
    }

    // Delete ALL existing responses for this supervision using a direct delete query
    // This ensures no orphaned entities remain and TypeORM doesn't track them
    await this.responseRepository
      .createQueryBuilder()
      .delete()
      .from(SupervisionResponse)
      .where('supervisionId = :supervisionId', { supervisionId: id })
      .execute();

    // Create new responses
    const responses = saveResponsesDto.responses.map((r) =>
      this.responseRepository.create({
        supervisionId: id,
        indicatorId: r.indicatorId,
        responseValue: r.responseValue,
        responseScore: r.responseScore,
        notes: r.notes,
      }),
    );

    // Save new responses
    await this.responseRepository.save(responses);

    // Update supervision status to IN_PROGRESS if still SCHEDULED
    if (supervision.status === SupervisionStatus.SCHEDULED) {
      await this.supervisionRepository.update(id, {
        status: SupervisionStatus.IN_PROGRESS,
      });
    }

    return this.findOne(id);
  }

  /**
   * Submit supervision (finalize)
   */
  async submit(
    id: string,
    submitSupervisionDto: SubmitSupervisionDto,
    userId: string,
  ): Promise<SupervisionResponseDto> {
    const supervision = await this.supervisionRepository.findOne({
      where: { id },
      relations: ['template', 'responses', 'lessonPlan'],
    });

    if (!supervision) {
      throw new NotFoundException(`Supervision with ID "${id}" not found`);
    }

    // Check if user can modify this supervision
    const canModify = await this.canModifySupervision(supervision, userId);
    if (!canModify) {
      throw new ForbiddenException(
        'You can only submit supervisions you created or auto-generated supervisions',
      );
    }

    // Assign principal if this is an auto-generated supervision
    if (!supervision.principalId) {
      supervision.principalId = userId;
    }

    // Validate supervision is not already completed
    if (supervision.status === SupervisionStatus.COMPLETED) {
      throw new BadRequestException('Supervision is already completed');
    }

    // Validate template exists
    if (!supervision.template) {
      throw new BadRequestException(
        'Cannot submit supervision without a template',
      );
    }

    // Check RPP for weekly monitoring (soft warning, not blocking)
    let rppWarning: string | null = null;
    if (
      supervision.type === SupervisionType.WEEKLY_MONITORING &&
      !supervision.lessonPlan
    ) {
      rppWarning = 'Catatan: RPP belum tersedia untuk minggu ini.';
      // Add to notes if not already present
      if (!supervision.notes?.includes(rppWarning)) {
        supervision.notes = supervision.notes
          ? `${supervision.notes}\n\n${rppWarning}`
          : rppWarning;
      }
    }

    // Validate all required indicators are filled
    const indicatorResponses = supervision.responses.map((r) => ({
      indicatorId: r.indicatorId,
      responseValue: r.responseValue,
      responseScore: Number(r.responseScore),
    }));

    const allRequiredFilled =
      this.scoringService.areAllRequiredIndicatorsFilled(
        supervision.template.structure,
        indicatorResponses,
      );

    if (!allRequiredFilled) {
      const missingIndicators =
        this.scoringService.getMissingRequiredIndicators(
          supervision.template.structure,
          indicatorResponses,
        );
      throw new BadRequestException(
        `Missing required indicators: ${missingIndicators.map((i) => i.name).join(', ')}`,
      );
    }

    // Update supervision
    supervision.status = SupervisionStatus.COMPLETED;
    supervision.completedDate = new Date();
    if (submitSupervisionDto.notes) {
      supervision.notes = submitSupervisionDto.notes;
    }

    await this.supervisionRepository.save(supervision);

    return this.findOne(id);
  }

  /**
   * Delete supervision (only if SCHEDULED or CANCELLED)
   */
  async delete(id: string, userId: string): Promise<void> {
    const supervision = await this.supervisionRepository.findOne({
      where: { id },
    });

    if (!supervision) {
      throw new NotFoundException(`Supervision with ID "${id}" not found`);
    }

    // Check if user can modify this supervision
    const canModify = await this.canModifySupervision(supervision, userId);
    if (!canModify) {
      throw new ForbiddenException(
        'You can only delete supervisions you created or auto-generated supervisions',
      );
    }

    // Can only delete if SCHEDULED or CANCELLED
    if (
      supervision.status !== SupervisionStatus.SCHEDULED &&
      supervision.status !== SupervisionStatus.CANCELLED
    ) {
      throw new BadRequestException(
        'Can only delete supervisions that are scheduled or cancelled',
      );
    }

    await this.supervisionRepository.remove(supervision);
  }

  /**
   * ========================================
   * FOLLOW-UP METHODS
   * ========================================
   */

  /**
   * Create a follow-up for a supervision
   */
  async createFollowUp(
    supervisionId: string,
    createFollowUpDto: any,
    userId: string,
  ): Promise<any> {
    const supervision = await this.supervisionRepository.findOne({
      where: { id: supervisionId },
      relations: ['followUps', 'principal'],
    });

    if (!supervision) {
      throw new NotFoundException(
        `Supervision with ID "${supervisionId}" not found`,
      );
    }

    // Get user to check role
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Authorization logic:
    // 1. If supervision has no principal (auto-generated), any principal can add follow-ups
    // 2. If supervision has a principal, only that principal can add follow-ups
    // 3. Teachers cannot add follow-ups (only update them)
    if (user.role === UserRole.TEACHER) {
      throw new ForbiddenException(
        'Teachers cannot create follow-ups, only principals can',
      );
    }

    if (user.role === UserRole.PRINCIPAL) {
      // If supervision has a principal assigned, check if it's the same user
      if (supervision.principalId && supervision.principalId !== userId) {
        throw new ForbiddenException(
          'You can only add follow-ups to supervisions you created or auto-generated supervisions',
        );
      }
      // If principalId is null (auto-generated), any principal can add follow-ups
      // If principalId matches userId, principal can add follow-ups
    }

    // Validate due date is in the future
    const dueDate = new Date(createFollowUpDto.dueDate);
    if (dueDate < new Date()) {
      throw new BadRequestException('Due date must be in the future');
    }

    // Create follow-up
    const followUp = this.followUpRepository.create({
      ...createFollowUpDto,
      supervisionId,
      dueDate,
    });

    const savedFollowUp = await this.followUpRepository.save(followUp);

    return savedFollowUp;
  }

  /**
   * Update a follow-up
   */
  async updateFollowUp(
    supervisionId: string,
    followUpId: string,
    updateFollowUpDto: any,
    userId: string,
    userRole: UserRole,
  ): Promise<any> {
    const supervision = await this.supervisionRepository.findOne({
      where: { id: supervisionId },
    });

    if (!supervision) {
      throw new NotFoundException(
        `Supervision with ID "${supervisionId}" not found`,
      );
    }

    const followUp = await this.followUpRepository.findOne({
      where: { id: followUpId, supervisionId },
    });

    if (!followUp) {
      throw new NotFoundException(
        `Follow-up with ID "${followUpId}" not found`,
      );
    }

    // Principal can update all fields, Teacher can only update status, actionTaken, results
    if (userRole === UserRole.TEACHER) {
      // Teacher can only update their own supervision's follow-ups
      const teacher = await this.teacherRepository.findOne({
        where: { user_id: userId },
      });
      if (!teacher || supervision.teacherId !== teacher.id) {
        throw new ForbiddenException(
          'You can only update follow-ups for your own supervisions',
        );
      }

      // Teacher can only update specific fields
      if (updateFollowUpDto.status) {
        followUp.status = updateFollowUpDto.status;
      }
      if (updateFollowUpDto.actionTaken !== undefined) {
        followUp.actionTaken = updateFollowUpDto.actionTaken;
      }
      if (updateFollowUpDto.results !== undefined) {
        followUp.results = updateFollowUpDto.results;
      }
      if (updateFollowUpDto.completedDate) {
        followUp.completedDate = new Date(updateFollowUpDto.completedDate);
      }
    } else if (userRole === UserRole.PRINCIPAL) {
      // Principal can update all fields
      const canModify = await this.canModifySupervision(supervision, userId);
      if (!canModify) {
        throw new ForbiddenException(
          'You can only update follow-ups for supervisions you created or auto-generated supervisions',
        );
      }

      if (updateFollowUpDto.title) {
        followUp.title = updateFollowUpDto.title;
      }
      if (updateFollowUpDto.description) {
        followUp.description = updateFollowUpDto.description;
      }
      if (updateFollowUpDto.status) {
        followUp.status = updateFollowUpDto.status;
      }
      if (updateFollowUpDto.priority) {
        followUp.priority = updateFollowUpDto.priority;
      }
      if (updateFollowUpDto.dueDate) {
        followUp.dueDate = new Date(updateFollowUpDto.dueDate);
      }
      if (updateFollowUpDto.completedDate) {
        followUp.completedDate = new Date(updateFollowUpDto.completedDate);
      }
      if (updateFollowUpDto.actionTaken !== undefined) {
        followUp.actionTaken = updateFollowUpDto.actionTaken;
      }
      if (updateFollowUpDto.results !== undefined) {
        followUp.results = updateFollowUpDto.results;
      }
      if (updateFollowUpDto.notes !== undefined) {
        followUp.notes = updateFollowUpDto.notes;
      }
    }

    await this.followUpRepository.save(followUp);

    return followUp;
  }

  /**
   * Delete a follow-up
   */
  async deleteFollowUp(
    supervisionId: string,
    followUpId: string,
    userId: string,
  ): Promise<void> {
    const supervision = await this.supervisionRepository.findOne({
      where: { id: supervisionId },
    });

    if (!supervision) {
      throw new NotFoundException(
        `Supervision with ID "${supervisionId}" not found`,
      );
    }

    // Check if user can modify this supervision
    const canModify = await this.canModifySupervision(supervision, userId);
    if (!canModify) {
      throw new ForbiddenException(
        'You can only delete follow-ups for supervisions you created or auto-generated supervisions',
      );
    }

    const followUp = await this.followUpRepository.findOne({
      where: { id: followUpId, supervisionId },
    });

    if (!followUp) {
      throw new NotFoundException(
        `Follow-up with ID "${followUpId}" not found`,
      );
    }

    await this.followUpRepository.remove(followUp);
  }
}

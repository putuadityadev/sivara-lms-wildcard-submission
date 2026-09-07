import { Injectable, Scope } from '@nestjs/common';
import { Repository, Between } from 'typeorm';
import {
  Supervision,
  SupervisionStatus,
  SupervisionType,
} from '../entities/supervision.entity';
import {
  SupervisionFollowUp,
  FollowUpStatus,
} from '../entities/supervision-follow-up.entity';
import { LessonPlan } from '../entities/lesson-plan.entity';
import { Teacher, TeacherStatus } from '../../teacher/entities/teacher.entity';
import { InjectTenantRepository } from '../../multi-tenant/decorators';
import { ScoringService } from './scoring.service';

/**
 * DashboardService - Tenant-aware service for dashboard data
 *
 * This service provides summary and analytics data for principal and teacher dashboards.
 * All queries are automatically scoped to the current tenant's database.
 */
@Injectable({ scope: Scope.REQUEST })
export class DashboardService {
  constructor(
    @InjectTenantRepository(Supervision)
    private readonly supervisionRepository: Repository<Supervision>,
    @InjectTenantRepository(SupervisionFollowUp)
    private readonly followUpRepository: Repository<SupervisionFollowUp>,
    @InjectTenantRepository(LessonPlan)
    private readonly lessonPlanRepository: Repository<LessonPlan>,
    @InjectTenantRepository(Teacher)
    private readonly teacherRepository: Repository<Teacher>,
    private readonly scoringService: ScoringService,
  ) {}

  /**
   * Get principal dashboard summary
   */
  async getPrincipalSummary(academicYearId: string): Promise<{
    totalActiveTeachers: number;
    supervisionsCompletedThisWeek: number;
    supervisionsPendingReview: number;
    averageScoreThisWeek: number;
  }> {
    // Get total active teachers
    const totalActiveTeachers = await this.teacherRepository.count({
      where: { status: TeacherStatus.ACTIVE },
    });

    // Get current week date range
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);

    // Get supervisions completed this week
    const supervisionsCompletedThisWeek =
      await this.supervisionRepository.count({
        where: {
          academicYearId,
          status: SupervisionStatus.COMPLETED,
          completedDate: Between(startOfWeek, endOfWeek),
        },
      });

    // Get supervisions pending review
    const supervisionsPendingReview = await this.supervisionRepository.count({
      where: {
        academicYearId,
        status: SupervisionStatus.SCHEDULED,
      },
    });

    // Calculate average score this week
    const completedSupervisions = await this.supervisionRepository.find({
      where: {
        academicYearId,
        status: SupervisionStatus.COMPLETED,
        completedDate: Between(startOfWeek, endOfWeek),
      },
      relations: ['template', 'responses'],
    });

    let totalScore = 0;
    let countWithScore = 0;

    for (const supervision of completedSupervisions) {
      if (
        supervision.template &&
        supervision.responses &&
        supervision.responses.length > 0
      ) {
        const indicatorResponses = supervision.responses.map((r) => ({
          indicatorId: r.indicatorId,
          responseValue: r.responseValue,
          responseScore: Number(r.responseScore),
        }));

        const scoreResult = this.scoringService.calculateScore(
          supervision.template.structure,
          supervision.template.scoringRules,
          indicatorResponses,
        );

        totalScore += scoreResult.percentage;
        countWithScore++;
      }
    }

    const averageScoreThisWeek =
      countWithScore > 0 ? totalScore / countWithScore : 0;

    return {
      totalActiveTeachers,
      supervisionsCompletedThisWeek,
      supervisionsPendingReview,
      averageScoreThisWeek: Math.round(averageScoreThisWeek * 100) / 100,
    };
  }

  /**
   * Get teacher list with status
   */
  async getTeacherList(
    academicYearId: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<{
    data: any[];
    total: number;
    page: number;
    limit: number;
  }> {
    const [teachers, total] = await this.teacherRepository.findAndCount({
      where: { status: TeacherStatus.ACTIVE },
      relations: ['user'],
      skip: (page - 1) * limit,
      take: limit,
    });

    const data = await Promise.all(
      teachers.map(async (teacher) => {
        // Get latest supervision
        const latestSupervision = await this.supervisionRepository.findOne({
          where: {
            teacherId: teacher.id,
            academicYearId,
          },
          order: { createdAt: 'DESC' },
          relations: ['template', 'responses'],
        });

        // Check if has RPP
        const hasRPP = await this.lessonPlanRepository.count({
          where: {
            teacherId: teacher.id,
            academicYearId,
          },
        });

        // Get pending follow-ups count
        const pendingFollowUps = await this.followUpRepository.count({
          where: {
            supervision: {
              teacherId: teacher.id,
              academicYearId,
            },
            status: FollowUpStatus.PLANNED,
          },
        });

        let latestScore: {
          percentage: number;
          category: string;
          categoryColor: string;
        } | null = null;

        if (
          latestSupervision &&
          latestSupervision.status === SupervisionStatus.COMPLETED &&
          latestSupervision.template &&
          latestSupervision.responses &&
          latestSupervision.responses.length > 0
        ) {
          const indicatorResponses = latestSupervision.responses.map((r) => ({
            indicatorId: r.indicatorId,
            responseValue: r.responseValue,
            responseScore: Number(r.responseScore),
          }));

          const scoreResult = this.scoringService.calculateScore(
            latestSupervision.template.structure,
            latestSupervision.template.scoringRules,
            indicatorResponses,
          );

          latestScore = {
            percentage: scoreResult.percentage,
            category: scoreResult.category,
            categoryColor: scoreResult.categoryColor,
          };
        }

        return {
          id: teacher.id,
          name: teacher.user?.fullName || '',
          email: teacher.user?.email || '',
          employeeNumber: teacher.employee_number,
          department: teacher.department,
          hasRPP: hasRPP > 0,
          latestScore,
          pendingFollowUps,
          lastSupervisionDate: latestSupervision?.completedDate || null,
        };
      }),
    );

    return { data, total, page, limit };
  }

  /**
   * Get insights (teachers without RPP, follow-up status)
   */
  async getInsights(academicYearId: string): Promise<{
    teachersWithoutRPP: number;
    activeFollowUps: number;
    overdueFollowUps: number;
  }> {
    // Get all active teachers
    const allTeachers = await this.teacherRepository.find({
      where: { status: TeacherStatus.ACTIVE },
    });

    // Count teachers without RPP
    let teachersWithoutRPP = 0;
    for (const teacher of allTeachers) {
      const rppCount = await this.lessonPlanRepository.count({
        where: {
          teacherId: teacher.id,
          academicYearId,
        },
      });
      if (rppCount === 0) {
        teachersWithoutRPP++;
      }
    }

    // Get active follow-ups
    const activeFollowUps = await this.followUpRepository.count({
      where: {
        supervision: { academicYearId },
        status: FollowUpStatus.IN_PROGRESS,
      },
    });

    // Get overdue follow-ups
    const now = new Date();
    const overdueFollowUps = await this.followUpRepository
      .createQueryBuilder('followUp')
      .leftJoin('followUp.supervision', 'supervision')
      .where('supervision.academicYearId = :academicYearId', { academicYearId })
      .andWhere('followUp.status != :completedStatus', {
        completedStatus: FollowUpStatus.COMPLETED,
      })
      .andWhere('followUp.dueDate < :now', { now })
      .getCount();

    return {
      teachersWithoutRPP,
      activeFollowUps,
      overdueFollowUps,
    };
  }

  /**
   * Get teacher status (for teacher dashboard)
   */
  async getTeacherStatus(
    teacherId: string,
    academicYearId: string,
  ): Promise<{
    hasRPP: boolean;
    latestSupervision: any;
    pendingFollowUps: number;
    completedFollowUps: number;
  }> {
    // Check if has RPP
    const rppCount = await this.lessonPlanRepository.count({
      where: {
        teacherId,
        academicYearId,
      },
    });

    // Get latest supervision
    const latestSupervision = await this.supervisionRepository.findOne({
      where: {
        teacherId,
        academicYearId,
      },
      order: { createdAt: 'DESC' },
      relations: ['template', 'responses', 'followUps'],
    });

    let supervisionData: {
      id: string;
      title: string;
      status: SupervisionStatus;
      scheduledDate: Date;
      completedDate: Date;
      score: any;
    } | null = null;

    if (latestSupervision) {
      let score: any = null;
      if (
        latestSupervision.status === SupervisionStatus.COMPLETED &&
        latestSupervision.template &&
        latestSupervision.responses &&
        latestSupervision.responses.length > 0
      ) {
        const indicatorResponses = latestSupervision.responses.map((r) => ({
          indicatorId: r.indicatorId,
          responseValue: r.responseValue,
          responseScore: Number(r.responseScore),
        }));

        score = this.scoringService.calculateScore(
          latestSupervision.template.structure,
          latestSupervision.template.scoringRules,
          indicatorResponses,
        );
      }

      supervisionData = {
        id: latestSupervision.id,
        title: latestSupervision.title,
        status: latestSupervision.status,
        scheduledDate: latestSupervision.scheduledDate,
        completedDate: latestSupervision.completedDate,
        score,
      };
    }

    // Get follow-ups count
    const pendingFollowUps = await this.followUpRepository.count({
      where: {
        supervision: {
          teacherId,
          academicYearId,
        },
        status: FollowUpStatus.PLANNED,
      },
    });

    const completedFollowUps = await this.followUpRepository.count({
      where: {
        supervision: {
          teacherId,
          academicYearId,
        },
        status: FollowUpStatus.COMPLETED,
      },
    });

    return {
      hasRPP: rppCount > 0,
      latestSupervision: supervisionData,
      pendingFollowUps,
      completedFollowUps,
    };
  }

  /**
   * Get supervision history (last 12 weeks)
   */
  async getSupervisionHistory(
    teacherId: string,
    academicYearId: string,
  ): Promise<any[]> {
    const supervisions = await this.supervisionRepository.find({
      where: {
        teacherId,
        academicYearId,
        type: SupervisionType.WEEKLY_MONITORING,
      },
      order: { weekNumber: 'DESC' },
      take: 12,
      relations: ['template', 'responses'],
    });

    return supervisions.map((supervision) => {
      let score: {
        percentage: number;
        category: string;
        categoryColor: string;
      } | null = null;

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

        const scoreResult = this.scoringService.calculateScore(
          supervision.template.structure,
          supervision.template.scoringRules,
          indicatorResponses,
        );

        score = {
          percentage: scoreResult.percentage,
          category: scoreResult.category,
          categoryColor: scoreResult.categoryColor,
        };
      }

      return {
        id: supervision.id,
        title: supervision.title,
        weekNumber: supervision.weekNumber,
        status: supervision.status,
        scheduledDate: supervision.scheduledDate,
        completedDate: supervision.completedDate,
        score,
      };
    });
  }
}

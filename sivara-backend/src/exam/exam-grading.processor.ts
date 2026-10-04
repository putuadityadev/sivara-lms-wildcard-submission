import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TenantDatabaseService } from '../multi-tenant/services/tenant-database.service';
import { Tenant } from '../console/entities/tenant.entity';
import { ExamSession, SessionStatus } from './entities/exam-session.entity';
import { ExamResponse } from './entities/exam-response.entity';
import { ExamQuestion, QuestionType } from './entities/exam-question.entity';
import { ITenantContext } from '../multi-tenant/interfaces/tenant-context.interface';

@Processor('exam-grading')
@Injectable()
export class ExamGradingProcessor extends WorkerHost {
  private readonly logger = new Logger(ExamGradingProcessor.name);

  constructor(
    private readonly tenantDatabaseService: TenantDatabaseService,
    @InjectRepository(Tenant, 'central')
    private readonly tenantRepository: Repository<Tenant>,
  ) {
    super();
  }

  async process(job: Job<any, any, string>): Promise<any> {
    const { sessionId, examId, tenantId } = job.data;
    this.logger.log(
      `Grading job started for session ${sessionId}, exam ${examId} (Tenant ${tenantId})`,
    );

    // Resolve full tenant context from tenantId via central DB
    const tenant = await this.tenantRepository.findOne({
      where: { id: tenantId },
    });

    if (!tenant) {
      this.logger.error(`Tenant not found for id: ${tenantId}`);
      throw new Error(`Tenant not found: ${tenantId}`);
    }

    const tenantContext: ITenantContext = {
      tenantId: tenant.id,
      slug: tenant.slug,
      databaseName: tenant.databaseName,
      databaseHost: tenant.databaseHost,
      databasePort: tenant.databasePort,
      isConsole: false,
      isExtranet: false,
    };

    const dataSource =
      await this.tenantDatabaseService.getDataSource(tenantContext);

    const sessionRepo = dataSource.getRepository(ExamSession);
    const responseRepo = dataSource.getRepository(ExamResponse);
    const questionRepo = dataSource.getRepository(ExamQuestion);

    const responses = await responseRepo.find({
      where: { session_id: sessionId },
    });
    const questions = await questionRepo.find({ where: { exam_id: examId } });

    let totalScore = 0;
    let hasEssay = false;

    for (const response of responses) {
      const q = questions.find(
        (question) => question.id === response.question_id,
      );
      if (!q) continue;

      if (q.type === QuestionType.MULTIPLE_CHOICE) {
        if (response.answer === q.correct_answer) {
          response.is_correct = true;
          response.score = q.weight;
          totalScore += q.weight;
        } else {
          response.is_correct = false;
          response.score = 0;
        }
        await responseRepo.save(response);
      } else if (q.type === QuestionType.ESSAY) {
        hasEssay = true;
      }
    }

    const session = await sessionRepo.findOne({ where: { id: sessionId } });
    // Session may have been reset (reopened) by a teacher/admin after this job was queued.
    if (session && session.status === SessionStatus.ONGOING && !session.submitted_at) {
      this.logger.warn(
        `Skipping grading finalization for session ${sessionId}: session was reopened.`,
      );
      return { success: false, skipped: true };
    }
    if (session) {
      session.final_score = totalScore;
      session.status = hasEssay
        ? SessionStatus.NEEDS_GRADING
        : SessionStatus.COMPLETED;
      await sessionRepo.save(session);
    }

    this.logger.log(
      `Grading completed for session ${sessionId}: score=${totalScore}, hasEssay=${hasEssay}`,
    );

    return { success: true, finalScore: totalScore, hasEssay };
  }
}

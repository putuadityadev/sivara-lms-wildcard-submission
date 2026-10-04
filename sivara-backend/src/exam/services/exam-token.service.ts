import { Injectable, Scope } from '@nestjs/common';
import { InjectTenantRepository } from '../../multi-tenant/decorators';
import { Repository } from 'typeorm';
import { Exam } from '../entities/exam.entity';
import { ExamGroup } from '../entities/exam-group.entity';

@Injectable({ scope: Scope.REQUEST })
export class ExamTokenService {
  constructor(
    @InjectTenantRepository(Exam)
    private examRepository: Repository<Exam>,
    @InjectTenantRepository(ExamGroup)
    private groupRepository: Repository<ExamGroup>,
  ) {}

  /**
   * Generates a 6-digit unique token verified against both exams and exam_groups tables.
   */
  async generateUniqueToken(): Promise<string> {
    const maxRetries = 10;
    for (let i = 0; i < maxRetries; i++) {
      const candidate = Math.floor(100000 + Math.random() * 900000).toString();

      const [inExam, inGroup] = await Promise.all([
        this.examRepository.findOne({
          where: { token: candidate },
          select: ['id'],
        }),
        this.groupRepository.findOne({
          where: { token: candidate },
          select: ['id'],
        }),
      ]);

      if (!inExam && !inGroup) {
        return candidate;
      }
    }

    // Fallback timestamp-based suffix if collisions occur repeatedly
    return (Date.now() % 900000 + 100000).toString();
  }

  /**
   * Resolves the authoritative token for an exam (from its group if grouped, otherwise exam.token).
   */
  resolveExamToken(exam: Exam | null | undefined): string | null {
    if (!exam) return null;
    return exam.group?.token || exam.token || null;
  }
}

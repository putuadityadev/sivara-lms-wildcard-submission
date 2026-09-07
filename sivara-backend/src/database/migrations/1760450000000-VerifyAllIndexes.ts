import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Migration to verify all required indexes exist for the supervision-revamp feature.
 * This migration checks and creates any missing indexes to ensure optimal query performance.
 *
 * Tables covered:
 * - supervision_templates
 * - lesson_plans
 * - supervision_scores
 * - supervisions
 * - supervision_responses
 * - supervision_follow_ups
 */
export class VerifyAllIndexes1760450000000 implements MigrationInterface {
  name = 'VerifyAllIndexes1760450000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Define all required indexes
    const requiredIndexes = [
      // supervision_templates indexes
      {
        table: 'supervision_templates',
        name: 'IDX_supervision_templates_type',
        column: 'type',
        type: 'btree',
      },
      {
        table: 'supervision_templates',
        name: 'IDX_supervision_templates_is_active',
        column: 'isActive',
        type: 'btree',
      },
      {
        table: 'supervision_templates',
        name: 'IDX_supervision_templates_academic_year',
        column: 'academicYearId',
        type: 'btree',
      },
      {
        table: 'supervision_templates',
        name: 'IDX_supervision_templates_created_by',
        column: 'createdBy',
        type: 'btree',
      },
      {
        table: 'supervision_templates',
        name: 'IDX_supervision_templates_structure',
        column: 'structure',
        type: 'gin',
      },

      // lesson_plans indexes
      {
        table: 'lesson_plans',
        name: 'IDX_lesson_plans_teacher',
        column: 'teacherId',
        type: 'btree',
      },
      {
        table: 'lesson_plans',
        name: 'IDX_lesson_plans_subject',
        column: 'subjectId',
        type: 'btree',
      },
      {
        table: 'lesson_plans',
        name: 'IDX_lesson_plans_academic_year',
        column: 'academicYearId',
        type: 'btree',
      },

      // supervision_scores indexes
      {
        table: 'supervision_scores',
        name: 'IDX_supervision_scores_supervision',
        column: 'supervisionId',
        type: 'btree',
        unique: true,
      },
      {
        table: 'supervision_scores',
        name: 'IDX_supervision_scores_breakdown',
        column: 'breakdown',
        type: 'gin',
      },

      // supervisions indexes (original + new)
      {
        table: 'supervisions',
        name: 'IDX_supervisions_principal',
        column: 'principalId',
        type: 'btree',
      },
      {
        table: 'supervisions',
        name: 'IDX_supervisions_teacher',
        column: 'teacherId',
        type: 'btree',
      },
      {
        table: 'supervisions',
        name: 'IDX_supervisions_academic_year',
        column: 'academicYearId',
        type: 'btree',
      },
      {
        table: 'supervisions',
        name: 'IDX_supervisions_status',
        column: 'status',
        type: 'btree',
      },
      {
        table: 'supervisions',
        name: 'IDX_supervisions_template',
        column: 'templateId',
        type: 'btree',
      },
      {
        table: 'supervisions',
        name: 'IDX_supervisions_course',
        column: 'courseId',
        type: 'btree',
      },
      {
        table: 'supervisions',
        name: 'IDX_supervisions_lesson_plan',
        column: 'lessonPlanId',
        type: 'btree',
      },
      {
        table: 'supervisions',
        name: 'IDX_supervisions_week_number',
        column: 'weekNumber',
        type: 'btree',
      },
      {
        table: 'supervisions',
        name: 'IDX_supervisions_auto_check_data',
        column: 'autoCheckData',
        type: 'gin',
      },

      // supervision_responses indexes
      {
        table: 'supervision_responses',
        name: 'IDX_supervision_responses_supervision',
        column: 'supervisionId',
        type: 'btree',
      },
      {
        table: 'supervision_responses',
        name: 'IDX_supervision_responses_indicator',
        column: 'indicatorId',
        type: 'btree',
      },

      // supervision_follow_ups indexes
      {
        table: 'supervision_follow_ups',
        name: 'IDX_supervision_follow_ups_supervision',
        column: 'supervisionId',
        type: 'btree',
      },
      {
        table: 'supervision_follow_ups',
        name: 'IDX_supervision_follow_ups_status',
        column: 'status',
        type: 'btree',
      },
      {
        table: 'supervision_follow_ups',
        name: 'IDX_supervision_follow_ups_due_date',
        column: 'dueDate',
        type: 'btree',
      },
    ];

    // Composite indexes
    const compositeIndexes = [
      {
        table: 'supervisions',
        name: 'IDX_supervisions_week_academic_year',
        columns: ['weekNumber', 'academicYearId'],
      },
      {
        table: 'supervision_responses',
        name: 'IDX_supervision_responses_supervision_indicator',
        columns: ['supervisionId', 'indicatorId'],
      },
    ];

    // Check and create single-column indexes
    for (const index of requiredIndexes) {
      const indexExists = await queryRunner.query(`
        SELECT 1 FROM pg_indexes 
        WHERE indexname = '${index.name}'
      `);

      if (!indexExists || indexExists.length === 0) {
        const uniqueClause = index.unique ? 'UNIQUE' : '';
        const usingClause = index.type === 'gin' ? 'USING GIN' : '';

        await queryRunner.query(`
          CREATE ${uniqueClause} INDEX "${index.name}" 
          ON "${index.table}" ${usingClause} ("${index.column}")
        `);

        console.log(`✓ Created index: ${index.name}`);
      }
    }

    // Check and create composite indexes
    for (const index of compositeIndexes) {
      const indexExists = await queryRunner.query(`
        SELECT 1 FROM pg_indexes 
        WHERE indexname = '${index.name}'
      `);

      if (!indexExists || indexExists.length === 0) {
        const columnList = index.columns.map((col) => `"${col}"`).join(', ');

        await queryRunner.query(`
          CREATE INDEX "${index.name}" 
          ON "${index.table}" (${columnList})
        `);

        console.log(`✓ Created composite index: ${index.name}`);
      }
    }

    console.log('✓ All indexes verified and created successfully');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // This migration is idempotent and only creates missing indexes
    // No need to drop indexes in down migration as they may have been created by other migrations
    console.log(
      'Skipping down migration - indexes may be managed by other migrations',
    );
  }
}

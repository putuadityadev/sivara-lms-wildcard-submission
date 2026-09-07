import { MigrationInterface, QueryRunner } from 'typeorm';

export class ModifySupervisionsTable1760430000000
  implements MigrationInterface
{
  name = 'ModifySupervisionsTable1760430000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if weekly_supervision_status_enum exists, if not create it
    const weeklyStatusEnumExists = await queryRunner.query(`
      SELECT 1 FROM pg_type WHERE typname = 'weekly_supervision_status_enum'
    `);

    if (!weeklyStatusEnumExists || weeklyStatusEnumExists.length === 0) {
      await queryRunner.query(`
        CREATE TYPE "public"."weekly_supervision_status_enum" AS ENUM(
          'PENDING_REVIEW',
          'IN_PROGRESS',
          'COMPLETED',
          'SKIPPED'
        )
      `);
    }

    // Add new columns to supervisions table if they don't exist
    const columns = [
      {
        name: 'templateId',
        type: 'uuid',
        isNullable: true,
      },
      {
        name: 'courseId',
        type: 'uuid',
        isNullable: true,
      },
      {
        name: 'lessonPlanId',
        type: 'uuid',
        isNullable: true,
      },
      {
        name: 'weekNumber',
        type: 'integer',
        isNullable: true,
      },
      {
        name: 'weekStartDate',
        type: 'date',
        isNullable: true,
      },
      {
        name: 'weekEndDate',
        type: 'date',
        isNullable: true,
      },
      {
        name: 'autoCheckData',
        type: 'jsonb',
        isNullable: true,
      },
    ];

    for (const column of columns) {
      const columnExists = await queryRunner.query(`
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'supervisions' 
        AND column_name = '${column.name}'
      `);

      if (!columnExists || columnExists.length === 0) {
        const nullableClause = column.isNullable ? '' : 'NOT NULL';
        await queryRunner.query(`
          ALTER TABLE "supervisions" 
          ADD COLUMN "${column.name}" ${column.type} ${nullableClause}
        `);
      }
    }

    // Add foreign key constraints
    const constraints = [
      {
        name: 'FK_supervisions_template',
        column: 'templateId',
        references: '"supervision_templates"("id")',
        onDelete: 'RESTRICT',
      },
      {
        name: 'FK_supervisions_course',
        column: 'courseId',
        references: '"courses"("id")',
        onDelete: 'RESTRICT',
      },
      {
        name: 'FK_supervisions_lesson_plan',
        column: 'lessonPlanId',
        references: '"lesson_plans"("id")',
        onDelete: 'SET NULL',
      },
    ];

    for (const constraint of constraints) {
      const constraintExists = await queryRunner.query(`
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = '${constraint.name}' 
        AND table_name = 'supervisions'
      `);

      if (!constraintExists || constraintExists.length === 0) {
        await queryRunner.query(`
          ALTER TABLE "supervisions" 
          ADD CONSTRAINT "${constraint.name}" 
          FOREIGN KEY ("${constraint.column}") 
          REFERENCES ${constraint.references} 
          ON DELETE ${constraint.onDelete} 
          ON UPDATE NO ACTION
        `);
      }
    }

    // Create indexes for new columns
    const indexes = [
      {
        name: 'IDX_supervisions_template',
        column: 'templateId',
      },
      {
        name: 'IDX_supervisions_course',
        column: 'courseId',
      },
      {
        name: 'IDX_supervisions_lesson_plan',
        column: 'lessonPlanId',
      },
      {
        name: 'IDX_supervisions_week_number',
        column: 'weekNumber',
      },
    ];

    for (const index of indexes) {
      const indexExists = await queryRunner.query(`
        SELECT 1 FROM pg_indexes 
        WHERE indexname = '${index.name}'
      `);

      if (!indexExists || indexExists.length === 0) {
        await queryRunner.query(`
          CREATE INDEX "${index.name}" 
          ON "supervisions" ("${index.column}")
        `);
      }
    }

    // Create composite index for (weekNumber, academicYearId)
    const compositeIndexExists = await queryRunner.query(`
      SELECT 1 FROM pg_indexes 
      WHERE indexname = 'IDX_supervisions_week_academic_year'
    `);

    if (!compositeIndexExists || compositeIndexExists.length === 0) {
      await queryRunner.query(`
        CREATE INDEX "IDX_supervisions_week_academic_year" 
        ON "supervisions" ("weekNumber", "academicYearId")
      `);
    }

    // Create GIN index for JSONB auto_check_data field
    const autoCheckIndexExists = await queryRunner.query(`
      SELECT 1 FROM pg_indexes 
      WHERE indexname = 'IDX_supervisions_auto_check_data'
    `);

    if (!autoCheckIndexExists || autoCheckIndexExists.length === 0) {
      await queryRunner.query(`
        CREATE INDEX "IDX_supervisions_auto_check_data" 
        ON "supervisions" USING GIN ("autoCheckData")
      `);
    }

    // Create unique constraint for (teacherId, courseId, weekNumber, academicYearId)
    const uniqueConstraintExists = await queryRunner.query(`
      SELECT 1 FROM information_schema.table_constraints 
      WHERE constraint_name = 'UQ_supervisions_teacher_course_week_year' 
      AND table_name = 'supervisions'
    `);

    if (!uniqueConstraintExists || uniqueConstraintExists.length === 0) {
      await queryRunner.query(`
        ALTER TABLE "supervisions" 
        ADD CONSTRAINT "UQ_supervisions_teacher_course_week_year" 
        UNIQUE ("teacherId", "courseId", "weekNumber", "academicYearId")
      `);
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop unique constraint
    await queryRunner.query(
      `ALTER TABLE "supervisions" DROP CONSTRAINT IF EXISTS "UQ_supervisions_teacher_course_week_year"`,
    );

    // Drop indexes
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_supervisions_auto_check_data"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_supervisions_week_academic_year"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_supervisions_week_number"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_supervisions_lesson_plan"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_supervisions_course"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_supervisions_template"`,
    );

    // Drop foreign key constraints
    await queryRunner.query(
      `ALTER TABLE "supervisions" DROP CONSTRAINT IF EXISTS "FK_supervisions_lesson_plan"`,
    );
    await queryRunner.query(
      `ALTER TABLE "supervisions" DROP CONSTRAINT IF EXISTS "FK_supervisions_course"`,
    );
    await queryRunner.query(
      `ALTER TABLE "supervisions" DROP CONSTRAINT IF EXISTS "FK_supervisions_template"`,
    );

    // Drop columns
    await queryRunner.query(
      `ALTER TABLE "supervisions" DROP COLUMN IF EXISTS "autoCheckData"`,
    );
    await queryRunner.query(
      `ALTER TABLE "supervisions" DROP COLUMN IF EXISTS "weekEndDate"`,
    );
    await queryRunner.query(
      `ALTER TABLE "supervisions" DROP COLUMN IF EXISTS "weekStartDate"`,
    );
    await queryRunner.query(
      `ALTER TABLE "supervisions" DROP COLUMN IF EXISTS "weekNumber"`,
    );
    await queryRunner.query(
      `ALTER TABLE "supervisions" DROP COLUMN IF EXISTS "lessonPlanId"`,
    );
    await queryRunner.query(
      `ALTER TABLE "supervisions" DROP COLUMN IF EXISTS "courseId"`,
    );
    await queryRunner.query(
      `ALTER TABLE "supervisions" DROP COLUMN IF EXISTS "templateId"`,
    );

    // Drop enum
    await queryRunner.query(
      `DROP TYPE IF EXISTS "public"."weekly_supervision_status_enum"`,
    );
  }
}

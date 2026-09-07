import { MigrationInterface, QueryRunner } from 'typeorm';

export class ConsolidateIdentityAndProfiles1776600000000
  implements MigrationInterface
{
  name = 'ConsolidateIdentityAndProfiles1776600000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const getPkConstraint = async (table: string): Promise<string | null> => {
      const res = await queryRunner.query(`
        SELECT conname FROM pg_constraint c
        JOIN pg_class cl ON cl.oid = c.conrelid
        WHERE cl.relname = '${table}' AND c.contype = 'p'
      `);
      return res[0]?.conname || null;
    };

    // =========================================================================
    // 1. Fix lesson_plans: teacherId (teachers.id) -> teacher_id (users.id)
    // =========================================================================
    const hasLpTeacherId = await queryRunner.hasColumn(
      'lesson_plans',
      'teacher_id',
    );
    if (!hasLpTeacherId) {
      await queryRunner.query(
        `ALTER TABLE "lesson_plans" ADD COLUMN "teacher_id" uuid`,
      );
      const hasLpOldTeacherId = await queryRunner.hasColumn(
        'lesson_plans',
        'teacherId',
      );
      if (hasLpOldTeacherId) {
        // Map from teachers table user_id
        await queryRunner.query(`
          UPDATE "lesson_plans" lp
          SET "teacher_id" = t."user_id"
          FROM "teachers" t
          WHERE lp."teacherId" = t."id"
        `);
        // Fallback if teacherId was already user_id
        await queryRunner.query(`
          UPDATE "lesson_plans"
          SET "teacher_id" = "teacherId"
          WHERE "teacher_id" IS NULL AND "teacherId" IS NOT NULL
        `);
        await queryRunner.query(
          `ALTER TABLE "lesson_plans" DROP CONSTRAINT IF EXISTS "FK_lesson_plans_teacher"`,
        );
        await queryRunner.query(
          `ALTER TABLE "lesson_plans" DROP COLUMN "teacherId"`,
        );
      }
    }

    // Standardize camelCase columns in lesson_plans
    const lpRenames = [
      ['subjectId', 'subject_id'],
      ['academicYearId', 'academic_year_id'],
      ['filePath', 'file_path'],
      ['fileName', 'file_name'],
      ['fileSize', 'file_size'],
      ['mimeType', 'mime_type'],
      ['createdAt', 'created_at'],
      ['updatedAt', 'updated_at'],
    ];
    for (const [oldCol, newCol] of lpRenames) {
      if (await queryRunner.hasColumn('lesson_plans', oldCol)) {
        await queryRunner.query(
          `ALTER TABLE "lesson_plans" RENAME COLUMN "${oldCol}" TO "${newCol}"`,
        );
      }
    }

    // =========================================================================
    // 2. Fix supervisions: teacherId (teachers.id) -> teacher_id (users.id)
    // =========================================================================
    const hasSupTeacherId = await queryRunner.hasColumn(
      'supervisions',
      'teacher_id',
    );
    if (!hasSupTeacherId) {
      await queryRunner.query(
        `ALTER TABLE "supervisions" ADD COLUMN "teacher_id" uuid`,
      );
      const hasSupOldTeacherId = await queryRunner.hasColumn(
        'supervisions',
        'teacherId',
      );
      if (hasSupOldTeacherId) {
        // Map from teachers table user_id
        await queryRunner.query(`
          UPDATE "supervisions" s
          SET "teacher_id" = t."user_id"
          FROM "teachers" t
          WHERE s."teacherId" = t."id"
        `);
        // Fallback
        await queryRunner.query(`
          UPDATE "supervisions"
          SET "teacher_id" = "teacherId"
          WHERE "teacher_id" IS NULL AND "teacherId" IS NOT NULL
        `);
        await queryRunner.query(
          `ALTER TABLE "supervisions" DROP CONSTRAINT IF EXISTS "FK_supervisions_teacher"`,
        );
        await queryRunner.query(
          `ALTER TABLE "supervisions" DROP CONSTRAINT IF EXISTS "UQ_supervisions_teacher_course_week_year"`,
        );
        await queryRunner.query(
          `ALTER TABLE "supervisions" DROP COLUMN "teacherId"`,
        );
      }
    }

    // Standardize camelCase columns in supervisions
    const supRenames = [
      ['courseId', 'course_id'],
      ['templateId', 'template_id'],
      ['lessonPlanId', 'lesson_plan_id'],
      ['principalId', 'principal_id'],
      ['academicYearId', 'academic_year_id'],
      ['scheduledDate', 'scheduled_date'],
      ['completedDate', 'completed_date'],
      ['weekNumber', 'week_number'],
      ['weekStartDate', 'week_start_date'],
      ['weekEndDate', 'week_end_date'],
      ['autoCheckData', 'auto_check_data'],
      ['createdAt', 'created_at'],
      ['updatedAt', 'updated_at'],
    ];
    for (const [oldCol, newCol] of supRenames) {
      if (await queryRunner.hasColumn('supervisions', oldCol)) {
        await queryRunner.query(
          `ALTER TABLE "supervisions" RENAME COLUMN "${oldCol}" TO "${newCol}"`,
        );
      }
    }

    // Recreate unique constraint on supervisions with standardized snake_case columns
    await queryRunner.query(`
      ALTER TABLE "supervisions"
      DROP CONSTRAINT IF EXISTS "UQ_supervisions_teacher_course_week_year"
    `);
    await queryRunner.query(`
      ALTER TABLE "supervisions"
      ADD CONSTRAINT "UQ_supervisions_teacher_course_week_year"
      UNIQUE ("teacher_id", "course_id", "week_number", "academic_year_id")
    `);

    // =========================================================================
    // 3. Migrate teachers -> teacher_profiles
    // =========================================================================
    const hasTeachersTable = await queryRunner.hasTable('teachers');
    if (hasTeachersTable) {
      const teacherPk = await getPkConstraint('teachers');
      if (teacherPk) {
        await queryRunner.query(
          `ALTER TABLE "teachers" DROP CONSTRAINT "${teacherPk}"`,
        );
      }
      if (await queryRunner.hasColumn('teachers', 'id')) {
        await queryRunner.query(`ALTER TABLE "teachers" DROP COLUMN "id"`);
      }
      await queryRunner.query(
        `ALTER TABLE "teachers" ADD PRIMARY KEY ("user_id")`,
      );
      await queryRunner.query(
        `ALTER TABLE "teachers" RENAME TO "teacher_profiles"`,
      );
    }

    // =========================================================================
    // 4. Migrate students -> student_profiles
    // =========================================================================
    const hasStudentsTable = await queryRunner.hasTable('students');
    if (hasStudentsTable) {
      await queryRunner.query(
        `ALTER TABLE "students" DROP CONSTRAINT IF EXISTS "uq_students_user_year"`,
      );
      await queryRunner.query(
        `ALTER TABLE "students" DROP CONSTRAINT IF EXISTS "fk_students_academic_year"`,
      );
      if (await queryRunner.hasColumn('students', 'academic_year_id')) {
        await queryRunner.query(
          `ALTER TABLE "students" DROP COLUMN "academic_year_id"`,
        );
      }
      if (await queryRunner.hasColumn('students', 'class_id')) {
        await queryRunner.query(
          `ALTER TABLE "students" DROP COLUMN "class_id"`,
        );
      }
      const studentPk = await getPkConstraint('students');
      if (studentPk) {
        await queryRunner.query(
          `ALTER TABLE "students" DROP CONSTRAINT "${studentPk}"`,
        );
      }
      if (await queryRunner.hasColumn('students', 'id')) {
        await queryRunner.query(`ALTER TABLE "students" DROP COLUMN "id"`);
      }
      await queryRunner.query(
        `ALTER TABLE "students" ADD PRIMARY KEY ("user_id")`,
      );
      await queryRunner.query(
        `ALTER TABLE "students" RENAME TO "student_profiles"`,
      );
    }

    // =========================================================================
    // 5. Standardize User table ("user" -> "users") & columns
    // =========================================================================
    const hasUserTable = await queryRunner.hasTable('user');
    if (hasUserTable) {
      await queryRunner.query(`ALTER TABLE "user" RENAME TO "users"`);
    }

    const userRenames = [
      ['fullName', 'full_name'],
      ['IDNumber', 'id_number'],
      ['createdAt', 'created_at'],
      ['updatedAt', 'updated_at'],
    ];
    for (const [oldCol, newCol] of userRenames) {
      if (await queryRunner.hasColumn('users', oldCol)) {
        await queryRunner.query(
          `ALTER TABLE "users" RENAME COLUMN "${oldCol}" TO "${newCol}"`,
        );
      }
    }

    // Add avatar_url and is_active if not present
    const hasAvatar = await queryRunner.hasColumn('users', 'avatar_url');
    if (!hasAvatar) {
      await queryRunner.query(
        `ALTER TABLE "users" ADD COLUMN "avatar_url" character varying(500)`,
      );
    }
    const hasIsActive = await queryRunner.hasColumn('users', 'is_active');
    if (!hasIsActive) {
      await queryRunner.query(
        `ALTER TABLE "users" ADD COLUMN "is_active" boolean NOT NULL DEFAULT true`,
      );
    }

    // =========================================================================
    // 6. Connect lesson_plans & supervisions teacher_id FK to users(id)
    // =========================================================================
    await queryRunner.query(`
      ALTER TABLE "lesson_plans"
      DROP CONSTRAINT IF EXISTS "FK_lesson_plans_teacher_id"
    `);
    await queryRunner.query(`
      ALTER TABLE "lesson_plans"
      ADD CONSTRAINT "FK_lesson_plans_teacher_id"
      FOREIGN KEY ("teacher_id") REFERENCES "users"("id") ON DELETE SET NULL
    `);

    await queryRunner.query(`
      ALTER TABLE "supervisions"
      DROP CONSTRAINT IF EXISTS "FK_supervisions_teacher_id"
    `);
    await queryRunner.query(`
      ALTER TABLE "supervisions"
      ADD CONSTRAINT "FK_supervisions_teacher_id"
      FOREIGN KEY ("teacher_id") REFERENCES "users"("id") ON DELETE CASCADE
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Irreversible identity consolidation
  }
}

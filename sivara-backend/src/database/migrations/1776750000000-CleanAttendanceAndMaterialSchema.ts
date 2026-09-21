import { MigrationInterface, QueryRunner } from 'typeorm';

export class CleanAttendanceAndMaterialSchema1776750000000
  implements MigrationInterface
{
  name = 'CleanAttendanceAndMaterialSchema1776750000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Clean corrupt/legacy attendances without a valid course session
    await queryRunner.query(`
      DELETE FROM "attendances" WHERE "session_id" IS NULL;
    `);

    // 2. Drop legacy foreign key constraints on attendances
    await queryRunner.query(`
      ALTER TABLE "attendances"
      DROP CONSTRAINT IF EXISTS "FK_live_course_attendance_course",
      DROP CONSTRAINT IF EXISTS "fk_attendance_academic_year";
    `);

    // 3. Drop redundant columns from attendances
    const attendancesColumns = [
      'course_id',
      'academic_year_id',
      'session_date',
      'session_start',
      'session_end',
    ];

    for (const col of attendancesColumns) {
      const hasCol = await queryRunner.hasColumn('attendances', col);
      if (hasCol) {
        await queryRunner.query(`
          ALTER TABLE "attendances" DROP COLUMN "${col}";
        `);
      }
    }

    // 4. Enforce session_id NOT NULL on attendances
    await queryRunner.query(`
      ALTER TABLE "attendances"
      ALTER COLUMN "session_id" SET NOT NULL;
    `);

    // 5. Update materials: make academic_year_id nullable for reusable curriculum materials
    const hasMatAyCol = await queryRunner.hasColumn('materials', 'academic_year_id');
    if (hasMatAyCol) {
      await queryRunner.query(`
        ALTER TABLE "materials"
        DROP CONSTRAINT IF EXISTS "fk_materials_academic_year";
      `);

      await queryRunner.query(`
        ALTER TABLE "materials"
        ALTER COLUMN "academic_year_id" DROP NOT NULL;
      `);

      await queryRunner.query(`
        ALTER TABLE "materials"
        ADD CONSTRAINT "fk_materials_academic_year"
        FOREIGN KEY ("academic_year_id") REFERENCES "academic_years"("id")
        ON UPDATE CASCADE ON DELETE SET NULL;
      `);
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Revert materials academic_year_id constraint
    await queryRunner.query(`
      ALTER TABLE "materials"
      DROP CONSTRAINT IF EXISTS "fk_materials_academic_year";
    `);

    await queryRunner.query(`
      ALTER TABLE "materials"
      ADD CONSTRAINT "fk_materials_academic_year"
      FOREIGN KEY ("academic_year_id") REFERENCES "academic_years"("id")
      ON UPDATE CASCADE ON DELETE RESTRICT;
    `);

    // Allow null on session_id
    await queryRunner.query(`
      ALTER TABLE "attendances"
      ALTER COLUMN "session_id" DROP NOT NULL;
    `);

    // Re-add legacy columns as nullable
    await queryRunner.query(`
      ALTER TABLE "attendances"
      ADD COLUMN IF NOT EXISTS "course_id" uuid,
      ADD COLUMN IF NOT EXISTS "academic_year_id" uuid,
      ADD COLUMN IF NOT EXISTS "session_date" date,
      ADD COLUMN IF NOT EXISTS "session_start" timestamp,
      ADD COLUMN IF NOT EXISTS "session_end" timestamp;
    `);
  }
}

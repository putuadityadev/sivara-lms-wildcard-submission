import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddLifecycleStatusToAcademicYears1776760000000
  implements MigrationInterface
{
  name = 'AddLifecycleStatusToAcademicYears1776760000000';
  transaction = false; // Required for ALTER TYPE or enum creation in PostgreSQL

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Create academic_year_status_enum
    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE "academic_year_status_enum" AS ENUM(
          'PLANNED',
          'ACTIVE',
          'GRADING_LOCKED',
          'ARCHIVED'
        );
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    // 2. Add status column to academic_years if not present
    const hasStatusCol = await queryRunner.hasColumn('academic_years', 'status');
    if (!hasStatusCol) {
      await queryRunner.query(`
        ALTER TABLE "academic_years"
        ADD COLUMN "status" "academic_year_status_enum" NOT NULL DEFAULT 'PLANNED';
      `);

      // 3. Initialize status according to is_active state
      await queryRunner.query(`
        UPDATE "academic_years"
        SET "status" = 'ACTIVE'
        WHERE "is_active" = true;
      `);

      await queryRunner.query(`
        UPDATE "academic_years"
        SET "status" = 'ARCHIVED'
        WHERE "is_active" = false;
      `);
    }

    // 4. Create index for fast status query
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_academic_years_status"
      ON "academic_years" ("status");
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP INDEX IF EXISTS "IDX_academic_years_status";
    `);

    const hasStatusCol = await queryRunner.hasColumn('academic_years', 'status');
    if (hasStatusCol) {
      await queryRunner.query(`
        ALTER TABLE "academic_years" DROP COLUMN "status";
      `);
    }

    await queryRunner.query(`
      DROP TYPE IF EXISTS "academic_year_status_enum";
    `);
  }
}

import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddAssignmentFields1759570000000 implements MigrationInterface {
  name = 'AddAssignmentFields1759570000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if enum already exists
    const enumExists = await queryRunner.query(`
            SELECT 1 FROM pg_type WHERE typname = 'assignments_submissiontype_enum'
        `);

    if (!enumExists || enumExists.length === 0) {
      // Create enum type for submission type
      await queryRunner.query(
        `CREATE TYPE "public"."assignments_submissiontype_enum" AS ENUM('file_upload', 'external_link', 'both')`,
      );
    }

    // Check if submissionType column exists
    const submissionTypeExists = await queryRunner.query(`
            SELECT 1 FROM information_schema.columns 
            WHERE table_name = 'assignments' AND column_name = 'submissionType'
        `);

    if (!submissionTypeExists || submissionTypeExists.length === 0) {
      // Add new columns to assignments table
      await queryRunner.query(
        `ALTER TABLE "assignments" ADD "submissionType" "public"."assignments_submissiontype_enum" NOT NULL DEFAULT 'file_upload'`,
      );
    }

    // Check if instructions column exists
    const instructionsExists = await queryRunner.query(`
            SELECT 1 FROM information_schema.columns 
            WHERE table_name = 'assignments' AND column_name = 'instructions'
        `);

    if (!instructionsExists || instructionsExists.length === 0) {
      await queryRunner.query(
        `ALTER TABLE "assignments" ADD "instructions" text`,
      );
    }

    // Check if autoEnrollStudents column exists
    const autoEnrollExists = await queryRunner.query(`
            SELECT 1 FROM information_schema.columns 
            WHERE table_name = 'assignments' AND column_name = 'autoEnrollStudents'
        `);

    if (!autoEnrollExists || autoEnrollExists.length === 0) {
      await queryRunner.query(
        `ALTER TABLE "assignments" ADD "autoEnrollStudents" boolean NOT NULL DEFAULT true`,
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remove columns
    await queryRunner.query(
      `ALTER TABLE "assignments" DROP COLUMN IF EXISTS "autoEnrollStudents"`,
    );
    await queryRunner.query(
      `ALTER TABLE "assignments" DROP COLUMN IF EXISTS "instructions"`,
    );
    await queryRunner.query(
      `ALTER TABLE "assignments" DROP COLUMN IF EXISTS "submissionType"`,
    );

    // Drop enum type
    await queryRunner.query(
      `DROP TYPE IF EXISTS "public"."assignments_submissiontype_enum"`,
    );
  }
}

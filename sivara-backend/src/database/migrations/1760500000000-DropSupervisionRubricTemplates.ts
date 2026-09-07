import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * DropSupervisionRubricTemplates Migration
 *
 * This migration drops the supervision_rubric_templates table which is no longer
 * used in the supervision revamp architecture.
 *
 * CONTEXT:
 * - The supervision_rubric_templates table was created in the initial supervision
 *   implementation (migration 1759700100000-SeedSupervisionRubricTemplates)
 * - It stored hardcoded rubric templates for old supervision types:
 *   ADMINISTRATIVE, ACADEMIC, CLASSROOM_OBSERVATION, DOCUMENT_REVIEW, FOLLOW_UP
 * - The new supervision revamp uses a flexible template system with JSONB structure
 *   stored in the supervision_templates table
 * - This table is completely unused in the new architecture
 *
 * SAFETY:
 * - No code references this table (verified via codebase search)
 * - No entity exists for this table
 * - No foreign keys reference this table
 * - Safe to drop without data migration
 */
export class DropSupervisionRubricTemplates1760500000000
  implements MigrationInterface
{
  name = 'DropSupervisionRubricTemplates1760500000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if table exists before dropping
    const tableExists = await queryRunner.query(`
      SELECT 1 FROM information_schema.tables 
      WHERE table_name = 'supervision_rubric_templates'
    `);

    if (tableExists && tableExists.length > 0) {
      // Drop indexes first
      await queryRunner.query(`
        DROP INDEX IF EXISTS "public"."IDX_rubric_templates_supervision_type"
      `);

      await queryRunner.query(`
        DROP INDEX IF EXISTS "public"."IDX_rubric_templates_category"
      `);

      // Drop table
      await queryRunner.query(`
        DROP TABLE "supervision_rubric_templates"
      `);

      console.log(
        '✓ Dropped supervision_rubric_templates table (no longer used in supervision revamp)',
      );
    } else {
      console.log(
        '✓ supervision_rubric_templates table does not exist, skipping...',
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Recreate table structure (without data)
    // This is for rollback purposes only - data will not be restored
    await queryRunner.query(`
      CREATE TABLE "supervision_rubric_templates" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "supervisionType" "public"."supervision_type_enum" NOT NULL,
        "category" "public"."rubric_category_enum" NOT NULL,
        "criterion" character varying NOT NULL,
        "description" text,
        "order" integer NOT NULL DEFAULT 0,
        "isActive" boolean NOT NULL DEFAULT true,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_supervision_rubric_templates" PRIMARY KEY ("id")
      )
    `);

    // Recreate indexes
    await queryRunner.query(`
      CREATE INDEX "IDX_rubric_templates_supervision_type" 
      ON "supervision_rubric_templates" ("supervisionType")
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_rubric_templates_category" 
      ON "supervision_rubric_templates" ("category")
    `);

    console.log(
      '⚠ Recreated supervision_rubric_templates table structure (data not restored)',
    );
  }
}

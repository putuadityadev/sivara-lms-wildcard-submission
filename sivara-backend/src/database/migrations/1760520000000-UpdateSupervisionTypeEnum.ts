import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * UpdateSupervisionTypeEnum Migration
 *
 * This migration updates the supervision_type_enum to align with the new
 * supervision revamp architecture.
 *
 * OLD VALUES (from initial migration):
 * - ADMINISTRATIVE
 * - ACADEMIC
 * - CLASSROOM_OBSERVATION
 * - DOCUMENT_REVIEW
 * - FOLLOW_UP
 *
 * NEW VALUES (supervision revamp):
 * - WEEKLY_MONITORING
 * - FORMAL_SUPERVISION
 *
 * IMPORTANT: This migration will fail if there are existing supervisions
 * using the old enum values. Make sure to migrate or delete old data first.
 */
export class UpdateSupervisionTypeEnum1760520000000
  implements MigrationInterface
{
  name = 'UpdateSupervisionTypeEnum1760520000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if there are any existing supervisions with old enum values
    const oldSupervisions = await queryRunner.query(`
      SELECT COUNT(*) as count FROM "supervisions" 
      WHERE "type" IN ('ADMINISTRATIVE', 'ACADEMIC', 'CLASSROOM_OBSERVATION', 'DOCUMENT_REVIEW', 'FOLLOW_UP')
    `);

    if (oldSupervisions && oldSupervisions[0]?.count > 0) {
      throw new Error(
        `Cannot update supervision_type_enum: Found ${oldSupervisions[0].count} supervisions using old enum values. ` +
          'Please migrate or delete these records before running this migration.',
      );
    }

    // Create new enum type with new values
    await queryRunner.query(`
      CREATE TYPE "public"."supervision_type_enum_new" AS ENUM(
        'WEEKLY_MONITORING',
        'FORMAL_SUPERVISION'
      )
    `);

    // Update supervisions table to use new enum (with default value)
    await queryRunner.query(`
      ALTER TABLE "supervisions" 
      ALTER COLUMN "type" DROP DEFAULT
    `);

    await queryRunner.query(`
      ALTER TABLE "supervisions" 
      ALTER COLUMN "type" TYPE "public"."supervision_type_enum_new" 
      USING "type"::text::"public"."supervision_type_enum_new"
    `);

    await queryRunner.query(`
      ALTER TABLE "supervisions" 
      ALTER COLUMN "type" SET DEFAULT 'WEEKLY_MONITORING'::"public"."supervision_type_enum_new"
    `);

    // Drop old enum
    await queryRunner.query(`
      DROP TYPE "public"."supervision_type_enum"
    `);

    // Rename new enum to original name
    await queryRunner.query(`
      ALTER TYPE "public"."supervision_type_enum_new" 
      RENAME TO "supervision_type_enum"
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Check if there are any existing supervisions with new enum values
    const newSupervisions = await queryRunner.query(`
      SELECT COUNT(*) as count FROM "supervisions" 
      WHERE "type" IN ('WEEKLY_MONITORING', 'FORMAL_SUPERVISION')
    `);

    if (newSupervisions && newSupervisions[0]?.count > 0) {
      throw new Error(
        `Cannot rollback supervision_type_enum: Found ${newSupervisions[0].count} supervisions using new enum values. ` +
          'Please migrate or delete these records before rolling back this migration.',
      );
    }

    // Create old enum type with old values
    await queryRunner.query(`
      CREATE TYPE "public"."supervision_type_enum_old" AS ENUM(
        'ADMINISTRATIVE',
        'ACADEMIC',
        'CLASSROOM_OBSERVATION',
        'DOCUMENT_REVIEW',
        'FOLLOW_UP'
      )
    `);

    // Update supervisions table to use old enum
    await queryRunner.query(`
      ALTER TABLE "supervisions" 
      ALTER COLUMN "type" DROP DEFAULT
    `);

    await queryRunner.query(`
      ALTER TABLE "supervisions" 
      ALTER COLUMN "type" TYPE "public"."supervision_type_enum_old" 
      USING "type"::text::"public"."supervision_type_enum_old"
    `);

    await queryRunner.query(`
      ALTER TABLE "supervisions" 
      ALTER COLUMN "type" SET DEFAULT 'ADMINISTRATIVE'::"public"."supervision_type_enum_old"
    `);

    // Drop new enum
    await queryRunner.query(`
      DROP TYPE "public"."supervision_type_enum"
    `);

    // Rename old enum to original name
    await queryRunner.query(`
      ALTER TYPE "public"."supervision_type_enum_old" 
      RENAME TO "supervision_type_enum"
    `);
  }
}

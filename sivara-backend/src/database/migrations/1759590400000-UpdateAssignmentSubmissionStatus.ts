import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateAssignmentSubmissionStatus1759590400000
  implements MigrationInterface
{
  name = 'UpdateAssignmentSubmissionStatus1759590400000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if 'not_submitted' enum value already exists
    const enumValueExists = await queryRunner.query(`
            SELECT 1 FROM pg_enum 
            WHERE enumlabel = 'not_submitted' 
            AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'assignment_submission_status_enum')
        `);

    if (!enumValueExists || enumValueExists.length === 0) {
      // First, commit the current transaction to allow enum modification
      await queryRunner.commitTransaction();

      // Add NOT_SUBMITTED to the submission status enum in a separate transaction
      await queryRunner.startTransaction();
      await queryRunner.query(
        `ALTER TYPE "public"."assignment_submission_status_enum" ADD VALUE 'not_submitted'`,
      );
      await queryRunner.commitTransaction();

      // Start a new transaction for the rest of the changes
      await queryRunner.startTransaction();
    }

    // Check if submissionDate column is nullable
    const columnInfo = await queryRunner.query(`
            SELECT is_nullable FROM information_schema.columns 
            WHERE table_name = 'assignment_submission' AND column_name = 'submissionDate'
        `);

    if (
      columnInfo &&
      columnInfo.length > 0 &&
      columnInfo[0].is_nullable === 'NO'
    ) {
      // Make submissionDate nullable
      await queryRunner.query(
        `ALTER TABLE "assignment_submission" ALTER COLUMN "submissionDate" DROP NOT NULL`,
      );
    }

    // Update existing submissions with NULL submissionDate to have NOT_SUBMITTED status
    // This is for any existing data that might have been created with the old logic
    await queryRunner.query(`
            UPDATE "assignment_submission" 
            SET "status" = 'not_submitted', "submissionDate" = NULL 
            WHERE "status" = 'submitted' AND "submissionDate" IS NOT NULL 
            AND ("filePath" IS NULL AND "externalLink" IS NULL AND "submissionText" IS NULL)
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Revert submissionDate to NOT NULL (set a default date for NULL values)
    await queryRunner.query(
      `UPDATE "assignment_submission" SET "submissionDate" = NOW() WHERE "submissionDate" IS NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "assignment_submission" ALTER COLUMN "submissionDate" SET NOT NULL`,
    );

    // Update NOT_SUBMITTED status back to submitted (this is a lossy operation)
    await queryRunner.query(
      `UPDATE "assignment_submission" SET "status" = 'submitted' WHERE "status" = 'not_submitted'`,
    );

    // Note: We cannot remove the enum value in PostgreSQL easily, so we leave it
    // In a real scenario, you might want to create a new enum type without the value
  }
}

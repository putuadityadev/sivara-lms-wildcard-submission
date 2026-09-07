import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * RemoveUnusedColumnsFromSupervisionResponses Migration
 *
 * This migration removes old columns from supervision_responses table that are
 * no longer used in the new template-based supervision system.
 *
 * CONTEXT:
 * - supervision_responses was refactored from rubric-based to template-based
 * - Old columns: category, criterion, description, score, recommendations, isCompleted
 * - New columns: indicatorId, responseValue, responseScore
 * - Database schema was out of sync with entity definition
 *
 * CHANGES:
 * - DROP old columns that are no longer used
 * - Keep new columns: indicatorId, responseValue, responseScore, notes
 *
 * IMPACT:
 * - Fixes INSERT errors due to NOT NULL constraints on old columns
 * - Aligns database schema with SupervisionResponse entity
 * - Enables supervision response saving to work correctly
 */
export class RemoveUnusedColumnsFromSupervisionResponses1760540000000
  implements MigrationInterface
{
  name = 'RemoveUnusedColumnsFromSupervisionResponses1760540000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if table exists
    const tableExists = await queryRunner.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'supervision_responses'
      );
    `);

    if (!tableExists[0].exists) {
      console.log(
        'Table supervision_responses does not exist, skipping migration',
      );
      return;
    }

    // List of old columns to remove
    const columnsToRemove = [
      'category',
      'criterion',
      'description',
      'score',
      'recommendations',
      'isCompleted',
    ];

    // Check and drop each column if it exists
    for (const columnName of columnsToRemove) {
      const columnExists = await queryRunner.query(`
        SELECT EXISTS (
          SELECT FROM information_schema.columns 
          WHERE table_name = 'supervision_responses' 
          AND column_name = '${columnName}'
        );
      `);

      if (columnExists[0].exists) {
        console.log(`Dropping column: ${columnName}`);
        await queryRunner.query(
          `ALTER TABLE "supervision_responses" DROP COLUMN "${columnName}"`,
        );
      } else {
        console.log(`Column ${columnName} does not exist, skipping`);
      }
    }

    console.log('✓ Removed unused columns from supervision_responses');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Restore old columns as nullable (to prevent data loss on rollback)
    console.log('Restoring old columns as nullable...');

    // Check if columns already exist before adding
    const checkAndAddColumn = async (columnName: string, columnDef: string) => {
      const exists = await queryRunner.query(`
        SELECT EXISTS (
          SELECT FROM information_schema.columns 
          WHERE table_name = 'supervision_responses' 
          AND column_name = '${columnName}'
        );
      `);

      if (!exists[0].exists) {
        await queryRunner.query(
          `ALTER TABLE "supervision_responses" ADD COLUMN "${columnName}" ${columnDef}`,
        );
        console.log(`✓ Restored column: ${columnName}`);
      } else {
        console.log(`Column ${columnName} already exists, skipping`);
      }
    };

    await checkAndAddColumn('category', 'VARCHAR(100)');
    await checkAndAddColumn('criterion', 'VARCHAR(255)');
    await checkAndAddColumn('description', 'TEXT');
    await checkAndAddColumn('score', 'DECIMAL(5,2)');
    await checkAndAddColumn('recommendations', 'TEXT');
    await checkAndAddColumn('isCompleted', 'BOOLEAN DEFAULT false');

    console.log('✓ Rollback completed');
  }
}

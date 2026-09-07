import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * MakePrincipalIdNullable Migration
 *
 * This migration makes the principalId column nullable in the supervisions table.
 *
 * CONTEXT:
 * - Weekly supervision generator creates supervisions automatically without a principal
 * - Principal is assigned later when they review the supervision
 * - The column was originally NOT NULL which caused errors during auto-generation
 *
 * CHANGES:
 * - ALTER supervisions.principalId to allow NULL values
 * - This allows auto-generated supervisions to be created without a principal
 */
export class MakePrincipalIdNullable1760530000000
  implements MigrationInterface
{
  name = 'MakePrincipalIdNullable1760530000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if principalId column exists and is NOT NULL
    const columnInfo = await queryRunner.query(`
      SELECT is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'supervisions' 
      AND column_name = 'principalId'
    `);

    if (columnInfo && columnInfo.length > 0) {
      const isNullable = columnInfo[0].is_nullable === 'YES';

      if (!isNullable) {
        // Make principalId nullable
        await queryRunner.query(`
          ALTER TABLE "supervisions" 
          ALTER COLUMN "principalId" DROP NOT NULL
        `);

        console.log('✓ Made supervisions.principalId nullable');
      } else {
        console.log(
          '✓ supervisions.principalId is already nullable, skipping...',
        );
      }
    } else {
      console.log('⚠ supervisions.principalId column not found, skipping...');
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Check if there are any supervisions with NULL principalId
    const nullPrincipalCount = await queryRunner.query(`
      SELECT COUNT(*) as count 
      FROM "supervisions" 
      WHERE "principalId" IS NULL
    `);

    if (nullPrincipalCount && nullPrincipalCount[0]?.count > 0) {
      throw new Error(
        `Cannot make principalId NOT NULL: Found ${nullPrincipalCount[0].count} supervisions with NULL principalId. ` +
          'Please assign principals to these supervisions before rolling back this migration.',
      );
    }

    // Make principalId NOT NULL again
    await queryRunner.query(`
      ALTER TABLE "supervisions" 
      ALTER COLUMN "principalId" SET NOT NULL
    `);

    console.log('✓ Made supervisions.principalId NOT NULL again');
  }
}

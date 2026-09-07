import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddEvidenceRequiredToSupervisionTemplates1760560000000
  implements MigrationInterface
{
  name = 'AddEvidenceRequiredToSupervisionTemplates1760560000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if the column already exists
    const columnExists = await queryRunner.query(`
      SELECT 1 FROM information_schema.columns 
      WHERE table_name = 'supervision_templates' 
      AND column_name = 'evidenceRequired'
    `);

    if (!columnExists || columnExists.length === 0) {
      // Add evidenceRequired column with default false
      await queryRunner.query(`
        ALTER TABLE "supervision_templates" 
        ADD COLUMN "evidenceRequired" boolean NOT NULL DEFAULT false
      `);
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop the evidenceRequired column
    await queryRunner.query(`
      ALTER TABLE "supervision_templates" 
      DROP COLUMN IF EXISTS "evidenceRequired"
    `);
  }
}

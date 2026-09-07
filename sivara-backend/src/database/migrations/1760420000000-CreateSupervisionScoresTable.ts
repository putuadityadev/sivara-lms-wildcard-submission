import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateSupervisionScoresTable1760420000000
  implements MigrationInterface
{
  name = 'CreateSupervisionScoresTable1760420000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if supervision_scores table exists
    const tableExists = await queryRunner.query(`
      SELECT 1 FROM information_schema.tables 
      WHERE table_name = 'supervision_scores'
    `);

    if (!tableExists || tableExists.length === 0) {
      // Create supervision_scores table
      await queryRunner.query(`
        CREATE TABLE "supervision_scores" (
          "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
          "supervisionId" uuid NOT NULL,
          "totalScore" decimal(10,2) NOT NULL,
          "maxScore" decimal(10,2) NOT NULL,
          "percentage" decimal(5,2) NOT NULL,
          "category" character varying(100) NOT NULL,
          "categoryColor" character varying(20),
          "breakdown" jsonb,
          "calculatedAt" TIMESTAMP NOT NULL DEFAULT now(),
          CONSTRAINT "PK_supervision_scores" PRIMARY KEY ("id")
        )
      `);
    }

    // Add foreign key constraint
    const fkConstraintExists = await queryRunner.query(`
      SELECT 1 FROM information_schema.table_constraints 
      WHERE constraint_name = 'FK_supervision_scores_supervision' 
      AND table_name = 'supervision_scores'
    `);

    if (!fkConstraintExists || fkConstraintExists.length === 0) {
      await queryRunner.query(`
        ALTER TABLE "supervision_scores" 
        ADD CONSTRAINT "FK_supervision_scores_supervision" 
        FOREIGN KEY ("supervisionId") 
        REFERENCES "supervisions"("id") 
        ON DELETE CASCADE 
        ON UPDATE NO ACTION
      `);
    }

    // Add unique constraint for supervisionId
    const uniqueConstraintExists = await queryRunner.query(`
      SELECT 1 FROM information_schema.table_constraints 
      WHERE constraint_name = 'UQ_supervision_scores_supervision' 
      AND table_name = 'supervision_scores'
    `);

    if (!uniqueConstraintExists || uniqueConstraintExists.length === 0) {
      await queryRunner.query(`
        ALTER TABLE "supervision_scores" 
        ADD CONSTRAINT "UQ_supervision_scores_supervision" 
        UNIQUE ("supervisionId")
      `);
    }

    // Create index for supervisionId (unique index)
    const supervisionIndexExists = await queryRunner.query(`
      SELECT 1 FROM pg_indexes 
      WHERE indexname = 'IDX_supervision_scores_supervision'
    `);

    if (!supervisionIndexExists || supervisionIndexExists.length === 0) {
      await queryRunner.query(`
        CREATE UNIQUE INDEX "IDX_supervision_scores_supervision" 
        ON "supervision_scores" ("supervisionId")
      `);
    }

    // Create GIN index for JSONB breakdown field
    const breakdownIndexExists = await queryRunner.query(`
      SELECT 1 FROM pg_indexes 
      WHERE indexname = 'IDX_supervision_scores_breakdown'
    `);

    if (!breakdownIndexExists || breakdownIndexExists.length === 0) {
      await queryRunner.query(`
        CREATE INDEX "IDX_supervision_scores_breakdown" 
        ON "supervision_scores" USING GIN ("breakdown")
      `);
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop indexes
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_supervision_scores_breakdown"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_supervision_scores_supervision"`,
    );

    // Drop unique constraint
    await queryRunner.query(
      `ALTER TABLE "supervision_scores" DROP CONSTRAINT IF EXISTS "UQ_supervision_scores_supervision"`,
    );

    // Drop foreign key constraint
    await queryRunner.query(
      `ALTER TABLE "supervision_scores" DROP CONSTRAINT IF EXISTS "FK_supervision_scores_supervision"`,
    );

    // Drop table
    await queryRunner.query(`DROP TABLE IF EXISTS "supervision_scores"`);
  }
}

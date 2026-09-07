import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTeachingEvidenceTable1760550000000
  implements MigrationInterface
{
  name = 'CreateTeachingEvidenceTable1760550000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create evidence_type enum
    const enumExists = await queryRunner.query(`
      SELECT 1 FROM pg_type WHERE typname = 'evidence_type_enum'
    `);

    if (!enumExists || enumExists.length === 0) {
      await queryRunner.query(`
        CREATE TYPE "public"."evidence_type_enum" AS ENUM('VIDEO', 'PHOTO')
      `);
    }

    // Check if teaching_evidence table exists
    const tableExists = await queryRunner.query(`
      SELECT 1 FROM information_schema.tables 
      WHERE table_name = 'teaching_evidence'
    `);

    if (!tableExists || tableExists.length === 0) {
      // Create teaching_evidence table
      await queryRunner.query(`
        CREATE TABLE "teaching_evidence" (
          "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
          "supervisionId" uuid NOT NULL,
          "evidenceType" "public"."evidence_type_enum" NOT NULL,
          "url" character varying(2048) NOT NULL,
          "videoId" character varying(255),
          "description" text NOT NULL,
          "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
          "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
          CONSTRAINT "PK_teaching_evidence" PRIMARY KEY ("id")
        )
      `);
    }

    // Add foreign key constraint with CASCADE delete
    const constraintExists = await queryRunner.query(`
      SELECT 1 FROM information_schema.table_constraints 
      WHERE constraint_name = 'FK_teaching_evidence_supervision' 
      AND table_name = 'teaching_evidence'
    `);

    if (!constraintExists || constraintExists.length === 0) {
      await queryRunner.query(`
        ALTER TABLE "teaching_evidence" 
        ADD CONSTRAINT "FK_teaching_evidence_supervision" 
        FOREIGN KEY ("supervisionId") 
        REFERENCES "supervisions"("id") 
        ON DELETE CASCADE 
        ON UPDATE NO ACTION
      `);
    }

    // Create index on supervisionId for efficient evidence retrieval
    const indexExists = await queryRunner.query(`
      SELECT 1 FROM pg_indexes 
      WHERE indexname = 'IDX_teaching_evidence_supervision'
    `);

    if (!indexExists || indexExists.length === 0) {
      await queryRunner.query(`
        CREATE INDEX "IDX_teaching_evidence_supervision" 
        ON "teaching_evidence" ("supervisionId")
      `);
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop index
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_teaching_evidence_supervision"`,
    );

    // Drop foreign key constraint
    await queryRunner.query(
      `ALTER TABLE "teaching_evidence" DROP CONSTRAINT IF EXISTS "FK_teaching_evidence_supervision"`,
    );

    // Drop table
    await queryRunner.query(`DROP TABLE IF EXISTS "teaching_evidence"`);

    // Drop enum
    await queryRunner.query(
      `DROP TYPE IF EXISTS "public"."evidence_type_enum"`,
    );
  }
}

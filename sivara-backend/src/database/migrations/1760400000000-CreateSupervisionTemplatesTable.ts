import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateSupervisionTemplatesTable1760400000000
  implements MigrationInterface
{
  name = 'CreateSupervisionTemplatesTable1760400000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create template_type_enum
    const templateTypeEnumExists = await queryRunner.query(`
      SELECT 1 FROM pg_type WHERE typname = 'template_type_enum'
    `);

    if (!templateTypeEnumExists || templateTypeEnumExists.length === 0) {
      await queryRunner.query(`
        CREATE TYPE "public"."template_type_enum" AS ENUM(
          'WEEKLY_MONITORING',
          'FORMAL_SUPERVISION'
        )
      `);
    }

    // Check if supervision_templates table exists
    const tableExists = await queryRunner.query(`
      SELECT 1 FROM information_schema.tables 
      WHERE table_name = 'supervision_templates'
    `);

    if (!tableExists || tableExists.length === 0) {
      // Create supervision_templates table
      await queryRunner.query(`
        CREATE TABLE "supervision_templates" (
          "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
          "name" character varying(255) NOT NULL,
          "description" text,
          "type" "public"."template_type_enum" NOT NULL,
          "structure" jsonb NOT NULL,
          "scoringRules" jsonb NOT NULL,
          "isActive" boolean NOT NULL DEFAULT true,
          "createdBy" uuid NOT NULL,
          "academicYearId" uuid NOT NULL,
          "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
          "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
          CONSTRAINT "PK_supervision_templates" PRIMARY KEY ("id")
        )
      `);
    }

    // Add foreign key constraints
    const constraints = [
      {
        name: 'FK_supervision_templates_created_by',
        column: 'createdBy',
        references: '"user"("id")',
      },
      {
        name: 'FK_supervision_templates_academic_year',
        column: 'academicYearId',
        references: '"academic_years"("id")',
      },
    ];

    for (const constraint of constraints) {
      const constraintExists = await queryRunner.query(`
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = '${constraint.name}' 
        AND table_name = 'supervision_templates'
      `);

      if (!constraintExists || constraintExists.length === 0) {
        await queryRunner.query(`
          ALTER TABLE "supervision_templates" 
          ADD CONSTRAINT "${constraint.name}" 
          FOREIGN KEY ("${constraint.column}") 
          REFERENCES ${constraint.references} 
          ON DELETE NO ACTION 
          ON UPDATE NO ACTION
        `);
      }
    }

    // Add unique constraint for (name, academicYearId)
    const uniqueConstraintExists = await queryRunner.query(`
      SELECT 1 FROM information_schema.table_constraints 
      WHERE constraint_name = 'UQ_supervision_templates_name_academic_year' 
      AND table_name = 'supervision_templates'
    `);

    if (!uniqueConstraintExists || uniqueConstraintExists.length === 0) {
      await queryRunner.query(`
        ALTER TABLE "supervision_templates" 
        ADD CONSTRAINT "UQ_supervision_templates_name_academic_year" 
        UNIQUE ("name", "academicYearId")
      `);
    }

    // Create indexes for better performance
    const indexes = [
      {
        name: 'IDX_supervision_templates_type',
        column: 'type',
      },
      {
        name: 'IDX_supervision_templates_is_active',
        column: 'isActive',
      },
      {
        name: 'IDX_supervision_templates_academic_year',
        column: 'academicYearId',
      },
      {
        name: 'IDX_supervision_templates_created_by',
        column: 'createdBy',
      },
    ];

    for (const index of indexes) {
      const indexExists = await queryRunner.query(`
        SELECT 1 FROM pg_indexes 
        WHERE indexname = '${index.name}'
      `);

      if (!indexExists || indexExists.length === 0) {
        await queryRunner.query(`
          CREATE INDEX "${index.name}" 
          ON "supervision_templates" ("${index.column}")
        `);
      }
    }

    // Create GIN index for JSONB structure field
    const structureIndexExists = await queryRunner.query(`
      SELECT 1 FROM pg_indexes 
      WHERE indexname = 'IDX_supervision_templates_structure'
    `);

    if (!structureIndexExists || structureIndexExists.length === 0) {
      await queryRunner.query(`
        CREATE INDEX "IDX_supervision_templates_structure" 
        ON "supervision_templates" USING GIN ("structure")
      `);
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop indexes
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_supervision_templates_structure"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_supervision_templates_created_by"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_supervision_templates_academic_year"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_supervision_templates_is_active"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_supervision_templates_type"`,
    );

    // Drop unique constraint
    await queryRunner.query(
      `ALTER TABLE "supervision_templates" DROP CONSTRAINT IF EXISTS "UQ_supervision_templates_name_academic_year"`,
    );

    // Drop foreign key constraints
    await queryRunner.query(
      `ALTER TABLE "supervision_templates" DROP CONSTRAINT IF EXISTS "FK_supervision_templates_academic_year"`,
    );
    await queryRunner.query(
      `ALTER TABLE "supervision_templates" DROP CONSTRAINT IF EXISTS "FK_supervision_templates_created_by"`,
    );

    // Drop table
    await queryRunner.query(`DROP TABLE IF EXISTS "supervision_templates"`);

    // Drop enum
    await queryRunner.query(
      `DROP TYPE IF EXISTS "public"."template_type_enum"`,
    );
  }
}

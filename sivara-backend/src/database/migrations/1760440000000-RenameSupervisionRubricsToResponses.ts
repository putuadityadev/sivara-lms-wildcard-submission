import { MigrationInterface, QueryRunner } from 'typeorm';

export class RenameSupervisionRubricsToResponses1760440000000
  implements MigrationInterface
{
  name = 'RenameSupervisionRubricsToResponses1760440000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if supervision_rubrics table exists
    const oldTableExists = await queryRunner.query(`
      SELECT 1 FROM information_schema.tables 
      WHERE table_name = 'supervision_rubrics'
    `);

    // Check if supervision_responses table already exists
    const newTableExists = await queryRunner.query(`
      SELECT 1 FROM information_schema.tables 
      WHERE table_name = 'supervision_responses'
    `);

    if (
      oldTableExists &&
      oldTableExists.length > 0 &&
      (!newTableExists || newTableExists.length === 0)
    ) {
      // Rename table
      await queryRunner.query(`
        ALTER TABLE "supervision_rubrics" 
        RENAME TO "supervision_responses"
      `);

      // Rename primary key constraint
      await queryRunner.query(`
        ALTER TABLE "supervision_responses" 
        RENAME CONSTRAINT "PK_supervision_rubrics" 
        TO "PK_supervision_responses"
      `);

      // Rename foreign key constraint
      const fkExists = await queryRunner.query(`
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'FK_supervision_rubrics_supervision' 
        AND table_name = 'supervision_responses'
      `);

      if (fkExists && fkExists.length > 0) {
        await queryRunner.query(`
          ALTER TABLE "supervision_responses" 
          RENAME CONSTRAINT "FK_supervision_rubrics_supervision" 
          TO "FK_supervision_responses_supervision"
        `);
      }

      // Rename indexes
      const indexes = [
        {
          old: 'IDX_supervision_rubrics_supervision',
          new: 'IDX_supervision_responses_supervision',
        },
        {
          old: 'IDX_supervision_rubrics_category',
          new: 'IDX_supervision_responses_category',
        },
      ];

      for (const index of indexes) {
        const indexExists = await queryRunner.query(`
          SELECT 1 FROM pg_indexes 
          WHERE indexname = '${index.old}'
        `);

        if (indexExists && indexExists.length > 0) {
          await queryRunner.query(`
            ALTER INDEX "${index.old}" 
            RENAME TO "${index.new}"
          `);
        }
      }

      // Add new columns for the revamped system
      const newColumns = [
        {
          name: 'indicatorId',
          type: 'varchar(255)',
          isNullable: true,
        },
        {
          name: 'responseValue',
          type: 'text',
          isNullable: true,
        },
        {
          name: 'responseScore',
          type: 'decimal(10,2)',
          isNullable: true,
        },
      ];

      for (const column of newColumns) {
        const columnExists = await queryRunner.query(`
          SELECT 1 FROM information_schema.columns 
          WHERE table_name = 'supervision_responses' 
          AND column_name = '${column.name}'
        `);

        if (!columnExists || columnExists.length === 0) {
          const nullableClause = column.isNullable ? '' : 'NOT NULL';
          await queryRunner.query(`
            ALTER TABLE "supervision_responses" 
            ADD COLUMN "${column.name}" ${column.type} ${nullableClause}
          `);
        }
      }

      // Create index for indicatorId
      const indicatorIndexExists = await queryRunner.query(`
        SELECT 1 FROM pg_indexes 
        WHERE indexname = 'IDX_supervision_responses_indicator'
      `);

      if (!indicatorIndexExists || indicatorIndexExists.length === 0) {
        await queryRunner.query(`
          CREATE INDEX "IDX_supervision_responses_indicator" 
          ON "supervision_responses" ("indicatorId")
        `);
      }

      // Create composite index for (supervisionId, indicatorId)
      const compositeIndexExists = await queryRunner.query(`
        SELECT 1 FROM pg_indexes 
        WHERE indexname = 'IDX_supervision_responses_supervision_indicator'
      `);

      if (!compositeIndexExists || compositeIndexExists.length === 0) {
        await queryRunner.query(`
          CREATE INDEX "IDX_supervision_responses_supervision_indicator" 
          ON "supervision_responses" ("supervisionId", "indicatorId")
        `);
      }
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Check if supervision_responses table exists
    const newTableExists = await queryRunner.query(`
      SELECT 1 FROM information_schema.tables 
      WHERE table_name = 'supervision_responses'
    `);

    if (newTableExists && newTableExists.length > 0) {
      // Drop new indexes
      await queryRunner.query(
        `DROP INDEX IF EXISTS "public"."IDX_supervision_responses_supervision_indicator"`,
      );
      await queryRunner.query(
        `DROP INDEX IF EXISTS "public"."IDX_supervision_responses_indicator"`,
      );

      // Drop new columns
      await queryRunner.query(
        `ALTER TABLE "supervision_responses" DROP COLUMN IF EXISTS "responseScore"`,
      );
      await queryRunner.query(
        `ALTER TABLE "supervision_responses" DROP COLUMN IF EXISTS "responseValue"`,
      );
      await queryRunner.query(
        `ALTER TABLE "supervision_responses" DROP COLUMN IF EXISTS "indicatorId"`,
      );

      // Rename indexes back
      const indexes = [
        {
          old: 'IDX_supervision_responses_category',
          new: 'IDX_supervision_rubrics_category',
        },
        {
          old: 'IDX_supervision_responses_supervision',
          new: 'IDX_supervision_rubrics_supervision',
        },
      ];

      for (const index of indexes) {
        const indexExists = await queryRunner.query(`
          SELECT 1 FROM pg_indexes 
          WHERE indexname = '${index.old}'
        `);

        if (indexExists && indexExists.length > 0) {
          await queryRunner.query(`
            ALTER INDEX "${index.old}" 
            RENAME TO "${index.new}"
          `);
        }
      }

      // Rename foreign key constraint back
      const fkExists = await queryRunner.query(`
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'FK_supervision_responses_supervision' 
        AND table_name = 'supervision_responses'
      `);

      if (fkExists && fkExists.length > 0) {
        await queryRunner.query(`
          ALTER TABLE "supervision_responses" 
          RENAME CONSTRAINT "FK_supervision_responses_supervision" 
          TO "FK_supervision_rubrics_supervision"
        `);
      }

      // Rename primary key constraint back
      await queryRunner.query(`
        ALTER TABLE "supervision_responses" 
        RENAME CONSTRAINT "PK_supervision_responses" 
        TO "PK_supervision_rubrics"
      `);

      // Rename table back
      await queryRunner.query(`
        ALTER TABLE "supervision_responses" 
        RENAME TO "supervision_rubrics"
      `);
    }
  }
}

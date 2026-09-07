import { MigrationInterface, QueryRunner } from 'typeorm';

export class SimplifyMaterialsTable1759063157593 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if table exists first
    const tableExists = await queryRunner.query(`
            SELECT 1 FROM information_schema.tables 
            WHERE table_schema = 'public' AND table_name = 'materials'
        `);

    if (!tableExists || tableExists.length === 0) {
      // Table doesn't exist, skip this migration
      return;
    }

    // Drop columns that are no longer needed
    await queryRunner.query(
      `ALTER TABLE "materials" DROP COLUMN IF EXISTS "code"`,
    );
    await queryRunner.query(
      `ALTER TABLE "materials" DROP COLUMN IF EXISTS "type"`,
    );
    await queryRunner.query(
      `ALTER TABLE "materials" DROP COLUMN IF EXISTS "order"`,
    );
    await queryRunner.query(
      `ALTER TABLE "materials" DROP COLUMN IF EXISTS "content"`,
    );
    await queryRunner.query(
      `ALTER TABLE "materials" DROP COLUMN IF EXISTS "attachments"`,
    );
    await queryRunner.query(
      `ALTER TABLE "materials" DROP COLUMN IF EXISTS "duration_minutes"`,
    );
    await queryRunner.query(
      `ALTER TABLE "materials" DROP COLUMN IF EXISTS "learning_objectives"`,
    );
    await queryRunner.query(
      `ALTER TABLE "materials" DROP COLUMN IF EXISTS "keywords"`,
    );

    // DROP ENUM yang tidak digunakan lagi setelah drop column type
    await queryRunner.query(`DROP TYPE IF EXISTS "materials_type_enum"`);

    // Add new PDF file path column if it doesn't exist
    const pdfColumnExists = await queryRunner.query(`
            SELECT 1 FROM information_schema.columns 
            WHERE table_name = 'materials' AND column_name = 'pdf_file_path'
        `);

    if (!pdfColumnExists || pdfColumnExists.length === 0) {
      await queryRunner.query(
        `ALTER TABLE "materials" ADD "pdf_file_path" character varying(500)`,
      );
    }

    // Check if status column exists and what enum values it currently has
    const statusColumnExists = await queryRunner.query(`
            SELECT 1 FROM information_schema.columns 
            WHERE table_name = 'materials' AND column_name = 'status'
        `);

    if (statusColumnExists && statusColumnExists.length > 0) {
      // Check current enum values
      const currentEnumValues = await queryRunner.query(`
                SELECT enumlabel FROM pg_enum 
                WHERE enumtypid = (SELECT oid FROM pg_type WHERE typname = 'materials_status_enum')
                ORDER BY enumsortorder
            `);

      const enumValues = currentEnumValues.map(
        (row: { enumlabel: string }) => row.enumlabel,
      );

      // Only proceed if we have the old enum values
      if (
        enumValues.includes('draft') ||
        enumValues.includes('published') ||
        enumValues.includes('archived')
      ) {
        // Update status enum to use new values
        // First, drop the default constraint
        await queryRunner.query(
          `ALTER TABLE "materials" ALTER COLUMN "status" DROP DEFAULT`,
        );

        // Add temporary string column
        await queryRunner.query(
          `ALTER TABLE "materials" ADD "status_temp" character varying(20)`,
        );

        // Update temporary column with new values - use safe casting
        await queryRunner.query(
          `UPDATE "materials" SET "status_temp" = 'incomplete' WHERE "status"::text IN ('draft', 'archived')`,
        );
        await queryRunner.query(
          `UPDATE "materials" SET "status_temp" = 'completed' WHERE "status"::text = 'published'`,
        );
        await queryRunner.query(
          `UPDATE "materials" SET "status_temp" = 'incomplete' WHERE "status_temp" IS NULL`,
        );

        // Drop old status column and enum
        await queryRunner.query(`ALTER TABLE "materials" DROP COLUMN "status"`);
        await queryRunner.query(`DROP TYPE "materials_status_enum"`);

        // Create new enum type
        await queryRunner.query(
          `CREATE TYPE "materials_status_enum" AS ENUM('completed', 'incomplete')`,
        );

        // Add new status column with enum type
        await queryRunner.query(
          `ALTER TABLE "materials" ADD "status" "materials_status_enum" DEFAULT 'incomplete'`,
        );

        // Copy data from temporary column
        await queryRunner.query(
          `UPDATE "materials" SET "status" = "status_temp"::"materials_status_enum"`,
        );

        // Drop temporary column
        await queryRunner.query(
          `ALTER TABLE "materials" DROP COLUMN "status_temp"`,
        );
      } else if (
        !enumValues.includes('completed') ||
        !enumValues.includes('incomplete')
      ) {
        // Enum exists but doesn't have the right values, recreate it
        await queryRunner.query(
          `ALTER TABLE "materials" ALTER COLUMN "status" DROP DEFAULT`,
        );
        await queryRunner.query(
          `ALTER TABLE "materials" ALTER COLUMN "status" TYPE character varying(20)`,
        );
        await queryRunner.query(`DROP TYPE "materials_status_enum"`);
        await queryRunner.query(
          `CREATE TYPE "materials_status_enum" AS ENUM('completed', 'incomplete')`,
        );
        await queryRunner.query(
          `UPDATE "materials" SET "status" = 'incomplete' WHERE "status" IS NULL OR "status" = ''`,
        );
        await queryRunner.query(
          `ALTER TABLE "materials" ALTER COLUMN "status" TYPE "materials_status_enum" USING 'incomplete'::"materials_status_enum"`,
        );
        await queryRunner.query(
          `ALTER TABLE "materials" ALTER COLUMN "status" SET DEFAULT 'incomplete'`,
        );
      }
    }

    // Update title column length
    await queryRunner.query(
      `ALTER TABLE "materials" ALTER COLUMN "title" TYPE character varying(255)`,
    );

    // Drop the old index and create new one
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_materials_subject_id_order"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_13688c74e290c0ed82916c0c28"`,
    );

    // Check if new index exists before creating
    const indexExists = await queryRunner.query(`
            SELECT 1 FROM pg_indexes 
            WHERE indexname = 'IDX_materials_subject_id'
        `);

    if (!indexExists || indexExists.length === 0) {
      await queryRunner.query(
        `CREATE INDEX "IDX_materials_subject_id" ON "materials" ("subject_id")`,
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Restore the old structure
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_materials_subject_id"`);
    await queryRunner.query(
      `CREATE INDEX "IDX_materials_subject_id_order" ON "materials" ("subject_id", "order")`,
    );

    // Restore title column length
    await queryRunner.query(
      `ALTER TABLE "materials" ALTER COLUMN "title" TYPE character varying(200)`,
    );

    // Restore old status enum
    await queryRunner.query(
      `ALTER TABLE "materials" ALTER COLUMN "status" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TYPE "materials_status_enum" RENAME TO "materials_status_enum_old"`,
    );
    await queryRunner.query(
      `CREATE TYPE "materials_status_enum" AS ENUM('draft', 'published', 'archived')`,
    );
    await queryRunner.query(
      `ALTER TABLE "materials" ALTER COLUMN "status" TYPE "materials_status_enum" USING 'draft'::"materials_status_enum"`,
    );
    await queryRunner.query(`DROP TYPE "materials_status_enum_old"`);
    await queryRunner.query(
      `ALTER TABLE "materials" ALTER COLUMN "status" SET DEFAULT 'draft'`,
    );

    // Remove PDF file path column
    await queryRunner.query(
      `ALTER TABLE "materials" DROP COLUMN "pdf_file_path"`,
    );

    // Recreate materials_type_enum SEBELUM menambah kolom yang menggunakannya
    await queryRunner.query(
      `CREATE TYPE "materials_type_enum" AS ENUM('chapter', 'lesson', 'assignment', 'quiz', 'exam', 'reference')`,
    );

    // Restore old columns
    await queryRunner.query(
      `ALTER TABLE "materials" ADD "code" character varying(50)`,
    );
    await queryRunner.query(
      `ALTER TABLE "materials" ADD "type" "materials_type_enum" DEFAULT 'chapter'`,
    );
    await queryRunner.query(
      `ALTER TABLE "materials" ADD "order" smallint DEFAULT 1`,
    );
    await queryRunner.query(`ALTER TABLE "materials" ADD "content" text`);
    await queryRunner.query(`ALTER TABLE "materials" ADD "attachments" json`);
    await queryRunner.query(
      `ALTER TABLE "materials" ADD "duration_minutes" smallint`,
    );
    await queryRunner.query(
      `ALTER TABLE "materials" ADD "learning_objectives" json`,
    );
    await queryRunner.query(`ALTER TABLE "materials" ADD "keywords" json`);
  }
}

import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateMaterialDetailTable1759540000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if table already exists
    const tableExists = await queryRunner.query(`
            SELECT 1 FROM information_schema.tables 
            WHERE table_schema = 'public' AND table_name = 'material_details'
        `);

    if (!tableExists || tableExists.length === 0) {
      // Create material_detail table
      await queryRunner.query(`
                CREATE TABLE "material_details" (
                    "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                    "material_id" uuid NOT NULL,
                    "content_type" character varying(50) NOT NULL,
                    "title" character varying(255) NOT NULL,
                    "description" text,
                    "file_path" character varying(500),
                    "external_url" character varying(1000),
                    "youtube_url" character varying(500),
                    "youtube_video_id" character varying(50),
                    "file_size" bigint,
                    "file_type" character varying(100),
                    "order_index" smallint DEFAULT 1,
                    "is_active" boolean NOT NULL DEFAULT true,
                    "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                    "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                    CONSTRAINT "PK_material_details" PRIMARY KEY ("id")
                )
            `);
    }

    // Check if enum already exists
    const enumExists = await queryRunner.query(`
            SELECT 1 FROM pg_type WHERE typname = 'material_details_content_type_enum'
        `);

    if (!enumExists || enumExists.length === 0) {
      // Create content_type enum
      await queryRunner.query(`
                CREATE TYPE "material_details_content_type_enum" AS ENUM('pdf', 'youtube', 'external_link')
            `);
    }

    // Check if content_type column is already enum type
    const columnType = await queryRunner.query(`
            SELECT data_type, udt_name FROM information_schema.columns 
            WHERE table_name = 'material_details' AND column_name = 'content_type'
        `);

    if (
      columnType &&
      columnType.length > 0 &&
      columnType[0].udt_name !== 'material_details_content_type_enum'
    ) {
      // Update content_type column to use enum
      await queryRunner.query(`
                ALTER TABLE "material_details" 
                ALTER COLUMN "content_type" TYPE "material_details_content_type_enum" 
                USING "content_type"::"material_details_content_type_enum"
            `);
    }

    // Check if foreign key constraint exists
    const fkExists = await queryRunner.query(`
            SELECT 1 FROM information_schema.table_constraints 
            WHERE constraint_name = 'FK_material_details_material_id' 
            AND table_name = 'material_details'
        `);

    if (!fkExists || fkExists.length === 0) {
      // Add foreign key constraint to materials table
      await queryRunner.query(`
                ALTER TABLE "material_details" 
                ADD CONSTRAINT "FK_material_details_material_id" 
                FOREIGN KEY ("material_id") REFERENCES "materials"("id") ON DELETE CASCADE
            `);
    }

    // Create indexes for better performance (check if they exist first)
    const materialIdIndexExists = await queryRunner.query(`
            SELECT 1 FROM pg_indexes WHERE indexname = 'IDX_material_details_material_id'
        `);
    if (!materialIdIndexExists || materialIdIndexExists.length === 0) {
      await queryRunner.query(`
                CREATE INDEX "IDX_material_details_material_id" ON "material_details" ("material_id")
            `);
    }

    const contentTypeIndexExists = await queryRunner.query(`
            SELECT 1 FROM pg_indexes WHERE indexname = 'IDX_material_details_content_type'
        `);
    if (!contentTypeIndexExists || contentTypeIndexExists.length === 0) {
      await queryRunner.query(`
                CREATE INDEX "IDX_material_details_content_type" ON "material_details" ("content_type")
            `);
    }

    const orderIndexExists = await queryRunner.query(`
            SELECT 1 FROM pg_indexes WHERE indexname = 'IDX_material_details_order'
        `);
    if (!orderIndexExists || orderIndexExists.length === 0) {
      await queryRunner.query(`
                CREATE INDEX "IDX_material_details_order" ON "material_details" ("material_id", "order_index")
            `);
    }

    // Remove pdf_file_path column from materials table if it exists
    const pdfColumnExists = await queryRunner.query(`
            SELECT 1 FROM information_schema.columns 
            WHERE table_name = 'materials' AND column_name = 'pdf_file_path'
        `);

    if (pdfColumnExists && pdfColumnExists.length > 0) {
      await queryRunner.query(
        `ALTER TABLE "materials" DROP COLUMN "pdf_file_path"`,
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Add back pdf_file_path column to materials table if it doesn't exist
    const pdfColumnExists = await queryRunner.query(`
            SELECT 1 FROM information_schema.columns 
            WHERE table_name = 'materials' AND column_name = 'pdf_file_path'
        `);

    if (!pdfColumnExists || pdfColumnExists.length === 0) {
      await queryRunner.query(
        `ALTER TABLE "materials" ADD "pdf_file_path" character varying(500)`,
      );
    }

    // Drop indexes
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_material_details_order"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_material_details_content_type"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_material_details_material_id"`,
    );

    // Drop foreign key constraint
    await queryRunner.query(
      `ALTER TABLE "material_details" DROP CONSTRAINT IF EXISTS "FK_material_details_material_id"`,
    );

    // Drop enum type
    await queryRunner.query(
      `DROP TYPE IF EXISTS "material_details_content_type_enum"`,
    );

    // Drop material_details table
    await queryRunner.query(`DROP TABLE IF EXISTS "material_details"`);
  }
}

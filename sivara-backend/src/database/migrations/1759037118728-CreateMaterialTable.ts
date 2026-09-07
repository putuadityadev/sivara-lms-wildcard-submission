import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateMaterialTable1759037118728 implements MigrationInterface {
  name = 'CreateMaterialTable1759037118728';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if enum exists, if not create it
    const enumExists = await queryRunner.query(`
            SELECT 1 FROM pg_type WHERE typname = 'materials_type_enum'
        `);

    if (!enumExists || enumExists.length === 0) {
      await queryRunner.query(
        `CREATE TYPE "public"."materials_type_enum" AS ENUM('chapter', 'lesson', 'assignment', 'quiz', 'exam', 'reference')`,
      );
    }

    // Check if enum exists, if not create it
    const statusEnumExists = await queryRunner.query(`
            SELECT 1 FROM pg_type WHERE typname = 'materials_status_enum'
        `);

    if (!statusEnumExists || statusEnumExists.length === 0) {
      await queryRunner.query(
        `CREATE TYPE "public"."materials_status_enum" AS ENUM('completed', 'incomplete')`,
      );
    }

    // Check if table exists, if not create it
    const tableExists = await queryRunner.query(`
            SELECT 1 FROM information_schema.tables 
            WHERE table_schema = 'public' AND table_name = 'materials'
        `);

    if (!tableExists || tableExists.length === 0) {
      await queryRunner.query(
        `CREATE TABLE "materials" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "title" character varying(255) NOT NULL, "description" text, "status" "public"."materials_status_enum" NOT NULL DEFAULT 'incomplete', "is_active" boolean NOT NULL DEFAULT true, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "subject_id" uuid NOT NULL, CONSTRAINT "PK_2fd1a93ecb222a28bef28663fa0" PRIMARY KEY ("id"))`,
      );
      await queryRunner.query(
        `CREATE INDEX "IDX_materials_subject_id" ON "materials" ("subject_id") `,
      );
      await queryRunner.query(
        `ALTER TABLE "materials" ADD CONSTRAINT "FK_db8980918fa2ae0641d1dbf0b25" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "materials" DROP CONSTRAINT "FK_db8980918fa2ae0641d1dbf0b25"`,
    );
    await queryRunner.query(`DROP INDEX "public"."IDX_materials_subject_id"`);
    await queryRunner.query(`DROP TABLE "materials"`);
    await queryRunner.query(`DROP TYPE "public"."materials_status_enum"`);
    await queryRunner.query(`DROP TYPE "public"."materials_type_enum"`);
  }
}

import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateStudentMaterialProgressTable1776740000000 implements MigrationInterface {
  name = 'CreateStudentMaterialProgressTable1776740000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE "student_material_progress_status_enum" AS ENUM ('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "student_material_progress" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "student_id" uuid NOT NULL,
        "material_id" uuid NOT NULL,
        "status" "student_material_progress_status_enum" NOT NULL DEFAULT 'NOT_STARTED',
        "last_accessed_at" timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "created_at" timestamp with time zone NOT NULL DEFAULT now(),
        "updated_at" timestamp with time zone NOT NULL DEFAULT now(),
        CONSTRAINT "FK_student_material_progress_student" FOREIGN KEY ("student_id") REFERENCES "users"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_student_material_progress_material" FOREIGN KEY ("material_id") REFERENCES "materials"("id") ON DELETE CASCADE
      );
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "IDX_student_material_progress_student_material" 
      ON "student_material_progress" ("student_id", "material_id");
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "student_material_progress";`);
    await queryRunner.query(`DROP TYPE IF EXISTS "student_material_progress_status_enum";`);
  }
}


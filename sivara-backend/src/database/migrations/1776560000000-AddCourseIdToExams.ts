import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCourseIdToExams1776560000000 implements MigrationInterface {
  name = 'AddCourseIdToExams1776560000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add course_id column (nullable for backward compatibility)
    await queryRunner.query(
      `ALTER TABLE "exams" ADD COLUMN IF NOT EXISTS "course_id" uuid NULL`,
    );

    // Make class_level nullable (exams per subject don't need a specific class)
    await queryRunner.query(
      `ALTER TABLE "exams" ALTER COLUMN "class_level" DROP NOT NULL`,
    );

    // Add index on course_id for conflict check queries
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_exams_course_id" ON "exams" ("course_id")`,
    );

    // Add FK to courses table
    await queryRunner.query(
      `ALTER TABLE "exams" ADD CONSTRAINT "FK_exams_course" FOREIGN KEY ("course_id") REFERENCES "courses"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "exams" DROP CONSTRAINT IF EXISTS "FK_exams_course"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "public"."IDX_exams_course_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "exams" ALTER COLUMN "class_level" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "exams" DROP COLUMN IF EXISTS "course_id"`,
    );
  }
}

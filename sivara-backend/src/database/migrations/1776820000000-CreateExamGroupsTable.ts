import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateExamGroupsTable1776820000000 implements MigrationInterface {
  name = 'CreateExamGroupsTable1776820000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "exam_groups" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "title" character varying(255) NOT NULL,
        "token" character varying(6) NOT NULL,
        "created_by_id" uuid NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_exam_groups_id" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_exam_groups_token" UNIQUE ("token")
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_exam_groups_token" ON "exam_groups" ("token");
    `);

    // Add foreign key constraint to users table if users exists
    await queryRunner.query(`
      DO $$
      BEGIN
        IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'users') THEN
          IF NOT EXISTS (
            SELECT 1 FROM information_schema.table_constraints 
            WHERE constraint_name = 'FK_exam_groups_created_by'
          ) THEN
            ALTER TABLE "exam_groups" 
            ADD CONSTRAINT "FK_exam_groups_created_by" 
            FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE RESTRICT;
          END IF;
        END IF;
      END $$;
    `);

    await queryRunner.query(`
      ALTER TABLE "exams" ADD COLUMN IF NOT EXISTS "exam_group_id" uuid;
    `);

    await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.table_constraints 
          WHERE constraint_name = 'FK_exams_exam_group'
        ) THEN
          ALTER TABLE "exams" 
          ADD CONSTRAINT "FK_exams_exam_group" 
          FOREIGN KEY ("exam_group_id") REFERENCES "exam_groups"("id") ON DELETE SET NULL;
        END IF;
      END $$;
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_exams_exam_group_id" ON "exams" ("exam_group_id");
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "exams" DROP CONSTRAINT IF EXISTS "FK_exams_exam_group";
    `);
    await queryRunner.query(`
      DROP INDEX IF EXISTS "IDX_exams_exam_group_id";
    `);
    await queryRunner.query(`
      ALTER TABLE "exams" DROP COLUMN IF EXISTS "exam_group_id";
    `);
    await queryRunner.query(`
      DROP TABLE IF EXISTS "exam_groups";
    `);
  }
}

import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddKkmAndExamTypeToExams1776720000000 implements MigrationInterface {
  name = 'AddKkmAndExamTypeToExams1776720000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "exams" 
      ADD COLUMN IF NOT EXISTS "kkm" integer NOT NULL DEFAULT 75,
      ADD COLUMN IF NOT EXISTS "exam_type" character varying(50) DEFAULT 'multiple_choice';
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "exams" 
      DROP COLUMN IF EXISTS "kkm",
      DROP COLUMN IF EXISTS "exam_type";
    `);
  }
}


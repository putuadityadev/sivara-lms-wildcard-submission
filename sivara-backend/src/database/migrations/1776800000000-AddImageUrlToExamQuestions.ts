import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddImageUrlToExamQuestions1776800000000 implements MigrationInterface {
  name = 'AddImageUrlToExamQuestions1776800000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "exam_questions" ADD COLUMN IF NOT EXISTS "image_url" TEXT;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "exam_questions" DROP COLUMN IF EXISTS "image_url";
    `);
  }
}

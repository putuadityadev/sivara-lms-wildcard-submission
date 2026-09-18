import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddStatusAndFeedbackToLessonPlans1776710000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE lesson_plans 
      ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'VERIFIED',
      ADD COLUMN IF NOT EXISTS feedback TEXT,
      ADD COLUMN IF NOT EXISTS verified_by UUID REFERENCES users(id) ON DELETE SET NULL,
      ADD COLUMN IF NOT EXISTS verified_at TIMESTAMP;
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS IDX_lesson_plans_status ON lesson_plans(status);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS IDX_lesson_plans_status;`);
    await queryRunner.query(`
      ALTER TABLE lesson_plans 
      DROP COLUMN IF EXISTS status,
      DROP COLUMN IF EXISTS feedback,
      DROP COLUMN IF EXISTS verified_by,
      DROP COLUMN IF EXISTS verified_at;
    `);
  }
}


import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddSessionIdToExams1776650000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE exams 
      ADD COLUMN IF NOT EXISTS session_id UUID REFERENCES course_sessions(id) ON DELETE SET NULL;
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS IDX_exams_session_id ON exams(session_id);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS IDX_exams_session_id;`);
    await queryRunner.query(`ALTER TABLE exams DROP COLUMN IF EXISTS session_id;`);
  }
}

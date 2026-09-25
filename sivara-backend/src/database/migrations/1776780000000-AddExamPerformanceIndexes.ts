import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddExamPerformanceIndexes1776780000000
  implements MigrationInterface
{
  name = 'AddExamPerformanceIndexes1776780000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Index student_id on class_enrollments to accelerate student enrolled course discovery
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_class_enrollments_student_id" 
      ON "class_enrollments" ("student_id");
    `);

    // 2. Index class_id on courses to accelerate querying courses for a student's enrolled classes
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_courses_class_id" 
      ON "courses" ("class_id");
    `);

    // 3. Index student_id on exam_sessions for faster student session retrieval
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_exam_sessions_student_id" 
      ON "exam_sessions" ("student_id");
    `);

    // 4. Index session_id on exam_responses for fast lookup during draft sync and auto-grading
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_exam_responses_session_id" 
      ON "exam_responses" ("session_id");
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_exam_responses_session_id";`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_exam_sessions_student_id";`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_courses_class_id";`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_class_enrollments_student_id";`);
  }
}


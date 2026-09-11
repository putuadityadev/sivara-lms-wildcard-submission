import { MigrationInterface, QueryRunner } from 'typeorm';

export class DropLegacyAttendanceUniqueIndex1776660000000
  implements MigrationInterface
{
  name = 'DropLegacyAttendanceUniqueIndex1776660000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP INDEX IF EXISTS "IDX_live_course_attendance_unique";
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "IDX_live_course_attendance_unique" 
      ON "attendances" ("course_id", "student_id", "session_date");
    `);
  }
}

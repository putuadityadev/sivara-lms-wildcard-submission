import { MigrationInterface, QueryRunner } from 'typeorm';

export class RefactorAttendanceToSessions1776620000000
  implements MigrationInterface
{
  name = 'RefactorAttendanceToSessions1776620000000';
  transaction = false; // Required for ALTER TYPE ... ADD VALUE

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Add SICK value to attendance status enum
    await queryRunner.query(`
      DO $$ BEGIN
        ALTER TYPE "live_course_attendances_status_enum" ADD VALUE 'SICK';
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    // 2. Add session_id column to live_course_attendances
    const hasSessionId = await queryRunner.hasColumn(
      'live_course_attendances',
      'session_id',
    );
    if (!hasSessionId) {
      await queryRunner.query(`
        ALTER TABLE "live_course_attendances"
        ADD COLUMN "session_id" uuid
      `);
    }

    // 3. Make legacy columns nullable if not already
    const colsToNullable = ['session_start', 'session_end', 'session_date'];
    for (const col of colsToNullable) {
      if (await queryRunner.hasColumn('live_course_attendances', col)) {
        await queryRunner.query(`
          ALTER TABLE "live_course_attendances"
          ALTER COLUMN "${col}" DROP NOT NULL
        `);
      }
    }

    // 4. Add FK constraint for session_id
    await queryRunner.query(`
      ALTER TABLE "live_course_attendances"
      DROP CONSTRAINT IF EXISTS "FK_attendances_session"
    `);
    await queryRunner.query(`
      ALTER TABLE "live_course_attendances"
      ADD CONSTRAINT "FK_attendances_session"
      FOREIGN KEY ("session_id") REFERENCES "course_sessions"("id") ON DELETE CASCADE
    `);

    // 5. Rename table to attendances if not already renamed
    const hasLiveTable = await queryRunner.hasTable('live_course_attendances');
    const hasAttendancesTable = await queryRunner.hasTable('attendances');

    if (hasLiveTable && !hasAttendancesTable) {
      await queryRunner.query(`
        ALTER TABLE "live_course_attendances"
        RENAME TO "attendances"
      `);
    }

    // 6. Create indexes on attendances
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_attendances_session_id"
      ON "attendances" ("session_id");
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_attendances_student_id"
      ON "attendances" ("student_id");
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "UQ_attendances_session_student"
      ON "attendances" ("session_id", "student_id")
      WHERE "session_id" IS NOT NULL;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const hasAttendancesTable = await queryRunner.hasTable('attendances');
    if (hasAttendancesTable) {
      await queryRunner.query(`
        ALTER TABLE "attendances"
        RENAME TO "live_course_attendances"
      `);
    }
  }
}

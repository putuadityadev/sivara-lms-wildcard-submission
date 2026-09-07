import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateCourseSchedulesAndSessions1776610000000
  implements MigrationInterface
{
  name = 'CreateCourseSchedulesAndSessions1776610000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Create Enums
    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE "day_of_week_enum" AS ENUM (
          'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'
        );
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE "session_status_enum" AS ENUM (
          'PLANNED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'RESCHEDULED'
        );
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    // 2. Add total_planned_sessions to courses
    const hasTotalSessions = await queryRunner.hasColumn(
      'courses',
      'total_planned_sessions',
    );
    if (!hasTotalSessions) {
      await queryRunner.query(`
        ALTER TABLE "courses"
        ADD COLUMN "total_planned_sessions" smallint NOT NULL DEFAULT 14
      `);
    }

    // 3. Create course_schedules table
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "course_schedules" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "course_id" uuid NOT NULL,
        "day_of_week" "day_of_week_enum" NOT NULL,
        "start_time" time NOT NULL,
        "end_time" time NOT NULL,
        "room" varchar(50),
        "is_active" boolean NOT NULL DEFAULT true,
        "created_at" timestamp NOT NULL DEFAULT now(),
        "updated_at" timestamp NOT NULL DEFAULT now(),
        CONSTRAINT "FK_course_schedules_course" FOREIGN KEY ("course_id")
          REFERENCES "courses"("id") ON DELETE CASCADE,
        CONSTRAINT "UQ_course_schedules_course_day" UNIQUE ("course_id", "day_of_week")
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_course_schedules_course_id"
      ON "course_schedules" ("course_id");
    `);

    // 4. Create course_sessions table
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "course_sessions" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "course_id" uuid NOT NULL,
        "session_number" smallint NOT NULL,
        "title" varchar(255),
        "topic" text,
        "description" text,
        "learning_objectives" text,
        "date" date NOT NULL,
        "start_time" time,
        "end_time" time,
        "room" varchar(50),
        "status" "session_status_enum" NOT NULL DEFAULT 'PLANNED',
        "journal_notes" text,
        "completed_at" timestamp,
        "created_at" timestamp NOT NULL DEFAULT now(),
        "updated_at" timestamp NOT NULL DEFAULT now(),
        CONSTRAINT "FK_course_sessions_course" FOREIGN KEY ("course_id")
          REFERENCES "courses"("id") ON DELETE CASCADE,
        CONSTRAINT "UQ_course_sessions_course_session" UNIQUE ("course_id", "session_number")
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_course_sessions_course_date"
      ON "course_sessions" ("course_id", "date");
    `);

    // 5. Create session_materials bridge table
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "session_materials" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "session_id" uuid NOT NULL,
        "material_id" uuid NOT NULL,
        "sort_order" smallint NOT NULL DEFAULT 0,
        "created_at" timestamp NOT NULL DEFAULT now(),
        CONSTRAINT "FK_session_materials_session" FOREIGN KEY ("session_id")
          REFERENCES "course_sessions"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_session_materials_material" FOREIGN KEY ("material_id")
          REFERENCES "materials"("id") ON DELETE CASCADE,
        CONSTRAINT "UQ_session_materials_session_material" UNIQUE ("session_id", "material_id")
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_session_materials_session_id"
      ON "session_materials" ("session_id");
    `);

    // 6. Migrate existing Course schedules into course_schedules table
    await queryRunner.query(`
      DO $$
      DECLARE
        r RECORD;
        day_enum "day_of_week_enum";
      BEGIN
        FOR r IN SELECT id, schedule, time_start, time_end, room FROM "courses" WHERE schedule IS NOT NULL AND time_start IS NOT NULL AND time_end IS NOT NULL LOOP
          IF r.schedule ILIKE 'Senin%' OR r.schedule ILIKE 'Monday%' THEN
            day_enum := 'MONDAY';
          ELSIF r.schedule ILIKE 'Selasa%' OR r.schedule ILIKE 'Tuesday%' THEN
            day_enum := 'TUESDAY';
          ELSIF r.schedule ILIKE 'Rabu%' OR r.schedule ILIKE 'Wednesday%' THEN
            day_enum := 'WEDNESDAY';
          ELSIF r.schedule ILIKE 'Kamis%' OR r.schedule ILIKE 'Thursday%' THEN
            day_enum := 'THURSDAY';
          ELSIF r.schedule ILIKE 'Jumat%' OR r.schedule ILIKE 'Friday%' THEN
            day_enum := 'FRIDAY';
          ELSIF r.schedule ILIKE 'Sabtu%' OR r.schedule ILIKE 'Saturday%' THEN
            day_enum := 'SATURDAY';
          ELSIF r.schedule ILIKE 'Minggu%' OR r.schedule ILIKE 'Sunday%' THEN
            day_enum := 'SUNDAY';
          ELSE
            day_enum := 'MONDAY';
          END IF;

          INSERT INTO "course_schedules" ("id", "course_id", "day_of_week", "start_time", "end_time", "room", "is_active", "created_at", "updated_at")
          VALUES (gen_random_uuid(), r.id, day_enum, r.time_start, r.time_end, COALESCE(r.room, 'Kelas'), true, now(), now())
          ON CONFLICT ("course_id", "day_of_week") DO NOTHING;
        END LOOP;
      END $$;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "session_materials"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "course_sessions"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "course_schedules"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "session_status_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "day_of_week_enum"`);
  }
}

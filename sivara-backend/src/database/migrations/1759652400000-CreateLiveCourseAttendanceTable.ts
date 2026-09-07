import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateLiveCourseAttendanceTable1759652400000
  implements MigrationInterface
{
  name = 'CreateLiveCourseAttendanceTable1759652400000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if attendance_status_enum exists, if not create it
    const attendanceStatusEnumExists = await queryRunner.query(`
          SELECT 1 FROM pg_type WHERE typname = 'live_course_attendances_status_enum'
        `);

    if (
      !attendanceStatusEnumExists ||
      attendanceStatusEnumExists.length === 0
    ) {
      await queryRunner.query(
        `CREATE TYPE "public"."live_course_attendances_status_enum" AS ENUM('present', 'absent')`,
      );
    }

    // Create live_course_attendances table
    await queryRunner.query(`
          CREATE TABLE "live_course_attendances" (
            "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
            "session_date" date NOT NULL,
            "session_start" TIMESTAMP NOT NULL,
            "session_end" TIMESTAMP NOT NULL,
            "status" "public"."live_course_attendances_status_enum" NOT NULL DEFAULT 'absent',
            "notes" text,
            "marked_at" TIMESTAMP,
            "marked_by" uuid,
            "created_at" TIMESTAMP NOT NULL DEFAULT now(),
            "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
            "course_id" uuid NOT NULL,
            "student_id" uuid NOT NULL,
            CONSTRAINT "PK_live_course_attendances" PRIMARY KEY ("id")
          )
        `);

    // Create unique index to prevent duplicate attendance records
    await queryRunner.query(`
          CREATE UNIQUE INDEX "IDX_live_course_attendance_unique" 
          ON "live_course_attendances" ("course_id", "student_id", "session_date")
        `);

    // Add foreign key constraints
    await queryRunner.query(`
          ALTER TABLE "live_course_attendances" 
          ADD CONSTRAINT "FK_live_course_attendance_course" 
          FOREIGN KEY ("course_id") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);

    await queryRunner.query(`
          ALTER TABLE "live_course_attendances" 
          ADD CONSTRAINT "FK_live_course_attendance_student" 
          FOREIGN KEY ("student_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);

    await queryRunner.query(`
          ALTER TABLE "live_course_attendances" 
          ADD CONSTRAINT "FK_live_course_attendance_teacher" 
          FOREIGN KEY ("marked_by") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE NO ACTION
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop foreign key constraints
    await queryRunner.query(
      `ALTER TABLE "live_course_attendances" DROP CONSTRAINT "FK_live_course_attendance_teacher"`,
    );
    await queryRunner.query(
      `ALTER TABLE "live_course_attendances" DROP CONSTRAINT "FK_live_course_attendance_student"`,
    );
    await queryRunner.query(
      `ALTER TABLE "live_course_attendances" DROP CONSTRAINT "FK_live_course_attendance_course"`,
    );

    // Drop index
    await queryRunner.query(
      `DROP INDEX "public"."IDX_live_course_attendance_unique"`,
    );

    // Drop table
    await queryRunner.query(`DROP TABLE "live_course_attendances"`);

    // Drop enum
    await queryRunner.query(
      `DROP TYPE IF EXISTS "public"."live_course_attendances_status_enum"`,
    );
  }
}

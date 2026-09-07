import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateStudentTeacherTables1758343379806
  implements MigrationInterface
{
  name = 'CreateStudentTeacherTables1758343379806';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if teachers_status_enum exists, if not create it
    const teachersStatusEnumExists = await queryRunner.query(`
          SELECT 1 FROM pg_type WHERE typname = 'teachers_status_enum'
        `);

    if (!teachersStatusEnumExists || teachersStatusEnumExists.length === 0) {
      await queryRunner.query(
        `CREATE TYPE "public"."teachers_status_enum" AS ENUM('ACTIVE', 'INACTIVE', 'ON_LEAVE', 'RETIRED')`,
      );
    }

    await queryRunner.query(
      `CREATE TABLE "teachers" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" uuid NOT NULL, "employee_number" character varying(20), "department" character varying(100), "specialization" character varying(100), "status" "public"."teachers_status_enum" NOT NULL DEFAULT 'ACTIVE', "education_level" character varying(100), "certification" character varying(100), "hire_date" date, "years_of_experience" integer, "date_of_birth" date, "gender" character varying(10), "address" text, "phone_number" character varying(15), "emergency_contact" character varying(100), "emergency_phone" character varying(15), "skills" text, "achievements" text, "notes" text, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_4668d4752e6766682d1be0b346f" UNIQUE ("user_id"), CONSTRAINT "UQ_29fadcae54c110a3716af8979b0" UNIQUE ("employee_number"), CONSTRAINT "REL_4668d4752e6766682d1be0b346" UNIQUE ("user_id"), CONSTRAINT "PK_a8d4f83be3abe4c687b0a0093c8" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_4668d4752e6766682d1be0b346" ON "teachers" ("user_id") `,
    );

    // Check if students_enrollment_status_enum exists, if not create it
    const studentsEnrollmentStatusEnumExists = await queryRunner.query(`
          SELECT 1 FROM pg_type WHERE typname = 'students_enrollment_status_enum'
        `);

    if (
      !studentsEnrollmentStatusEnumExists ||
      studentsEnrollmentStatusEnumExists.length === 0
    ) {
      await queryRunner.query(
        `CREATE TYPE "public"."students_enrollment_status_enum" AS ENUM('ACTIVE', 'INACTIVE', 'TRANSFERRED', 'GRADUATED', 'DROPPED')`,
      );
    }

    await queryRunner.query(
      `CREATE TABLE "students" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" uuid NOT NULL, "student_number" character varying(20), "grade" character varying(10), "class_id" uuid, "enrollment_status" "public"."students_enrollment_status_enum" NOT NULL DEFAULT 'ACTIVE', "date_of_birth" date, "gender" character varying(10), "address" text, "phone_number" character varying(15), "parent_name" character varying(100), "parent_phone" character varying(15), "emergency_contact" character varying(100), "emergency_phone" character varying(15), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_fb3eff90b11bddf7285f9b4e281" UNIQUE ("user_id"), CONSTRAINT "UQ_a711caeb43450bf6ce3e9086dfa" UNIQUE ("student_number"), CONSTRAINT "REL_fb3eff90b11bddf7285f9b4e28" UNIQUE ("user_id"), CONSTRAINT "PK_7d7f07271ad4ce999880713f05e" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_fb3eff90b11bddf7285f9b4e28" ON "students" ("user_id") `,
    );

    // Check if classes table has major column before dropping it
    const majorColumnExists = await queryRunner.query(`
          SELECT 1 FROM information_schema.columns 
          WHERE table_name = 'classes' AND column_name = 'major'
        `);

    if (majorColumnExists && majorColumnExists.length > 0) {
      await queryRunner.query(`ALTER TABLE "classes" DROP COLUMN "major"`);
    }

    await queryRunner.query(
      `ALTER TYPE "public"."classes_level_enum" RENAME TO "classes_level_enum_old"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."classes_level_enum" AS ENUM('7', '8', '9')`,
    );
    await queryRunner.query(
      `ALTER TABLE "classes" ALTER COLUMN "level" TYPE "public"."classes_level_enum" USING "level"::"text"::"public"."classes_level_enum"`,
    );
    await queryRunner.query(`DROP TYPE "public"."classes_level_enum_old"`);
    await queryRunner.query(
      `ALTER TABLE "teachers" ADD CONSTRAINT "FK_4668d4752e6766682d1be0b346f" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "students" ADD CONSTRAINT "FK_fb3eff90b11bddf7285f9b4e281" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "students" DROP CONSTRAINT "FK_fb3eff90b11bddf7285f9b4e281"`,
    );
    await queryRunner.query(
      `ALTER TABLE "teachers" DROP CONSTRAINT "FK_4668d4752e6766682d1be0b346f"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."classes_level_enum_old" AS ENUM('1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12')`,
    );
    await queryRunner.query(
      `ALTER TABLE "classes" ALTER COLUMN "level" TYPE "public"."classes_level_enum_old" USING "level"::"text"::"public"."classes_level_enum_old"`,
    );
    await queryRunner.query(`DROP TYPE "public"."classes_level_enum"`);
    await queryRunner.query(
      `ALTER TYPE "public"."classes_level_enum_old" RENAME TO "classes_level_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "classes" ADD "major" character varying(20)`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_fb3eff90b11bddf7285f9b4e28"`,
    );
    await queryRunner.query(`DROP TABLE "students"`);
    await queryRunner.query(
      `DROP TYPE IF EXISTS "public"."students_enrollment_status_enum"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_4668d4752e6766682d1be0b346"`,
    );
    await queryRunner.query(`DROP TABLE "teachers"`);
    await queryRunner.query(
      `DROP TYPE IF EXISTS "public"."teachers_status_enum"`,
    );
  }
}

import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreatePhase1Tables1757755991985 implements MigrationInterface {
  name = 'CreatePhase1Tables1757755991985';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "academic_years" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "year" character varying(9) NOT NULL, "semester" smallint NOT NULL, "name" character varying(100) NOT NULL, "start_date" date NOT NULL, "end_date" date NOT NULL, "is_active" boolean NOT NULL DEFAULT false, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_2021b90bfbfa6c9da7df34ca1cf" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_b399103dfcd2bfcb28df3c163e" ON "academic_years" ("year", "semester") `,
    );

    // Check if classes_level_enum exists, if not create it
    const classesLevelEnumExists = await queryRunner.query(`
          SELECT 1 FROM pg_type WHERE typname = 'classes_level_enum'
        `);

    if (!classesLevelEnumExists || classesLevelEnumExists.length === 0) {
      await queryRunner.query(
        `CREATE TYPE "public"."classes_level_enum" AS ENUM('1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12')`,
      );
    }

    await queryRunner.query(
      `CREATE TABLE "classes" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(50) NOT NULL, "level" "public"."classes_level_enum" NOT NULL, "major" character varying(20), "max_students" smallint NOT NULL DEFAULT '30', "current_students" smallint NOT NULL DEFAULT '0', "is_active" boolean NOT NULL DEFAULT true, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "academic_year_id" uuid NOT NULL, "homeroom_teacher_id" uuid, CONSTRAINT "PK_e207aa15404e9b2ce35910f9f7f" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_94109a89dd3240577e832b96df" ON "classes" ("academic_year_id", "name") `,
    );

    // Check if class_enrollments_status_enum exists, if not create it
    const classEnrollmentsStatusEnumExists = await queryRunner.query(`
          SELECT 1 FROM pg_type WHERE typname = 'class_enrollments_status_enum'
        `);

    if (
      !classEnrollmentsStatusEnumExists ||
      classEnrollmentsStatusEnumExists.length === 0
    ) {
      await queryRunner.query(
        `CREATE TYPE "public"."class_enrollments_status_enum" AS ENUM('active', 'inactive', 'transferred', 'graduated', 'dropped')`,
      );
    }

    await queryRunner.query(
      `CREATE TABLE "class_enrollments" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "student_number" character varying(20), "status" "public"."class_enrollments_status_enum" NOT NULL DEFAULT 'active', "enrollment_date" date NOT NULL, "end_date" date, "notes" text, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "class_id" uuid NOT NULL, "student_id" uuid NOT NULL, CONSTRAINT "PK_ebe374c2bfa4dbc289401ef5496" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_5864c28c15c287bc284923afe1" ON "class_enrollments" ("class_id", "student_id") `,
    );

    // Check if subjects_type_enum exists, if not create it
    const subjectsTypeEnumExists = await queryRunner.query(`
          SELECT 1 FROM pg_type WHERE typname = 'subjects_type_enum'
        `);

    if (!subjectsTypeEnumExists || subjectsTypeEnumExists.length === 0) {
      await queryRunner.query(
        `CREATE TYPE "public"."subjects_type_enum" AS ENUM('core', 'elective', 'practical')`,
      );
    }

    await queryRunner.query(
      `CREATE TABLE "subjects" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "code" character varying(20) NOT NULL, "name" character varying(100) NOT NULL, "description" text, "credits" smallint NOT NULL DEFAULT '2', "type" "public"."subjects_type_enum" NOT NULL DEFAULT 'core', "is_active" boolean NOT NULL DEFAULT true, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_542cbba74dde3c82ab49c573109" UNIQUE ("code"), CONSTRAINT "PK_1a023685ac2b051b4e557b0b280" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_542cbba74dde3c82ab49c57310" ON "subjects" ("code") `,
    );

    // Check if courses_status_enum exists, if not create it
    const coursesStatusEnumExists = await queryRunner.query(`
          SELECT 1 FROM pg_type WHERE typname = 'courses_status_enum'
        `);

    if (!coursesStatusEnumExists || coursesStatusEnumExists.length === 0) {
      await queryRunner.query(
        `CREATE TYPE "public"."courses_status_enum" AS ENUM('planned', 'active', 'completed', 'cancelled')`,
      );
    }

    await queryRunner.query(
      `CREATE TABLE "courses" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(100) NOT NULL, "description" text, "room" character varying(10), "schedule" character varying(50), "status" "public"."courses_status_enum" NOT NULL DEFAULT 'planned', "is_active" boolean NOT NULL DEFAULT true, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "academic_year_id" uuid NOT NULL, "subject_id" uuid NOT NULL, "class_id" uuid NOT NULL, "teacher_id" uuid NOT NULL, CONSTRAINT "PK_3f70a487cc718ad8eda4e6d58c9" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_da94e15ea610585513082bf914" ON "courses" ("academic_year_id", "subject_id", "class_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "classes" ADD CONSTRAINT "FK_28b990f2f869e1d1652a15388f5" FOREIGN KEY ("academic_year_id") REFERENCES "academic_years"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "classes" ADD CONSTRAINT "FK_5f17c07d8e2590c3c148b173363" FOREIGN KEY ("homeroom_teacher_id") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "class_enrollments" ADD CONSTRAINT "FK_dfd6aaba34336d3c77b06c5038c" FOREIGN KEY ("class_id") REFERENCES "classes"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "class_enrollments" ADD CONSTRAINT "FK_65522583556b72ff2e3ce25d218" FOREIGN KEY ("student_id") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "courses" ADD CONSTRAINT "FK_7f099cebb2ad6533754207a949b" FOREIGN KEY ("academic_year_id") REFERENCES "academic_years"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "courses" ADD CONSTRAINT "FK_05f921ecf5310e1204a95d824a9" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "courses" ADD CONSTRAINT "FK_024283fb9758a30d83079b68d57" FOREIGN KEY ("class_id") REFERENCES "classes"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "courses" ADD CONSTRAINT "FK_fad76a730ee7f68d0a59652fb12" FOREIGN KEY ("teacher_id") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "courses" DROP CONSTRAINT "FK_fad76a730ee7f68d0a59652fb12"`,
    );
    await queryRunner.query(
      `ALTER TABLE "courses" DROP CONSTRAINT "FK_024283fb9758a30d83079b68d57"`,
    );
    await queryRunner.query(
      `ALTER TABLE "courses" DROP CONSTRAINT "FK_05f921ecf5310e1204a95d824a9"`,
    );
    await queryRunner.query(
      `ALTER TABLE "courses" DROP CONSTRAINT "FK_7f099cebb2ad6533754207a949b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "class_enrollments" DROP CONSTRAINT "FK_65522583556b72ff2e3ce25d218"`,
    );
    await queryRunner.query(
      `ALTER TABLE "class_enrollments" DROP CONSTRAINT "FK_dfd6aaba34336d3c77b06c5038c"`,
    );
    await queryRunner.query(
      `ALTER TABLE "classes" DROP CONSTRAINT "FK_5f17c07d8e2590c3c148b173363"`,
    );
    await queryRunner.query(
      `ALTER TABLE "classes" DROP CONSTRAINT "FK_28b990f2f869e1d1652a15388f5"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_da94e15ea610585513082bf914"`,
    );
    await queryRunner.query(`DROP TABLE "courses"`);
    await queryRunner.query(
      `DROP TYPE IF EXISTS "public"."courses_status_enum"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_542cbba74dde3c82ab49c57310"`,
    );
    await queryRunner.query(`DROP TABLE "subjects"`);
    await queryRunner.query(
      `DROP TYPE IF EXISTS "public"."subjects_type_enum"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_5864c28c15c287bc284923afe1"`,
    );
    await queryRunner.query(`DROP TABLE "class_enrollments"`);
    await queryRunner.query(
      `DROP TYPE IF EXISTS "public"."class_enrollments_status_enum"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_94109a89dd3240577e832b96df"`,
    );
    await queryRunner.query(`DROP TABLE "classes"`);
    await queryRunner.query(
      `DROP TYPE IF EXISTS "public"."classes_level_enum"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_b399103dfcd2bfcb28df3c163e"`,
    );
    await queryRunner.query(`DROP TABLE "academic_years"`);
  }
}

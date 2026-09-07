import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateExamTables1776500000000 implements MigrationInterface {
  name = 'CreateExamTables1776500000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create enum types
    await queryRunner.query(
      `CREATE TYPE "public"."exam_questions_type_enum" AS ENUM('multiple_choice', 'essay')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."exam_sessions_status_enum" AS ENUM('not_started', 'ongoing', 'needs_grading', 'completed')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."exams_class_level_enum" AS ENUM('7', '8', '9')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."exams_status_enum" AS ENUM('draft', 'published', 'completed')`,
    );

    // Create exams table
    await queryRunner.query(
      `CREATE TABLE "exams" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "title" character varying(255) NOT NULL,
        "description" text,
        "class_level" "public"."exams_class_level_enum" NOT NULL,
        "date" date NOT NULL,
        "start_time" TIME NOT NULL,
        "end_time" TIME NOT NULL,
        "duration_minutes" integer NOT NULL,
        "token" character varying(6),
        "status" "public"."exams_status_enum" NOT NULL DEFAULT 'draft',
        "is_active" boolean NOT NULL DEFAULT false,
        "academic_year_id" uuid,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        "subject_id" uuid NOT NULL,
        "created_by_id" uuid NOT NULL,
        CONSTRAINT "UQ_exams_token" UNIQUE ("token"),
        CONSTRAINT "PK_exams" PRIMARY KEY ("id")
      )`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_exams_status" ON "exams" ("status")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_exams_academic_year" ON "exams" ("academic_year_id")`,
    );

    // Create exam_questions table
    await queryRunner.query(
      `CREATE TABLE "exam_questions" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "type" "public"."exam_questions_type_enum" NOT NULL,
        "text" text NOT NULL,
        "options" jsonb,
        "correct_answer" character varying(50),
        "weight" integer NOT NULL,
        "order" integer NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        "exam_id" uuid NOT NULL,
        CONSTRAINT "PK_exam_questions" PRIMARY KEY ("id")
      )`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_exam_questions_exam_order" ON "exam_questions" ("exam_id", "order")`,
    );

    // Create exam_sessions table
    await queryRunner.query(
      `CREATE TABLE "exam_sessions" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "status" "public"."exam_sessions_status_enum" NOT NULL DEFAULT 'not_started',
        "started_at" TIMESTAMP,
        "submitted_at" TIMESTAMP,
        "final_score" numeric(5,2),
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        "exam_id" uuid NOT NULL,
        "student_id" uuid NOT NULL,
        CONSTRAINT "PK_exam_sessions" PRIMARY KEY ("id")
      )`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_exam_sessions_exam_student" ON "exam_sessions" ("exam_id", "student_id")`,
    );

    // Create exam_responses table
    await queryRunner.query(
      `CREATE TABLE "exam_responses" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "answer" text,
        "is_correct" boolean,
        "score" numeric(5,2),
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        "session_id" uuid NOT NULL,
        "question_id" uuid NOT NULL,
        CONSTRAINT "PK_exam_responses" PRIMARY KEY ("id")
      )`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_exam_responses_session_question" ON "exam_responses" ("session_id", "question_id")`,
    );

    // Add foreign keys
    await queryRunner.query(
      `ALTER TABLE "exam_questions" ADD CONSTRAINT "FK_exam_questions_exam" FOREIGN KEY ("exam_id") REFERENCES "exams"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "exam_sessions" ADD CONSTRAINT "FK_exam_sessions_exam" FOREIGN KEY ("exam_id") REFERENCES "exams"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "exam_sessions" ADD CONSTRAINT "FK_exam_sessions_student" FOREIGN KEY ("student_id") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "exam_responses" ADD CONSTRAINT "FK_exam_responses_session" FOREIGN KEY ("session_id") REFERENCES "exam_sessions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "exam_responses" ADD CONSTRAINT "FK_exam_responses_question" FOREIGN KEY ("question_id") REFERENCES "exam_questions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "exams" ADD CONSTRAINT "FK_exams_subject" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "exams" ADD CONSTRAINT "FK_exams_created_by" FOREIGN KEY ("created_by_id") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "exams" ADD CONSTRAINT "FK_exams_academic_year" FOREIGN KEY ("academic_year_id") REFERENCES "academic_years"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "exams" DROP CONSTRAINT "FK_exams_academic_year"`,
    );
    await queryRunner.query(
      `ALTER TABLE "exams" DROP CONSTRAINT "FK_exams_created_by"`,
    );
    await queryRunner.query(
      `ALTER TABLE "exams" DROP CONSTRAINT "FK_exams_subject"`,
    );
    await queryRunner.query(
      `ALTER TABLE "exam_responses" DROP CONSTRAINT "FK_exam_responses_question"`,
    );
    await queryRunner.query(
      `ALTER TABLE "exam_responses" DROP CONSTRAINT "FK_exam_responses_session"`,
    );
    await queryRunner.query(
      `ALTER TABLE "exam_sessions" DROP CONSTRAINT "FK_exam_sessions_student"`,
    );
    await queryRunner.query(
      `ALTER TABLE "exam_sessions" DROP CONSTRAINT "FK_exam_sessions_exam"`,
    );
    await queryRunner.query(
      `ALTER TABLE "exam_questions" DROP CONSTRAINT "FK_exam_questions_exam"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_exam_responses_session_question"`,
    );
    await queryRunner.query(`DROP TABLE "exam_responses"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_exam_sessions_exam_student"`,
    );
    await queryRunner.query(`DROP TABLE "exam_sessions"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_exam_questions_exam_order"`,
    );
    await queryRunner.query(`DROP TABLE "exam_questions"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_exams_academic_year"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_exams_status"`);
    await queryRunner.query(`DROP TABLE "exams"`);
    await queryRunner.query(`DROP TYPE "public"."exams_status_enum"`);
    await queryRunner.query(`DROP TYPE "public"."exams_class_level_enum"`);
    await queryRunner.query(`DROP TYPE "public"."exam_sessions_status_enum"`);
    await queryRunner.query(`DROP TYPE "public"."exam_questions_type_enum"`);
  }
}

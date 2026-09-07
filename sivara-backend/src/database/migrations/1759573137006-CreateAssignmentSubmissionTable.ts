import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateAssignmentSubmissionTable1759573137006
  implements MigrationInterface
{
  name = 'CreateAssignmentSubmissionTable1759573137006';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "material_details" DROP CONSTRAINT "FK_material_details_material_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "assignments" DROP CONSTRAINT "FK_assignments_course"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_e12875dfb3b1d92d7d7c5377e2"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_4b5c4c5c5c5c5c5c5c5c5c5c5c"`,
    );
    await queryRunner.query(`DROP INDEX "public"."IDX_materials_subject_id"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_material_details_material_id"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_material_details_content_type"`,
    );
    await queryRunner.query(`DROP INDEX "public"."IDX_material_details_order"`);

    // Check if enum already exists
    const enumExists = await queryRunner.query(`
            SELECT 1 FROM pg_type WHERE typname = 'assignment_submission_status_enum'
        `);

    if (!enumExists || enumExists.length === 0) {
      await queryRunner.query(
        `CREATE TYPE "public"."assignment_submission_status_enum" AS ENUM('submitted', 'late', 'graded', 'returned')`,
      );
    }

    // Check if table already exists
    const tableExists = await queryRunner.query(`
            SELECT 1 FROM information_schema.tables 
            WHERE table_name = 'assignment_submission'
        `);

    if (!tableExists || tableExists.length === 0) {
      await queryRunner.query(
        `CREATE TABLE "assignment_submission" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "submissionDate" TIMESTAMP NOT NULL, "filePath" character varying, "externalLink" text, "submissionText" text, "status" "public"."assignment_submission_status_enum" NOT NULL DEFAULT 'submitted', "grade" numeric(5,2), "feedback" text, "remarks" text, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "assignmentId" uuid, "studentId" uuid, CONSTRAINT "PK_098e58241f975dce9d82c759034" PRIMARY KEY ("id"))`,
      );
    }

    await queryRunner.query(
      `ALTER TABLE "user" ALTER COLUMN "createdAt" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TABLE "user" ALTER COLUMN "updatedAt" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TABLE "materials" ALTER COLUMN "status" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "material_details" ALTER COLUMN "order_index" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "assignments" ALTER COLUMN "autoEnrollStudents" SET DEFAULT false`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_db8980918fa2ae0641d1dbf0b2" ON "materials" ("subject_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_8ee5246cbb951b860d91c29bbd" ON "material_details" ("material_id", "order_index") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_44ec8ba0430aee16a36ae4ecf4" ON "material_details" ("content_type") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_7a6d72b538bcdbc32356248f27" ON "material_details" ("material_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "material_details" ADD CONSTRAINT "FK_7a6d72b538bcdbc32356248f27d" FOREIGN KEY ("material_id") REFERENCES "materials"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "assignments" ADD CONSTRAINT "FK_9e5684667ea189ade0fc79fa4f1" FOREIGN KEY ("courseId") REFERENCES "courses"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "assignment_submission" ADD CONSTRAINT "FK_6e69d4d7fc582490906f802366c" FOREIGN KEY ("assignmentId") REFERENCES "assignments"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "assignment_submission" ADD CONSTRAINT "FK_58b229fda1b625d05ee680760fc" FOREIGN KEY ("studentId") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "assignment_submission" DROP CONSTRAINT "FK_58b229fda1b625d05ee680760fc"`,
    );
    await queryRunner.query(
      `ALTER TABLE "assignment_submission" DROP CONSTRAINT "FK_6e69d4d7fc582490906f802366c"`,
    );
    await queryRunner.query(
      `ALTER TABLE "assignments" DROP CONSTRAINT "FK_9e5684667ea189ade0fc79fa4f1"`,
    );
    await queryRunner.query(
      `ALTER TABLE "material_details" DROP CONSTRAINT "FK_7a6d72b538bcdbc32356248f27d"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_7a6d72b538bcdbc32356248f27"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_44ec8ba0430aee16a36ae4ecf4"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_8ee5246cbb951b860d91c29bbd"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_db8980918fa2ae0641d1dbf0b2"`,
    );
    await queryRunner.query(
      `ALTER TABLE "assignments" ALTER COLUMN "autoEnrollStudents" SET DEFAULT true`,
    );
    await queryRunner.query(
      `ALTER TABLE "material_details" ALTER COLUMN "order_index" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "materials" ALTER COLUMN "status" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "user" ALTER COLUMN "updatedAt" SET DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "user" ALTER COLUMN "createdAt" SET DEFAULT now()`,
    );
    await queryRunner.query(`DROP TABLE "assignment_submission"`);
    await queryRunner.query(
      `DROP TYPE "public"."assignment_submission_status_enum"`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_material_details_order" ON "material_details" ("material_id", "order_index") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_material_details_content_type" ON "material_details" ("content_type") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_material_details_material_id" ON "material_details" ("material_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_materials_subject_id" ON "materials" ("subject_id") `,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_4b5c4c5c5c5c5c5c5c5c5c5c5c" ON "user" ("IDNumber") `,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_e12875dfb3b1d92d7d7c5377e2" ON "user" ("email") `,
    );
    await queryRunner.query(
      `ALTER TABLE "assignments" ADD CONSTRAINT "FK_assignments_course" FOREIGN KEY ("courseId") REFERENCES "courses"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "material_details" ADD CONSTRAINT "FK_material_details_material_id" FOREIGN KEY ("material_id") REFERENCES "materials"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }
}

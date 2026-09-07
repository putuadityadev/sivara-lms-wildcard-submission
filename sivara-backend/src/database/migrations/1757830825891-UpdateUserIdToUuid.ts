import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateUserIdToUuid1757830825891 implements MigrationInterface {
  name = 'UpdateUserIdToUuid1757830825891';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "courses" DROP CONSTRAINT "FK_fad76a730ee7f68d0a59652fb12"`,
    );
    await queryRunner.query(
      `ALTER TABLE "classes" DROP CONSTRAINT "FK_5f17c07d8e2590c3c148b173363"`,
    );
    await queryRunner.query(
      `ALTER TABLE "class_enrollments" DROP CONSTRAINT "FK_65522583556b72ff2e3ce25d218"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user" DROP CONSTRAINT "PK_cace4a159ff9f2512dd42373760"`,
    );
    await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "id"`);
    await queryRunner.query(
      `ALTER TABLE "user" ADD "id" uuid NOT NULL DEFAULT uuid_generate_v4()`,
    );
    await queryRunner.query(
      `ALTER TABLE "user" ADD CONSTRAINT "PK_cace4a159ff9f2512dd42373760" PRIMARY KEY ("id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "classes" DROP COLUMN "homeroom_teacher_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "classes" ADD "homeroom_teacher_id" uuid`,
    );
    await queryRunner.query(`ALTER TABLE "courses" DROP COLUMN "teacher_id"`);
    await queryRunner.query(
      `ALTER TABLE "courses" ADD "teacher_id" uuid NOT NULL`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_5864c28c15c287bc284923afe1"`,
    );
    await queryRunner.query(
      `ALTER TABLE "class_enrollments" DROP COLUMN "student_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "class_enrollments" ADD "student_id" uuid NOT NULL`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_5864c28c15c287bc284923afe1" ON "class_enrollments" ("class_id", "student_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "classes" ADD CONSTRAINT "FK_5f17c07d8e2590c3c148b173363" FOREIGN KEY ("homeroom_teacher_id") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "courses" ADD CONSTRAINT "FK_fad76a730ee7f68d0a59652fb12" FOREIGN KEY ("teacher_id") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "class_enrollments" ADD CONSTRAINT "FK_65522583556b72ff2e3ce25d218" FOREIGN KEY ("student_id") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "class_enrollments" DROP CONSTRAINT "FK_65522583556b72ff2e3ce25d218"`,
    );
    await queryRunner.query(
      `ALTER TABLE "courses" DROP CONSTRAINT "FK_fad76a730ee7f68d0a59652fb12"`,
    );
    await queryRunner.query(
      `ALTER TABLE "classes" DROP CONSTRAINT "FK_5f17c07d8e2590c3c148b173363"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_5864c28c15c287bc284923afe1"`,
    );
    await queryRunner.query(
      `ALTER TABLE "class_enrollments" DROP COLUMN "student_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "class_enrollments" ADD "student_id" integer NOT NULL`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_5864c28c15c287bc284923afe1" ON "class_enrollments" ("class_id", "student_id") `,
    );
    await queryRunner.query(`ALTER TABLE "courses" DROP COLUMN "teacher_id"`);
    await queryRunner.query(
      `ALTER TABLE "courses" ADD "teacher_id" integer NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "classes" DROP COLUMN "homeroom_teacher_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "classes" ADD "homeroom_teacher_id" integer`,
    );
    await queryRunner.query(
      `ALTER TABLE "user" DROP CONSTRAINT "PK_cace4a159ff9f2512dd42373760"`,
    );
    await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "id"`);
    await queryRunner.query(`ALTER TABLE "user" ADD "id" SERIAL NOT NULL`);
    await queryRunner.query(
      `ALTER TABLE "user" ADD CONSTRAINT "PK_cace4a159ff9f2512dd42373760" PRIMARY KEY ("id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "class_enrollments" ADD CONSTRAINT "FK_65522583556b72ff2e3ce25d218" FOREIGN KEY ("student_id") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "classes" ADD CONSTRAINT "FK_5f17c07d8e2590c3c148b173363" FOREIGN KEY ("homeroom_teacher_id") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "courses" ADD CONSTRAINT "FK_fad76a730ee7f68d0a59652fb12" FOREIGN KEY ("teacher_id") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }
}

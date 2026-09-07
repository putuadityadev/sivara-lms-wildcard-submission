import { MigrationInterface, QueryRunner } from 'typeorm';

export class RemoveStudentNumber1758400000000 implements MigrationInterface {
  name = 'RemoveStudentNumber1758400000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Remove unique constraint on student_number first
    await queryRunner.query(
      `ALTER TABLE "students" DROP CONSTRAINT "UQ_a711caeb43450bf6ce3e9086dfa"`,
    );

    // Drop the student_number column
    await queryRunner.query(
      `ALTER TABLE "students" DROP COLUMN "student_number"`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Add back the student_number column
    await queryRunner.query(
      `ALTER TABLE "students" ADD "student_number" character varying(20)`,
    );

    // Add back unique constraint
    await queryRunner.query(
      `ALTER TABLE "students" ADD CONSTRAINT "UQ_a711caeb43450bf6ce3e9086dfa" UNIQUE ("student_number")`,
    );
  }
}

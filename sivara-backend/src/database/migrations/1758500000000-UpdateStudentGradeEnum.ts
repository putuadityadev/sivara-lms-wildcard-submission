import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateStudentGradeEnum1758500000000 implements MigrationInterface {
  name = 'UpdateStudentGradeEnum1758500000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Drop the existing enum type
    await queryRunner.query(`DROP TYPE IF EXISTS "student_grade_enum"`);

    // Create new enum type with only grades 7, 8, 9
    await queryRunner.query(
      `CREATE TYPE "student_grade_enum" AS ENUM('7', '8', '9')`,
    );

    // Update existing students with invalid grades to null (will need manual data cleanup)
    await queryRunner.query(`
      UPDATE "students" 
      SET "grade" = NULL 
      WHERE "grade" NOT IN ('7', '8', '9')
    `);

    // Alter the column to use the new enum type
    await queryRunner.query(`
      ALTER TABLE "students" 
      ALTER COLUMN "grade" TYPE "student_grade_enum" 
      USING "grade"::"student_grade_enum"
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Revert back to varchar for rollback
    await queryRunner.query(`
      ALTER TABLE "students" 
      ALTER COLUMN "grade" TYPE varchar
    `);

    // Drop the enum type
    await queryRunner.query(`DROP TYPE IF EXISTS "student_grade_enum"`);
  }
}

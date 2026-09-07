import { MigrationInterface, QueryRunner } from 'typeorm';

export class MakeAcademicYearIdNotNull1760200200000
  implements MigrationInterface
{
  name = 'MakeAcademicYearIdNotNull1760200200000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Make academic_year_id NOT NULL on students
    await queryRunner.query(
      `ALTER TABLE "students" ALTER COLUMN "academic_year_id" SET NOT NULL`,
    );

    // Make academic_year_id NOT NULL on assignments
    await queryRunner.query(
      `ALTER TABLE "assignments" ALTER COLUMN "academic_year_id" SET NOT NULL`,
    );

    // Make academic_year_id NOT NULL on materials
    await queryRunner.query(
      `ALTER TABLE "materials" ALTER COLUMN "academic_year_id" SET NOT NULL`,
    );

    // Make academic_year_id NOT NULL on live_course_attendances
    await queryRunner.query(
      `ALTER TABLE "live_course_attendances" ALTER COLUMN "academic_year_id" SET NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Make academic_year_id nullable again
    await queryRunner.query(
      `ALTER TABLE "live_course_attendances" ALTER COLUMN "academic_year_id" DROP NOT NULL`,
    );

    await queryRunner.query(
      `ALTER TABLE "materials" ALTER COLUMN "academic_year_id" DROP NOT NULL`,
    );

    await queryRunner.query(
      `ALTER TABLE "assignments" ALTER COLUMN "academic_year_id" DROP NOT NULL`,
    );

    await queryRunner.query(
      `ALTER TABLE "students" ALTER COLUMN "academic_year_id" DROP NOT NULL`,
    );
  }
}

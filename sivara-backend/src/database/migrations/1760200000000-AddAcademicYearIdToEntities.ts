import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddAcademicYearIdToEntities1760200000000
  implements MigrationInterface
{
  name = 'AddAcademicYearIdToEntities1760200000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add academic_year_id column to students table (nullable initially)
    await queryRunner.query(
      `ALTER TABLE "students" ADD "academic_year_id" uuid`,
    );

    // Add academic_year_id column to assignments table (nullable initially)
    await queryRunner.query(
      `ALTER TABLE "assignments" ADD "academic_year_id" uuid`,
    );

    // Add academic_year_id column to materials table (nullable initially)
    await queryRunner.query(
      `ALTER TABLE "materials" ADD "academic_year_id" uuid`,
    );

    // Add academic_year_id column to live_course_attendances table (nullable initially)
    await queryRunner.query(
      `ALTER TABLE "live_course_attendances" ADD "academic_year_id" uuid`,
    );

    // Add foreign key constraints to academic_years table
    await queryRunner.query(
      `ALTER TABLE "students" 
       ADD CONSTRAINT "fk_students_academic_year" 
       FOREIGN KEY ("academic_year_id") 
       REFERENCES "academic_years"("id") 
       ON DELETE RESTRICT 
       ON UPDATE CASCADE`,
    );

    await queryRunner.query(
      `ALTER TABLE "assignments" 
       ADD CONSTRAINT "fk_assignments_academic_year" 
       FOREIGN KEY ("academic_year_id") 
       REFERENCES "academic_years"("id") 
       ON DELETE RESTRICT 
       ON UPDATE CASCADE`,
    );

    await queryRunner.query(
      `ALTER TABLE "materials" 
       ADD CONSTRAINT "fk_materials_academic_year" 
       FOREIGN KEY ("academic_year_id") 
       REFERENCES "academic_years"("id") 
       ON DELETE RESTRICT 
       ON UPDATE CASCADE`,
    );

    await queryRunner.query(
      `ALTER TABLE "live_course_attendances" 
       ADD CONSTRAINT "fk_attendance_academic_year" 
       FOREIGN KEY ("academic_year_id") 
       REFERENCES "academic_years"("id") 
       ON DELETE RESTRICT 
       ON UPDATE CASCADE`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop foreign key constraints
    await queryRunner.query(
      `ALTER TABLE "live_course_attendances" DROP CONSTRAINT "fk_attendance_academic_year"`,
    );

    await queryRunner.query(
      `ALTER TABLE "materials" DROP CONSTRAINT "fk_materials_academic_year"`,
    );

    await queryRunner.query(
      `ALTER TABLE "assignments" DROP CONSTRAINT "fk_assignments_academic_year"`,
    );

    await queryRunner.query(
      `ALTER TABLE "students" DROP CONSTRAINT "fk_students_academic_year"`,
    );

    // Drop columns
    await queryRunner.query(
      `ALTER TABLE "live_course_attendances" DROP COLUMN "academic_year_id"`,
    );

    await queryRunner.query(
      `ALTER TABLE "materials" DROP COLUMN "academic_year_id"`,
    );

    await queryRunner.query(
      `ALTER TABLE "assignments" DROP COLUMN "academic_year_id"`,
    );

    await queryRunner.query(
      `ALTER TABLE "students" DROP COLUMN "academic_year_id"`,
    );
  }
}

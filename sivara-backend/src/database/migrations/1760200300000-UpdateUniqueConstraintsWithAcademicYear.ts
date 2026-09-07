import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateUniqueConstraintsWithAcademicYear1760200300000
  implements MigrationInterface
{
  name = 'UpdateUniqueConstraintsWithAcademicYear1760200300000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Note: This is a multi-database multi-tenant system
    // Each tenant has their own database, so no tenant_id column exists

    // First, check if the old constraint exists and drop it
    // The constraint name might vary, so we'll try common patterns

    // Drop old unique constraint on students (user_id only)
    // Check for existing constraint first
    const studentConstraints = await queryRunner.query(`
      SELECT constraint_name 
      FROM information_schema.table_constraints 
      WHERE table_name = 'students' 
        AND constraint_type = 'UNIQUE'
        AND constraint_name LIKE '%user%'
    `);

    for (const constraint of studentConstraints) {
      await queryRunner.query(
        `ALTER TABLE "students" DROP CONSTRAINT "${constraint.constraint_name}"`,
      );
    }

    // Also drop the unique index on user_id
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_fb3eff90b11bddf7285f9b4e28"`,
    );

    // Add new unique constraint on students (user_id, academic_year_id)
    // This allows the same user to have different student records across academic years
    await queryRunner.query(
      `ALTER TABLE "students" 
       ADD CONSTRAINT "uq_students_user_year" 
       UNIQUE ("user_id", "academic_year_id")`,
    );

    // Note: ClassEnrollment constraint validation will be handled at the application level
    // The constraint remains on (student_id, class_id) because both student and class
    // already have academic_year_id, and we validate they match in the service layer
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop the new unique constraint
    await queryRunner.query(
      `ALTER TABLE "students" DROP CONSTRAINT "uq_students_user_year"`,
    );

    // Restore old unique constraint (user_id only)
    // Note: This might fail if there are now duplicate user_id values
    // across different academic years
    await queryRunner.query(
      `ALTER TABLE "students" 
       ADD CONSTRAINT "UQ_fb3eff90b11bddf7285f9b4e281" 
       UNIQUE ("user_id")`,
    );

    // Restore the unique index
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_fb3eff90b11bddf7285f9b4e28" ON "students" ("user_id")`,
    );
  }
}

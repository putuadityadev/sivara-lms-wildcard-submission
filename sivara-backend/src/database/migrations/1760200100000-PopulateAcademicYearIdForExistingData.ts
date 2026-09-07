import { MigrationInterface, QueryRunner } from 'typeorm';

export class PopulateAcademicYearIdForExistingData1760200100000
  implements MigrationInterface
{
  name = 'PopulateAcademicYearIdForExistingData1760200100000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Note: This is a multi-database multi-tenant system
    // Each tenant has their own database, so no tenant_id column exists
    // We populate based on the active academic year in the current database

    // Populate students with active academic year
    // If no active academic year exists, use the most recent one
    await queryRunner.query(`
      UPDATE students s
      SET academic_year_id = (
        SELECT ay.id 
        FROM academic_years ay 
        WHERE ay.is_active = true 
        ORDER BY ay.start_date DESC
        LIMIT 1
      )
      WHERE s.academic_year_id IS NULL
    `);

    // For students still without academic_year_id (no active year), use the most recent year
    await queryRunner.query(`
      UPDATE students s
      SET academic_year_id = (
        SELECT ay.id 
        FROM academic_years ay 
        ORDER BY ay.start_date DESC
        LIMIT 1
      )
      WHERE s.academic_year_id IS NULL
    `);

    // Populate assignments from related course.academic_year_id
    await queryRunner.query(`
      UPDATE assignments a
      SET academic_year_id = (
        SELECT c.academic_year_id 
        FROM courses c 
        WHERE c.id = a."courseId"
      )
      WHERE a.academic_year_id IS NULL
    `);

    // Populate materials from related course via subject
    // Note: materials are linked to subjects, not directly to courses
    // We need to find the course through the subject
    await queryRunner.query(`
      UPDATE materials m
      SET academic_year_id = (
        SELECT c.academic_year_id 
        FROM courses c 
        WHERE c.subject_id = m.subject_id
        LIMIT 1
      )
      WHERE m.academic_year_id IS NULL
    `);

    // Populate live_course_attendances from related course.academic_year_id
    await queryRunner.query(`
      UPDATE live_course_attendances lca
      SET academic_year_id = (
        SELECT c.academic_year_id 
        FROM courses c 
        WHERE c.id = lca.course_id
      )
      WHERE lca.academic_year_id IS NULL
    `);

    // Log any records that still don't have academic_year_id
    const studentsWithoutYear = await queryRunner.query(`
      SELECT COUNT(*) as count FROM students WHERE academic_year_id IS NULL
    `);

    const assignmentsWithoutYear = await queryRunner.query(`
      SELECT COUNT(*) as count FROM assignments WHERE academic_year_id IS NULL
    `);

    const materialsWithoutYear = await queryRunner.query(`
      SELECT COUNT(*) as count FROM materials WHERE academic_year_id IS NULL
    `);

    const attendanceWithoutYear = await queryRunner.query(`
      SELECT COUNT(*) as count FROM live_course_attendances WHERE academic_year_id IS NULL
    `);

    console.log('Migration Summary:');
    console.log(
      `Students without academic_year_id: ${studentsWithoutYear[0].count}`,
    );
    console.log(
      `Assignments without academic_year_id: ${assignmentsWithoutYear[0].count}`,
    );
    console.log(
      `Materials without academic_year_id: ${materialsWithoutYear[0].count}`,
    );
    console.log(
      `Attendance records without academic_year_id: ${attendanceWithoutYear[0].count}`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Set all academic_year_id values back to NULL
    await queryRunner.query(`
      UPDATE students SET academic_year_id = NULL
    `);

    await queryRunner.query(`
      UPDATE assignments SET academic_year_id = NULL
    `);

    await queryRunner.query(`
      UPDATE materials SET academic_year_id = NULL
    `);

    await queryRunner.query(`
      UPDATE live_course_attendances SET academic_year_id = NULL
    `);
  }
}

import { DataSource } from 'typeorm';
import { AY_ID } from './01-academic-year.seeder';
import { STUDENTS_7A } from './06-student.seeder';

export async function seedEnrollments(ds: DataSource, classMap: Map<string, string>) {
  const class7AId = classMap.get('Kelas 7A');
  if (!class7AId) throw new Error('Kelas 7A not found in classMap');

  for (let i = 0; i < STUDENTS_7A.length; i++) {
    const s = STUDENTS_7A[i];
    const studentNumber = String(i + 1).padStart(2, '0');

    const existing = await ds.query(
      `SELECT id FROM class_enrollments 
       WHERE class_id = $1 AND student_id = $2`,
      [class7AId, s.id],
    );

    if (existing.length === 0) {
      await ds.query(
        `INSERT INTO class_enrollments (class_id, student_id, student_number, enrollment_date, status, created_at, updated_at)
         VALUES ($1, $2, $3, '2026-01-05', 'ACTIVE', NOW(), NOW())`,
        [class7AId, s.id, studentNumber],
      );
    } else {
      await ds.query(
        `UPDATE class_enrollments 
         SET status = 'ACTIVE', student_number = $3, updated_at = NOW() 
         WHERE class_id = $1 AND student_id = $2`,
        [class7AId, s.id, studentNumber],
      );
    }
  }

  // Update current_students count in classes table for Kelas 7A
  await ds.query(
    `UPDATE classes 
     SET current_students = (SELECT COUNT(*) FROM class_enrollments WHERE class_id = $1 AND status = 'ACTIVE') 
     WHERE id = $1`,
    [class7AId],
  );
}

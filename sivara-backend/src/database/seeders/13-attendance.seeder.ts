import { DataSource } from 'typeorm';
import { STUDENTS_7A } from './06-student.seeder';
import { AY_ID } from './01-academic-year.seeder';
import { TEACHER_IDS } from './05-teacher.seeder';

export async function seedAttendance(
  ds: DataSource,
  sessionMap: Map<string, string[]>,
) {
  const sessions7A = sessionMap.get('PJOK Kelas 7A') || [];
  // Completed sessions 1 to 5
  const completedSessions = sessions7A.slice(0, 5);

  for (let sIdx = 0; sIdx < completedSessions.length; sIdx++) {
    const sessionId = completedSessions[sIdx];
    const [sessInfo] = await ds.query(
      'SELECT course_id, date FROM course_sessions WHERE id = $1',
      [sessionId],
    );
    if (!sessInfo) continue;

    for (let i = 0; i < STUDENTS_7A.length; i++) {
      const student = STUDENTS_7A[i];

      // Deterministic realistic attendance pattern
      let status = 'PRESENT';
      let notes: string | null = null;

      if (i === 30) {
        status = 'EXCUSED';
        notes = 'Izin sakit dengan surat dokter terlampir';
      } else if (i === 31) {
        status = 'ABSENT';
        notes = 'Tanpa keterangan';
      } else if (i === 28 || i === 29) {
        status = 'LATE';
        notes = 'Terlambat 10 menit karena persiapan perlengkapan lapangan';
      }

      const existing = await ds.query(
        'SELECT id FROM attendances WHERE session_id = $1 AND student_id = $2',
        [sessionId, student.id],
      );

      if (existing.length === 0) {
        await ds.query(
          `INSERT INTO attendances (session_id, student_id, course_id, academic_year_id, session_date, status, notes, marked_by, marked_at, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW(), NOW())`,
          [
            sessionId,
            student.id,
            sessInfo.course_id,
            AY_ID,
            sessInfo.session_date,
            status,
            notes,
            TEACHER_IDS.DODI_PJOK_7,
          ],
        );
      } else {
        await ds.query(
          `UPDATE attendances 
           SET status = $1, notes = $2, marked_by = $3, marked_at = NOW(), updated_at = NOW()
           WHERE id = $4`,
          [status, notes, TEACHER_IDS.DODI_PJOK_7, existing[0].id],
        );
      }
    }
  }
}


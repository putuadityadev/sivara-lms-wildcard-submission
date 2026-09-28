import { DataSource } from 'typeorm';
import { STUDENTS_7A } from './06-student.seeder';
import { AY_ID } from './01-academic-year.seeder';
import { TEACHER_IDS } from './05-teacher.seeder';

export async function seedAttendance(
  ds: DataSource,
  sessionMap: Map<string, string[]>,
) {
  const coursesToSeed = [
    { name: 'PJOK Kelas 7A', teacherId: TEACHER_IDS.DODI_PJOK_7, roomNotes: 'perlengkapan lapangan' },
    { name: 'Matematika Kelas 7A', teacherId: TEACHER_IDS.EKA_MAT_7, roomNotes: 'persiapan buku modul' },
    { name: 'IPA Terpadu Kelas 7A', teacherId: TEACHER_IDS.ADITYA_IPA_7, roomNotes: 'jas laboratorium' },
  ];

  for (const c of coursesToSeed) {
    const sessions = sessionMap.get(c.name) || [];
    // Completed sessions 1 to 5
    const completedSessions = sessions.slice(0, 5);

    for (let sIdx = 0; sIdx < completedSessions.length; sIdx++) {
      const sessionId = completedSessions[sIdx];

      for (let i = 0; i < STUDENTS_7A.length; i++) {
        const student = STUDENTS_7A[i];

        // Deterministic realistic attendance pattern varying per session and subject
        let status = 'PRESENT';
        let notes: string | null = null;

        const variation = (i + sIdx * 7) % 32;
        if (variation === 30) {
          status = 'EXCUSED';
          notes = 'Izin sakit dengan surat keterangan dokter terlampir';
        } else if (variation === 31) {
          status = 'ABSENT';
          notes = 'Tanpa keterangan';
        } else if (variation === 28 || variation === 29) {
          status = 'LATE';
          notes = `Terlambat 10 menit karena ${c.roomNotes}`;
        }

        const existing = await ds.query(
          'SELECT id FROM attendances WHERE session_id = $1 AND student_id = $2',
          [sessionId, student.id],
        );

        if (existing.length === 0) {
          await ds.query(
            `INSERT INTO attendances (session_id, student_id, status, notes, marked_by, marked_at, created_at, updated_at)
             VALUES ($1, $2, $3, $4, $5, NOW(), NOW(), NOW())`,
            [
              sessionId,
              student.id,
              status,
              notes,
              c.teacherId,
            ],
          );
        } else {
          await ds.query(
            `UPDATE attendances 
             SET status = $1, notes = $2, marked_by = $3, marked_at = NOW(), updated_at = NOW()
             WHERE id = $4`,
            [status, notes, c.teacherId, existing[0].id],
          );
        }
      }
    }
  }
}


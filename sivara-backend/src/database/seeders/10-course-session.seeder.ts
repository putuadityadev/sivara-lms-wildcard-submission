import { DataSource } from 'typeorm';

export const SESSION_1_PJOK_7A_ID = '2052e443-a3e9-46f2-a3b5-d4bd0a1044b2';

export const PJOK_TOPICS = [
  { num: 1, title: 'Pengenalan Kebugaran Jasmani & Kontrak Belajar', topic: 'Kebugaran Jasmani', status: 'COMPLETED' },
  { num: 2, title: 'Komponen Daya Tahan Kardiovaskular & Sirkuit Training', topic: 'Kebugaran Jasmani', status: 'COMPLETED' },
  { num: 3, title: 'Latihan Kekuatan Otot & Kelentukan Tubuh', topic: 'Kebugaran Jasmani', status: 'COMPLETED' },
  { num: 4, title: 'Pengukuran Kebugaran Jasmani Remaja (TKJI)', topic: 'Kebugaran Jasmani', status: 'COMPLETED' },
  { num: 5, title: 'Senam Lantai: Gerak Dasar & Prosedur Keselamatan', topic: 'Senam Lantai', status: 'COMPLETED' },
  { num: 6, title: 'Senam Lantai: Praktik Guling Depan (Forward Roll)', topic: 'Senam Lantai', status: 'IN_PROGRESS' },
  { num: 7, title: 'Senam Lantai: Praktik Guling Belakang (Backward Roll)', topic: 'Senam Lantai', status: 'PLANNED' },
  { num: 8, title: 'Senam Lantai: Rangkaian Variasi Guling', topic: 'Senam Lantai', status: 'PLANNED' },
  { num: 9, title: 'Evaluasi Tengah Semester & Review Praktik', topic: 'Evaluasi', status: 'PLANNED' },
  { num: 10, title: 'Aktivitas Gerak Berirama: Pola Langkah & Irama', topic: 'Gerak Berirama', status: 'PLANNED' },
  { num: 11, title: 'Gerak Berirama: Kombinasi Ayunan Lengan & Formasi', topic: 'Gerak Berirama', status: 'PLANNED' },
  { num: 12, title: 'Pola Makan Bergizi Seimbang untuk Remaja Aktif', topic: 'Kesehatan Remaja', status: 'PLANNED' },
  { num: 13, title: 'Pencegahan Cedera Olahraga & Pertolongan Pertama', topic: 'Kesehatan Remaja', status: 'PLANNED' },
  { num: 14, title: 'Uji Kompetensi Keterampilan Gerak Akhir Semester', topic: 'Uji Kompetensi', status: 'PLANNED' },
];

export async function seedCourseSessions(
  ds: DataSource,
  courseMap: Map<string, string>,
): Promise<Map<string, string[]>> {
  const sessionMap = new Map<string, string[]>(); // courseName -> [sessionId_1, ...]
  const course7AId = courseMap.get('PJOK Kelas 7A');
  if (!course7AId) throw new Error('PJOK Kelas 7A course not found');

  const sessionIds: string[] = [];
  const baseDate = new Date('2026-09-07'); // Today

  for (const s of PJOK_TOPICS) {
    const sessionDate = new Date(baseDate);
    // Sessions 1-5 in past weeks, session 6 today, session 7-14 future weeks
    sessionDate.setDate(baseDate.getDate() + (s.num - 6) * 7);
    const dateStr = sessionDate.toISOString().split('T')[0];

    const fixedId = s.num === 1 ? SESSION_1_PJOK_7A_ID : undefined;

    const existing = await ds.query(
      `SELECT id FROM course_sessions 
       WHERE course_id = $1 AND session_number = $2`,
      [course7AId, s.num],
    );

    let sessionId: string;
    if (existing.length > 0) {
      sessionId = existing[0].id;
      await ds.query(
        `UPDATE course_sessions 
         SET title = $1, topic = $2, date = $3, status = $4, start_time = '07:30:00', end_time = '09:00:00', room = 'Lapangan', updated_at = NOW() 
         WHERE id = $5`,
        [s.title, s.topic, dateStr, s.status, sessionId],
      );
    } else {
      const res = fixedId
        ? await ds.query(
            `INSERT INTO course_sessions (id, course_id, session_number, title, topic, date, start_time, end_time, room, status, created_at, updated_at)
             VALUES ($1, $2, $3, $4, $5, $6, '07:30:00', '09:00:00', 'Lapangan', $7, NOW(), NOW())
             RETURNING id`,
            [fixedId, course7AId, s.num, s.title, s.topic, dateStr, s.status],
          )
        : await ds.query(
            `INSERT INTO course_sessions (course_id, session_number, title, topic, date, start_time, end_time, room, status, created_at, updated_at)
             VALUES ($1, $2, $3, $4, $5, '07:30:00', '09:00:00', 'Lapangan', $6, NOW(), NOW())
             RETURNING id`,
            [course7AId, s.num, s.title, s.topic, dateStr, s.status],
          );
      sessionId = res[0].id;
    }
    sessionIds.push(sessionId);
  }

  sessionMap.set('PJOK Kelas 7A', sessionIds);
  return sessionMap;
}

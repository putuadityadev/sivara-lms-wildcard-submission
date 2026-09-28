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

export const MATEMATIKA_TOPICS = [
  { num: 1, title: 'Bilangan Bulat: Konsep dan Operasi Hitung Dasar', topic: 'Bilangan Bulat', status: 'COMPLETED' },
  { num: 2, title: 'Operasi Campuran Bilangan Bulat dan Sifat-sifatnya', topic: 'Bilangan Bulat', status: 'COMPLETED' },
  { num: 3, title: 'Bilangan Pecahan, Desimal, dan Persen', topic: 'Bilangan Pecahan', status: 'COMPLETED' },
  { num: 4, title: 'Operasi Penjumlahan dan Perkalian Pecahan', topic: 'Bilangan Pecahan', status: 'COMPLETED' },
  { num: 5, title: 'Pengenalan Bentuk Aljabar: Koefisien, Variabel, dan Konstanta', topic: 'Bentuk Aljabar', status: 'COMPLETED' },
  { num: 6, title: 'Operasi Penjumlahan & Pengurangan Suku Aljabar Sejenis', topic: 'Bentuk Aljabar', status: 'IN_PROGRESS' },
  { num: 7, title: 'Perkalian Suku Tunggal dan Suku Dua Bentuk Aljabar', topic: 'Bentuk Aljabar', status: 'PLANNED' },
  { num: 8, title: 'Pembagian dan Pemfaktoran Aljabar Sederhana', topic: 'Bentuk Aljabar', status: 'PLANNED' },
  { num: 9, title: 'Asesmen Tengah Semester (Evaluasi Pemahaman Aljabar)', topic: 'Asesmen', status: 'PLANNED' },
  { num: 10, title: 'Persamaan Linear Satu Variabel (PLSV): Konsep Kesetaraan', topic: 'PLSV', status: 'PLANNED' },
  { num: 11, title: 'Penyelesaian Masalah Nyata Berbasis PLSV', topic: 'PLSV', status: 'PLANNED' },
  { num: 12, title: 'Pertidaksamaan Linear Satu Variabel (PtLSV)', topic: 'PtLSV', status: 'PLANNED' },
  { num: 13, title: 'Perbandingan Senilai dan Berbalik Nilai', topic: 'Perbandingan', status: 'PLANNED' },
  { num: 14, title: 'Uji Kompetensi Aljabar dan Aritmetika Akhir Semester', topic: 'Uji Kompetensi', status: 'PLANNED' },
];

export const IPA_TOPICS = [
  { num: 1, title: 'Hakikat Ilmu Sains, Metode Ilmiah & Keselamatan Lab', topic: 'Metode Ilmiah', status: 'COMPLETED' },
  { num: 2, title: 'Pengukuran Besaran Pokok & Satuan Standar Internasional', topic: 'Pengukuran', status: 'COMPLETED' },
  { num: 3, title: 'Wujud Zat dan Model Partikel Materi', topic: 'Zat dan Perubahan', status: 'COMPLETED' },
  { num: 4, title: 'Perubahan Fisika dan Perubahan Kimia dalam Keseharian', topic: 'Zat dan Perubahan', status: 'COMPLETED' },
  { num: 5, title: 'Unsur, Senyawa, dan Campuran Homogen/Heterogen', topic: 'Unsur dan Senyawa', status: 'COMPLETED' },
  { num: 6, title: 'Pemisahan Campuran: Filtrasi, Evaporasi, dan Kromatografi', topic: 'Pemisahan Campuran', status: 'IN_PROGRESS' },
  { num: 7, title: 'Konsep Suhu, Alat Ukur Termometer, dan Skala Suhu', topic: 'Suhu dan Kalor', status: 'PLANNED' },
  { num: 8, title: 'Kalor dan Perubahan Wujud Zat (Kalor Laten)', topic: 'Suhu dan Kalor', status: 'PLANNED' },
  { num: 9, title: 'Asesmen Tengah Semester IPA Terpadu', topic: 'Asesmen', status: 'PLANNED' },
  { num: 10, title: 'Perpindahan Kalor: Konduksi, Konveksi, dan Radiasi', topic: 'Suhu dan Kalor', status: 'PLANNED' },
  { num: 11, title: 'Ciri-ciri Makhluk Hidup dan Pengelompokan Hayati', topic: 'Klasifikasi Makhluk Hidup', status: 'PLANNED' },
  { num: 12, title: 'Struktur Sel Hewan dan Sel Tumbuhan Menggunakan Mikroskop', topic: 'Organisasi Kehidupan', status: 'PLANNED' },
  { num: 13, title: 'Interaksi Antar Komponen Ekosistem dan Jaring Makanan', topic: 'Ekologi', status: 'PLANNED' },
  { num: 14, title: 'Pencemaran Lingkungan & Aksi Solutif Konservasi Hijau', topic: 'Ekologi', status: 'PLANNED' },
];

export async function seedCourseSessions(
  ds: DataSource,
  courseMap: Map<string, string>,
): Promise<Map<string, string[]>> {
  const sessionMap = new Map<string, string[]>(); // courseName -> [sessionId_1, ...]
  const baseDate = new Date('2026-09-07'); // Reference date

  const coursesToSeed = [
    { name: 'PJOK Kelas 7A', topics: PJOK_TOPICS, room: 'Lapangan', start: '07:30:00', end: '09:00:00', fixedId1: SESSION_1_PJOK_7A_ID },
    { name: 'Matematika Kelas 7A', topics: MATEMATIKA_TOPICS, room: 'R. Kelas 7A', start: '07:30:00', end: '09:00:00', fixedId1: undefined },
    { name: 'IPA Terpadu Kelas 7A', topics: IPA_TOPICS, room: 'Lab IPA 1', start: '09:30:00', end: '11:00:00', fixedId1: undefined },
  ];

  for (const c of coursesToSeed) {
    const courseId = courseMap.get(c.name);
    if (!courseId) continue;

    const sessionIds: string[] = [];

    for (const s of c.topics) {
      const sessionDate = new Date(baseDate);
      // Sessions 1-5 in past weeks, session 6 today, session 7-14 future weeks
      sessionDate.setDate(baseDate.getDate() + (s.num - 6) * 7);
      const dateStr = sessionDate.toISOString().split('T')[0];

      const fixedId = s.num === 1 && c.fixedId1 ? c.fixedId1 : undefined;

      const existing = await ds.query(
        `SELECT id FROM course_sessions 
         WHERE course_id = $1 AND session_number = $2`,
        [courseId, s.num],
      );

      let sessionId: string;
      if (existing.length > 0) {
        sessionId = existing[0].id;
        await ds.query(
          `UPDATE course_sessions 
           SET title = $1, topic = $2, date = $3, status = $4, start_time = $5, end_time = $6, room = $7, updated_at = NOW() 
           WHERE id = $8`,
          [s.title, s.topic, dateStr, s.status, c.start, c.end, c.room, sessionId],
        );
      } else {
        const res = fixedId
          ? await ds.query(
              `INSERT INTO course_sessions (id, course_id, session_number, title, topic, date, start_time, end_time, room, status, created_at, updated_at)
               VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW(), NOW())
               RETURNING id`,
              [fixedId, courseId, s.num, s.title, s.topic, dateStr, c.start, c.end, c.room, s.status],
            )
          : await ds.query(
              `INSERT INTO course_sessions (course_id, session_number, title, topic, date, start_time, end_time, room, status, created_at, updated_at)
               VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW())
               RETURNING id`,
              [courseId, s.num, s.title, s.topic, dateStr, c.start, c.end, c.room, s.status],
            );
        sessionId = res[0].id;
      }
      sessionIds.push(sessionId);
    }

    sessionMap.set(c.name, sessionIds);
  }

  return sessionMap;
}

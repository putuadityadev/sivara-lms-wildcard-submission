import { DataSource } from 'typeorm';
import { AY_ID } from './01-academic-year.seeder';
import { SUBJECT_IDS } from './02-subject.seeder';
import { TEACHER_IDS } from './05-teacher.seeder';

export async function seedMaterials(
  ds: DataSource,
  courseMap: Map<string, string>,
  sessionMap: Map<string, string[]>,
) {
  const course7AId = courseMap.get('PJOK Kelas 7A');
  const sessions7A = sessionMap.get('PJOK Kelas 7A') || [];

  const materials = [
    {
      id: '22222222-0001-4000-8000-000000000001',
      title: 'Aktivitas Kebugaran Jasmani Remaja SMP',
      desc: 'Komponen daya tahan kardiovaskular, kekuatan otot, kelentukan, dan komposisi tubuh sesuai standar Kurikulum Merdeka.',
      sessionIdx: 0, // Session 1
      details: [
        {
          title: 'Komponen Kebugaran Jasmani untuk Remaja SMP',
          desc: 'Video pembelajaran tentang pengertian dan komponen kebugaran jasmani.',
          type: 'youtube',
          url: 'https://www.youtube.com/watch?v=xK7bJr2NqLm',
        },
        {
          title: 'Modul Resmi Kebugaran Jasmani Kemdikbud',
          desc: 'Buku panduan resmi guru & siswa dari Kemendikbudristek.',
          type: 'external_link',
          url: 'https://guru.kemdikbud.go.id/materi-pembelajaran/smp/pjok/kelas-7/kebugaran-jasmani',
        },
      ],
    },
    {
      id: '22222222-0002-4000-8000-000000000002',
      title: 'Senam Lantai: Guling Depan dan Belakang',
      desc: 'Teknik dasar guling depan (forward roll) dan guling belakang (backward roll) dengan prosedur keselamatan matras.',
      sessionIdx: 5, // Session 6
      details: [
        {
          title: 'Tutorial Guling Depan (Forward Roll) yang Benar',
          desc: 'Panduan langkah demi langkah teknik guling depan pemula.',
          type: 'youtube',
          url: 'https://www.youtube.com/watch?v=qN5vT8mRj4s',
        },
        {
          title: 'Panduan Keselamatan Senam Lantai Sekolah',
          desc: 'Standar operasional keselamatan matras senam sekolah.',
          type: 'external_link',
          url: 'https://guru.kemdikbud.go.id/materi-pembelajaran/smp/pjok/kelas-7/senam-lantai',
        },
      ],
    },
    {
      id: '22222222-0003-4000-8000-000000000003',
      title: 'Aktivitas Gerak Berirama Tanpa Alat',
      desc: 'Pengenalan pola langkah kaki dasar dan ayunan lengan mengikuti irama ketukan musik 4/4.',
      sessionIdx: 9, // Session 10
      details: [
        {
          title: 'Gerakan Dasar Senam Irama Kelas 7 SMP',
          desc: 'Video koreografi dasar senam irama sekolah menengah.',
          type: 'youtube',
          url: 'https://www.youtube.com/watch?v=hY7rJ3kN2eP',
        },
      ],
    },
  ];

  for (const m of materials) {
    // 1. Material
    const existing = await ds.query('SELECT id FROM materials WHERE id = $1', [m.id]);
    if (existing.length === 0) {
      await ds.query(
        `INSERT INTO materials (id, title, description, status, is_active, subject_id, academic_year_id, course_id, created_by, created_at, updated_at)
         VALUES ($1, $2, $3, 'COMPLETED', true, $4, $5, $6, $7, NOW(), NOW())`,
        [m.id, m.title, m.desc, SUBJECT_IDS.PJOK_7, AY_ID, course7AId, TEACHER_IDS.DODI_PJOK_7],
      );
    } else {
      await ds.query(
        `UPDATE materials 
         SET title = $1, description = $2, course_id = $3, created_by = $4, is_active = true, updated_at = NOW() 
         WHERE id = $5`,
        [m.title, m.desc, course7AId, TEACHER_IDS.DODI_PJOK_7, m.id],
      );
    }

    // 2. Material Details
    await ds.query('DELETE FROM material_details WHERE material_id = $1', [m.id]);
    for (let dIdx = 0; dIdx < m.details.length; dIdx++) {
      const d = m.details[dIdx];
      const ytUrl = d.type === 'youtube' ? d.url : null;
      const extUrl = d.type === 'external_link' ? d.url : null;
      const vidId = d.type === 'youtube' ? 'xK7bJr2NqLm' : null;

      await ds.query(
        `INSERT INTO material_details (material_id, title, description, content_type, youtube_url, external_url, youtube_video_id, order_index, is_active, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, true, NOW(), NOW())`,
        [m.id, d.title, d.desc, d.type, ytUrl, extUrl, vidId, dIdx + 1],
      );
    }

    // 3. Link to Session in session_materials junction table
    const targetSessionId = sessions7A[m.sessionIdx];
    if (targetSessionId) {
      const existingLink = await ds.query(
        'SELECT id FROM session_materials WHERE session_id = $1 AND material_id = $2',
        [targetSessionId, m.id],
      );
      if (existingLink.length === 0) {
        await ds.query(
          `INSERT INTO session_materials (session_id, material_id, created_at)
           VALUES ($1, $2, NOW())`,
          [targetSessionId, m.id],
        );
      }
    }
  }
}

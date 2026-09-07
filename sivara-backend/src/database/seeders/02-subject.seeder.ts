import { DataSource } from 'typeorm';
import { AY_ID } from './01-academic-year.seeder';

export const SUBJECT_IDS = {
  PJOK_7: '578401f0-f9db-45ca-92c6-a4a4c3098b33',
  PJOK_8: '6a8501f0-f9db-45ca-92c6-b5b5c3098b44',
  PJOK_9: '7b9601f0-f9db-45ca-92c6-c6c6c3098b55',
  IPA_7: '99b386fe-6d0d-40e9-b570-8b06be134011',
  MAT_7: '75c2e821-b4f0-4660-84a1-774f13459a22',
  BIND_7: 'e2d31298-2503-4f9e-8c31-9a11726a3333',
  BING_7: '3b90a12e-1311-40ef-89a5-512c1b474444',
  IPS_7: 'f4a8b792-7104-4e2b-b602-8f192b585555',
  INF_7: 'c83d4e5f-0437-415e-c935-1e425f8b8888',
};

export async function seedSubjects(ds: DataSource) {
  const subjects = [
    { id: SUBJECT_IDS.PJOK_7, name: 'PJOK Kelas 7', code: 'PJOK-7', type: 'CORE', desc: 'Pendidikan Jasmani Olahraga dan Kesehatan Kelas VII' },
    { id: SUBJECT_IDS.PJOK_8, name: 'PJOK Kelas 8', code: 'PJOK-8', type: 'CORE', desc: 'Pendidikan Jasmani Olahraga dan Kesehatan Kelas VIII' },
    { id: SUBJECT_IDS.PJOK_9, name: 'PJOK Kelas 9', code: 'PJOK-9', type: 'CORE', desc: 'Pendidikan Jasmani Olahraga dan Kesehatan Kelas IX' },
    { id: SUBJECT_IDS.IPA_7, name: 'IPA Terpadu Kelas 7', code: 'IPA-7', type: 'CORE', desc: 'Ilmu Pengetahuan Alam Terpadu Kelas VII' },
    { id: SUBJECT_IDS.MAT_7, name: 'Matematika Kelas 7', code: 'MAT-7', type: 'CORE', desc: 'Matematika Kurikulum Merdeka Kelas VII' },
    { id: SUBJECT_IDS.BIND_7, name: 'Bahasa Indonesia Kelas 7', code: 'BIND-7', type: 'CORE', desc: 'Bahasa Indonesia Kurikulum Merdeka Kelas VII' },
    { id: SUBJECT_IDS.BING_7, name: 'Bahasa Inggris Kelas 7', code: 'BING-7', type: 'CORE', desc: 'Bahasa Inggris English in Mind Kelas VII' },
    { id: SUBJECT_IDS.IPS_7, name: 'IPS Terpadu Kelas 7', code: 'IPS-7', type: 'CORE', desc: 'Ilmu Pengetahuan Sosial Terpadu Kelas VII' },
    { id: SUBJECT_IDS.INF_7, name: 'Informatika Kelas 7', code: 'INF-7', type: 'CORE', desc: 'Informatika & Literasi Digital Kelas VII' },
  ];

  for (const s of subjects) {
    const existing = await ds.query('SELECT id FROM subjects WHERE id = $1', [s.id]);
    if (existing.length === 0) {
      await ds.query(
        `INSERT INTO subjects (id, name, code, type, description, is_active, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, true, NOW(), NOW())`,
        [s.id, s.name, s.code, s.type, s.desc],
      );
    } else {
      await ds.query(
        `UPDATE subjects 
         SET name = $2, code = $3, type = $4, description = $5, updated_at = NOW() 
         WHERE id = $1`,
        [s.id, s.name, s.code, s.type, s.desc],
      );
    }
  }
}

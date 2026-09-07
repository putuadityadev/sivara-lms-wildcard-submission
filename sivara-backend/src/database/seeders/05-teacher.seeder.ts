import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';

export const TEACHER_IDS = {
  DODI_PJOK_7: 'a375b3d4-9e64-4ff6-9c0c-38eaa3568899',
  YENI_PJOK_8: '3ad02875-4532-4745-b601-ed263ff7ee4d',
  DEDY_PJOK_9: 'c5b10efc-f7d5-491c-9e74-8136aec614ef',
  ADITYA_IPA_7: 'd6c21f0d-e8e6-482d-8f12-9247bfd725ff',
  EKA_MAT_7: 'e7d32a1e-f9f7-493e-9023-a358c0e836aa',
};

export async function seedTeachers(ds: DataSource) {
  const hashedPwd = await bcrypt.hash('Teacher123!', 10);

  const teachers = [
    {
      id: TEACHER_IDS.DODI_PJOK_7,
      name: 'I Kadek Dodi Hendra Cipta',
      email: 'ikadekdodihendracipta@sivara.id',
      nip: '199212232022211005',
      dept: 'PJOK',
      spec: 'PJOK Kelas 7',
    },
    {
      id: TEACHER_IDS.YENI_PJOK_8,
      name: 'Ni Komang Yeni, S.Pd.',
      email: 'nikomangyeni@sivara.id',
      nip: '198904122015032004',
      dept: 'PJOK',
      spec: 'PJOK Kelas 8',
    },
    {
      id: TEACHER_IDS.DEDY_PJOK_9,
      name: 'I Nengah Dedy Setiawan, S.Pd.',
      email: 'inengahdedy@sivara.id',
      nip: '198703182012121002',
      dept: 'PJOK',
      spec: 'PJOK Kelas 9',
    },
    {
      id: TEACHER_IDS.ADITYA_IPA_7,
      name: 'Aditya Pratama, S.Pd.',
      email: 'adityapratama@sivara.id',
      nip: '199408252020121008',
      dept: 'IPA',
      spec: 'IPA Terpadu Kelas 7',
    },
    {
      id: TEACHER_IDS.EKA_MAT_7,
      name: 'Ni Luh Putu Eka Dewi, S.Pd.',
      email: 'ekadewi@sivara.id',
      nip: '199105152019032007',
      dept: 'Matematika',
      spec: 'Matematika Kelas 7',
    },
  ];

  for (const t of teachers) {
    // 1. User
    const existing = await ds.query('SELECT id FROM users WHERE id = $1 OR email = $2', [
      t.id,
      t.email,
    ]);
    if (existing.length === 0) {
      await ds.query(
        `INSERT INTO users (id, full_name, email, password, role, id_number, is_active, created_at, updated_at)
         VALUES ($1, $2, $3, $4, 'TEACHER', $5, true, NOW(), NOW())`,
        [t.id, t.name, t.email, hashedPwd, t.nip],
      );
    } else {
      await ds.query(
        `UPDATE users 
         SET full_name = $1, password = $2, role = 'TEACHER', id_number = $3, is_active = true, updated_at = NOW() 
         WHERE id = $4`,
        [t.name, hashedPwd, t.nip, existing[0].id],
      );
    }

    // 2. Teacher Profile (Primary key is user_id)
    const existingProfile = await ds.query(
      'SELECT user_id FROM teacher_profiles WHERE user_id = $1',
      [t.id],
    );
    if (existingProfile.length === 0) {
      await ds.query(
        `INSERT INTO teacher_profiles (user_id, employee_number, department, specialization, status, created_at, updated_at)
         VALUES ($1, $2, $3, $4, 'ACTIVE', NOW(), NOW())`,
        [t.id, t.nip, t.dept, t.spec],
      );
    } else {
      await ds.query(
        `UPDATE teacher_profiles 
         SET employee_number = $2, department = $3, specialization = $4, status = 'ACTIVE', updated_at = NOW() 
         WHERE user_id = $1`,
        [t.id, t.nip, t.dept, t.spec],
      );
    }
  }
}

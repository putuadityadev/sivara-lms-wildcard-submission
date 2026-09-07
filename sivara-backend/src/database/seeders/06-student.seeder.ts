import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';

export interface StudentSeedData {
  id: string;
  name: string;
  nis: string;
  email: string;
  gender: 'L' | 'P';
}

export const STUDENTS_7A: StudentSeedData[] = [
  { id: '11111111-0001-4000-8000-000000000001', name: 'Anak Agung Gede Rai', nis: '4001', email: 'aa.rai4001@spensix.sch.id', gender: 'L' },
  { id: '11111111-0002-4000-8000-000000000002', name: 'Ayu Putu Chandra Dewi', nis: '4002', email: 'ayu.chandra4002@spensix.sch.id', gender: 'P' },
  { id: '11111111-0003-4000-8000-000000000003', name: 'Bagus Made Arya Wiguna', nis: '4003', email: 'bagus.arya4003@spensix.sch.id', gender: 'L' },
  { id: '11111111-0004-4000-8000-000000000004', name: 'Cokorda Istri Sintya', nis: '4004', email: 'cok.sintya4004@spensix.sch.id', gender: 'P' },
  { id: '11111111-0005-4000-8000-000000000005', name: 'Desak Made Anindya', nis: '4005', email: 'desak.anindya4005@spensix.sch.id', gender: 'P' },
  { id: '11111111-0006-4000-8000-000000000006', name: 'Dewa Gede Anom Bayu Purnama', nis: '4006', email: 'dewagedeanom4006@sivara.id', gender: 'L' },
  { id: '11111111-0007-4000-8000-000000000007', name: 'Gusti Ayu Made Tara', nis: '4007', email: 'ga.tara4007@spensix.sch.id', gender: 'P' },
  { id: '11111111-0008-4000-8000-000000000008', name: 'Gusti Ngurah Surya', nis: '4008', email: 'gn.surya4008@spensix.sch.id', gender: 'L' },
  { id: '11111111-0009-4000-8000-000000000009', name: 'I Dewa Ayu Melati', nis: '4009', email: 'ida.melati4009@spensix.sch.id', gender: 'P' },
  { id: '11111111-0010-4000-8000-000000000010', name: 'I Gede Naris Wicaksana', nis: '4010', email: 'naris.wicaksana4010@spensix.sch.id', gender: 'L' },
  { id: '11111111-0011-4000-8000-000000000011', name: 'I Gusti Bagus Danendra', nis: '4011', email: 'igb.danendra4011@spensix.sch.id', gender: 'L' },
  { id: '11111111-0012-4000-8000-000000000012', name: 'I Kadek Aditya Pratama', nis: '4012', email: 'kadek.aditya4012@spensix.sch.id', gender: 'L' },
  { id: '11111111-0013-4000-8000-000000000013', name: 'I Komang Bayu Sanjaya', nis: '4013', email: 'komang.bayu4013@spensix.sch.id', gender: 'L' },
  { id: '11111111-0014-4000-8000-000000000014', name: 'I Made Raditya Putra', nis: '4014', email: 'made.raditya4014@spensix.sch.id', gender: 'L' },
  { id: '11111111-0015-4000-8000-000000000015', name: 'I Nyoman Satria Wibawa', nis: '4015', email: 'nyoman.satria4015@spensix.sch.id', gender: 'L' },
  { id: '11111111-0016-4000-8000-000000000016', name: 'I Putu Evan Mahesa', nis: '4016', email: 'putu.evan4016@spensix.sch.id', gender: 'L' },
  { id: '11111111-0017-4000-8000-000000000017', name: 'I Wayan Galang Dananjaya', nis: '4017', email: 'wayan.galang4017@spensix.sch.id', gender: 'L' },
  { id: '11111111-0018-4000-8000-000000000018', name: 'Ida Ayu Kirana Manohara', nis: '4018', email: 'dayu.kirana4018@spensix.sch.id', gender: 'P' },
  { id: '11111111-0019-4000-8000-000000000019', name: 'Ida Bagus Rama Wijaya', nis: '4019', email: 'gus.rama4019@spensix.sch.id', gender: 'L' },
  { id: '11111111-0020-4000-8000-000000000020', name: 'Ketut Amanda Laksmi', nis: '4020', email: 'ketut.amanda4020@spensix.sch.id', gender: 'P' },
  { id: '11111111-0021-4000-8000-000000000021', name: 'Luh Putu Nadia Pradnya', nis: '4021', email: 'nadia.pradnya4021@spensix.sch.id', gender: 'P' },
  { id: '11111111-0022-4000-8000-000000000022', name: 'Made Dwi Cahyani', nis: '4022', email: 'dwi.cahyani4022@spensix.sch.id', gender: 'P' },
  { id: '11111111-0023-4000-8000-000000000023', name: 'Ni Kadek Arini Puspita', nis: '4023', email: 'kadek.arini4023@spensix.sch.id', gender: 'P' },
  { id: '11111111-0024-4000-8000-000000000024', name: 'Ni Komang Ratna Sari', nis: '4024', email: 'komang.ratna4024@spensix.sch.id', gender: 'P' },
  { id: '11111111-0025-4000-8000-000000000025', name: 'Ni Luh Gede Shanti', nis: '4025', email: 'gede.shanti4025@spensix.sch.id', gender: 'P' },
  { id: '11111111-0026-4000-8000-000000000026', name: 'Ni Made Gita Swari', nis: '4026', email: 'gita.swari4026@spensix.sch.id', gender: 'P' },
  { id: '11111111-0027-4000-8000-000000000027', name: 'Ni Nyoman Citra Lestari', nis: '4027', email: 'citra.lestari4027@spensix.sch.id', gender: 'P' },
  { id: '11111111-0028-4000-8000-000000000028', name: 'Ni Putu Maya Anggraeni', nis: '4028', email: 'maya.anggraeni4028@spensix.sch.id', gender: 'P' },
  { id: '11111111-0029-4000-8000-000000000029', name: 'Ni Wayan Suci Rahayu', nis: '4029', email: 'wayan.suci4029@spensix.sch.id', gender: 'P' },
  { id: '11111111-0030-4000-8000-000000000030', name: 'Pande Made Wisnu Murti', nis: '4030', email: 'wisnu.murti4030@spensix.sch.id', gender: 'L' },
  { id: '11111111-0031-4000-8000-000000000031', name: 'Putu Agung Dharma Yoga', nis: '4031', email: 'dharma.yoga4031@spensix.sch.id', gender: 'L' },
  { id: '11111111-0032-4000-8000-000000000032', name: 'Sang Ayu Made Wulandari', nis: '4032', email: 'ayu.wulandari4032@spensix.sch.id', gender: 'P' },
];

export async function seedStudents(ds: DataSource): Promise<StudentSeedData[]> {
  const hashedPwd = await bcrypt.hash('Student123!', 10);

  for (const s of STUDENTS_7A) {
    // 1. User
    const existing = await ds.query(
      'SELECT id FROM users WHERE id = $1 OR id_number = $2 OR email = $3',
      [s.id, s.nis, s.email],
    );

    let actualId = s.id;
    if (existing.length === 0) {
      await ds.query(
        `INSERT INTO users (id, full_name, email, password, role, id_number, is_active, created_at, updated_at)
         VALUES ($1, $2, $3, $4, 'STUDENT', $5, true, NOW(), NOW())`,
        [s.id, s.name, s.email, hashedPwd, s.nis],
      );
    } else {
      actualId = existing[0].id;
      s.id = actualId;
      await ds.query(
        `UPDATE users 
         SET full_name = $1, password = $2, role = 'STUDENT', id_number = $3, is_active = true, updated_at = NOW() 
         WHERE id = $4`,
        [s.name, hashedPwd, s.nis, actualId],
      );
    }

    // 2. Student Profile (user_id is primary key)
    const existingProfile = await ds.query(
      'SELECT user_id FROM student_profiles WHERE user_id = $1',
      [actualId],
    );
    if (existingProfile.length === 0) {
      await ds.query(
        `INSERT INTO student_profiles (user_id, grade, enrollment_status, gender, created_at, updated_at)
         VALUES ($1, '7', 'ACTIVE', $2, NOW(), NOW())`,
        [actualId, s.gender],
      );
    } else {
      await ds.query(
        `UPDATE student_profiles 
         SET grade = '7', enrollment_status = 'ACTIVE', gender = $2, updated_at = NOW() 
         WHERE user_id = $1`,
        [actualId, s.gender],
      );
    }
  }

  return STUDENTS_7A;
}

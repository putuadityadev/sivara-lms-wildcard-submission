// ==============================|| SIVARA LMS — MULTI-ROLE MOCK USERS ||============================== //

export const MOCK_ROLES = {
  TEACHER: 'teacher',
  STUDENT: 'student',
  PRINCIPAL: 'principal',
  ADMIN: 'admin'
};

export const MOCK_USERS = {
  [MOCK_ROLES.TEACHER]: {
    id: 'usr_teacher_01',
    name: 'Aditya Pratama, S.Pd.',
    email: 'guru@sivara.sch.id',
    role: MOCK_ROLES.TEACHER,
    roleLabel: 'Guru / Pendidik',
    roleBadgeColor: 'primary',
    identifierLabel: 'NIP',
    identifierValue: '19880415 201201 1 004',
    roleTitle: 'Guru Mata Pelajaran (IPA Terpadu)',
    schoolName: 'SMP Negeri 1 Nusantara',
    homePath: '/teacher/dashboard',
    avatar: 'A'
  },
  [MOCK_ROLES.STUDENT]: {
    id: 'usr_student_01',
    name: 'Budi Santoso',
    email: 'siswa@sivara.sch.id',
    role: MOCK_ROLES.STUDENT,
    roleLabel: 'Siswa / Murid',
    roleBadgeColor: 'success',
    identifierLabel: 'NIS',
    identifierValue: '10294',
    className: 'Kelas 7-A (IPA)',
    roleTitle: 'Siswa Kelas 7-A',
    schoolName: 'SMP Negeri 1 Nusantara',
    homePath: '/student/dashboard',
    avatar: 'B'
  },
  [MOCK_ROLES.PRINCIPAL]: {
    id: 'usr_principal_01',
    name: 'Dr. H. Mulyadi, M.Pd.',
    email: 'kepsek@sivara.sch.id',
    role: MOCK_ROLES.PRINCIPAL,
    roleLabel: 'Kepala Sekolah',
    roleBadgeColor: 'orange',
    identifierLabel: 'NIP',
    identifierValue: '19720310 199803 1 002',
    roleTitle: 'Kepala Sekolah SMPN 1 Nusantara',
    schoolName: 'SMP Negeri 1 Nusantara',
    homePath: '/principal/dashboard',
    avatar: 'M'
  },
  [MOCK_ROLES.ADMIN]: {
    id: 'usr_admin_01',
    name: 'Super Admin Sivara',
    email: 'admin@sivara.sch.id',
    role: MOCK_ROLES.ADMIN,
    roleLabel: 'Administrator Sistem',
    roleBadgeColor: 'secondary',
    identifierLabel: 'Admin ID',
    identifierValue: 'ADM-001-HQ',
    roleTitle: 'Super Administrator Lembaga',
    schoolName: 'SMP Negeri 1 Nusantara',
    homePath: '/admin/dashboard',
    avatar: 'S'
  }
};

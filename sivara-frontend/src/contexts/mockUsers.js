// ==============================|| SIVARA LMS — MULTI-ROLE SEEDED USERS ||============================== //

export const MOCK_ROLES = {
  TEACHER: 'teacher',
  STUDENT: 'student',
  PRINCIPAL: 'principal',
  ADMIN: 'admin'
};

export const MOCK_USERS = {
  [MOCK_ROLES.TEACHER]: {
    id: 'a375b3d4-9e64-4ff6-9c0c-38eaa3568899',
    name: 'I Kadek Dodi Hendra Cipta',
    email: 'ikadekdodihendracipta@sivara.id',
    defaultPassword: 'Password123!',
    role: MOCK_ROLES.TEACHER,
    roleLabel: 'Guru / Pendidik',
    roleBadgeColor: 'primary',
    identifierLabel: 'NIP',
    identifierValue: '199212232022211005',
    roleTitle: 'Guru PJOK (Fase D)',
    schoolName: 'SMP Negeri 6 Denpasar',
    homePath: '/teacher/dashboard',
    avatar: 'D'
  },
  [MOCK_ROLES.STUDENT]: {
    id: 'dcaba846-18bf-4c2a-b8ba-c497baa29ef8',
    name: 'I Gede Adi Raditya Putra',
    email: 'igedeadiradityaputra4072@sivara.id',
    defaultPassword: 'Password123!',
    role: MOCK_ROLES.STUDENT,
    roleLabel: 'Siswa / Murid',
    roleBadgeColor: 'success',
    identifierLabel: 'NIS',
    identifierValue: '4072',
    className: 'Kelas 7A',
    roleTitle: 'Siswa Kelas 7A',
    schoolName: 'SMP Negeri 6 Denpasar',
    homePath: '/student/dashboard',
    avatar: 'A'
  },
  [MOCK_ROLES.PRINCIPAL]: {
    id: '968793a5-d3a1-4a2a-b1f7-54cc42a45a7b',
    name: 'I Made Suartana, S.Pd., M.Pd.',
    email: 'imadesuartana@sivara.id',
    defaultPassword: 'Password123!',
    role: MOCK_ROLES.PRINCIPAL,
    roleLabel: 'Kepala Sekolah',
    roleBadgeColor: 'orange',
    identifierLabel: 'NIP',
    identifierValue: '198507152010011005',
    roleTitle: 'Kepala Sekolah SMPN 6 Denpasar',
    schoolName: 'SMP Negeri 6 Denpasar',
    homePath: '/principal/dashboard',
    avatar: 'S'
  },
  [MOCK_ROLES.ADMIN]: {
    id: '4c9fb2ca-4ee4-4d30-854a-d911d771f929',
    name: 'Admin Spensixkita',
    email: 'adminspensixkita@sivara.id',
    defaultPassword: 'Password123!',
    role: MOCK_ROLES.ADMIN,
    roleLabel: 'Administrator Sistem',
    roleBadgeColor: 'secondary',
    identifierLabel: 'Admin ID',
    identifierValue: 'ADM-SPENSIX-01',
    roleTitle: 'Administrator Spensix Denpasar',
    schoolName: 'SMP Negeri 6 Denpasar',
    homePath: '/admin/dashboard',
    avatar: 'A'
  }
};


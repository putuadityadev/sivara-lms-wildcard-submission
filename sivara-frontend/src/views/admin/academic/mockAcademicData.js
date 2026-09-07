// ==============================|| MOCK DATA MANAJEMEN AKADEMIK (SMP / MULTI-ROLE) ||============================== //

export const INITIAL_ACADEMIC_PERIOD = {
  id: 'period-2026-ganjil',
  year: '2026/2027',
  semester: 'Ganjil',
  status: 'active',
  startDate: '2026-07-13',
  endDate: '2026-12-19',
  curriculumName: 'Kurikulum Merdeka (Fase D)'
};

export const ACADEMIC_PERIOD_HISTORY = [
  {
    id: 'period-2025-genap',
    year: '2025/2026',
    semester: 'Genap',
    status: 'completed',
    startDate: '2026-01-05',
    endDate: '2026-06-20'
  },
  {
    id: 'period-2025-ganjil',
    year: '2025/2026',
    semester: 'Ganjil',
    status: 'completed',
    startDate: '2025-07-14',
    endDate: '2025-12-20'
  }
];

export const INITIAL_CLASSES = [
  {
    id: 'cls-7a',
    name: 'Kelas 7-A',
    grade: 7,
    suffix: 'A',
    room: 'Ruang Teori 101',
    homeroomTeacher: 'Aditya Pratama, S.Pd.',
    homeroomTeacherId: 'tch-01',
    studentCount: 32,
    maxCapacity: 34
  },
  {
    id: 'cls-7b',
    name: 'Kelas 7-B',
    grade: 7,
    suffix: 'B',
    room: 'Ruang Teori 102',
    homeroomTeacher: 'Siti Rahmawati, M.Pd.',
    homeroomTeacherId: 'tch-02',
    studentCount: 32,
    maxCapacity: 34
  },
  {
    id: 'cls-7c',
    name: 'Kelas 7-C',
    grade: 7,
    suffix: 'C',
    room: 'Ruang Teori 103',
    homeroomTeacher: 'Ni Made Wulandari, S.Pd.',
    homeroomTeacherId: 'tch-04',
    studentCount: 30,
    maxCapacity: 34
  },
  {
    id: 'cls-8a',
    name: 'Kelas 8-A',
    grade: 8,
    suffix: 'A',
    room: 'Ruang Teori 201',
    homeroomTeacher: 'Bambang Kusumo, S.Kom.',
    homeroomTeacherId: 'tch-05',
    studentCount: 32,
    maxCapacity: 34
  },
  {
    id: 'cls-8b',
    name: 'Kelas 8-B',
    grade: 8,
    suffix: 'B',
    room: 'Ruang Teori 202',
    homeroomTeacher: 'Nurul Hidayah, S.Pd.',
    homeroomTeacherId: 'tch-06',
    studentCount: 31,
    maxCapacity: 34
  },
  {
    id: 'cls-8c',
    name: 'Kelas 8-C',
    grade: 8,
    suffix: 'C',
    room: 'Ruang Teori 203',
    homeroomTeacher: 'I Gusti Ngurah Agung, S.Pd.',
    homeroomTeacherId: 'tch-07',
    studentCount: 29,
    maxCapacity: 34
  },
  {
    id: 'cls-9a',
    name: 'Kelas 9-A',
    grade: 9,
    suffix: 'A',
    room: 'Ruang Teori 301',
    homeroomTeacher: 'Rahmat Hidayat, M.Si.',
    homeroomTeacherId: 'tch-03',
    studentCount: 32,
    maxCapacity: 34
  },
  {
    id: 'cls-9b',
    name: 'Kelas 9-B',
    grade: 9,
    suffix: 'B',
    room: 'Ruang Teori 302',
    homeroomTeacher: 'Dewi Anggraini, S.Pd.',
    homeroomTeacherId: 'tch-08',
    studentCount: 30,
    maxCapacity: 34
  }
];

export const INITIAL_SUBJECTS = [
  {
    id: 'sub-ipa',
    code: 'IPA-07',
    name: 'Ilmu Pengetahuan Alam (IPA)',
    category: 'Wajib Nasional',
    gradeLevels: [7, 8, 9],
    weeklyHours: 5,
    kktp: 75,
    curriculum: 'Kurikulum Merdeka'
  },
  {
    id: 'sub-mtk',
    code: 'MTK-07',
    name: 'Matematika',
    category: 'Wajib Nasional',
    gradeLevels: [7, 8, 9],
    weeklyHours: 5,
    kktp: 75,
    curriculum: 'Kurikulum Merdeka'
  },
  {
    id: 'sub-bind',
    code: 'BIN-07',
    name: 'Bahasa Indonesia',
    category: 'Wajib Nasional',
    gradeLevels: [7, 8, 9],
    weeklyHours: 4,
    kktp: 75,
    curriculum: 'Kurikulum Merdeka'
  },
  {
    id: 'sub-bing',
    code: 'BIG-07',
    name: 'Bahasa Inggris',
    category: 'Wajib Nasional',
    gradeLevels: [7, 8, 9],
    weeklyHours: 4,
    kktp: 75,
    curriculum: 'Kurikulum Merdeka'
  },
  {
    id: 'sub-infor',
    code: 'INF-07',
    name: 'Informatika',
    category: 'Wajib Nasional',
    gradeLevels: [7, 8, 9],
    weeklyHours: 3,
    kktp: 78,
    curriculum: 'Kurikulum Merdeka'
  },
  {
    id: 'sub-pjok',
    code: 'PJK-07',
    name: 'Pendidikan Jasmani & Olahraga (PJOK)',
    category: 'Wajib Nasional',
    gradeLevels: [7, 8, 9],
    weeklyHours: 3,
    kktp: 80,
    curriculum: 'Kurikulum Merdeka'
  },
  {
    id: 'sub-ppkn',
    code: 'PKN-07',
    name: 'Pendidikan Pancasila (PPKn)',
    category: 'Wajib Nasional',
    gradeLevels: [7, 8, 9],
    weeklyHours: 3,
    kktp: 75,
    curriculum: 'Kurikulum Merdeka'
  },
  {
    id: 'sub-seni',
    code: 'SNB-07',
    name: 'Seni Budaya',
    category: 'Wajib Nasional',
    gradeLevels: [7, 8, 9],
    weeklyHours: 2,
    kktp: 78,
    curriculum: 'Kurikulum Merdeka'
  },
  {
    id: 'sub-pra',
    code: 'PKR-07',
    name: 'Prakarya & Kewirausahaan',
    category: 'Muatan Lokal',
    gradeLevels: [7, 8],
    weeklyHours: 2,
    kktp: 75,
    curriculum: 'Kurikulum Merdeka'
  },
  {
    id: 'sub-agama',
    code: 'PAI-07',
    name: 'Pendidikan Agama & Budi Pekerti',
    category: 'Wajib Nasional',
    gradeLevels: [7, 8, 9],
    weeklyHours: 3,
    kktp: 80,
    curriculum: 'Kurikulum Merdeka'
  }
];

export const INITIAL_PLOTTING = [
  {
    id: 'plt-01',
    teacherId: 'tch-01',
    teacherName: 'Aditya Pratama, S.Pd.',
    subjectId: 'sub-ipa',
    subjectName: 'Ilmu Pengetahuan Alam (IPA)',
    classId: 'cls-7a',
    className: 'Kelas 7-A',
    weeklyHours: 5
  },
  {
    id: 'plt-02',
    teacherId: 'tch-01',
    teacherName: 'Aditya Pratama, S.Pd.',
    subjectId: 'sub-ipa',
    subjectName: 'Ilmu Pengetahuan Alam (IPA)',
    classId: 'cls-7b',
    className: 'Kelas 7-B',
    weeklyHours: 5
  },
  {
    id: 'plt-03',
    teacherId: 'tch-02',
    teacherName: 'Siti Rahmawati, M.Pd.',
    subjectId: 'sub-mtk',
    subjectName: 'Matematika',
    classId: 'cls-7a',
    className: 'Kelas 7-A',
    weeklyHours: 5
  },
  {
    id: 'plt-04',
    teacherId: 'tch-02',
    teacherName: 'Siti Rahmawati, M.Pd.',
    subjectId: 'sub-mtk',
    subjectName: 'Matematika',
    classId: 'cls-7b',
    className: 'Kelas 7-B',
    weeklyHours: 5
  },
  {
    id: 'plt-05',
    teacherId: 'tch-03',
    teacherName: 'Rahmat Hidayat, M.Si.',
    subjectId: 'sub-bind',
    subjectName: 'Bahasa Indonesia',
    classId: 'cls-8a',
    className: 'Kelas 8-A',
    weeklyHours: 4
  },
  {
    id: 'plt-06',
    teacherId: 'tch-04',
    teacherName: 'Ni Made Wulandari, S.Pd.',
    subjectId: 'sub-bing',
    subjectName: 'Bahasa Inggris',
    classId: 'cls-7a',
    className: 'Kelas 7-A',
    weeklyHours: 4
  },
  {
    id: 'plt-07',
    teacherId: 'tch-05',
    teacherName: 'Bambang Kusumo, S.Kom.',
    subjectId: 'sub-infor',
    subjectName: 'Informatika',
    classId: 'cls-7a',
    className: 'Kelas 7-A',
    weeklyHours: 3
  },
  {
    id: 'plt-08',
    teacherId: 'tch-06',
    teacherName: 'Nurul Hidayah, S.Pd.',
    subjectId: 'sub-ppkn',
    subjectName: 'Pendidikan Pancasila (PPKn)',
    classId: 'cls-8a',
    className: 'Kelas 8-A',
    weeklyHours: 3
  },
  {
    id: 'plt-09',
    teacherId: 'tch-07',
    teacherName: 'I Gusti Ngurah Agung, S.Pd.',
    subjectId: 'sub-pjok',
    subjectName: 'Pendidikan Jasmani & Olahraga (PJOK)',
    classId: 'cls-7a',
    className: 'Kelas 7-A',
    weeklyHours: 3
  },
  {
    id: 'plt-10',
    teacherId: 'tch-08',
    teacherName: 'Dewi Anggraini, S.Pd.',
    subjectId: 'sub-seni',
    subjectName: 'Seni Budaya',
    classId: 'cls-7a',
    className: 'Kelas 7-A',
    weeklyHours: 2
  }
];

export const GRADE_LEVEL_OPTIONS = [
  { value: 7, label: 'Tingkat 7 (Fase D)' },
  { value: 8, label: 'Tingkat 8 (Fase D)' },
  { value: 9, label: 'Tingkat 9 (Fase D)' }
];

export const SUBJECT_CATEGORIES = [
  'Wajib Nasional',
  'Muatan Lokal',
  'Pilihan / Peminatan'
];

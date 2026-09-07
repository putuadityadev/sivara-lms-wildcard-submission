// ==============================|| MOCK DASHBOARD DATA ||============================== //

export const mockDashboardData = {
  teacher: {
    name: 'Aditya Pratama, S.Pd.',
    role: 'Guru Mata Pelajaran IPA',
    school: 'SMP Negeri 1 Harapan Bangsa',
    activeSemester: 'Semester Ganjil 2026/2027',
    currentDate: 'Senin, 17 Agustus 2026'
  },
  schedules: [
    {
      id: 'sch-1',
      classId: '7a-ipa',
      className: 'Kelas 7-A',
      subject: 'IPA',
      date: 'Senin, 17 Agu 2026',
      isToday: true,
      time: '08:00 - 09:30 WIB',
      room: 'Lab IPA 1',
      totalStudents: 32,
      status: 'active' // 'active' | 'upcoming' | 'completed'
    },
    {
      id: 'sch-2',
      classId: '7b-mat',
      className: 'Kelas 7-B',
      subject: 'Matematika',
      date: 'Selasa, 18 Agu 2026',
      isToday: false,
      time: '10:00 - 11:30 WIB',
      room: 'Ruang 7-B',
      totalStudents: 30,
      status: 'upcoming'
    },
    {
      id: 'sch-3',
      classId: '8a-ind',
      className: 'Kelas 8-A',
      subject: 'Bahasa Indonesia',
      date: 'Rabu, 19 Agu 2026',
      isToday: false,
      time: '13:00 - 14:30 WIB',
      room: 'Ruang 8-A',
      totalStudents: 28,
      status: 'upcoming'
    },
    {
      id: 'sch-4',
      classId: '8b-sej',
      className: 'Kelas 8-B',
      subject: 'Sejarah Indonesia',
      date: 'Kamis, 20 Agu 2026',
      isToday: false,
      time: '08:00 - 09:30 WIB',
      room: 'Ruang 8-B',
      totalStudents: 32,
      status: 'upcoming'
    }
  ],
  teacherTodos: [
    {
      id: 'td-1',
      category: 'grade',
      categoryLabel: 'Penilaian',
      title: 'Koreksi Tugas 2: Kunci Determinasi',
      className: 'Kelas 7-A (IPA)',
      classId: '7a-ipa',
      info: '16 belum dinilai • Batas: 5 Sep',
      badge: '16 Tugas',
      link: '/assignments?class=7a-ipa',
      actionText: 'Nilai'
    },
    {
      id: 'td-2',
      category: 'grade',
      categoryLabel: 'Penilaian',
      title: 'Koreksi Tugas Operasi Aljabar',
      className: 'Kelas 7-B (Matematika)',
      classId: '7b-mat',
      info: '15 belum dinilai • Batas: Besok',
      badge: '15 Tugas',
      link: '/assignments?class=7b-mat',
      actionText: 'Nilai'
    },
    {
      id: 'td-3',
      category: 'material',
      categoryLabel: 'Materi',
      title: 'Unggah Modul Sesi 7: Organisasi Kehidupan',
      className: 'Kelas 7-A (IPA)',
      classId: '7a-ipa',
      info: 'Bahan ajar PDF • Sesi: 24 Agu',
      badge: 'Modul Ajar',
      link: '/materials?class=7a-ipa',
      actionText: 'Unggah'
    },
    {
      id: 'td-4',
      category: 'exam',
      categoryLabel: 'Ujian',
      title: 'Review Nilai PH 1: Pengukuran & Satuan',
      className: 'Kelas 7-A (IPA)',
      classId: '7a-ipa',
      info: '32 siswa selesai • 3 remedial',
      badge: 'Hasil PH',
      link: '/exams?class=7a-ipa',
      actionText: 'Review'
    }
  ]
};

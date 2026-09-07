// ==============================|| MOCK DATA FOR ADMIN DASHBOARD ||============================== //

export const mockAdminDashboardData = {
  admin: {
    name: 'Aditya Pratama, S.Kom.',
    role: 'Administrator Sekolah / Tata Usaha',
    school: 'SMP Merdeka Nusantara',
    npsn: '20103456',
    activePeriod: '2024/2025 • Semester Ganjil',
    curriculum: 'Kurikulum Merdeka (Fase D)',
    currentDate: 'Sabtu, 5 September 2026'
  },
  readinessStats: {
    totalAllocations: 72,
    mappedAllocations: 9,
    percentAllocated: 13,
    totalClasses: 8,
    classesWithoutHomeroom: 1,
    totalStudents: 256,
    totalTeachers: 14,
    totalStaff: 6
  },
  adminTodos: [
    {
      id: 'todo-1',
      title: 'Lengkapi plotting guru KBM Tingkat 7',
      description: 'Mata pelajaran IPA dan Matematika belum memiliki guru pengampu di kelas 7-B dan 7-C.',
      category: 'academic',
      priority: 'high',
      dueDate: '10 Sep 2026',
      actionUrl: '/admin/academic',
      actionLabel: 'Buka Matriks',
      isCompleted: false
    },
    {
      id: 'todo-2',
      title: 'Tetapkan Wali Kelas untuk Rombel 8-C',
      description: 'Rombongan belajar 8-C belum memiliki guru wali kelas definitif.',
      category: 'academic',
      priority: 'high',
      dueDate: '12 Sep 2026',
      actionUrl: '/admin/academic',
      actionLabel: 'Atur Rombel',
      isCompleted: false
    },
    {
      id: 'todo-3',
      title: 'Verifikasi kelengkapan NISN 12 siswa baru',
      description: 'Periksa berkas mutasi dan nomor induk siswa nasional di tab direktori siswa.',
      category: 'users',
      priority: 'medium',
      dueDate: '15 Sep 2026',
      actionUrl: '/admin/users',
      actionLabel: 'Cek Siswa',
      isCompleted: false
    },
    {
      id: 'todo-4',
      title: 'Perbarui Nomor SK Pembagian Tugas KBM',
      description: 'Sesuaikan nomor surat keputusan kepala sekolah pada format dokumen resmi.',
      category: 'settings',
      priority: 'low',
      dueDate: '20 Sep 2026',
      actionUrl: '/admin/settings',
      actionLabel: 'Pengaturan',
      isCompleted: true
    }
  ],
  recentActivities: [
    {
      id: 'act-1',
      title: 'Penugasan Guru Tersimpan',
      description: 'Dra. Siti Aminah ditugaskan pada mata pelajaran Matematika Kelas 7-A & 7-B.',
      time: '15 menit yang lalu',
      type: 'academic'
    },
    {
      id: 'act-2',
      title: 'Penambahan Rombel Baru',
      description: 'Rombel 9-B berhasil didaftarkan ke dalam sistem akademik.',
      time: '1 jam yang lalu',
      type: 'academic'
    },
    {
      id: 'act-3',
      title: 'Pembaruan Profil Guru',
      description: 'Perubahan beban jam tatap muka untuk Budi Santoso, M.Pd.',
      time: '3 jam yang lalu',
      type: 'users'
    }
  ]
};

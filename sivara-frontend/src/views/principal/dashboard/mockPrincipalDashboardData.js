// ==============================|| MOCK DATA: PRINCIPAL EXECUTIVE DASHBOARD ||============================== //

export const mockPrincipalStats = {
  totalTeachers: 32,
  presentTeachers: 30,
  permitTeachers: 2,
  todaySessions: 18,
  activeSessions: 16,
  supervisionTarget: 8,
  completedSupervision: 4,
  inProgressSupervision: 4,
  rppComplianceRate: 94,
  rppVerifiedCount: 28
};

export const mockTodayKbmMonitoring = [
  {
    id: 'kbm-01',
    teacherName: 'Aditya Pratama, S.Pd.',
    subject: 'Ilmu Pengetahuan Alam (IPA)',
    className: 'Kelas 7-A',
    timeSlot: '08:00 - 09:20 WITA',
    topic: 'Klasifikasi Makhluk Hidup & Interaksi Ekosistem',
    status: 'observing',
    statusLabel: 'Observasi Supervisi',
    supervisionId: 'sup-01',
    isSupervised: true
  },
  {
    id: 'kbm-02',
    teacherName: 'Siti Rahmawati, M.Pd.',
    subject: 'Matematika',
    className: 'Kelas 7-B',
    timeSlot: '09:40 - 11:00 WITA',
    topic: 'Persamaan Linear Satu Variabel & Penerapannya',
    status: 'teaching',
    statusLabel: 'Sedang Mengajar',
    supervisionId: 'sup-02',
    isSupervised: true
  },
  {
    id: 'kbm-03',
    teacherName: 'Bambang Kusumo, S.Kom.',
    subject: 'Informatika',
    className: 'Kelas 7-C',
    timeSlot: '10:15 - 11:35 WITA',
    topic: 'Struktur Algoritma & Logika Pemrograman Block',
    status: 'teaching',
    statusLabel: 'Sedang Mengajar',
    supervisionId: 'sup-05',
    isSupervised: true
  },
  {
    id: 'kbm-04',
    teacherName: 'Rahmat Hidayat, M.Si.',
    subject: 'Bahasa Indonesia',
    className: 'Kelas 9-A',
    timeSlot: '07:30 - 08:50 WITA',
    topic: 'Teks Diskusi & Analisis Isu Kritis Lingkungan',
    status: 'completed',
    statusLabel: 'Selesai KBM',
    supervisionId: 'sup-03',
    isSupervised: true
  },
  {
    id: 'kbm-05',
    teacherName: 'Ni Made Wulandari, S.Pd.',
    subject: 'Bahasa Inggris',
    className: 'Kelas 8-A',
    timeSlot: '11:45 - 13:05 WITA',
    topic: 'Analytical Exposition & Public Speech Practice',
    status: 'upcoming',
    statusLabel: 'Jadwal Siang',
    supervisionId: 'sup-04',
    isSupervised: true
  },
  {
    id: 'kbm-06',
    teacherName: 'Hendra Setiawan, S.Pd.',
    subject: 'PJOK',
    className: 'Lapangan Olahraga',
    timeSlot: '07:30 - 08:50 WITA',
    topic: 'Pengukuran Kebugaran Jasmani & Senam Ketangkasan',
    status: 'completed',
    statusLabel: 'Selesai KBM',
    supervisionId: null,
    isSupervised: false
  }
];

export const mockPrincipalAgendas = [
  {
    id: 'agenda-01',
    title: 'Kunjungan Observasi KBM Kelas 7-A',
    detail: 'Aditya Pratama, S.Pd. • Laboratorium Alam Sekolah',
    time: '08:00 WITA',
    status: 'done',
    statusLabel: 'Terlaksana'
  },
  {
    id: 'agenda-02',
    title: 'Sesi Refleksi & Coaching RTL Pasca-Observasi',
    detail: 'Rahmat Hidayat, M.Si. • Ruang Kerja Kepala Sekolah',
    time: '13:00 WITA',
    status: 'today',
    statusLabel: 'Pukul 13:00'
  },
  {
    id: 'agenda-03',
    title: 'Verifikasi Berkas Modul Ajar Fase D',
    detail: 'Pemeriksaan 12 Modul Kurikulum Merdeka (MGMP IPA & MTK)',
    time: '14:15 WITA',
    status: 'today',
    statusLabel: 'Hari Ini'
  },
  {
    id: 'agenda-04',
    title: 'Briefing Koordinasi Evaluasi Mingguan Guru',
    detail: 'Seluruh Dewan Guru & Wali Kelas • Ruang Pertemuan',
    time: '15:30 WITA',
    status: 'upcoming',
    statusLabel: 'Sore Ini'
  }
];

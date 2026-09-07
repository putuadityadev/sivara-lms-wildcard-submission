// ==============================|| SIVARA LMS — STUDENT MOCK DATA (MOBILE FIRST) ||============================== //

export const mockStudentProfile = {
  id: 'usr_student_01',
  name: 'Budi Santoso',
  nis: '10294',
  nisn: '0089123456',
  className: 'Kelas 7-A',
  school: 'SMP Negeri 1 Nusantara',
  semester: 'Ganjil 2026/2027',
  avatar: 'B',
  streakDays: 5,
  attendanceRate: 98,
  totalSessions: 36,
  attendedSessions: 35,
  permitCount: 1,
  absentCount: 0
};

export const mockWeeklyDays = [
  { key: 'senin', label: 'Senin', shortLabel: 'Sen', dateNumber: '07', isToday: true, hasClass: true, allAttended: false },
  { key: 'selasa', label: 'Selasa', shortLabel: 'Sel', dateNumber: '08', isToday: false, hasClass: true, allAttended: false },
  { key: 'rabu', label: 'Rabu', shortLabel: 'Rab', dateNumber: '09', isToday: false, hasClass: true, allAttended: false },
  { key: 'kamis', label: 'Kamis', shortLabel: 'Kam', dateNumber: '10', isToday: false, hasClass: true, allAttended: false },
  { key: 'jumat', label: 'Jumat', shortLabel: 'Jum', dateNumber: '11', isToday: false, hasClass: true, allAttended: false },
  { key: 'sabtu', label: 'Sabtu', shortLabel: 'Sab', dateNumber: '12', isToday: false, hasClass: false, allAttended: false }
];

export const mockScheduleByDay = {
  senin: [
    {
      id: 'sch-sen-01',
      subjectId: 'sbj-ipa',
      subject: 'Ilmu Pengetahuan Alam (IPA)',
      shortSubject: 'IPA',
      teacher: 'Aditya Pratama, S.Pd.',
      teacherAvatar: 'A',
      className: 'Kelas 7-A',
      room: 'Lab IPA',
      timeSlot: '07:30 - 08:50 WITA',
      period: 'Jam Ke-1 & 2',
      topic: 'Klasifikasi Makhluk Hidup & Ekosistem',
      status: 'attended', // 'attended' | 'active' | 'upcoming'
      statusLabel: 'Sudah Presensi',
      checkInTime: '07:24 WITA',
      color: '#673ab7', // Deep Purple
      bgColor: '#ede7f6',
      meetingUrl: null
    },
    {
      id: 'sch-sen-02',
      subjectId: 'sbj-mtk',
      subject: 'Matematika',
      shortSubject: 'Matematika',
      teacher: 'Siti Rahmawati, M.Pd.',
      teacherAvatar: 'S',
      className: 'Kelas 7-A',
      room: 'Ruang 7-A',
      timeSlot: '09:10 - 10:30 WITA',
      period: 'Jam Ke-3 & 4',
      topic: 'Persamaan Linear Satu Variabel',
      status: 'active', // Sedang berlangsung sekarang
      statusLabel: 'Sedang Berlangsung',
      checkInTime: null,
      color: '#ff6b35', // Sivara Orange
      bgColor: '#fbe9e7',
      meetingUrl: 'https://meet.sivara.id/mtk-7a'
    },
    {
      id: 'sch-sen-break',
      isBreak: true,
      label: 'Istirahat & Snack Pagi',
      timeSlot: '10:30 - 11:00 WITA',
      duration: '30 Menit'
    },
    {
      id: 'sch-sen-03',
      subjectId: 'sbj-indo',
      subject: 'Bahasa Indonesia',
      shortSubject: 'B. Indonesia',
      teacher: 'Rahmat Hidayat, M.Si.',
      teacherAvatar: 'R',
      className: 'Kelas 7-A',
      room: 'Ruang 7-A',
      timeSlot: '11:00 - 12:20 WITA',
      period: 'Jam Ke-5 & 6',
      topic: 'Menulis Teks Diskusi & Opini Argumentatif',
      status: 'upcoming',
      statusLabel: 'Akan Datang',
      checkInTime: null,
      color: '#0288d1', // Blue
      bgColor: '#e1f5fe',
      meetingUrl: null
    },
    {
      id: 'sch-sen-04',
      subjectId: 'sbj-inf',
      subject: 'Informatika',
      shortSubject: 'Informatika',
      teacher: 'Bambang Kusumo, S.Kom.',
      teacherAvatar: 'B',
      className: 'Kelas 7-A',
      room: 'Lab Komputer 1',
      timeSlot: '12:40 - 14:00 WITA',
      period: 'Jam Ke-7 & 8',
      topic: 'Algoritma & Pemrograman Block Scratch',
      status: 'upcoming',
      statusLabel: 'Akan Datang',
      checkInTime: null,
      color: '#2e7d32', // Emerald Green
      bgColor: '#e8f5e9',
      meetingUrl: null
    }
  ],
  selasa: [
    {
      id: 'sch-sel-01',
      subjectId: 'sbj-ing',
      subject: 'Bahasa Inggris',
      shortSubject: 'B. Inggris',
      teacher: 'Ni Made Wulandari, S.Pd.',
      teacherAvatar: 'N',
      className: 'Kelas 7-A',
      room: 'Ruang 7-A',
      timeSlot: '07:30 - 08:50 WITA',
      period: 'Jam Ke-1 & 2',
      topic: 'Analytical Exposition & Public Speech',
      status: 'upcoming',
      statusLabel: 'Akan Datang',
      checkInTime: null,
      color: '#0288d1',
      bgColor: '#e1f5fe'
    },
    {
      id: 'sch-sel-02',
      subjectId: 'sbj-ppkn',
      subject: 'Pendidikan Pancasila',
      shortSubject: 'PPKn',
      teacher: 'Dewi Lestari, S.Pd.',
      teacherAvatar: 'D',
      className: 'Kelas 7-A',
      room: 'Ruang 7-A',
      timeSlot: '09:10 - 10:30 WITA',
      period: 'Jam Ke-3 & 4',
      topic: 'Norma dan Keadilan dalam Masyarakat',
      status: 'upcoming',
      statusLabel: 'Akan Datang',
      checkInTime: null,
      color: '#d81b60',
      bgColor: '#fce4ec'
    },
    {
      id: 'sch-sel-03',
      subjectId: 'sbj-seni',
      subject: 'Seni Budaya & Rupa',
      shortSubject: 'Seni Budaya',
      teacher: 'Nurul Fadilah, S.Pd.',
      teacherAvatar: 'N',
      className: 'Kelas 7-A',
      room: 'Studio Seni',
      timeSlot: '11:00 - 12:20 WITA',
      period: 'Jam Ke-5 & 6',
      topic: 'Menggambar Perspektif Dua Titik Lenyap',
      status: 'upcoming',
      statusLabel: 'Akan Datang',
      checkInTime: null,
      color: '#f57c00',
      bgColor: '#fff3e0'
    }
  ],
  rabu: [
    {
      id: 'sch-rab-01',
      subjectId: 'sbj-mtk',
      subject: 'Matematika',
      shortSubject: 'Matematika',
      teacher: 'Siti Rahmawati, M.Pd.',
      teacherAvatar: 'S',
      className: 'Kelas 7-A',
      room: 'Ruang 7-A',
      timeSlot: '07:30 - 08:50 WITA',
      period: 'Jam Ke-1 & 2',
      topic: 'Penyelesaian Masalah Aljabar Kontekstual',
      status: 'upcoming',
      statusLabel: 'Akan Datang',
      color: '#ff6b35',
      bgColor: '#fbe9e7'
    },
    {
      id: 'sch-rab-02',
      subjectId: 'sbj-ipa',
      subject: 'Ilmu Pengetahuan Alam (IPA)',
      shortSubject: 'IPA',
      teacher: 'Aditya Pratama, S.Pd.',
      teacherAvatar: 'A',
      className: 'Kelas 7-A',
      room: 'Lab IPA',
      timeSlot: '09:10 - 10:30 WITA',
      period: 'Jam Ke-3 & 4',
      topic: 'Praktikum Mikroskopis Jaringan Tumbuhan',
      status: 'upcoming',
      statusLabel: 'Akan Datang',
      color: '#673ab7',
      bgColor: '#ede7f6'
    },
    {
      id: 'sch-rab-03',
      subjectId: 'sbj-pjok',
      subject: 'Pendidikan Jasmani (PJOK)',
      shortSubject: 'PJOK',
      teacher: 'Hendra Setiawan, S.Pd.',
      teacherAvatar: 'H',
      className: 'Kelas 7-A',
      room: 'Lapangan Olahraga',
      timeSlot: '11:00 - 12:20 WITA',
      period: 'Jam Ke-5 & 6',
      topic: 'Teknik Dasar Bola Basket & Kerjasama Tim',
      status: 'upcoming',
      statusLabel: 'Akan Datang',
      color: '#2e7d32',
      bgColor: '#e8f5e9'
    }
  ],
  kamis: [
    {
      id: 'sch-kam-01',
      subjectId: 'sbj-indo',
      subject: 'Bahasa Indonesia',
      shortSubject: 'B. Indonesia',
      teacher: 'Rahmat Hidayat, M.Si.',
      teacherAvatar: 'R',
      className: 'Kelas 7-A',
      room: 'Ruang 7-A',
      timeSlot: '07:30 - 08:50 WITA',
      period: 'Jam Ke-1 & 2',
      topic: 'Membaca Kritis Cerita Fantasi Nusantara',
      status: 'upcoming',
      statusLabel: 'Akan Datang',
      color: '#0288d1',
      bgColor: '#e1f5fe'
    },
    {
      id: 'sch-kam-02',
      subjectId: 'sbj-ing',
      subject: 'Bahasa Inggris',
      shortSubject: 'B. Inggris',
      teacher: 'Ni Made Wulandari, S.Pd.',
      teacherAvatar: 'N',
      className: 'Kelas 7-A',
      room: 'Ruang 7-A',
      timeSlot: '09:10 - 10:30 WITA',
      period: 'Jam Ke-3 & 4',
      topic: 'Descriptive Text: Describing School Places',
      status: 'upcoming',
      statusLabel: 'Akan Datang',
      color: '#0288d1',
      bgColor: '#e1f5fe'
    },
    {
      id: 'sch-kam-03',
      subjectId: 'sbj-pai',
      subject: 'Pendidikan Agama & Budi Pekerti',
      shortSubject: 'Agama',
      teacher: 'Ahmad Fauzi, S.Pd.I.',
      teacherAvatar: 'A',
      className: 'Kelas 7-A',
      room: 'Ruang 7-A',
      timeSlot: '11:00 - 12:20 WITA',
      period: 'Jam Ke-5 & 6',
      topic: 'Akhlak Terpuji kepada Sesama Manusia',
      status: 'upcoming',
      statusLabel: 'Akan Datang',
      color: '#00897b',
      bgColor: '#e0f2f1'
    }
  ],
  jumat: [
    {
      id: 'sch-jum-01',
      subjectId: 'sbj-bk',
      subject: 'Bimbingan Konseling & Karakter',
      shortSubject: 'BK',
      teacher: 'Dra. Endang Rahayu',
      teacherAvatar: 'E',
      className: 'Kelas 7-A',
      room: 'Ruang 7-A',
      timeSlot: '07:30 - 08:45 WITA',
      period: 'Jam Ke-1',
      topic: 'Pengembangan Potensi Belajar Mandiri',
      status: 'upcoming',
      statusLabel: 'Akan Datang',
      color: '#8e24aa',
      bgColor: '#f3e5f5'
    },
    {
      id: 'sch-jum-02',
      subjectId: 'sbj-p5',
      subject: 'Projek Penguatan Pelajar Pancasila (P5)',
      shortSubject: 'P5',
      teacher: 'Tim Koordinator P5',
      teacherAvatar: 'P',
      className: 'Kelas 7-A',
      room: 'Aula Sekolah',
      timeSlot: '09:00 - 11:00 WITA',
      period: 'Jam Ke-2 & 3',
      topic: 'Tema Gaya Hidup Berkelanjutan: Bank Sampah',
      status: 'upcoming',
      statusLabel: 'Akan Datang',
      color: '#2e7d32',
      bgColor: '#e8f5e9'
    }
  ],
  sabtu: []
};

export const mockEnrolledSubjects = [
  {
    id: 'sbj-ipa',
    name: 'Ilmu Pengetahuan Alam (IPA)',
    shortCode: 'IPA',
    teacher: 'Aditya Pratama, S.Pd.',
    teacherNip: '19880415 201201 1 004',
    room: 'Lab IPA / R-7A',
    scheduleInfo: 'Senin & Rabu • 07:30 WITA',
    attendanceRate: 100,
    attendedCount: 8,
    totalCount: 8,
    materialsCount: 6,
    activeAssignmentCount: 1,
    color: '#673ab7',
    bgColor: '#ede7f6'
  },
  {
    id: 'sbj-mtk',
    name: 'Matematika',
    shortCode: 'MTK',
    teacher: 'Siti Rahmawati, M.Pd.',
    teacherNip: '19850214 200902 2 003',
    room: 'Ruang Teori 7-A',
    scheduleInfo: 'Senin & Rabu • 09:10 WITA',
    attendanceRate: 88,
    attendedCount: 7,
    totalCount: 8,
    materialsCount: 8,
    activeAssignmentCount: 2,
    color: '#ff6b35',
    bgColor: '#fbe9e7'
  },
  {
    id: 'sbj-indo',
    name: 'Bahasa Indonesia',
    shortCode: 'BIN',
    teacher: 'Rahmat Hidayat, M.Si.',
    teacherNip: '19790618 200501 1 008',
    room: 'Ruang Teori 7-A',
    scheduleInfo: 'Senin & Kamis • 11:00 WITA',
    attendanceRate: 100,
    attendedCount: 8,
    totalCount: 8,
    materialsCount: 5,
    activeAssignmentCount: 1,
    color: '#0288d1',
    bgColor: '#e1f5fe'
  },
  {
    id: 'sbj-inf',
    name: 'Informatika',
    shortCode: 'INF',
    teacher: 'Bambang Kusumo, S.Kom.',
    teacherNip: '19920105 201701 1 002',
    room: 'Lab Komputer 1',
    scheduleInfo: 'Senin • 12:40 WITA',
    attendanceRate: 100,
    attendedCount: 4,
    totalCount: 4,
    materialsCount: 7,
    activeAssignmentCount: 0,
    color: '#2e7d32',
    bgColor: '#e8f5e9'
  },
  {
    id: 'sbj-ing',
    name: 'Bahasa Inggris',
    shortCode: 'ENG',
    teacher: 'Ni Made Wulandari, S.Pd.',
    teacherNip: '19830722 200803 2 001',
    room: 'Ruang Teori 7-A',
    scheduleInfo: 'Selasa & Kamis • 07:30 WITA',
    attendanceRate: 100,
    attendedCount: 8,
    totalCount: 8,
    materialsCount: 4,
    activeAssignmentCount: 1,
    color: '#0288d1',
    bgColor: '#e1f5fe'
  },
  {
    id: 'sbj-ppkn',
    name: 'Pendidikan Pancasila',
    shortCode: 'PPKN',
    teacher: 'Dewi Lestari, S.Pd.',
    teacherNip: '19890910 201402 2 004',
    room: 'Ruang Teori 7-A',
    scheduleInfo: 'Selasa • 09:10 WITA',
    attendanceRate: 100,
    attendedCount: 4,
    totalCount: 4,
    materialsCount: 3,
    activeAssignmentCount: 0,
    color: '#d81b60',
    bgColor: '#fce4ec'
  },
  {
    id: 'sbj-seni',
    name: 'Seni Budaya & Rupa',
    shortCode: 'SENI',
    teacher: 'Nurul Fadilah, S.Pd.',
    teacherNip: '19940319 201903 2 007',
    room: 'Studio Seni Rupa',
    scheduleInfo: 'Selasa • 11:00 WITA',
    attendanceRate: 100,
    attendedCount: 4,
    totalCount: 4,
    materialsCount: 5,
    activeAssignmentCount: 0,
    color: '#f57c00',
    bgColor: '#fff3e0'
  },
  {
    id: 'sbj-pjok',
    name: 'Pendidikan Jasmani (PJOK)',
    shortCode: 'PJOK',
    teacher: 'Hendra Setiawan, S.Pd.',
    teacherNip: '19871130 201101 1 005',
    room: 'Lapangan Olahraga',
    scheduleInfo: 'Rabu • 11:00 WITA',
    attendanceRate: 100,
    attendedCount: 4,
    totalCount: 4,
    materialsCount: 2,
    activeAssignmentCount: 0,
    color: '#2e7d32',
    bgColor: '#e8f5e9'
  }
];

export const mockStudentAssignments = [
  {
    id: 'asg-01',
    title: 'Laporan Praktikum: Uji Fotosintesis Hydrilla',
    subject: 'Ilmu Pengetahuan Alam (IPA)',
    shortCode: 'IPA',
    teacher: 'Aditya Pratama, S.Pd.',
    teacherAvatar: 'A',
    topic: 'Metabolisme Tumbuhan & Ekosistem',
    dueDate: 'Besok, 23:59 WITA',
    dueTimestamp: '2026-09-06T23:59:00',
    isUrgent: true,
    points: 100,
    status: 'pending', // 'pending' | 'submitted' | 'graded'
    statusLabel: 'Perlu Dikerjakan',
    submissionType: 'file', // 'file' | 'link' | 'text'
    allowedFormats: 'PDF, DOCX, JPG (Maks 15 MB)',
    instructions:
      'Lakukan pengamatan laju pembentukan gelembung gas oksigen pada tanaman Hydrilla verticillata di bawah sinar matahari langsung dan tempat teduh. Tuliskan tabel data pengamatan, grafik perbandingan, dan buat analisis kesimpulan minimal 300 kata sesuai format LKPD.',
    checklist: [
      'Foto rangkaian tabung reaksi praktikum',
      'Tabel data hitungan gelembung per 5 menit',
      'Analisis pengaruh intensitas cahaya terhadap fotosintesis',
      'Kesimpulan & daftar pustaka referensi'
    ],
    attachments: [
      {
        name: 'Panduan_Praktikum_Fotosintesis_2026.pdf',
        size: '2.4 MB',
        type: 'pdf'
      }
    ],
    submittedAt: null,
    submittedFile: null,
    studentNote: '',
    score: null,
    teacherFeedback: null
  },
  {
    id: 'asg-02',
    title: 'Latihan Mandiri: Operasi Bentuk Aljabar & Faktorisasi',
    subject: 'Matematika',
    shortCode: 'MTK',
    teacher: 'Siti Rahmawati, M.Pd.',
    teacherAvatar: 'S',
    topic: 'Aljabar Linear Satu Variabel',
    dueDate: 'Kamis, 10 Sep 2026 • 15:00 WITA',
    dueTimestamp: '2026-09-10T15:00:00',
    isUrgent: false,
    points: 100,
    status: 'pending',
    statusLabel: 'Perlu Dikerjakan',
    submissionType: 'file',
    allowedFormats: 'PDF atau Foto Catatan Rapi (JPG/PNG)',
    instructions:
      'Kerjakan 10 butir soal latihan halaman 45 buku paket Matematika Bab 2. Tuliskan setiap langkah penguraian dan faktorisasi secara runtut di buku tugas. Foto dengan pencahayaan jelas atau convert ke file PDF sebelum diunggah.',
    checklist: [
      'Penyederhanaan suku sejenis nomor 1 s/d 4',
      'Perkalian dua suku aljabar nomor 5 s/d 7',
      'Faktorisasi kuadrat sempurna nomor 8 s/d 10'
    ],
    attachments: [
      {
        name: 'Lembar_Latihan_Aljabar_Paket_A.pdf',
        size: '890 KB',
        type: 'pdf'
      }
    ],
    submittedAt: null,
    submittedFile: null,
    studentNote: '',
    score: null,
    teacherFeedback: null
  },
  {
    id: 'asg-03',
    title: 'Menulis Teks Observasi: Flora & Fauna Lingkungan Sekolah',
    subject: 'Bahasa Indonesia',
    shortCode: 'BIN',
    teacher: 'Rahmat Hidayat, M.Si.',
    teacherAvatar: 'R',
    topic: 'Teks Laporan Hasil Observasi (LHO)',
    dueDate: '06 Sep 2026 • 23:59 WITA',
    dueTimestamp: '2026-09-06T23:59:00',
    isUrgent: false,
    points: 100,
    status: 'submitted',
    statusLabel: 'Sudah Dikumpulkan',
    submissionType: 'file',
    allowedFormats: 'DOCX / PDF',
    instructions:
      'Susun teks laporan hasil observasi objektif mengenai objek hayati di lingkungan sekolah (taman apotek hidup, kolam ikan, atau pohon rindang). Struktur harus memuat Definisi Umum, Deskripsi Bagian, dan Deskripsi Manfaat.',
    checklist: [
      'Struktur teks LHO lengkap dan berurutan',
      'Penggunaan verba relasional dan kata istilah ilmiah yang tepat',
      'Dokumentasi foto objek pengamatan asli'
    ],
    attachments: [
      {
        name: 'Rubrik_Penilaian_Teks_LHO.pdf',
        size: '1.1 MB',
        type: 'pdf'
      }
    ],
    submittedAt: '04 Sep 2026, 14:20 WITA',
    submittedFile: {
      name: 'LHO_Taman_Apotek_Hidup_Budi_Setiawan.docx',
      size: '1.8 MB',
      type: 'docx'
    },
    studentNote: 'Mohon masukannya Pak Rahmat, khususnya mengenai ketepatan penamaan nama latin tanaman obat.',
    score: null,
    teacherFeedback: null
  },
  {
    id: 'asg-04',
    title: 'Proyek Scratch: Animasi Interaktif Orbit Tata Surya',
    subject: 'Informatika',
    shortCode: 'INF',
    teacher: 'Bambang Kusumo, S.Kom.',
    teacherAvatar: 'B',
    topic: 'Algoritma & Pemrograman Blok Visual',
    dueDate: '30 Agu 2026 • 23:59 WITA',
    dueTimestamp: '2026-08-30T23:59:00',
    isUrgent: false,
    points: 100,
    status: 'graded',
    statusLabel: 'Tuntas & Dinilai',
    submissionType: 'file',
    allowedFormats: 'SB3 / ZIP Proyek Scratch',
    instructions:
      'Rancang simulasi orbit 8 planet mengelilingi matahari menggunakan Scratch 3.0. Pastikan setiap sprite planet memiliki kecepatan gerak yang proporsional dan menampilkan dialog informasi saat diklik.',
    checklist: [
      'Implementasi script gerakan rotasi & translasi mandiri',
      'Event listener klik sprite untuk memicu popup info planet',
      'Tata suara dan background angkasa interaktif'
    ],
    attachments: [
      {
        name: 'Sprite_Assets_Tata_Surya.zip',
        size: '5.2 MB',
        type: 'zip'
      }
    ],
    submittedAt: '29 Agu 2026, 19:45 WITA',
    submittedFile: {
      name: 'Proyek_Orbit_TataSurya_Budi.sb3',
      size: '4.6 MB',
      type: 'sb3'
    },
    studentNote: 'Sudah ditambahkan fitur audio penjelasan planet Saturnus Pak!',
    score: 95,
    maxScore: 100,
    gradedAt: '02 Sep 2026',
    teacherFeedback:
      'Kreativitas animasi luar biasa! Logika broadcast message dan penyesuaian sudut rotasi sangat akurat. Pertahankan prestasimu, Budi!'
  },
  {
    id: 'asg-05',
    title: 'Self-Introduction & Future Ambition Speaking Video',
    subject: 'Bahasa Inggris',
    shortCode: 'ENG',
    teacher: 'Ni Made Wulandari, S.Pd.',
    teacherAvatar: 'N',
    topic: 'Personal Presentation & Ambition',
    dueDate: '25 Agu 2026 • 20:00 WITA',
    dueTimestamp: '2026-08-25T20:00:00',
    isUrgent: false,
    points: 100,
    status: 'graded',
    statusLabel: 'Tuntas & Dinilai',
    submissionType: 'link',
    allowedFormats: 'Tautan Google Drive / Video MP4',
    instructions:
      'Create a 2-3 minute video introducing yourself, your passions, and your dream profession in the future. Speak clearly in English using appropriate introductory tenses.',
    checklist: [
      'Clear pronunciation and good eye contact with the camera',
      'Use of introductory vocabulary and future tense (going to / will)',
      'Duration between 2 - 3 minutes'
    ],
    attachments: [],
    submittedAt: '24 Agu 2026, 16:10 WITA',
    submittedFile: {
      name: 'Google Drive Link - Budi_Speech.mp4',
      size: 'Video Link',
      type: 'link'
    },
    studentNote: 'Shared via school Google Workspace drive link.',
    score: 92,
    maxScore: 100,
    gradedAt: '28 Agu 2026',
    teacherFeedback:
      'Very confident speaking performance, Budi! Your pronunciation is clear and grammar usage in talking about future ambitions is excellent.'
  }
];

export const mockStudentMaterials = [
  {
    id: 'mat-01',
    title: 'Modul Digital: Struktur Organel Sel Tumbuhan vs Sel Hewan',
    subject: 'Ilmu Pengetahuan Alam (IPA)',
    shortCode: 'IPA',
    teacher: 'Aditya Pratama, S.Pd.',
    teacherAvatar: 'A',
    session: 'Pertemuan 4 • Bab 1 Organisasi Kehidupan',
    type: 'pdf',
    typeLabel: 'Dokumen PDF',
    fileSize: '4.2 MB',
    pages: '24 Halaman',
    fileName: 'Modul_IPA_Bab1_Organel_Sel.pdf',
    isCompleted: true,
    completedAt: '03 Sep 2026',
    downloads: 38,
    description:
      'Modul bacaan komprehensif mengenai perbandingan dinding sel, membran plasma, kloroplas, dan mitokondria. Dilengkapi diagram mikroskopis pewarnaan sel bawang merah dan sel epitel pipi.',
    keyPoints: [
      'Identifikasi membran sel, sitoplasma, dan nukleus',
      'Peran plastida dan vakuola sentral pada tumbuhan',
      'Panduan pembuatan preparat basah mikroskopis'
    ]
  },
  {
    id: 'mat-02',
    title: 'Slide Presentasi: Operasi Suku Aljabar & Pemfaktoran',
    subject: 'Matematika',
    shortCode: 'MTK',
    teacher: 'Siti Rahmawati, M.Pd.',
    teacherAvatar: 'S',
    session: 'Pertemuan 6 • Bab 2 Bentuk Aljabar',
    type: 'slides',
    typeLabel: 'Slide PPTX',
    fileSize: '3.1 MB',
    pages: '18 Slide',
    fileName: 'Slide_Matematika_Aljabar_Dasar.pptx',
    isCompleted: false,
    completedAt: null,
    downloads: 45,
    description:
      'Bahan tayang interaktif mengenai koefisien, variabel, konstanta, dan derajat suku aljabar. Membahas trik cepat perkalian binomial kuadrat dan pengelompokan suku sejenis.',
    keyPoints: [
      'Definisi suku sejenis dan operasi penjumlahan/pengurangan',
      'Distributif perkalian (a + b)(c + d)',
      'Rumus kuadrat istimewa (a + b)² dan (a - b)²'
    ]
  },
  {
    id: 'mat-03',
    title: 'Buku Saku: Kaidah Kebahasaan Teks Observasi (LHO)',
    subject: 'Bahasa Indonesia',
    shortCode: 'BIN',
    teacher: 'Rahmat Hidayat, M.Si.',
    teacherAvatar: 'R',
    session: 'Pertemuan 5 • Bab 1 Menyibak Fakta',
    type: 'pdf',
    typeLabel: 'Dokumen PDF',
    fileSize: '2.8 MB',
    pages: '16 Halaman',
    fileName: 'Panduan_Teks_LHO_Kelas7.pdf',
    isCompleted: true,
    completedAt: '01 Sep 2026',
    downloads: 41,
    description:
      'Panduan penyusunan teks observasi faktual berbasis fakta lapangan. Mencakup verba relasional, frasa nomina, kata ilmiah nomina, dan kalimat definisi vs deskripsi.',
    keyPoints: [
      'Struktur 3 bagian: Definisi, Deskripsi Bagian, Deskripsi Manfaat',
      'Menghindari opini subjektif dalam laporan observasi',
      'Contoh teks LHO flora apotek hidup dan faunanya'
    ]
  },
  {
    id: 'mat-04',
    title: 'Video Ajar: Logika Looping & Broadcast Scratch 3.0',
    subject: 'Informatika',
    shortCode: 'INF',
    teacher: 'Bambang Kusumo, S.Kom.',
    teacherAvatar: 'B',
    session: 'Pertemuan 3 • Algoritma & Pemrograman Visual',
    type: 'video',
    typeLabel: 'Video Tutorial',
    fileSize: '16 Menit',
    pages: 'Resolusi 1080p',
    fileName: 'Tutorial_Scratch_Loop_Broadcast.mp4',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    isCompleted: false,
    completedAt: null,
    downloads: 52,
    description:
      'Video demonstrasi langkah demi langkah membangun logika permainan edukatif menggunakan blok forever, repeat until, dan pertukaran pesan antar sprite secara real-time.',
    keyPoints: [
      'Perbedaan loop terhitung vs loop bersyarat (while/until)',
      'Sinkronisasi sprite menggunakan Event Broadcast Message',
      'Contoh studi kasus pergerakan planet mengitari matahari'
    ]
  },
  {
    id: 'mat-05',
    title: 'Presentation & Audio: Self Introduction in Formal Setting',
    subject: 'Bahasa Inggris',
    shortCode: 'ENG',
    teacher: 'Ni Made Wulandari, S.Pd.',
    teacherAvatar: 'N',
    session: 'Pertemuan 4 • Unit 1 About Me',
    type: 'slides',
    typeLabel: 'Slide + Audio',
    fileSize: '5.4 MB',
    pages: '14 Slide',
    fileName: 'Self_Intro_Speaking_Guide.pptx',
    isCompleted: false,
    completedAt: null,
    downloads: 29,
    description:
      'Slide interaktif dilengkapi rekaman pelafalan native speaker untuk memperkenalkan identitas diri, hobi, serta cita-cita profesi masa depan dengan tata bahasa tepat.',
    keyPoints: [
      'Greetings and opening phrases for public introduction',
      'Talking about daily habits and hobbies (Simple Present)',
      'Expressing future dreams and career ambitions'
    ]
  },
  {
    id: 'mat-06',
    title: 'Modul Ajar: Norma dan Keadilan dalam Kehidupan Berbangsa',
    subject: 'Pendidikan Pancasila',
    shortCode: 'PPKN',
    teacher: 'Dewi Lestari, S.Pd.',
    teacherAvatar: 'D',
    session: 'Pertemuan 4 • Bab 2 Norma Masyarakat',
    type: 'pdf',
    typeLabel: 'Dokumen PDF',
    fileSize: '1.9 MB',
    pages: '12 Halaman',
    fileName: 'Modul_PPKn_Norma_dan_Hukum.pdf',
    isCompleted: false,
    completedAt: null,
    downloads: 34,
    description:
      'Bahan ajar mengenai 4 norma sosial (agama, kesusilaan, kesopanan, dan hukum) beserta sanksinya dalam mewujudkan ketertiban dan kerukunan warga sekolah.',
    keyPoints: [
      'Karakteristik dan sumber keempat norma sosial',
      'Penerapan tata tertib sekolah sebagai wujud ketaatan norma',
      'Studi kasus penyelesaian perselisihan secara musyawarah'
    ]
  }
];


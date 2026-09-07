export const mockClassesData = [
  {
    id: '7a-ipa',
    name: 'Kelas 7-A (IPA)',
    subject: 'Ilmu Pengetahuan Alam',
    time: 'Senin, 08:00 - 09:30',
    hasScheduleToday: true,
    totalStudents: 32,
    attendanceRate: '96%',
    materiProgress: { current: 6, total: 12 },
    assignmentsCount: 2,
    students: [
      { id: 's1', name: 'Aditya Pratama', nis: '10293', attendanceRate: '98%', avgGrade: 88, gradeExam: 85, status: 'Hadir' },
      { id: 's2', name: 'Budi Santoso', nis: '10294', attendanceRate: '95%', avgGrade: 82, gradeExam: 80, status: 'Hadir' },
      { id: 's3', name: 'Citra Lestari', nis: '10295', attendanceRate: '92%', avgGrade: 78, gradeExam: 75, status: 'Izin' },
      { id: 's4', name: 'Dewi Anggraini', nis: '10296', attendanceRate: '100%', avgGrade: 94, gradeExam: 92, status: 'Hadir' },
      { id: 's5', name: 'Eko Wahyudi', nis: '10297', attendanceRate: '90%', avgGrade: 75, gradeExam: 70, status: 'Sakit' },
      { id: 's6', name: 'Farhan Saputra', nis: '10298', attendanceRate: '96%', avgGrade: 86, gradeExam: 84, status: 'Hadir' },
      { id: 's7', name: 'Gita Permata', nis: '10299', attendanceRate: '94%', avgGrade: 89, gradeExam: 88, status: 'Hadir' },
      { id: 's8', name: 'Hadi Wijaya', nis: '10300', attendanceRate: '88%', avgGrade: 72, gradeExam: 70, status: 'Alpa' }
    ],
    sessions: [
      { id: 1, number: 1, title: 'Pengenalan Metode Ilmiah', date: 'Senin, 13 Juli 2026', status: 'completed', summary: { Hadir: 31, Izin: 1, Sakit: 0, Alpa: 0 } },
      { id: 2, number: 2, title: 'Besaran dan Pengukuran', date: 'Senin, 20 Juli 2026', status: 'completed', summary: { Hadir: 30, Izin: 1, Sakit: 1, Alpa: 0 } },
      { id: 3, number: 3, title: 'Klasifikasi Materi dan Perubahannya', date: 'Senin, 27 Juli 2026', status: 'completed', summary: { Hadir: 29, Izin: 2, Sakit: 1, Alpa: 0 } },
      { id: 4, number: 4, title: 'Suhu, Pemuaian, dan Kalor', date: 'Senin, 3 Agustus 2026', status: 'completed', summary: { Hadir: 32, Izin: 0, Sakit: 0, Alpa: 0 } },
      { id: 5, number: 5, title: 'Energi dalam Sistem Kehidupan', date: 'Senin, 10 Agustus 2026', status: 'completed', summary: { Hadir: 30, Izin: 0, Sakit: 1, Alpa: 1 } },
      { id: 6, number: 6, title: 'Klasifikasi Makhluk Hidup (Sesi Hari Ini)', date: 'Senin, 17 Agustus 2026', status: 'active', summary: null },
      { id: 7, number: 7, title: 'Sistem Organisasi Kehidupan', date: 'Senin, 24 Agustus 2026', status: 'pending', summary: null },
      { id: 8, number: 8, title: 'Interaksi Makhluk Hidup dengan Lingkungan', date: 'Senin, 31 Agustus 2026', status: 'pending', summary: null },
      { id: 9, number: 9, title: 'Pencemaran Lingkungan', date: 'Senin, 7 September 2026', status: 'pending', summary: null },
      { id: 10, number: 10, title: 'Pemanasan Global', date: 'Senin, 14 September 2026', status: 'pending', summary: null },
      { id: 11, number: 11, title: 'Lapisan Bumi dan Bencana Alam', date: 'Senin, 21 September 2026', status: 'pending', summary: null },
      { id: 12, number: 12, title: 'Tata Surya dan Angkasa Luar', date: 'Senin, 28 September 2026', status: 'pending', summary: null },
      { id: 13, number: 13, title: 'Review Materi Semester 1', date: 'Senin, 5 Oktober 2026', status: 'pending', summary: null },
      { id: 14, number: 14, title: 'Ujian Akhir Semester (UAS)', date: 'Senin, 12 Oktober 2026', status: 'pending', summary: null }
    ],
    materials: [
      { id: 'm1', title: 'Modul Ajar Metode Ilmiah & Pengukuran.pdf', type: 'PDF', date: '12 Juli 2026', size: '2.4 MB', sessionId: 1 },
      { id: 'm2', title: 'Video Penjelasan Alat Laboratorium IPA.mp4', type: 'Video', date: '19 Juli 2026', size: '15.8 MB', sessionId: 2 },
      { id: 'm3', title: 'Slide Presentasi Materi Sifat Benda.pptx', type: 'Slide', date: '26 Juli 2026', size: '4.2 MB', sessionId: 3 }
    ],
    assignments: [
      { id: 'a1', title: 'Tugas 1: Laporan Praktikum Pengukuran Suhu', deadline: '25 Juli 2026, 23:59', submittedCount: 32, totalCount: 32, status: 'Graded' },
      { id: 'a2', title: 'Tugas 2: Membuat Kunci Determinasi Makhluk Hidup', deadline: '22 Agustus 2026, 23:59', submittedCount: 24, totalCount: 32, status: 'Active' }
    ]
  },
  {
    id: '7b-mat',
    name: 'Kelas 7-B (Matematika)',
    subject: 'Matematika',
    time: 'Selasa, 10:00 - 11:30',
    hasScheduleToday: false,
    totalStudents: 30,
    attendanceRate: '92%',
    materiProgress: { current: 4, total: 10 },
    assignmentsCount: 1,
    students: [
      { id: 's11', name: 'Kurniawan Dwi', nis: '10303', attendanceRate: '92%', avgGrade: 78, gradeExam: 72, status: 'Hadir' },
      { id: 's12', name: 'Larasati Putri', nis: '10304', attendanceRate: '95%', avgGrade: 85, gradeExam: 82, status: 'Hadir' },
      { id: 's13', name: 'Muhammad Rizky', nis: '10305', attendanceRate: '90%', avgGrade: 76, gradeExam: 74, status: 'Izin' },
      { id: 's14', name: 'Nabila Nur', nis: '10306', attendanceRate: '96%', avgGrade: 91, gradeExam: 88, status: 'Hadir' },
      { id: 's15', name: 'Oki Setiawan', nis: '10307', attendanceRate: '89%', avgGrade: 70, gradeExam: 68, status: 'Sakit' }
    ],
    sessions: [
      { id: 1, number: 1, title: 'Bilangan Bulat dan Operasi Hitung', date: 'Selasa, 14 Juli 2026', status: 'completed', summary: { Hadir: 28, Izin: 1, Sakit: 1, Alpa: 0 } },
      { id: 2, number: 2, title: 'Faktor dan Kelipatan Bilangan', date: 'Selasa, 21 Juli 2026', status: 'completed', summary: { Hadir: 29, Izin: 1, Sakit: 0, Alpa: 0 } },
      { id: 3, number: 3, title: 'Pecahan dan Persentase', date: 'Selasa, 28 Juli 2026', status: 'active', summary: null },
      { id: 4, number: 4, title: 'Aljabar Dasar', date: 'Selasa, 4 Agustus 2026', status: 'pending', summary: null },
      { id: 5, number: 5, title: 'Persamaan Linear Satu Variabel', date: 'Selasa, 11 Agustus 2026', status: 'pending', summary: null },
      { id: 6, number: 6, title: 'Pertidaksamaan Linear', date: 'Selasa, 18 Agustus 2026', status: 'pending', summary: null },
      { id: 7, number: 7, title: 'Perbandingan dan Skala', date: 'Selasa, 25 Agustus 2026', status: 'pending', summary: null }
    ],
    materials: [
      { id: 'm5', title: 'Ringkasan Materi Bilangan Bulat.pdf', type: 'PDF', date: '13 Juli 2026', size: '1.2 MB', sessionId: 1 }
    ],
    assignments: [
      { id: 'a4', title: 'Tugas Operasi Hitung Campuran Aljabar', deadline: '18 Agustus 2026, 23:59', submittedCount: 15, totalCount: 30, status: 'Active' }
    ]
  },
  {
    id: '8a-ind',
    name: 'Kelas 8-A (Bahasa Indonesia)',
    subject: 'Bahasa Indonesia',
    time: 'Rabu, 13:00 - 14:30',
    hasScheduleToday: false,
    totalStudents: 28,
    attendanceRate: '94%',
    materiProgress: { current: 5, total: 11 },
    assignmentsCount: 3,
    students: [
      { id: 's16', name: 'Putu Gede', nis: '10308', attendanceRate: '96%', avgGrade: 84, gradeExam: 82, status: 'Hadir' },
      { id: 's17', name: 'Qory Sandrina', nis: '10309', attendanceRate: '94%', avgGrade: 86, gradeExam: 85, status: 'Hadir' },
      { id: 's18', name: 'Rian Hidayat', nis: '10310', attendanceRate: '92%', avgGrade: 80, gradeExam: 78, status: 'Izin' },
      { id: 's19', name: 'Siti Aminah', nis: '10311', attendanceRate: '98%', avgGrade: 92, gradeExam: 90, status: 'Hadir' },
      { id: 's20', name: 'Taufik Hidayat', nis: '10312', attendanceRate: '85%', avgGrade: 72, gradeExam: 70, status: 'Alpa' }
    ],
    sessions: [
      { id: 1, number: 1, title: 'Menulis Laporan Hasil Observasi', date: 'Rabu, 15 Juli 2026', status: 'completed', summary: { Hadir: 27, Izin: 1, Sakit: 0, Alpa: 0 } },
      { id: 2, number: 2, title: 'Struktur dan Kaidah Teks Eksplanasi', date: 'Rabu, 22 Juli 2026', status: 'completed', summary: { Hadir: 26, Izin: 1, Sakit: 1, Alpa: 0 } },
      { id: 3, number: 3, title: 'Menelaah Unsur Pembangun Puisi', date: 'Rabu, 29 Juli 2026', status: 'pending', summary: null }
    ],
    materials: [
      { id: 'm7', title: 'Panduan Menulis LHO.pdf', type: 'PDF', date: '14 Juli 2026', size: '1.8 MB', sessionId: 1 }
    ],
    assignments: [
      { id: 'a5', title: 'Tugas 1: Membuat Laporan Observasi Lingkungan', deadline: '29 Juli 2026, 23:59', submittedCount: 28, totalCount: 28, status: 'Graded' }
    ]
  },
  {
    id: '8b-sej',
    name: 'Kelas 8-B (Sejarah)',
    subject: 'Sejarah Nasional',
    time: 'Kamis, 08:00 - 09:30',
    hasScheduleToday: false,
    totalStudents: 26,
    attendanceRate: '95%',
    materiProgress: { current: 3, total: 8 },
    assignmentsCount: 1,
    students: [
      { id: 's21', name: 'Zacky Ahmad', nis: '10313', attendanceRate: '95%', avgGrade: 80, gradeExam: 84, status: 'Hadir' },
      { id: 's21b', name: 'Amalia Rahma', nis: '10313b', attendanceRate: '96%', avgGrade: 88, gradeExam: 85, status: 'Hadir' },
      { id: 's21c', name: 'Bagus Wicaksono', nis: '10313c', attendanceRate: '92%', avgGrade: 78, gradeExam: 76, status: 'Hadir' }
    ],
    sessions: [
      { id: 1, number: 1, title: 'Masa Kolonialisme di Indonesia', date: 'Kamis, 16 Juli 2026', status: 'completed', summary: { Hadir: 25, Izin: 1, Sakit: 0, Alpa: 0 } },
      { id: 2, number: 2, title: 'Pergerakan Nasional & Sumpah Pemuda', date: 'Kamis, 23 Juli 2026', status: 'pending', summary: null }
    ],
    materials: [
      { id: 'm10', title: 'Arsip Sejarah Kolonial.pdf', type: 'PDF', date: '15 Juli 2026', size: '3.1 MB', sessionId: 1 }
    ],
    assignments: [
      { id: 'a8', title: 'Review Tokoh Pergerakan Nasional', deadline: '27 Agustus 2026, 23:59', submittedCount: 5, totalCount: 26, status: 'Active' }
    ]
  },
  {
    id: '8c-geo',
    name: 'Kelas 8-C (Geografi)',
    subject: 'Geografi & Ekologi',
    time: 'Kamis, 10:00 - 11:30',
    hasScheduleToday: false,
    totalStudents: 25,
    attendanceRate: '90%',
    materiProgress: { current: 2, total: 9 },
    assignmentsCount: 1,
    students: [
      { id: 's22', name: 'Yulia Ningsih', nis: '10314', attendanceRate: '91%', avgGrade: 79, gradeExam: 75, status: 'Hadir' },
      { id: 's22b', name: 'Doni Pratama', nis: '10314b', attendanceRate: '90%', avgGrade: 82, gradeExam: 80, status: 'Hadir' }
    ],
    sessions: [
      { id: 1, number: 1, title: 'Struktur Lapisan Bumi', date: 'Kamis, 16 Juli 2026', status: 'completed', summary: { Hadir: 24, Izin: 1, Sakit: 0, Alpa: 0 } },
      { id: 2, number: 2, title: 'Dinamika Litosfer dan Gempa', date: 'Kamis, 23 Juli 2026', status: 'pending', summary: null }
    ],
    materials: [
      { id: 'm11', title: 'Peta Litosfer & Kerak Bumi.pptx', type: 'Slide', date: '15 Juli 2026', size: '4.8 MB', sessionId: 1 }
    ],
    assignments: [
      { id: 'a9', title: 'Analisis Peta Wilayah Rawan Gempa', deadline: '30 Agustus 2026, 23:59', submittedCount: 0, totalCount: 25, status: 'Active' }
    ]
  },
  {
    id: '9a-sen',
    name: 'Kelas 9-A (Seni Budaya)',
    subject: 'Seni Budaya & Musik',
    time: 'Jumat, 08:00 - 09:30',
    hasScheduleToday: false,
    totalStudents: 30,
    attendanceRate: '93%',
    materiProgress: { current: 4, total: 10 },
    assignmentsCount: 1,
    students: [
      { id: 's23', name: 'Rangga Wijaya', nis: '10315', attendanceRate: '94%', avgGrade: 88, gradeExam: 85, status: 'Hadir' },
      { id: 's23b', name: 'Clara Shinta', nis: '10315b', attendanceRate: '95%', avgGrade: 90, gradeExam: 92, status: 'Hadir' }
    ],
    sessions: [
      { id: 1, number: 1, title: 'Apresiasi Seni Musik Tradisional', date: 'Jumat, 17 Juli 2026', status: 'completed', summary: { Hadir: 29, Izin: 1, Sakit: 0, Alpa: 0 } }
    ],
    materials: [
      { id: 'm12', title: 'Modul Teori Musik Tradisional.pdf', type: 'PDF', date: '16 Juli 2026', size: '2.1 MB', sessionId: 1 }
    ],
    assignments: [
      { id: 'a10', title: 'Rekaman Nada Musik Tradisional Mandiri', deadline: '3 September 2026, 23:59', submittedCount: 10, totalCount: 30, status: 'Active' }
    ]
  },
  {
    id: '9b-inf',
    name: 'Kelas 9-B (Informatika)',
    subject: 'Informatika & Coding',
    time: 'Jumat, 10:00 - 11:30',
    hasScheduleToday: true,
    totalStudents: 29,
    attendanceRate: '97%',
    materiProgress: { current: 5, total: 12 },
    assignmentsCount: 2,
    students: [
      { id: 's24', name: 'Faisal Akbar', nis: '10316', attendanceRate: '98%', avgGrade: 95, gradeExam: 92, status: 'Hadir' },
      { id: 's24b', name: 'Nadia Salsabila', nis: '10316b', attendanceRate: '96%', avgGrade: 88, gradeExam: 86, status: 'Hadir' }
    ],
    sessions: [
      { id: 1, number: 1, title: 'Algoritma dan Pemrograman Dasar', date: 'Jumat, 17 Juli 2026', status: 'completed', summary: { Hadir: 28, Izin: 1, Sakit: 0, Alpa: 0 } },
      { id: 2, number: 2, title: 'Struktur Logika Percabangan Python', date: 'Jumat, 24 Juli 2026', status: 'pending', summary: null }
    ],
    materials: [
      { id: 'm13', title: 'Panduan Dasar Sintaks Python.pdf', type: 'PDF', date: '16 Juli 2026', size: '1.5 MB', sessionId: 1 }
    ],
    assignments: [
      { id: 'a11', title: 'Tugas Coding: Membuat Kalkulator Python', deadline: '1 September 2026, 23:59', submittedCount: 18, totalCount: 29, status: 'Active' }
    ]
  },
  {
    id: '7c-pe',
    name: 'Kelas 7-C (PJOK)',
    subject: 'Olahraga & Kesehatan',
    time: 'Rabu, 08:00 - 09:30',
    hasScheduleToday: false,
    totalStudents: 31,
    attendanceRate: '94%',
    materiProgress: { current: 3, total: 8 },
    assignmentsCount: 1,
    students: [
      { id: 's25', name: 'Dimas Satria', nis: '10317', attendanceRate: '93%', avgGrade: 82, gradeExam: 80, status: 'Hadir' },
      { id: 's25b', name: 'Fandi Achmad', nis: '10317b', attendanceRate: '94%', avgGrade: 84, gradeExam: 82, status: 'Hadir' }
    ],
    sessions: [
      { id: 1, number: 1, title: 'Kesehatan Jasmani & Atletik Dasar', date: 'Rabu, 15 Juli 2026', status: 'completed', summary: { Hadir: 30, Izin: 1, Sakit: 0, Alpa: 0 } }
    ],
    materials: [
      { id: 'm14', title: 'Video Gerakan Pemanasan Benar.mp4', type: 'Video', date: '14 Juli 2026', size: '12.4 MB', sessionId: 1 }
    ],
    assignments: [
      { id: 'a12', title: 'Laporan Mandiri Kegiatan Lari Pagi', deadline: '4 September 2026, 23:59', submittedCount: 22, totalCount: 31, status: 'Active' }
    ]
  },
  {
    id: '8d-ips',
    name: 'Kelas 8-D (IPS)',
    subject: 'Ilmu Pengetahuan Sosial',
    time: 'Selasa, 08:00 - 09:30',
    hasScheduleToday: false,
    totalStudents: 27,
    attendanceRate: '91%',
    materiProgress: { current: 4, total: 10 },
    assignmentsCount: 1,
    students: [
      { id: 's26', name: 'Galih Saputra', nis: '10318', attendanceRate: '90%', avgGrade: 78, gradeExam: 76, status: 'Hadir' },
      { id: 's26b', name: 'Hana Lestari', nis: '10318b', attendanceRate: '92%', avgGrade: 85, gradeExam: 80, status: 'Hadir' }
    ],
    sessions: [
      { id: 1, number: 1, title: 'Keberagaman Ekonomi Masyarakat', date: 'Selasa, 14 Juli 2026', status: 'completed', summary: { Hadir: 26, Izin: 1, Sakit: 0, Alpa: 0 } }
    ],
    materials: [
      { id: 'm15', title: 'Slide Dinamika Sosial Ekonomi.pptx', type: 'Slide', date: '13 Juli 2026', size: '3.6 MB', sessionId: 1 }
    ],
    assignments: [
      { id: 'a13', title: 'Studi Kasus Pasar Tradisional vs Modern', deadline: '2 September 2026, 23:59', submittedCount: 11, totalCount: 27, status: 'Active' }
    ]
  },
  {
    id: '9c-gen',
    name: 'Kelas 9-C (Umum)',
    subject: 'Bimbingan Konseling & Karir',
    time: 'Jumat, 13:00 - 14:30',
    hasScheduleToday: false,
    totalStudents: 30,
    attendanceRate: '96%',
    materiProgress: { current: 3, total: 8 },
    assignmentsCount: 1,
    students: [
      { id: 's27', name: 'Zahra Amelia', nis: '10319', attendanceRate: '97%', avgGrade: 92, gradeExam: 94, status: 'Hadir' },
      { id: 's27b', name: 'Kevin Pratama', nis: '10319b', attendanceRate: '95%', avgGrade: 86, gradeExam: 84, status: 'Hadir' }
    ],
    sessions: [
      { id: 1, number: 1, title: 'Perencanaan Karir & Minat Bakat', date: 'Jumat, 17 Juli 2026', status: 'completed', summary: { Hadir: 29, Izin: 1, Sakit: 0, Alpa: 0 } }
    ],
    materials: [
      { id: 'm16', title: 'Panduan Asesmen Minat Bakat Siswa.pdf', type: 'PDF', date: '16 Juli 2026', size: '1.9 MB', sessionId: 1 }
    ],
    assignments: [
      { id: 'a14', title: 'Esai Perencanaan Karir Masa Depanku', deadline: '10 September 2026, 23:59', submittedCount: 5, totalCount: 30, status: 'Active' }
    ]
  }
];

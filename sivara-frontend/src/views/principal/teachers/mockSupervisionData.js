// ==============================|| MOCK DATA SUPERVISI AKADEMIK GURU (KEPALA SEKOLAH) ||============================== //

import discussionImg from 'assets/images/supervision/kbm_discussion.jpg';
import experimentImg from 'assets/images/supervision/kbm_experiment.jpg';
import presentationImg from 'assets/images/supervision/kbm_presentation.jpg';

export const ACTIVE_ACADEMIC_PERIOD = {
  year: '2026/2027',
  semester: 'Ganjil',
  phase: 'Siklus Supervisi 1 (September - Oktober 2026)',
  status: 'Sedang Berjalan'
};

export const SUPERVISION_STATUS_OPTIONS = [
  { value: 'all', label: 'Semua Status' },
  { value: 'completed', label: 'Selesai Supervisi' },
  { value: 'waiting_feedback', label: 'Menunggu Tindak Lanjut' },
  { value: 'scheduled', label: 'Terjadwal' },
  { value: 'draft', label: 'Belum Terjadwal' }
];

export const INITIAL_SUPERVISIONS = [
  {
    id: 'sup-01',
    teacherId: 'tch-01',
    teacherName: 'Aditya Pratama, S.Pd.',
    nip: '19880415 201201 1 004',
    avatar: 'AP',
    subject: 'Ilmu Pengetahuan Alam (IPA)',
    classId: '7-A',
    className: 'Kelas 7-A',
    topic: 'Klasifikasi Makhluk Hidup & Interaksi Ekosistem',
    scheduledDate: '2026-09-08',
    scheduledTime: '08:00 - 09:20 WITA (2 JP)',
    status: 'completed', // completed | waiting_feedback | scheduled | draft
    planningScore: 92,
    observationScore: 88,
    finalScore: 90,
    predicate: 'Sangat Baik',
    aspects: {
      planning: {
        modulAjar: 'Lengkap & Kontekstual',
        atp: 'Sesuai Fase D',
        kktp: 'Tersedia dengan Rubrik',
        asesmenDiagnostik: 'Dilakukan di awal materi'
      },
      observation: {
        fokusPerilaku: 'Pembelajaran Berdiferensiasi Proses & Eksplorasi Lingkungan',
        apersepsiScore: 4, // 1 - 4
        diferensiasiScore: 4,
        interaksiScore: 4,
        refleksiScore: 3,
        catatanFaktual: 'Guru memanfaatkan laboratorium alam sekolah. Murid sangat antusias mengamati spesimen secara berkelompok. Manajemen kelas sangat baik.'
      },
      feedback: {
        kekuatan: 'Penguasaan materi kontekstual, pemanfaatan lingkungan sekitar sekolah sebagai sumber belajar nyata, dan interaksi dua arah yang hidup.',
        areaPengembangan: 'Alokasi waktu refleksi di akhir pembelajaran perlu diperpanjang agar setiap kelompok dapat menarik simpulan bersama.',
        rencanaTindakLanjut: 'Berbagi praktik baik (sharing session) dalam Kombel (Komunitas Belajar) IPA tingkat sekolah mengenai pembelajaran luar kelas.',
        targetPenyelesaian: '25 September 2026'
      }
    },
    evidence: {
      documents: [
        {
          id: 'doc-01',
          title: 'Modul_Ajar_IPA_Bab2_Aditya_Pratama.pdf',
          type: 'PDF',
          size: '2.4 MB',
          uploadDate: '02 Sep 2026',
          description: 'Modul Ajar Pembelajaran Berdiferensiasi Fase D (Lengkap dgn KKTP & Rubrik)',
          downloadUrl: '#'
        },
        {
          id: 'doc-02',
          title: 'Alur_Tujuan_Pembelajaran_IPA_FaseD.docx',
          type: 'DOCX',
          size: '1.1 MB',
          uploadDate: '28 Agu 2026',
          description: 'Pemetaan Capaian Pembelajaran (CP) & Alur Tujuan Semester Ganjil',
          downloadUrl: '#'
        },
        {
          id: 'doc-03',
          title: 'LKPD_Eksplorasi_Ekosistem_Sekolah.pdf',
          type: 'PDF',
          size: '880 KB',
          uploadDate: '05 Sep 2026',
          description: 'Lembar Kerja Peserta Didik Berbasis Pengamatan Laboratorium Alam',
          downloadUrl: '#'
        }
      ],
      photos: [
        {
          id: 'photo-01',
          title: 'Apersepsi & Diskusi Kelompok Kolaboratif',
          caption: 'Guru mendampingi kelompok murid mendiskusikan lembar kerja di meja kelompok.',
          src: discussionImg,
          phase: 'Apersepsi & Diskusi',
          time: '08:15 WITA'
        },
        {
          id: 'photo-02',
          title: 'Observasi Nyata Laboratorium Biologi Luar Ruang',
          caption: 'Murid mengamati spesimen tanaman dan mencatat hasil observasi secara mandiri.',
          src: experimentImg,
          phase: 'Praktikum Lapangan',
          time: '08:35 WITA'
        },
        {
          id: 'photo-03',
          title: 'Presentasi Hasil Temuan & Refleksi Pembelajaran',
          caption: 'Perwakilan siswa mempresentasikan simpulan pengamatan di depan kelas dengan percaya diri.',
          src: presentationImg,
          phase: 'Refleksi & Simpulan',
          time: '09:05 WITA'
        }
      ],
      video: {
        title: 'Video KBM: Praktik Pembelajaran Berdiferensiasi IPA (Aditya Pratama, S.Pd.)',
        duration: '12:45 Menit',
        platform: 'Kamera Ruang Kelas / YouTube Private',
        recordedDate: '08 September 2026',
        thumbnail: experimentImg,
        url: 'https://www.youtube.com'
      },
      lmsAnalytics: {
        studentCount: 32,
        attendanceRate: 100, // 32/32
        assignmentCompletion: 94,
        avgQuizScore: 88.5,
        materialsDownloaded: 32
      }
    }
  },
  {
    id: 'sup-02',
    teacherId: 'tch-02',
    teacherName: 'Siti Rahmawati, M.Pd.',
    nip: '19900812 201502 2 003',
    avatar: 'SR',
    subject: 'Matematika',
    classId: '7-B',
    className: 'Kelas 7-B',
    topic: 'Operasi Aljabar dalam Pemecahan Masalah Nyata',
    scheduledDate: '2026-09-10',
    scheduledTime: '09:40 - 11:00 WITA (2 JP)',
    status: 'completed',
    planningScore: 95,
    observationScore: 91,
    finalScore: 93,
    predicate: 'Sangat Baik',
    aspects: {
      planning: {
        modulAjar: 'Sangat Lengkap & Terdiferensiasi',
        atp: 'Sistematis Fase D',
        kktp: 'Instrumen Asesmen Berjenjang',
        asesmenDiagnostik: 'Dilakukan dengan kuis interaktif'
      },
      observation: {
        fokusPerilaku: 'Instruksi Terstruktur & Pendampingan Kelompok Belajar',
        apersepsiScore: 4,
        diferensiasiScore: 4,
        interaksiScore: 4,
        refleksiScore: 4,
        catatanFaktual: 'Guru menggunakan kartu tantangan aljabar bertingkat kesulitan. Murid yang kesulitan mendapatkan bimbingan perancah (scaffolding) dengan sabar.'
      },
      feedback: {
        kekuatan: 'Diferensiasi proses sangat matang, LKPD interaktif, dan asesmen formatif berjalan efektif di tengah aktivitas kelas.',
        areaPengembangan: 'Eksplorasi penggunaan alat bantu digital (misal GeoGebra atau PhET simulation) untuk memperkaya visualisasi konsep.',
        rencanaTindakLanjut: 'Mengikuti Pelatihan Mandiri PMM Topik Pemanfaatan Media Digital Matematika.',
        targetPenyelesaian: '10 Oktober 2026'
      }
    },
    evidence: {
      documents: [
        {
          id: 'doc-04',
          title: 'Modul_Ajar_Matematika_Aljabar_Siti_Rahmawati.pdf',
          type: 'PDF',
          size: '3.1 MB',
          uploadDate: '04 Sep 2026',
          description: 'Modul Ajar Diferensiasi Aljabar Fase D dengan Rubrik Tingkat Kesulitan',
          downloadUrl: '#'
        },
        {
          id: 'doc-05',
          title: 'ATP_Matematika_FaseD_Smt1.docx',
          type: 'DOCX',
          size: '1.4 MB',
          uploadDate: '30 Agu 2026',
          description: 'Alur Tujuan Pembelajaran Matematika Kelas 7',
          downloadUrl: '#'
        }
      ],
      photos: [
        {
          id: 'photo-04',
          title: 'Pendampingan Berjenjang Kartu Aljabar',
          caption: 'Guru memberikan bimbingan perancah (scaffolding) pada kelompok murid yang membutuhkan.',
          src: discussionImg,
          phase: 'Diferensiasi Proses',
          time: '09:55 WITA'
        },
        {
          id: 'photo-05',
          title: 'Presentasi Solusi Masalah Matematika Kontekstual',
          caption: 'Siswa menjelaskan langkah penyelesaian persamaan aljabar di papan tulis.',
          src: presentationImg,
          phase: 'Refleksi & Verifikasi',
          time: '10:40 WITA'
        }
      ],
      video: {
        title: 'Video KBM: Praktik Scaffolding Diferensiasi Matematika (Siti Rahmawati, M.Pd.)',
        duration: '15:10 Menit',
        platform: 'Kamera Ruang Kelas / YouTube Private',
        recordedDate: '10 September 2026',
        thumbnail: discussionImg,
        url: 'https://www.youtube.com'
      },
      lmsAnalytics: {
        studentCount: 30,
        attendanceRate: 97,
        assignmentCompletion: 96,
        avgQuizScore: 91.2,
        materialsDownloaded: 30
      }
    }
  },
  {
    id: 'sup-03',
    teacherId: 'tch-03',
    teacherName: 'Rahmat Hidayat, M.Si.',
    nip: '19830520 200801 1 009',
    avatar: 'RH',
    subject: 'Bahasa Indonesia',
    classId: '9-A',
    className: 'Kelas 9-A',
    topic: 'Menulis Teks Laporan Hasil Observasi (LHO) Kritis',
    scheduledDate: '2026-09-15',
    scheduledTime: '07:30 - 08:50 WITA (2 JP)',
    status: 'waiting_feedback',
    planningScore: 88,
    observationScore: 84,
    finalScore: 86,
    predicate: 'Baik',
    aspects: {
      planning: {
        modulAjar: 'Lengkap',
        atp: 'Sesuai Fase D',
        kktp: 'Tersedia Rubrik Deskriptif',
        asesmenDiagnostik: 'Wawancara awal kesiapan literasi'
      },
      observation: {
        fokusPerilaku: 'Pemberian Umpan Balik Tertulis & Literasi Kritis',
        apersepsiScore: 4,
        diferensiasiScore: 3,
        interaksiScore: 4,
        refleksiScore: 3,
        catatanFaktual: 'Materi disampaikan dengan lugas. Siswa membaca artikel opini terkini. Dialog tanya jawab berbobot, namun diferensiasi produk tulisan belum tampak.'
      },
      feedback: {
        kekuatan: 'Artikulasi materi sangat jelas, penguasaan kaidah bahasa mumpuni, serta budaya membaca siswa terbangun dengan tertib.',
        areaPengembangan: 'Perlu variasi diferensiasi produk laporan (misal: artikel blog, infografis, atau podcast audio) sesuai minat murid.',
        rencanaTindakLanjut: 'Pendampingan coaching bersama Kepala Sekolah untuk perancangan variasi produk asesmen Kurikulum Merdeka.',
        targetPenyelesaian: '28 September 2026'
      }
    },
    evidence: {
      documents: [
        {
          id: 'doc-06',
          title: 'Modul_Ajar_Bahasa_Indonesia_LHO.pdf',
          type: 'PDF',
          size: '1.9 MB',
          uploadDate: '10 Sep 2026',
          description: 'Modul Ajar Teks Laporan Hasil Observasi Fase D',
          downloadUrl: '#'
        },
        {
          id: 'doc-07',
          title: 'Rubrik_Penilaian_Menulis_LHO.docx',
          type: 'DOCX',
          size: '950 KB',
          uploadDate: '11 Sep 2026',
          description: 'Instrumen Asesmen Format Penulisan Laporan Ilmiah Populer',
          downloadUrl: '#'
        }
      ],
      photos: [
        {
          id: 'photo-06',
          title: 'Aktivitas Membaca Kritis & Diskusi Artikel',
          caption: 'Siswa menelaah struktur teks artikel fakta dan opini secara berkelompok.',
          src: discussionImg,
          phase: 'Literasi Kritis',
          time: '08:00 WITA'
        }
      ],
      video: {
        title: 'Video KBM: Penguatan Literasi Kritis Teks LHO (Rahmat Hidayat, M.Si.)',
        duration: '10:15 Menit',
        platform: 'Kamera Ruang Kelas / Google Drive',
        recordedDate: '15 September 2026',
        thumbnail: presentationImg,
        url: 'https://www.youtube.com'
      },
      lmsAnalytics: {
        studentCount: 31,
        attendanceRate: 94,
        assignmentCompletion: 89,
        avgQuizScore: 84.0,
        materialsDownloaded: 29
      }
    }
  },
  {
    id: 'sup-04',
    teacherId: 'tch-04',
    teacherName: 'Ni Made Wulandari, S.Pd.',
    nip: '19930214 201903 2 012',
    avatar: 'MW',
    subject: 'Bahasa Inggris',
    classId: '8-A',
    className: 'Kelas 8-A',
    topic: 'Describing People & Places with Digital Multimedia',
    scheduledDate: '2026-09-17',
    scheduledTime: '10:15 - 11:35 WITA (2 JP)',
    status: 'waiting_feedback',
    planningScore: 86,
    observationScore: 82,
    finalScore: 84,
    predicate: 'Baik',
    aspects: {
      planning: {
        modulAjar: 'Lengkap',
        atp: 'Sesuai Fase D',
        kktp: 'Kriteria Terbuka',
        asesmenDiagnostik: 'Kuis kosakata bahasa Inggris'
      },
      observation: {
        fokusPerilaku: 'Praktik Percakapan Komunikatif & Penggunaan Media Audio Visual',
        apersepsiScore: 4,
        diferensiasiScore: 3,
        interaksiScore: 4,
        refleksiScore: 3,
        catatanFaktual: 'Guru menggunakan video situasi bandara. Siswa antusias mempraktikkan dialog peran (roleplay) berpasangan.'
      },
      feedback: {
        kekuatan: 'Pronunciation guru sangat natural, materi menarik minat remaja, dan murid berani berbicara bahasa Inggris di depan kelas.',
        areaPengembangan: 'Pengelolaan waktu saat presentasi kelompok agar tidak melebihi alokasi jam tatap muka.',
        rencanaTindakLanjut: 'Workshop Internal Manajemen Waktu KBM & Rubrik Asesmen Speaking Berdiferensiasi.',
        targetPenyelesaian: '05 Oktober 2026'
      }
    }
  },
  {
    id: 'sup-05',
    teacherId: 'tch-05',
    teacherName: 'Bambang Kusumo, S.Kom.',
    nip: '19871109 201402 1 006',
    avatar: 'BK',
    subject: 'Informatika',
    classId: '8-A',
    className: 'Kelas 8-A',
    topic: 'Berpikir Komputasional & Algoritma Sederhana',
    scheduledDate: '2026-09-22',
    scheduledTime: '08:00 - 09:20 WITA (2 JP)',
    status: 'scheduled',
    planningScore: 90,
    observationScore: null,
    finalScore: null,
    predicate: 'Menunggu Observasi',
    aspects: {
      planning: {
        modulAjar: 'Lengkap & Berbasis Proyek',
        atp: 'Sesuai Fase D',
        kktp: 'Tersedia dengan Ceklis Kinerja',
        asesmenDiagnostik: 'Tes logika komputasi awal'
      },
      observation: {
        fokusPerilaku: 'Aktivitas Unplugged & Kolaborasi Pemecahan Masalah',
        apersepsiScore: null,
        diferensiasiScore: null,
        interaksiScore: null,
        refleksiScore: null,
        catatanFaktual: 'Menunggu jadwal pelaksanaan observasi kelas pada tanggal 22 September 2026.'
      },
      feedback: {
        kekuatan: '',
        areaPengembangan: '',
        rencanaTindakLanjut: '',
        targetPenyelesaian: ''
      }
    }
  },
  {
    id: 'sup-06',
    teacherId: 'tch-06',
    teacherName: 'Nurul Hidayah, S.Pd.',
    nip: '-',
    avatar: 'NH',
    subject: 'Pendidikan Pancasila (PPKn)',
    classId: '8-B',
    className: 'Kelas 8-B',
    topic: 'Musyawarah Mufakat & Penerapan Norma di Sekolah',
    scheduledDate: '2026-09-25',
    scheduledTime: '09:40 - 11:00 WITA (2 JP)',
    status: 'scheduled',
    planningScore: 84,
    observationScore: null,
    finalScore: null,
    predicate: 'Menunggu Observasi',
    aspects: {
      planning: {
        modulAjar: 'Tersedia (Perlu penyesuaian asesmen)',
        atp: 'Sesuai Fase D',
        kktp: 'Skala Nilai Sederhana',
        asesmenDiagnostik: 'Observasi sikap awal'
      },
      observation: {
        fokusPerilaku: 'Studi Kasus & Pembiasaan Karakter Profil Pelajar Pancasila',
        apersepsiScore: null,
        diferensiasiScore: null,
        interaksiScore: null,
        refleksiScore: null,
        catatanFaktual: 'Menunggu jadwal pelaksanaan observasi kelas pada tanggal 25 September 2026.'
      },
      feedback: {
        kekuatan: '',
        areaPengembangan: '',
        rencanaTindakLanjut: '',
        targetPenyelesaian: ''
      }
    }
  },
  {
    id: 'sup-07',
    teacherId: 'tch-07',
    teacherName: 'I Gusti Ngurah Agung, S.Pd.',
    nip: '19850617 201001 1 008',
    avatar: 'NA',
    subject: 'Pendidikan Jasmani & Olahraga (PJOK)',
    classId: '7-C',
    className: 'Kelas 7-C',
    topic: 'Teknik Dasar Kebugaran Jasmani & Sportivitas',
    scheduledDate: '2026-10-02',
    scheduledTime: '07:00 - 08:20 WITA (2 JP)',
    status: 'draft',
    planningScore: null,
    observationScore: null,
    finalScore: null,
    predicate: 'Belum Terjadwal',
    aspects: {
      planning: {
        modulAjar: 'Belum diunggah',
        atp: 'Draft',
        kktp: 'Belum lengkap',
        asesmenDiagnostik: 'Belum ada'
      },
      observation: {
        fokusPerilaku: 'Keselamatan Aktivitas Fisik & Pembelajaran Aktif di Lapangan',
        apersepsiScore: null,
        diferensiasiScore: null,
        interaksiScore: null,
        refleksiScore: null,
        catatanFaktual: ''
      },
      feedback: {
        kekuatan: '',
        areaPengembangan: '',
        rencanaTindakLanjut: '',
        targetPenyelesaian: ''
      }
    }
  },
  {
    id: 'sup-08',
    teacherId: 'tch-08',
    teacherName: 'Dewi Anggraini, S.Pd.',
    nip: '-',
    avatar: 'DA',
    subject: 'Seni Budaya',
    classId: '7-A',
    className: 'Kelas 7-A',
    topic: 'Eksplorasi Ragam Hias Tradisional Nusantara',
    scheduledDate: '2026-10-06',
    scheduledTime: '10:15 - 11:35 WITA (2 JP)',
    status: 'draft',
    planningScore: null,
    observationScore: null,
    finalScore: null,
    predicate: 'Belum Terjadwal',
    aspects: {
      planning: {
        modulAjar: 'Belum diunggah',
        atp: 'Draft',
        kktp: 'Belum lengkap',
        asesmenDiagnostik: 'Belum ada'
      },
      observation: {
        fokusPerilaku: 'Apresiasi Seni & Bimbingan Praktik Berkarya Siswa',
        apersepsiScore: null,
        diferensiasiScore: null,
        interaksiScore: null,
        refleksiScore: null,
        catatanFaktual: ''
      },
      feedback: {
        kekuatan: '',
        areaPengembangan: '',
        rencanaTindakLanjut: '',
        targetPenyelesaian: ''
      }
    }
  }
];

export const DEVELOPMENT_ACTION_PLANS = [
  {
    id: 'dev-01',
    topic: 'Penguatan Pembelajaran Berdiferensiasi (Diferensiasi Konten, Proses, & Produk)',
    teachersCount: 3,
    teachers: ['Aditya Pratama, S.Pd.', 'Rahmat Hidayat, M.Si.', 'Ni Made Wulandari, S.Pd.'],
    urgency: 'Prioritas Tinggi',
    actionType: 'In-House Training (IHT) Sekolah',
    period: 'Oktober 2026',
    status: 'Direncanakan'
  },
  {
    id: 'dev-02',
    topic: 'Optimalisasi Media Digital & Pemanfaatan Platform Merdeka Mengajar (PMM)',
    teachersCount: 2,
    teachers: ['Siti Rahmawati, M.Pd.', 'Nurul Hidayah, S.Pd.'],
    urgency: 'Prioritas Sedang',
    actionType: 'Pelatihan Mandiri PMM & Mentoring Sejawat',
    period: 'September - Oktober 2026',
    status: 'Sedang Berjalan'
  },
  {
    id: 'dev-03',
    topic: 'Perancangan Asesmen Formatif & KKTP Berbasis Rubrik Deskriptif',
    teachersCount: 2,
    teachers: ['I Gusti Ngurah Agung, S.Pd.', 'Dewi Anggraini, S.Pd.'],
    urgency: 'Prioritas Sedang',
    actionType: 'Bimbingan Teknis Kurikulum Bersama Waka Kurikulum',
    period: 'Awal Oktober 2026',
    status: 'Direncanakan'
  }
];

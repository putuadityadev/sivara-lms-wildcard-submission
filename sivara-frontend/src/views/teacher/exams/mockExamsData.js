// ==============================|| MOCK EXAMS DATA & QUESTIONS BANK ||============================== //

export const mockPastExamsBank = [
  {
    id: 'past-1',
    title: 'Penilaian Tengah Semester (PTS) IPA Kelas 7 - Ganjil 2025',
    subject: 'Ilmu Pengetahuan Alam',
    totalQuestions: 15,
    questions: [
      {
        id: 'q1',
        text: 'Langkah awal yang dilakukan dalam metode ilmiah adalah...',
        options: ['Merumuskan hipotesis', 'Melakukan observasi/pengamatan', 'Menganalisis data', 'Menarik kesimpulan'],
        correctAnswer: 1,
        points: 5
      },
      {
        id: 'q2',
        text: 'Satuan Sistem Internasional (SI) untuk besaran suhu adalah...',
        options: ['Celcius (°C)', 'Fahrenheit (°F)', 'Kelvin (K)', 'Reamur (°R)'],
        correctAnswer: 2,
        points: 5
      },
      {
        id: 'q3',
        text: 'Berikut ini yang merupakan contoh perubahan wujud zat yang melepaskan kalor adalah...',
        options: ['Mencair dan menguap', 'Membeku dan mengembun', 'Menyublim dan mencair', 'Menguap dan menyublim'],
        correctAnswer: 1,
        points: 5
      }
    ]
  },
  {
    id: 'past-2',
    title: 'Kuis Harian Bab Sifat Zat & Perubahannya - 2025',
    subject: 'Ilmu Pengetahuan Alam',
    totalQuestions: 10,
    questions: [
      {
        id: 'q4',
        text: 'Peristiwa berikut yang termasuk perubahan kimia adalah...',
        options: ['Beras ditumbuk menjadi tepung', 'Lilin meleleh saat dipanaskan', 'Besi berkarat di udara terbuka', 'Air membeku menjadi es'],
        correctAnswer: 2,
        points: 10
      },
      {
        id: 'q5',
        text: 'Zat tunggal yang tidak dapat diuraikan lagi menjadi zat lain yang lebih sederhana disebut...',
        options: ['Unsur', 'Senyawa', 'Campuran homogen', 'Koloid'],
        correctAnswer: 0,
        points: 10
      }
    ]
  }
];

export const mockExamsByClass = {
  '7a-ipa': [
    {
      id: 'ex-1',
      title: 'Penilaian Harian 1: Besaran, Satuan & Pengukuran',
      classId: '7a-ipa',
      subject: 'Ilmu Pengetahuan Alam',
      type: 'Pilihan Ganda',
      date: 'Senin, 17 Agustus 2026',
      timeRange: '08:00 - 09:30 WIB',
      durationMinutes: 60,
      totalQuestions: 20,
      kkm: 75,
      status: 'completed', // 'active' | 'upcoming' | 'completed'
      statusLabel: 'Selesai',
      instructions: 'Pilihlah salah satu jawaban yang paling tepat. Dilarang menggunakan kalkulator.',
      submittedCount: 32,
      totalStudents: 32,
      avgScore: 84.5,
      highestScore: 98,
      lowestScore: 68,
      passedCount: 29,
      remedialCount: 3,
      questions: [
        {
          id: 'q1',
          number: 1,
          text: 'Alat ukur yang paling tepat untuk mengukur diameter kelereng dengan ketelitian 0,01 mm adalah...',
          options: ['Mistar', 'Jangka Sorong', 'Mikrometer Sekrup', 'Meteran Pita'],
          correctAnswer: 2,
          points: 5
        },
        {
          id: 'q2',
          number: 2,
          text: 'Besaran berikut yang merupakan kelompok besaran pokok adalah...',
          options: ['Panjang, massa, waktu', 'Kecepatan, gaya, energi', 'Luas, volume, massa jenis', 'Kuat arus, percepatan, daya'],
          correctAnswer: 0,
          points: 5
        },
        {
          id: 'q3',
          number: 3,
          text: 'Satuan suhu dalam Satuan Internasional (SI) adalah...',
          options: ['Celcius', 'Kelvin', 'Fahrenheit', 'Reamur'],
          correctAnswer: 1,
          points: 5
        }
      ],
      results: [
        {
          studentId: 's1',
          name: 'Aditya Pratama',
          nis: '10293',
          startedAt: '08:02 WIB',
          submittedAt: '08:48 WIB',
          durationSpent: '46 Menit',
          correctCount: 18,
          wrongCount: 2,
          score: 90,
          status: 'Tuntas',
          answers: { 1: 2, 2: 0, 3: 1 }
        },
        {
          studentId: 's2',
          name: 'Budi Santoso',
          nis: '10294',
          startedAt: '08:01 WIB',
          submittedAt: '08:52 WIB',
          durationSpent: '51 Menit',
          correctCount: 16,
          wrongCount: 4,
          score: 80,
          status: 'Tuntas',
          answers: { 1: 2, 2: 0, 3: 0 }
        },
        {
          studentId: 's3',
          name: 'Citra Lestari',
          nis: '10295',
          startedAt: '08:05 WIB',
          submittedAt: '08:55 WIB',
          durationSpent: '50 Menit',
          correctCount: 15,
          wrongCount: 5,
          score: 75,
          status: 'Tuntas',
          answers: { 1: 1, 2: 0, 3: 1 }
        },
        {
          studentId: 's4',
          name: 'Dewi Anggraini',
          nis: '10296',
          startedAt: '08:00 WIB',
          submittedAt: '08:42 WIB',
          durationSpent: '42 Menit',
          correctCount: 20,
          wrongCount: 0,
          score: 98,
          status: 'Tuntas',
          answers: { 1: 2, 2: 0, 3: 1 }
        },
        {
          studentId: 's5',
          name: 'Eko Wahyudi',
          nis: '10297',
          startedAt: '08:10 WIB',
          submittedAt: '08:58 WIB',
          durationSpent: '48 Menit',
          correctCount: 14,
          wrongCount: 6,
          score: 70,
          status: 'Remedial',
          answers: { 1: 0, 2: 1, 3: 0 }
        },
        {
          studentId: 's8',
          name: 'Hadi Wijaya',
          nis: '10300',
          startedAt: '08:04 WIB',
          submittedAt: '08:59 WIB',
          durationSpent: '55 Menit',
          correctCount: 13,
          wrongCount: 7,
          score: 68,
          status: 'Remedial',
          answers: { 1: 0, 2: 0, 3: 0 }
        }
      ]
    },
    {
      id: 'ex-2',
      title: 'Kuis Formatif: Klasifikasi Makhluk Hidup & Kunci Determinasi',
      classId: '7a-ipa',
      subject: 'Ilmu Pengetahuan Alam',
      type: 'Pilihan Ganda',
      date: 'Senin, 24 Agustus 2026',
      timeRange: '08:30 - 09:15 WIB',
      durationMinutes: 45,
      totalQuestions: 15,
      kkm: 75,
      status: 'active',
      statusLabel: 'Sedang Berlangsung',
      instructions: 'Kerjakan secara mandiri dengan teliti. Waktu berjalan otomatis setelah tombol mulai ditekan.',
      submittedCount: 24,
      totalStudents: 32,
      avgScore: 82.0,
      highestScore: 95,
      lowestScore: 72,
      passedCount: 22,
      remedialCount: 2,
      questions: [
        {
          id: 'q1',
          number: 1,
          text: 'Tingkatan takson tertinggi pada klasifikasi hewan adalah...',
          options: ['Filum', 'Kingdom / Regnum', 'Kelas', 'Ordo'],
          correctAnswer: 1,
          points: 5
        },
        {
          id: 'q2',
          number: 2,
          text: 'Nama ilmiah padi adalah Oryza sativa. Kata "Oryza" menunjukkan tingkatan...',
          options: ['Spesies', 'Famili', 'Genus', 'Ordo'],
          correctAnswer: 2,
          points: 5
        }
      ],
      results: [
        {
          studentId: 's1',
          name: 'Aditya Pratama',
          nis: '10293',
          startedAt: '08:31 WIB',
          submittedAt: '09:05 WIB',
          durationSpent: '34 Menit',
          correctCount: 13,
          wrongCount: 2,
          score: 86,
          status: 'Tuntas',
          answers: { 1: 1, 2: 2 }
        },
        {
          studentId: 's4',
          name: 'Dewi Anggraini',
          nis: '10296',
          startedAt: '08:30 WIB',
          submittedAt: '09:00 WIB',
          durationSpent: '30 Menit',
          correctCount: 14,
          wrongCount: 1,
          score: 93,
          status: 'Tuntas',
          answers: { 1: 1, 2: 2 }
        }
      ]
    },
    {
      id: 'ex-3',
      title: 'Penilaian Tengah Semester (PTS) IPA Semester Ganjil',
      classId: '7a-ipa',
      subject: 'Ilmu Pengetahuan Alam',
      type: 'Pilihan Ganda',
      date: 'Senin, 14 September 2026',
      timeRange: '08:00 - 09:30 WIB',
      durationMinutes: 90,
      totalQuestions: 30,
      kkm: 75,
      status: 'upcoming',
      statusLabel: 'Mendatang',
      instructions: 'Ujian resmi tengah semester. Pastikan koneksi internet stabil sebelum memulai.',
      submittedCount: 0,
      totalStudents: 32,
      avgScore: 0,
      highestScore: 0,
      lowestScore: 0,
      passedCount: 0,
      remedialCount: 0,
      questions: [
        {
          id: 'q1',
          number: 1,
          text: 'Cabang ilmu sains yang mempelajari tentang planet dan bintang adalah...',
          options: ['Geologi', 'Astronomi', 'Ekologi', 'Meteorologi'],
          correctAnswer: 1,
          points: 5
        }
      ],
      results: []
    }
  ],
  '7b-mat': [
    {
      id: 'ex-4',
      title: 'Penilaian Harian: Operasi Hitung Bilangan Bulat',
      classId: '7b-mat',
      subject: 'Matematika',
      type: 'Pilihan Ganda',
      date: 'Selasa, 18 Agustus 2026',
      timeRange: '10:00 - 11:30 WIB',
      durationMinutes: 60,
      totalQuestions: 20,
      kkm: 75,
      status: 'completed',
      statusLabel: 'Selesai',
      instructions: 'Kerjakan soal dengan teliti, perhatikan tanda positif dan negatif.',
      submittedCount: 30,
      totalStudents: 30,
      avgScore: 79.2,
      highestScore: 95,
      lowestScore: 65,
      passedCount: 25,
      remedialCount: 5,
      questions: [],
      results: []
    }
  ]
};

/**
 * Helper to get exams list for a class, with fallback if not populated.
 */
export function getExamsForClass(classId, className, subjectName) {
  if (mockExamsByClass[classId]) {
    return mockExamsByClass[classId];
  }

  // Generate standard fallback exam list
  return [
    {
      id: `ex-gen-${classId}-1`,
      title: `Penilaian Harian 1: Konsep Dasar ${subjectName || 'Mata Pelajaran'}`,
      classId,
      subject: subjectName || 'Mata Pelajaran',
      type: 'Pilihan Ganda',
      date: 'Senin, 10 Agustus 2026',
      timeRange: '08:00 - 09:30 WIB',
      durationMinutes: 60,
      totalQuestions: 20,
      kkm: 75,
      status: 'completed',
      statusLabel: 'Selesai',
      instructions: 'Pilihlah salah satu opsi yang paling tepat.',
      submittedCount: 28,
      totalStudents: 30,
      avgScore: 82.5,
      highestScore: 95,
      lowestScore: 68,
      passedCount: 25,
      remedialCount: 3,
      questions: [
        {
          id: 'q1',
          number: 1,
          text: `Konsep dasar yang menjadi fondasi pembelajaran ${subjectName || 'kelas'} adalah...`,
          options: ['Pemahaman teori', 'Praktek langsung', 'Analisis data', 'Semua benar'],
          correctAnswer: 3,
          points: 5
        }
      ],
      results: []
    },
    {
      id: `ex-gen-${classId}-2`,
      title: `Kuis Harian Evaluasi Modul 2`,
      classId,
      subject: subjectName || 'Mata Pelajaran',
      type: 'Pilihan Ganda',
      date: 'Senin, 24 Agustus 2026',
      timeRange: '08:30 - 09:30 WIB',
      durationMinutes: 45,
      totalQuestions: 15,
      kkm: 75,
      status: 'upcoming',
      statusLabel: 'Mendatang',
      instructions: 'Kerjakan sebelum waktu pengerjaan berakhir.',
      submittedCount: 0,
      totalStudents: 30,
      avgScore: 0,
      highestScore: 0,
      lowestScore: 0,
      passedCount: 0,
      remedialCount: 0,
      questions: [],
      results: []
    }
  ];
}

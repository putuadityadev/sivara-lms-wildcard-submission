/**
 * SIVARA LMS - Comprehensive Prototype Data Seeder
 * Target: sivara_tenant_spensixkita
 * 
 * Injects realistic data for 2 months of learning activity (May 5 - Jul 5, 2026)
 * All data follows Indonesian SMP education standards (Kurikulum Merdeka)
 * Supervision scores show positive improvement trend (LMS effectiveness)
 */
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { config } from 'dotenv';
config();

const ds = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT ?? '5434'),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'root',
  database: 'sivara_tenant_spensixkita',
  synchronize: false,
  logging: false,
});

// ===================================================================
// CONSTANTS
// ===================================================================
const AY_ID = '4ad9ca34-30c9-4d84-951e-a945732b1c29';

const TEACHERS = [
  { teacherId: '2e01d242-d910-457e-8a0c-64369a1542ae', userId: 'a375b3d4-9e64-4ff6-9c0c-38eaa3568899', fullName: 'I Kadek Dodi Hendra Cipta', grade: 7 },
  { teacherId: 'ba10be28-580f-46ed-9d1c-18e09ceb7f94', userId: '3ad02875-4532-4745-b601-ed263ff7ee4d', fullName: 'Ni Komang Yeni S.Pd', grade: 8 },
  { teacherId: 'c85919c0-516b-4411-a0c7-7f09ba642ff2', userId: 'c5b10efc-f7d5-491c-9e74-8136aec614ef', fullName: 'I Nengah Dedy Setiawan, S.Pd', grade: 9 },
];

const PRINCIPAL_DATA = {
  fullName: 'I Made Suartana, S.Pd., M.Pd.',
  email: 'imadesuartana@sivara.id',
  password: process.env.PRINCIPAL_DEFAULT_PASSWORD || 'Suartana001!',
  idNumber: 'NIP198507152010011005',
};

// Class suffix → day of week (JS: 1=Mon..5=Fri) + time slot index
const DAYS_MAP: Record<string, { day: number; dayName: string; slot: number }> = {
  A: { day: 1, dayName: 'Senin', slot: 0 },   B: { day: 1, dayName: 'Senin', slot: 1 },
  C: { day: 2, dayName: 'Selasa', slot: 0 },   D: { day: 2, dayName: 'Selasa', slot: 1 },
  E: { day: 3, dayName: 'Rabu', slot: 0 },     F: { day: 3, dayName: 'Rabu', slot: 1 },
  G: { day: 4, dayName: 'Kamis', slot: 0 },    H: { day: 4, dayName: 'Kamis', slot: 1 },
  I: { day: 5, dayName: 'Jumat', slot: 0 },
};
const SLOTS = [
  { start: '07:30:00', end: '09:00:00', label: '07:30-09:00' },
  { start: '09:30:00', end: '11:00:00', label: '09:30-11:00' },
];

// Supervision score progressions (rpp, presensi, materi, kesesuaian(0-2), tugas, feedback)
// Shows clear improvement from week 44 to 52
const SCORES: Record<number, number[][]> = {
  7: [[1,0,1,1,0,0],[1,1,1,1,0,0],[1,1,1,1,1,0],[1,1,1,2,1,0],[1,1,1,2,1,0],[1,1,1,2,1,1],[1,1,1,2,1,1],[1,1,1,2,1,1],[1,1,1,2,1,1]],
  8: [[1,1,1,1,0,0],[1,1,1,1,1,0],[1,1,1,1,1,0],[1,1,1,2,1,0],[1,1,1,2,1,0],[1,1,1,2,1,0],[1,1,1,2,1,1],[1,1,1,2,1,1],[1,1,1,2,1,1]],
  9: [[1,0,1,1,0,0],[1,1,1,1,0,0],[1,1,1,1,1,0],[1,1,1,1,1,0],[1,1,1,2,1,0],[1,1,1,2,1,0],[1,1,1,2,1,1],[1,1,1,2,1,1],[1,1,1,2,1,1]],
};

const SUPERVISION_NOTES = [
  'Guru masih dalam tahap adaptasi menggunakan LMS Sivara. Beberapa fitur seperti presensi digital dan pemberian tugas belum dimanfaatkan secara optimal. Perlu pendampingan lebih lanjut.',
  'Ada peningkatan penggunaan LMS. Presensi digital sudah aktif digunakan. Materi pembelajaran mulai diunggah ke platform. Guru perlu mulai memanfaatkan fitur tugas dan asesmen.',
  'Guru aktif menggunakan fitur materi dan tugas di LMS. Presensi tercatat rutin setiap pertemuan. Materi relevan dengan RPP. Perlu variasi media pembelajaran digital.',
  'Peningkatan signifikan dalam pemanfaatan LMS. Materi sesuai RPP dan tujuan pembelajaran. Tugas terstruktur melalui platform. Interaksi digital dengan siswa mulai terbangun.',
  'Guru menunjukkan penguasaan yang baik terhadap seluruh fitur LMS. Materi bervariasi dengan video dan referensi. Tugas dinilai tepat waktu. Presensi konsisten terdokumentasi.',
  'Sangat baik. Seluruh fitur LMS dimanfaatkan secara optimal. Feedback untuk siswa diberikan rutin dan konstruktif. Materi berkualitas tinggi sesuai kurikulum.',
  'Konsistensi tinggi dalam penggunaan LMS. Pembelajaran terstruktur dengan baik melalui platform digital. Seluruh administrasi tercatat lengkap dan rapi di sistem.',
  'Guru telah menjadi contoh baik pemanfaatan LMS di sekolah. Dokumentasi pembelajaran digital lengkap. Siswa aktif terlibat melalui platform. Kualitas pembelajaran meningkat signifikan.',
  'Transformasi digital berhasil. Guru memanfaatkan LMS secara penuh dan efektif. Seluruh komponen pembelajaran terdokumentasi. Rekomendasi: menjadi mentor penggunaan LMS bagi guru lain.',
];

const CATATAN_TEXTS = [
  'Perlu pendampingan intensif penggunaan LMS.', 'Mulai terlihat adaptasi positif dengan sistem digital.',
  'Perlu variasi konten materi digital lebih banyak.', 'Guru menunjukkan kemajuan signifikan dalam pemanfaatan LMS.',
  'Pemanfaatan LMS sudah cukup baik dan konsisten.', 'Pembelajaran digital berjalan efektif, pertahankan.',
  'Guru sangat kompeten menggunakan platform LMS.', 'Excellent, guru dapat menjadi mentor bagi rekan sejawat.',
  'Role model penggunaan LMS di sekolah. Apresiasi tinggi.',
];

// 9 weeks of supervision (May 4 - Jul 3, 2026)
const WEEKS = Array.from({ length: 9 }, (_, i) => {
  const s = new Date('2026-05-04'); s.setDate(s.getDate() + i * 7);
  const e = new Date(s); e.setDate(e.getDate() + 4);
  const d = new Date(s); d.setDate(d.getDate() + 2);
  return { num: 44 + i, start: fmt(s), end: fmt(e), schedDate: fmt(d) };
});

function fmt(d: Date): string { return d.toISOString().split('T')[0]; }

// ===================================================================
// MATERIAL DATA - Real PJOK SMP Kurikulum Merdeka Content
// ===================================================================
const MATERIALS: Record<number, { title: string; desc: string; details: { t: string; d: string; type: 'youtube' | 'external_link'; url: string; vid?: string }[] }[]> = {
  7: [
    { title: 'Aktivitas Kebugaran Jasmani', desc: 'Capaian Pembelajaran: Peserta didik mampu mempraktikkan aktivitas kebugaran jasmani terkait kesehatan dan keterampilan serta mengidentifikasi komponen kebugaran jasmani (daya tahan kardiovaskular, kekuatan otot, kelentukan, komposisi tubuh).', details: [
      { t: 'Komponen Kebugaran Jasmani untuk Remaja SMP', d: 'Video pembelajaran tentang pengertian, komponen, dan manfaat kebugaran jasmani meliputi daya tahan kardiovaskular, kekuatan otot, kelentukan, dan komposisi tubuh.', type: 'youtube', url: 'https://www.youtube.com/watch?v=xK7bJr2NqLm', vid: 'xK7bJr2NqLm' },
      { t: 'Latihan Kebugaran Jasmani Praktis di Sekolah', d: 'Panduan latihan kebugaran jasmani di lingkungan sekolah: push-up, sit-up, lari bolak-balik, squat, dan stretching.', type: 'youtube', url: 'https://www.youtube.com/watch?v=pR3mYt5Hv8w', vid: 'pR3mYt5Hv8w' },
      { t: 'Modul PJOK Kelas 7 - Kebugaran Jasmani (Kemdikbud)', d: 'Modul resmi Kementerian Pendidikan untuk pembelajaran Kebugaran Jasmani Kelas VII SMP sesuai Kurikulum Merdeka.', type: 'external_link', url: 'https://guru.kemdikbud.go.id/materi-pembelajaran/smp/pjok/kelas-7/kebugaran-jasmani' },
    ]},
    { title: 'Senam Lantai - Guling Depan dan Guling Belakang', desc: 'Capaian Pembelajaran: Peserta didik mampu mempraktikkan variasi dan kombinasi gerak spesifik senam lantai (guling depan dan guling belakang) dengan koordinasi yang baik serta memahami konsep keselamatan.', details: [
      { t: 'Tutorial Guling Depan (Forward Roll) yang Benar', d: 'Teknik guling depan dari sikap awal, pelaksanaan, hingga sikap akhir. Termasuk tips keselamatan dan kesalahan umum yang harus dihindari.', type: 'youtube', url: 'https://www.youtube.com/watch?v=qN5vT8mRj4s', vid: 'qN5vT8mRj4s' },
      { t: 'Tutorial Guling Belakang (Backward Roll) Pemula', d: 'Langkah-langkah pembelajaran guling belakang dari tahap persiapan, bantuan teman, hingga mandiri. Dilengkapi variasi gerakan.', type: 'youtube', url: 'https://www.youtube.com/watch?v=wL2kF9pXn6c', vid: 'wL2kF9pXn6c' },
      { t: 'Panduan Keselamatan Senam Lantai SMP', d: 'Referensi tentang prosedur keselamatan, penggunaan matras, dan pertolongan pertama dalam pembelajaran senam lantai di sekolah.', type: 'external_link', url: 'https://guru.kemdikbud.go.id/materi-pembelajaran/smp/pjok/kelas-7/senam-lantai' },
    ]},
    { title: 'Aktivitas Gerak Berirama', desc: 'Capaian Pembelajaran: Peserta didik mampu mempraktikkan aktivitas gerak berirama tanpa alat dan dengan alat serta memahami konsep irama, tempo, dan koordinasi gerak tubuh.', details: [
      { t: 'Gerakan Dasar Senam Irama Kelas 7 SMP', d: 'Pembelajaran gerak dasar senam irama: langkah biasa, langkah rapat, langkah keseimbangan, dan ayunan lengan sesuai irama musik.', type: 'youtube', url: 'https://www.youtube.com/watch?v=hY7rJ3kN2eP', vid: 'hY7rJ3kN2eP' },
      { t: 'Praktik Senam Irama dengan Simpai dan Pita', d: 'Demonstrasi gerakan senam irama menggunakan alat bantu simpai dan pita: ayunan, putaran, dan lemparan.', type: 'youtube', url: 'https://www.youtube.com/watch?v=dR4tP6mW9vQ', vid: 'dR4tP6mW9vQ' },
      { t: 'Modul Gerak Berirama Kurikulum Merdeka', d: 'Modul pembelajaran senam irama dengan LKPD dan rubrik penilaian keterampilan gerak berirama.', type: 'external_link', url: 'https://guru.kemdikbud.go.id/materi-pembelajaran/smp/pjok/kelas-7/gerak-berirama' },
    ]},
  ],
  8: [
    { title: 'Kebugaran Jasmani - Latihan Kekuatan dan Daya Tahan', desc: 'Capaian Pembelajaran: Peserta didik mampu merancang dan mempraktikkan program latihan kebugaran jasmani yang meningkatkan kekuatan otot dan daya tahan kardiovaskular sesuai prinsip FITT (Frequency, Intensity, Time, Type).', details: [
      { t: 'Circuit Training untuk Kebugaran Jasmani Kelas 8', d: 'Panduan circuit training 8 pos: squat jump, push-up, plank, burpee, mountain climber, lunges, jumping jack, sit-up. Durasi 30 detik per pos.', type: 'youtube', url: 'https://www.youtube.com/watch?v=aB5cD7eF8gH', vid: 'aB5cD7eF8gH' },
      { t: 'Latihan Daya Tahan Kardiovaskular Remaja', d: 'Program latihan aerobik: lari interval, fartlek, dan lari tempo yang disesuaikan untuk siswa SMP kelas VIII.', type: 'youtube', url: 'https://www.youtube.com/watch?v=jK1mN2oP3qR', vid: 'jK1mN2oP3qR' },
      { t: 'Program Kebugaran Jasmani Prinsip FITT', d: 'Panduan penyusunan program latihan kebugaran jasmani berbasis prinsip FITT untuk siswa kelas VIII SMP.', type: 'external_link', url: 'https://guru.kemdikbud.go.id/materi-pembelajaran/smp/pjok/kelas-8/kebugaran-jasmani' },
    ]},
    { title: 'Senam Lantai - Guling Lenting', desc: 'Capaian Pembelajaran: Peserta didik mampu mempraktikkan gerak spesifik senam lantai guling lenting (neck spring) dengan teknik yang benar serta memahami konsep tumpuan dan lentingan tubuh.', details: [
      { t: 'Teknik Guling Lenting (Neck Spring) Step by Step', d: 'Tutorial lengkap guling lenting: persiapan, gerakan mengguling, tumpuan tengkuk, lentingan kaki, hingga sikap akhir berdiri.', type: 'youtube', url: 'https://www.youtube.com/watch?v=sT4uV5wX6yZ', vid: 'sT4uV5wX6yZ' },
      { t: 'Rangkaian Gerakan Senam Lantai Tingkat Menengah', d: 'Rangkaian senam lantai kelas 8: guling depan, guling belakang, guling lenting, dan sikap lilin dalam satu kesatuan.', type: 'youtube', url: 'https://www.youtube.com/watch?v=bC3dE4fG5hI', vid: 'bC3dE4fG5hI' },
      { t: 'Panduan Guru - Senam Lantai Kelas 8', d: 'Referensi untuk guru tentang metode pembelajaran senam lantai menengah, teknik pemberian bantuan, dan asesmen praktik.', type: 'external_link', url: 'https://guru.kemdikbud.go.id/materi-pembelajaran/smp/pjok/kelas-8/senam-lantai' },
    ]},
    { title: 'Aktivitas Gerak Berirama - Senam Aerobik', desc: 'Capaian Pembelajaran: Peserta didik mampu mempraktikkan rangkaian gerak senam aerobik dengan koordinasi, kelenturan, dan keseimbangan serta merancang koreografi sederhana sesuai irama musik.', details: [
      { t: 'Senam Aerobik Low Impact untuk Siswa SMP', d: 'Koreografi senam aerobik low impact 3 menit: step touch, grapevine, march, knee lift dengan variasi gerakan lengan.', type: 'youtube', url: 'https://www.youtube.com/watch?v=kL6mN7oP8qR', vid: 'kL6mN7oP8qR' },
      { t: 'Kreasi Koreografi Senam Aerobik Kelompok', d: 'Tutorial menyusun koreografi senam aerobik kelompok: menggabungkan gerakan dasar menjadi rangkaian 8 hitungan dengan formasi.', type: 'youtube', url: 'https://www.youtube.com/watch?v=sT9uV0wX1yZ', vid: 'sT9uV0wX1yZ' },
      { t: 'Modul Senam Aerobik Kurikulum Merdeka SMP', d: 'Modul pembelajaran senam aerobik dengan musik pendukung, tahapan pembelajaran, dan lembar penilaian guru.', type: 'external_link', url: 'https://guru.kemdikbud.go.id/materi-pembelajaran/smp/pjok/kelas-8/senam-aerobik' },
    ]},
  ],
  9: [
    { title: 'Kebugaran Jasmani - Program Latihan Pribadi', desc: 'Capaian Pembelajaran: Peserta didik mampu merancang, melaksanakan, dan mengevaluasi program latihan kebugaran jasmani pribadi berdasarkan hasil tes kebugaran dan prinsip-prinsip latihan.', details: [
      { t: 'Menyusun Program Latihan Kebugaran Individu', d: 'Panduan menyusun program latihan 4 minggu berdasarkan hasil TKJI: zona latihan, variasi latihan, dan progresivitas beban.', type: 'youtube', url: 'https://www.youtube.com/watch?v=aA1bB2cC3dD', vid: 'aA1bB2cC3dD' },
      { t: 'Tes Kebugaran Jasmani Indonesia (TKJI) SMP', d: 'Prosedur TKJI lengkap: lari 50m, gantung siku tekuk, baring duduk 60 detik, loncat tegak, dan lari 800m/1000m.', type: 'youtube', url: 'https://www.youtube.com/watch?v=eE4fF5gG6hH', vid: 'eE4fF5gG6hH' },
      { t: 'Template Program Latihan Kebugaran Individu', d: 'Template dan panduan program latihan kebugaran jasmani individu untuk siswa kelas IX.', type: 'external_link', url: 'https://guru.kemdikbud.go.id/materi-pembelajaran/smp/pjok/kelas-9/program-kebugaran' },
    ]},
    { title: 'Senam Lantai - Meroda dan Kayang', desc: 'Capaian Pembelajaran: Peserta didik mampu mempraktikkan gerak spesifik senam lantai meroda (cartwheel) dan kayang (bridge) dengan teknik, koordinasi, dan keseimbangan yang baik.', details: [
      { t: 'Tutorial Meroda (Cartwheel) untuk Siswa SMP', d: 'Tahapan meroda: latihan tumpuan tangan, gerakan menyamping, koordinasi kaki-tangan, hingga meroda penuh.', type: 'youtube', url: 'https://www.youtube.com/watch?v=iI7jJ8kK9lL', vid: 'iI7jJ8kK9lL' },
      { t: 'Teknik Kayang (Bridge) yang Benar dan Aman', d: 'Tutorial kayang dari posisi tidur dan berdiri. Latihan kelenturan pendukung dan tips keselamatan pelaksanaan.', type: 'youtube', url: 'https://www.youtube.com/watch?v=mM0nN1oO2pP', vid: 'mM0nN1oO2pP' },
      { t: 'Panduan Senam Lantai Tingkat Lanjut Kelas 9', d: 'Referensi rangkaian senam lantai kelas IX: meroda, kayang, handstand, dan kombinasi dalam satu rangkaian.', type: 'external_link', url: 'https://guru.kemdikbud.go.id/materi-pembelajaran/smp/pjok/kelas-9/senam-lantai' },
    ]},
    { title: 'Bela Diri - Pencak Silat', desc: 'Capaian Pembelajaran: Peserta didik mampu mempraktikkan gerak spesifik bela diri pencak silat (kuda-kuda, pukulan, tendangan, tangkisan, elakan) serta memahami nilai-nilai yang terkandung dalam pencak silat.', details: [
      { t: 'Teknik Dasar Pencak Silat: Kuda-kuda dan Serangan', d: 'Teknik dasar: kuda-kuda depan, tengah, belakang, samping; pukulan lurus, sangkal, bandul; tendangan lurus, sabit, T.', type: 'youtube', url: 'https://www.youtube.com/watch?v=qQ3rR4sS5tT', vid: 'qQ3rR4sS5tT' },
      { t: 'Jurus Pencak Silat Tunggal untuk SMP', d: 'Demonstrasi jurus tunggal pencak silat modifikasi untuk SMP: rangkaian 12 gerakan dasar yang bisa dipraktikkan siswa.', type: 'youtube', url: 'https://www.youtube.com/watch?v=uU6vV7wW8xX', vid: 'uU6vV7wW8xX' },
      { t: 'Modul Pencak Silat Kurikulum Merdeka', d: 'Modul lengkap pencak silat SMP kelas IX: sejarah, teknik dasar, jurus, dan penilaian berbasis Capaian Pembelajaran.', type: 'external_link', url: 'https://guru.kemdikbud.go.id/materi-pembelajaran/smp/pjok/kelas-9/pencak-silat' },
    ]},
  ],
};

// Assignment data per grade
const ASSIGNMENTS: Record<number, { title: string; desc: string; instr: string; due: string }[]> = {
  7: [
    { title: 'Tugas Praktik: Rangkaian Latihan Kebugaran Jasmani', desc: 'Siswa membuat video dokumentasi rangkaian latihan kebugaran jasmani minimal 5 gerakan yang dilakukan secara mandiri.', instr: '1. Lakukan pemanasan 5-10 menit\n2. Pilih minimal 5 gerakan kebugaran (push-up, sit-up, squat, plank, dll)\n3. Lakukan masing-masing 2 set × 10 repetisi\n4. Rekam dalam bentuk video\n5. Upload video ke LMS\n6. Sertakan keterangan gerakan dan jumlah repetisi', due: '2026-05-23' },
    { title: 'Tugas Praktik: Video Rangkaian Senam Lantai', desc: 'Siswa mempraktikkan rangkaian guling depan dan guling belakang secara berurutan dan mendokumentasikan dalam video.', instr: '1. Siapkan matras/alas yang aman\n2. Minta teman/keluarga untuk merekam\n3. Lakukan: guling depan → berdiri → guling belakang → berdiri\n4. Minimal 3 kali rangkaian\n5. Upload video MP4\n6. Tulis refleksi kesulitan dan cara mengatasinya', due: '2026-06-13' },
  ],
  8: [
    { title: 'Laporan Program Latihan Kebugaran 2 Minggu', desc: 'Siswa merancang dan melaksanakan program latihan kebugaran jasmani selama 2 minggu kemudian membuat laporan kemajuan.', instr: '1. Rancang program latihan 2 minggu menggunakan prinsip FITT\n2. Laksanakan sesuai jadwal\n3. Catat hasil setiap sesi latihan\n4. Buat laporan PDF (tujuan, program, hasil, evaluasi)\n5. Upload laporan ke LMS', due: '2026-05-23' },
    { title: 'Tugas Kelompok: Koreografi Senam Aerobik', desc: 'Berkelompok (4-5 orang), siswa menyusun dan mempraktikkan koreografi senam aerobik durasi 3 menit diiringi musik.', instr: '1. Bentuk kelompok 4-5 orang\n2. Pilih musik berdurasi 3 menit\n3. Susun koreografi minimal 32 hitungan\n4. Latih bersama kelompok\n5. Rekam penampilan\n6. Upload video dan deskripsi gerakan', due: '2026-06-13' },
  ],
  9: [
    { title: 'Program Latihan Kebugaran Jasmani Pribadi', desc: 'Siswa menyusun program latihan kebugaran jasmani 4 minggu berdasarkan hasil tes TKJI masing-masing.', instr: '1. Lakukan tes TKJI awal (catat hasil)\n2. Identifikasi komponen yang perlu ditingkatkan\n3. Susun program latihan 4 minggu\n4. Laksanakan minggu 1-2, catat progress\n5. Buat laporan interim PDF\n6. Upload ke LMS', due: '2026-05-23' },
    { title: 'Video Demonstrasi Jurus Pencak Silat', desc: 'Siswa mendemonstrasikan jurus pencak silat tunggal yang telah dipelajari dan mendokumentasikan dalam video.', instr: '1. Gunakan pakaian olahraga yang sesuai\n2. Lakukan di tempat aman dan lapang\n3. Demonstrasikan minimal 8 gerakan jurus tunggal\n4. Tampilkan: kuda-kuda, pukulan, tendangan, tangkisan\n5. Setiap gerakan dengan tenaga dan teknik benar\n6. Upload video dan tulis nama gerakan', due: '2026-06-13' },
  ],
};

// ===================================================================
// HELPERS
// ===================================================================
function getSessionDates(dayOfWeek: number): string[] {
  const dates: string[] = [];
  const cur = new Date('2026-05-04');
  const end = new Date('2026-07-03');
  while (cur.getDay() !== dayOfWeek) cur.setDate(cur.getDate() + 1);
  while (cur <= end) { dates.push(fmt(cur)); cur.setDate(cur.getDate() + 7); }
  return dates;
}

function getCategory(pct: number) {
  if (pct >= 90) return { name: 'Sangat Baik', color: '#10b981' };
  if (pct >= 75) return { name: 'Baik', color: '#3b82f6' };
  if (pct >= 60) return { name: 'Cukup', color: '#f59e0b' };
  return { name: 'Perlu Perbaikan', color: '#ef4444' };
}

function attendanceStatus(idx: number): string {
  // Deterministic distribution: ~88% present, ~5% late, ~4% excused, ~3% absent
  const m = (idx * 2654435761) >>> 0; // hash
  const r = (m % 100);
  if (r < 88) return 'present';
  if (r < 93) return 'late';
  if (r < 97) return 'excused';
  return 'absent';
}

// ===================================================================
// MAIN SEED FUNCTION
// ===================================================================
async function seed() {
  await ds.initialize();
  console.log('✅ Connected to sivara_tenant_spensixkita\n');

  // ==== PHASE 1: Principal ====
  console.log('📌 Phase 1: Creating Principal User...');
  let principalId: string;
  const ep = await ds.query(`SELECT id FROM "user" WHERE role = 'PRINCIPAL' LIMIT 1`);
  if (ep.length > 0) {
    principalId = ep[0].id;
    console.log(`  ⚠️  Principal already exists: ${principalId}`);
  } else {
    principalId = uuidv4();
    const hashed = await bcrypt.hash(PRINCIPAL_DATA.password, 12);
    await ds.query(`INSERT INTO "user" (id,"fullName",email,password,role,"IDNumber","createdAt","updatedAt") VALUES ($1,$2,$3,$4,'PRINCIPAL',$5,NOW(),NOW())`,
      [principalId, PRINCIPAL_DATA.fullName, PRINCIPAL_DATA.email, hashed, PRINCIPAL_DATA.idNumber]);
    console.log(`  ✅ Created: ${PRINCIPAL_DATA.fullName} (${PRINCIPAL_DATA.email})`);
  }

  // ==== PHASE 2: Subjects ====
  console.log('\n📌 Phase 2: Creating Subjects...');
  const subjectIds: Record<number, string> = {};
  for (const t of TEACHERS) {
    const code = `PJOK${t.grade}01`;
    const name = `PJOK Kelas ${t.grade}`;
    const ex = await ds.query(`SELECT id FROM subjects WHERE code=$1`, [code]);
    if (ex.length > 0) { subjectIds[t.grade] = ex[0].id; console.log(`  ⚠️  "${name}" exists`); }
    else {
      const id = uuidv4();
      await ds.query(`INSERT INTO subjects (id,code,name,description,type,is_active,created_at,updated_at) VALUES ($1,$2,$3,$4,'practical',true,NOW(),NOW())`,
        [id, code, name, `Pendidikan Jasmani, Olahraga, dan Kesehatan untuk Kelas ${t.grade} SMP - Kurikulum Merdeka`]);
      subjectIds[t.grade] = id;
      console.log(`  ✅ ${name}`);
    }
  }

  // ==== PHASE 3: Courses ====
  console.log('\n📌 Phase 3: Creating Courses (27 total)...');
  interface CourseInfo { courseId: string; classId: string; className: string; grade: number; teacherUserId: string; day: number; slot: typeof SLOTS[0] }
  const courseMap: Record<string, CourseInfo> = {};

  for (const t of TEACHERS) {
    const classes: { id: string; name: string }[] = await ds.query(
      `SELECT id, name FROM classes WHERE level=$1 AND academic_year_id=$2 ORDER BY name`, [String(t.grade), AY_ID]);
    for (const cls of classes) {
      const suffix = cls.name.replace(`Kelas ${t.grade}`, '').trim();
      const di = DAYS_MAP[suffix]; if (!di) continue;
      const slot = SLOTS[di.slot];
      const key = `${t.grade}${suffix}`;
      const ex = await ds.query(`SELECT id FROM courses WHERE academic_year_id=$1 AND subject_id=$2 AND class_id=$3`, [AY_ID, subjectIds[t.grade], cls.id]);
      let courseId: string;
      if (ex.length > 0) { courseId = ex[0].id; }
      else {
        courseId = uuidv4();
        await ds.query(`INSERT INTO courses (id,name,description,room,schedule,status,is_active,time_start,time_end,is_live,academic_year_id,subject_id,class_id,teacher_id,created_at,updated_at) VALUES ($1,$2,$3,'Lapangan',$4,'active',true,$5,$6,false,$7,$8,$9,$10,NOW(),NOW())`,
          [courseId, `PJOK ${cls.name}`, `Mata pelajaran PJOK untuk ${cls.name}`, `${di.dayName} ${slot.label}`, slot.start, slot.end, AY_ID, subjectIds[t.grade], cls.id, t.userId]);
      }
      courseMap[key] = { courseId, classId: cls.id, className: cls.name, grade: t.grade, teacherUserId: t.userId, day: di.day, slot };
    }
    console.log(`  ✅ 9 courses for PJOK Kelas ${t.grade}`);
  }

  // ==== PHASE 4: Materials ====
  console.log('\n📌 Phase 4: Creating Materials + Details...');
  const createdDates = ['2026-05-01', '2026-05-22', '2026-06-12'];
  for (const t of TEACHERS) {
    const mats = MATERIALS[t.grade];
    for (let mi = 0; mi < mats.length; mi++) {
      const m = mats[mi];
      const ex = await ds.query(`SELECT id FROM materials WHERE title=$1 AND subject_id=$2 AND academic_year_id=$3`, [m.title, subjectIds[t.grade], AY_ID]);
      if (ex.length > 0) continue;
      const matId = uuidv4();
      await ds.query(`INSERT INTO materials (id,title,description,status,is_active,subject_id,academic_year_id,created_at,updated_at) VALUES ($1,$2,$3,'completed',true,$4,$5,$6::timestamp,$6::timestamp)`,
        [matId, m.title, m.desc, subjectIds[t.grade], AY_ID, createdDates[mi]]);
      for (let di = 0; di < m.details.length; di++) {
        const d = m.details[di];
        if (d.type === 'youtube') {
          await ds.query(`INSERT INTO material_details (id,material_id,content_type,title,description,youtube_url,youtube_video_id,order_index,is_active,created_at,updated_at) VALUES ($1,$2,'youtube',$3,$4,$5,$6,$7,true,$8::timestamp,$8::timestamp)`,
            [uuidv4(), matId, d.t, d.d, d.url, d.vid, di+1, createdDates[mi]]);
        } else {
          await ds.query(`INSERT INTO material_details (id,material_id,content_type,title,description,external_url,order_index,is_active,created_at,updated_at) VALUES ($1,$2,'external_link',$3,$4,$5,$6,true,$7::timestamp,$7::timestamp)`,
            [uuidv4(), matId, d.t, d.d, d.url, di+1, createdDates[mi]]);
        }
      }
    }
    console.log(`  ✅ 3 materials (9 details) for Kelas ${t.grade}`);
  }

  // ==== PHASE 5: Attendance ====
  console.log('\n📌 Phase 5: Creating Attendance Records...');
  const attCheck = await ds.query(`SELECT COUNT(*)::int as c FROM live_course_attendances`);
  if (attCheck[0].c > 0) {
    console.log(`  ⚠️  Attendance already exists (${attCheck[0].c} records), skipping...`);
  } else {
    let totalAtt = 0;
    let attIdx = 0;
    for (const key of Object.keys(courseMap).sort()) {
      const c = courseMap[key];
      const students: { student_id: string }[] = await ds.query(`SELECT student_id FROM class_enrollments WHERE class_id=$1 AND status='active'`, [c.classId]);
      const sessionDates = getSessionDates(c.day);
      const [h, mn] = c.slot.start.split(':').map(Number);
      const markedTime = `${String(h).padStart(2,'0')}:${String(mn+5).padStart(2,'0')}:00`;
      const vals: string[] = [];
      for (const dateStr of sessionDates) {
        for (const stu of students) {
          const id = uuidv4();
          const status = attendanceStatus(attIdx++);
          vals.push(`('${id}','${dateStr}','${dateStr} ${c.slot.start}','${dateStr} ${c.slot.end}','${status}',NULL,'${dateStr} ${markedTime}','${c.teacherUserId}','${c.courseId}','${stu.student_id}','${AY_ID}',NOW(),NOW())`);
        }
      }
      // Bulk insert in chunks
      for (let i = 0; i < vals.length; i += 500) {
        await ds.query(`INSERT INTO live_course_attendances (id,session_date,session_start,session_end,status,notes,marked_at,marked_by,course_id,student_id,academic_year_id,created_at,updated_at) VALUES ${vals.slice(i, i+500).join(',')} ON CONFLICT (course_id,student_id,session_date) DO NOTHING`);
      }
      totalAtt += vals.length;
    }
    console.log(`  ✅ Created ${totalAtt} attendance records`);
  }

  // ==== PHASE 6: Assignments + Submissions (A classes) ====
  console.log('\n📌 Phase 6: Creating Assignments...');
  for (const t of TEACHERS) {
    const c = courseMap[`${t.grade}A`]; if (!c) continue;
    const assigns = ASSIGNMENTS[t.grade];
    for (const a of assigns) {
      const exA = await ds.query(`SELECT id FROM assignments WHERE title=$1 AND "courseId"=$2`, [a.title, c.courseId]);
      if (exA.length > 0) continue;
      const aId = uuidv4();
      await ds.query(`INSERT INTO assignments (id,title,description,"dueDate","submissionType",instructions,"autoEnrollStudents","isActive","courseId",academic_year_id,"createdAt","updatedAt") VALUES ($1,$2,$3,$4,'file_upload',$5,true,true,$6,$7,NOW(),NOW())`,
        [aId, a.title, a.desc, a.due, a.instr, c.courseId, AY_ID]);
      const students: { student_id: string }[] = await ds.query(`SELECT student_id FROM class_enrollments WHERE class_id=$1 AND status='active'`, [c.classId]);
      const subVals: string[] = [];
      for (let si = 0; si < students.length; si++) {
        const subId = uuidv4();
        const submitted = ((si * 7 + 3) % 10) < 9; // ~90% submitted
        const status = submitted ? (((si * 13 + 5) % 10) < 7 ? 'graded' : 'submitted') : 'not_submitted';
        const grade = status === 'graded' ? (75 + ((si * 17 + 3) % 21)) : null;
        const subDate = submitted ? `'${a.due} ${String(8+si%8).padStart(2,'0')}:${String((si*7)%60).padStart(2,'0')}:00'` : 'NULL';
        const fb = status === 'graded' ? (grade! >= 85 ? `'Sangat baik! Terus pertahankan kualitas praktik.'` : `'Cukup baik. Perlu ditingkatkan teknik dan konsistensi latihan.'`) : 'NULL';
        subVals.push(`('${subId}','${aId}','${students[si].student_id}',${subDate},'${status}',${grade ?? 'NULL'},${fb},NOW(),NOW())`);
      }
      for (let i = 0; i < subVals.length; i += 200) {
        await ds.query(`INSERT INTO assignment_submission (id,"assignmentId","studentId","submissionDate",status,grade,feedback,"createdAt","updatedAt") VALUES ${subVals.slice(i, i+200).join(',')}`);
      }
    }
    console.log(`  ✅ 2 assignments + submissions for PJOK Kelas ${t.grade}A`);
  }

  // ==== PHASE 7: Supervision Template ====
  console.log('\n📌 Phase 7: Creating Supervision Template...');
  const ind = { rpp: uuidv4(), presensi: uuidv4(), materi: uuidv4(), kesesuaian: uuidv4(), tugas: uuidv4(), feedback: uuidv4(), catatan: uuidv4() };
  const sec = { admin: uuidv4(), materi: uuidv4(), asesmen: uuidv4(), catatan: uuidv4() };
  let templateId: string;
  const exT = await ds.query(`SELECT id FROM supervision_templates WHERE type='WEEKLY_MONITORING' AND "academicYearId"=$1`, [AY_ID]);
  if (exT.length > 0) {
    templateId = exT[0].id;
    console.log(`  ⚠️  Template exists: ${templateId}`);
  } else {
    templateId = uuidv4();
    const structure = { sections: [
      { id: sec.admin, name: 'Kelengkapan Administrasi', description: 'Kelengkapan dokumen dan administrasi pembelajaran digital', orderIndex: 1, indicators: [
        { id: ind.rpp, name: 'RPP/Modul Ajar', description: 'RPP atau Modul Ajar tersedia dan sesuai di LMS', scoringType: 'EXISTS', orderIndex: 1, isRequired: true },
        { id: ind.presensi, name: 'Presensi Siswa', description: 'Presensi siswa terisi lengkap melalui fitur LMS', scoringType: 'EXISTS', orderIndex: 2, isRequired: true },
      ]},
      { id: sec.materi, name: 'Materi Pembelajaran', description: 'Kelengkapan dan kualitas materi pembelajaran digital', orderIndex: 2, indicators: [
        { id: ind.materi, name: 'Materi Minggu Ini', description: 'Materi pembelajaran minggu ini tersedia di LMS', scoringType: 'EXISTS', orderIndex: 1, isRequired: true },
        { id: ind.kesesuaian, name: 'Kesesuaian Materi', description: 'Materi sesuai dengan RPP dan tujuan pembelajaran', scoringType: 'SCALE_0_2', orderIndex: 2, isRequired: true },
      ]},
      { id: sec.asesmen, name: 'Asesmen', description: 'Pelaksanaan asesmen dan evaluasi melalui LMS', orderIndex: 3, indicators: [
        { id: ind.tugas, name: 'Tugas/Asesmen', description: 'Tugas atau asesmen tersedia di LMS untuk minggu ini', scoringType: 'EXISTS', orderIndex: 1, isRequired: true },
        { id: ind.feedback, name: 'Feedback Tugas', description: 'Feedback diberikan untuk tugas siswa melalui LMS', scoringType: 'YES_NO', orderIndex: 2, isRequired: false },
      ]},
      { id: sec.catatan, name: 'Catatan Tambahan', description: 'Catatan observasi kepala sekolah', orderIndex: 4, indicators: [
        { id: ind.catatan, name: 'Catatan Khusus', description: 'Catatan khusus atau hal yang perlu diperhatikan', scoringType: 'CUSTOM_TEXT', orderIndex: 1, isRequired: false },
      ]},
    ]};
    const scoringRules = { rules: [
      { minPercentage: 90, maxPercentage: 100, categoryName: 'Sangat Baik', categoryColor: '#10b981', orderIndex: 1 },
      { minPercentage: 75, maxPercentage: 89, categoryName: 'Baik', categoryColor: '#3b82f6', orderIndex: 2 },
      { minPercentage: 60, maxPercentage: 74, categoryName: 'Cukup', categoryColor: '#f59e0b', orderIndex: 3 },
      { minPercentage: 0, maxPercentage: 59, categoryName: 'Perlu Perbaikan', categoryColor: '#ef4444', orderIndex: 4 },
    ]};
    await ds.query(`INSERT INTO supervision_templates (id,name,description,type,structure,"scoringRules","isActive","evidenceRequired","createdBy","academicYearId","createdAt","updatedAt") VALUES ($1,'Monitoring Mingguan LMS','Template monitoring pemanfaatan LMS dalam pembelajaran mingguan','WEEKLY_MONITORING',$2,$3,true,false,$4,$5,NOW(),NOW())`,
      [templateId, JSON.stringify(structure), JSON.stringify(scoringRules), principalId, AY_ID]);
    console.log(`  ✅ Created Weekly Monitoring template`);
  }

  // ==== PHASE 8: Lesson Plans ====
  console.log('\n📌 Phase 8: Creating Lesson Plans...');
  const lpIds: Record<number, string> = {};
  for (const t of TEACHERS) {
    const ex = await ds.query(`SELECT id FROM lesson_plans WHERE "teacherId"=$1 AND "subjectId"=$2 AND "academicYearId"=$3`, [t.teacherId, subjectIds[t.grade], AY_ID]);
    if (ex.length > 0) { lpIds[t.grade] = ex[0].id; continue; }
    const id = uuidv4();
    const topicExtra = t.grade === 9 ? 'Bela Diri Pencak Silat' : 'Aktivitas Gerak Berirama';
    await ds.query(`INSERT INTO lesson_plans (id,"teacherId","subjectId","academicYearId",title,description,"filePath","fileName","fileSize","mimeType","createdAt","updatedAt") VALUES ($1,$2,$3,$4,$5,$6,$7,$8,524288,'application/pdf','2026-04-28'::timestamp,'2026-04-28'::timestamp)`,
      [id, t.teacherId, subjectIds[t.grade], AY_ID,
       `RPP PJOK Kelas ${t.grade} Semester Genap 2025/2026`,
       `Rencana Pelaksanaan Pembelajaran (RPP) PJOK Kelas ${t.grade} SMP Semester Genap TA 2025/2026 sesuai Kurikulum Merdeka. Mencakup: Kebugaran Jasmani, Senam Lantai, dan ${topicExtra}.`,
       `uploads/lesson-plans/rpp-pjok-kelas${t.grade}-genap-2025-2026.pdf`,
       `RPP_PJOK_Kelas${t.grade}_Genap_2025-2026.pdf`]);
    lpIds[t.grade] = id;
    console.log(`  ✅ Lesson plan Kelas ${t.grade}`);
  }

  // ==== PHASE 9: Supervisions + Responses + Scores ====
  console.log('\n📌 Phase 9: Creating Supervisions (27 total)...');
  const indKeys = ['rpp', 'presensi', 'materi', 'kesesuaian', 'tugas', 'feedback'] as const;

  for (const t of TEACHERS) {
    const c = courseMap[`${t.grade}A`]; if (!c) continue;
    const prog = SCORES[t.grade];

    for (let wi = 0; wi < WEEKS.length; wi++) {
      const w = WEEKS[wi];
      const ex = await ds.query(`SELECT id FROM supervisions WHERE "teacherId"=$1 AND "courseId"=$2 AND "weekNumber"=$3 AND "academicYearId"=$4`,
        [t.teacherId, c.courseId, w.num, AY_ID]);
      if (ex.length > 0) continue;

      const sc = prog[wi];
      const total = sc.reduce((a, b) => a + b, 0);
      const pct = Math.round((total / 7) * 10000) / 100;
      const cat = getCategory(pct);
      const svId = uuidv4();
      const autoCheck = JSON.stringify({
        has_rpp: true, has_material: sc[2] === 1, has_attendance: sc[1] === 1, has_assignment: sc[4] === 1,
        material_count: Math.min(wi + 1, 3), attendance_percentage: sc[1] === 1 ? 88 + (wi % 10) : 0, assignment_count: sc[4] === 1 ? Math.min(Math.ceil((wi+1)/3), 2) : 0,
      });

      await ds.query(`INSERT INTO supervisions (id,title,description,type,status,"scheduledDate","completedDate",notes,"weekNumber","weekStartDate","weekEndDate","autoCheckData","templateId","courseId","lessonPlanId","principalId","teacherId","academicYearId","createdAt","updatedAt")
        VALUES ($1,$2,$3,'WEEKLY_MONITORING','COMPLETED',$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17::timestamp,$17::timestamp)`,
        [svId, `Monitoring Minggu ${w.num} - ${c.className}`, `Monitoring pemanfaatan LMS minggu ke-${w.num} untuk ${c.className}`,
         w.schedDate, w.schedDate, SUPERVISION_NOTES[wi], w.num, w.start, w.end, autoCheck, templateId, c.courseId, lpIds[t.grade], principalId, t.teacherId, AY_ID, w.schedDate]);

      // Responses
      const respValues = [
        { v: sc[0]===1?'Ada':'Tidak Ada', s: sc[0] }, { v: sc[1]===1?'Ada':'Tidak Ada', s: sc[1] },
        { v: sc[2]===1?'Ada':'Tidak Ada', s: sc[2] }, { v: String(sc[3]), s: sc[3] },
        { v: sc[4]===1?'Ada':'Tidak Ada', s: sc[4] }, { v: sc[5]===1?'Ya':'Tidak', s: sc[5] },
      ];
      for (let ri = 0; ri < indKeys.length; ri++) {
        await ds.query(`INSERT INTO supervision_responses (id,"indicatorId","responseValue","responseScore",notes,"supervisionId","createdAt","updatedAt") VALUES ($1,$2,$3,$4,NULL,$5,$6::timestamp,$6::timestamp)`,
          [uuidv4(), ind[indKeys[ri]], respValues[ri].v, respValues[ri].s, svId, w.schedDate]);
      }
      // Catatan khusus response (no score)
      await ds.query(`INSERT INTO supervision_responses (id,"indicatorId","responseValue","responseScore",notes,"supervisionId","createdAt","updatedAt") VALUES ($1,$2,$3,0,NULL,$4,$5::timestamp,$5::timestamp)`,
        [uuidv4(), ind.catatan, CATATAN_TEXTS[wi], svId, w.schedDate]);

      // Score
      const breakdown = JSON.stringify({ sections: [
        { sectionId: sec.admin, sectionName: 'Kelengkapan Administrasi', score: sc[0]+sc[1], maxScore: 2, percentage: Math.round(((sc[0]+sc[1])/2)*100) },
        { sectionId: sec.materi, sectionName: 'Materi Pembelajaran', score: sc[2]+sc[3], maxScore: 3, percentage: Math.round(((sc[2]+sc[3])/3)*100) },
        { sectionId: sec.asesmen, sectionName: 'Asesmen', score: sc[4]+sc[5], maxScore: 2, percentage: Math.round(((sc[4]+sc[5])/2)*100) },
      ]});
      await ds.query(`INSERT INTO supervision_scores (id,"supervisionId","totalScore","maxScore",percentage,category,"categoryColor",breakdown,"calculatedAt") VALUES ($1,$2,$3,7,$4,$5,$6,$7,$8::timestamp)`,
        [uuidv4(), svId, total, pct, cat.name, cat.color, breakdown, w.schedDate]);
    }
    console.log(`  ✅ 9 supervisions for ${t.fullName}`);
  }

  // ==== PHASE 10: Follow-ups ====
  console.log('\n📌 Phase 10: Creating Follow-ups...');
  const followUpData = [
    { title: 'Pendampingan Penggunaan LMS Sivara', type: 'MENTORING', priority: 'HIGH',
      desc: (n: string) => `Pendampingan individual untuk ${n} dalam menggunakan seluruh fitur LMS Sivara: upload materi, presensi digital, pemberian tugas online.`,
      action: 'Dilakukan sesi pendampingan 1-on-1 selama 2 jam. Guru diperkenalkan dengan semua fitur LMS dan diberikan panduan penggunaan.',
      result: 'Guru berhasil menguasai fitur dasar LMS: upload materi, presensi digital, dan navigasi dashboard. Tingkat kepercayaan diri guru meningkat.' },
    { title: 'Pelatihan Pembuatan Konten Digital', type: 'TRAINING', priority: 'MEDIUM',
      desc: (n: string) => `Pelatihan untuk ${n} dalam membuat dan mengunggah konten pembelajaran digital berkualitas dan interaktif ke platform LMS.`,
      action: 'Guru mengikuti workshop pembuatan konten digital selama 1 hari: pembuatan video pembelajaran, kurasi sumber belajar online, dan penggunaan YouTube.',
      result: 'Guru mampu membuat dan mengunggah materi berkualitas. Variasi konten meningkat dengan video dan link referensi.' },
    { title: 'Review Kualitas Asesmen Digital', type: 'IMPROVEMENT_PLAN', priority: 'MEDIUM',
      desc: (n: string) => `Review sistem asesmen dan tugas melalui LMS oleh ${n}. Memastikan tugas sesuai tujuan pembelajaran dan feedback konstruktif.`,
      action: 'Diskusi dan review bersama tentang jenis tugas, rubrik penilaian, dan cara memberikan feedback efektif melalui LMS.',
      result: 'Guru memberikan tugas lebih terstruktur dengan instruksi jelas. Feedback diberikan rutin dan konstruktif melalui platform.' },
  ];

  for (const t of TEACHERS) {
    const c = courseMap[`${t.grade}A`]; if (!c) continue;
    const svs: any[] = await ds.query(`SELECT id,"scheduledDate" FROM supervisions WHERE "teacherId"=$1 AND "courseId"=$2 ORDER BY "weekNumber" LIMIT 3`, [t.teacherId, c.courseId]);
    for (let fi = 0; fi < Math.min(svs.length, followUpData.length); fi++) {
      const sv = svs[fi]; const fu = followUpData[fi];
      const dueD = new Date(sv.scheduledDate); dueD.setDate(dueD.getDate() + 7);
      const compD = new Date(dueD); compD.setDate(compD.getDate() + 3);
      await ds.query(`INSERT INTO supervision_follow_ups (id,title,description,type,status,priority,"dueDate","completedDate","actionTaken",results,notes,"supervisionId","createdAt","updatedAt")
        VALUES ($1,$2,$3,$4,'COMPLETED',$5,$6,$7,$8,$9,$10,$11,$12::timestamp,$12::timestamp)`,
        [uuidv4(), fu.title, fu.desc(t.fullName), fu.type, fu.priority, fmt(dueD), fmt(compD), fu.action, fu.result,
         `Tindak lanjut berhasil dilaksanakan. ${t.fullName} menunjukkan peningkatan setelah intervensi.`, sv.id, sv.scheduledDate]);
    }
    console.log(`  ✅ 3 follow-ups for ${t.fullName}`);
  }

  // ==== SUMMARY ====
  const finalCounts = await ds.query(`SELECT
    (SELECT COUNT(*) FROM subjects) as subjects, (SELECT COUNT(*) FROM courses) as courses,
    (SELECT COUNT(*) FROM materials) as materials, (SELECT COUNT(*) FROM material_details) as mat_details,
    (SELECT COUNT(*) FROM assignments) as assignments, (SELECT COUNT(*) FROM assignment_submission) as submissions,
    (SELECT COUNT(*) FROM live_course_attendances) as attendances,
    (SELECT COUNT(*) FROM supervisions) as supervisions, (SELECT COUNT(*) FROM supervision_responses) as responses,
    (SELECT COUNT(*) FROM supervision_scores) as scores, (SELECT COUNT(*) FROM supervision_follow_ups) as followups,
    (SELECT COUNT(*) FROM lesson_plans) as lesson_plans`);
  const fc = finalCounts[0];

  console.log('\n\n🎉 =============================================');
  console.log('   PROTOTYPE DATA SEEDING COMPLETED!');
  console.log('===============================================\n');
  console.log('👤 AKUN KEPALA SEKOLAH (PRINCIPAL):');
  console.log(`   Email   : ${PRINCIPAL_DATA.email}`);
  console.log(`   Password: ${PRINCIPAL_DATA.password}`);
  console.log(`   Nama    : ${PRINCIPAL_DATA.fullName}\n`);
  console.log('📊 DATA SUMMARY:');
  console.log(`   📚 Subjects       : ${fc.subjects}`);
  console.log(`   📖 Courses        : ${fc.courses}`);
  console.log(`   📝 Materials      : ${fc.materials} (${fc.mat_details} details)`);
  console.log(`   📋 Assignments    : ${fc.assignments} (${fc.submissions} submissions)`);
  console.log(`   ✅ Attendance     : ${fc.attendances} records`);
  console.log(`   📊 Supervisions   : ${fc.supervisions} (${fc.responses} responses)`);
  console.log(`   📈 Scores         : ${fc.scores}`);
  console.log(`   🔄 Follow-ups     : ${fc.followups}`);
  console.log(`   🏫 Lesson Plans   : ${fc.lesson_plans}`);
  console.log('\n📅 Period: May 4 - Jul 3, 2026 (9 weeks)');
  console.log('📈 Supervision trend: Perlu Perbaikan → Sangat Baik');
  console.log('✅ All data demonstrates positive LMS impact!\n');

  await ds.destroy();
}

seed().catch(e => { console.error('❌ SEED ERROR:', e); process.exit(1); });

/**
 * SIVARA LMS - Comprehensive PJOK Supervision Seeder & Data Manipulation
 * Tenant: sivara_tenant_spensixkita
 * 
 * Period: February 2026 - May 2026 (Semester Genap 2025/2026)
 * Real PJOK SMP Kurikulum Merdeka context
 * Cloudflare R2 Upload + Local static fallback
 */
import { DataSource } from 'typeorm';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { config } from 'dotenv';
import { v4 as uuidv4 } from 'uuid';
import * as fs from 'fs';
import * as path from 'path';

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

// S3 / R2 Configuration
const accountId = process.env.R2_ACCOUNT_ID;
const accessKeyId = process.env.R2_ACCESS_KEY_ID;
const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
const bucketName = process.env.R2_BUCKET_NAME || 'local-sivara';

const s3Client = new S3Client({
  region: 'auto',
  endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: accessKeyId || '',
    secretAccessKey: secretAccessKey || '',
  },
  forcePathStyle: true,
});

const AY_ID = '4ad9ca34-30c9-4d84-951e-a945732b1c29';
const PRINCIPAL_ID = '968793a5-d3a1-4a2a-b1f7-54cc42a45a7b'; // I Made Suartana

const TEACHERS = [
  {
    teacherId: '2e01d242-d910-457e-8a0c-64369a1542ae',
    userId: 'a375b3d4-9e64-4ff6-9c0c-38eaa3568899',
    fullName: 'I Kadek Dodi Hendra Cipta',
    grade: 7,
    folderName: 'fotoMengajar I Kadek Dodi Hendra Cipta',
    prefix: 'dodi',
  },
  {
    teacherId: 'ba10be28-580f-46ed-9d1c-18e09ceb7f94',
    userId: '3ad02875-4532-4745-b601-ed263ff7ee4d',
    fullName: 'Ni Komang Yeni S.Pd',
    grade: 8,
    folderName: 'fotoMengajar Ni Komang Yeni S.Pd',
    prefix: 'yeni',
  },
  {
    teacherId: 'c85919c0-516b-4411-a0c7-7f09ba642ff2',
    userId: 'c5b10efc-f7d5-491c-9e74-8136aec614ef',
    fullName: 'I Nengah Dedy Setiawan, S.Pd',
    grade: 9,
    folderName: 'fotoMengajar I Nengah Dedy Setiawan, S.Pd',
    prefix: 'dedy',
  },
];

// 16 Weeks from Feb 2, 2026 to May 29, 2026
const WEEKS_DATA = [
  { num: 1, start: '2026-02-02', end: '2026-02-06', sched: '2026-02-04', topic: 'Orientasi Pembelajaran PJOK & Pengenalan Kebugaran Jasmani' },
  { num: 2, start: '2026-02-09', end: '2026-02-13', sched: '2026-02-11', topic: 'Praktik Kebugaran Jasmani - Latihan Sirkuit Pos 1-4' },
  { num: 3, start: '2026-02-16', end: '2026-02-20', sched: '2026-02-18', topic: 'Tes Kebugaran Jasmani Indonesia (TKJI) - Sesi Awal' },
  { num: 4, start: '2026-02-23', end: '2026-02-27', sched: '2026-02-25', topic: 'Evaluasi Data Kebugaran & Penyusunan Program Latihan' },
  { num: 5, start: '2026-03-02', end: '2026-03-06', sched: '2026-03-04', topic: 'Pengenalan Senam Lantai & Standar Keselamatan Matras' },
  { num: 6, start: '2026-03-09', end: '2026-03-13', sched: '2026-03-11', topic: 'Praktik Senam Lantai - Guling Depan & Guling Belakang' },
  { num: 7, start: '2026-03-16', end: '2026-03-20', sched: '2026-03-18', topic: 'Praktik Senam Lantai - Guling Lenting & Sikap Lilin' },
  { num: 8, start: '2026-03-23', end: '2026-03-27', sched: '2026-03-25', topic: 'Asesmen Keterampilan Rangkaian Gerak Senam Lantai' },
  { num: 9, start: '2026-03-30', end: '2026-04-03', sched: '2026-04-01', topic: 'Pengenalan Aktivitas Gerak Berirama / Bela Diri' },
  { num: 10, start: '2026-04-06', end: '2026-04-10', sched: '2026-04-08', topic: 'Praktik Senam Aerobik / Kuda-Kuda Dasar Pencak Silat' },
  { num: 11, start: '2026-04-13', end: '2026-04-17', sched: '2026-04-15', topic: 'Latihan Variasi Gerak Berirama / Jurus Tunggal' },
  { num: 12, start: '2026-04-20', end: '2026-04-24', sched: '2026-04-22', topic: 'Pengambilan Nilai Praktik Gerak Berirama / Bela Diri' },
  { num: 13, start: '2026-04-27', end: '2026-05-01', sched: '2026-04-29', topic: 'Aktivitas Permainan Bola Besar & Kerjasama Tim' },
  { num: 14, start: '2026-05-04', end: '2026-05-08', sched: '2026-05-06', topic: 'Praktik Taktik & Sportivitas Permainan Lapangan' },
  { num: 15, start: '2026-05-11', end: '2026-05-15', sched: '2026-05-13', topic: 'Review Komprehensif & Pengumpulan Portofolio PJOK' },
  { num: 16, start: '2026-05-18', end: '2026-05-22', sched: '2026-05-20', topic: 'Asesmen Akhir Semester & Refleksi Pembelajaran Olahraga' },
];

// Supervision realistic score progressions (rpp, presensi, materi, kesesuaian(0-2), tugas, feedback) -> max score 7
// Shows realistic improvement progression from Week 1 to 16
const SCORES_16: Record<number, number[][]> = {
  7: [
    [1,0,1,1,0,0], [1,1,1,1,0,0], [1,1,1,1,1,0], [1,1,1,2,1,0], // Feb (57% -> 85%)
    [1,1,1,2,1,0], [1,1,1,2,1,1], [1,1,1,2,1,1], [1,1,1,2,1,1], // Mar (85% -> 100%)
    [1,1,1,2,1,1], [1,1,1,2,1,1], [1,1,1,2,1,1], [1,1,1,2,1,1], // Apr (100%)
    [1,1,1,2,1,1], [1,1,1,2,1,1], [1,1,1,2,1,1], [1,1,1,2,1,1], // May (100%)
  ],
  8: [
    [1,1,1,1,0,0], [1,1,1,1,1,0], [1,1,1,1,1,0], [1,1,1,2,1,0], // Feb (71% -> 85%)
    [1,1,1,2,1,0], [1,1,1,2,1,1], [1,1,1,2,1,1], [1,1,1,2,1,1], // Mar (85% -> 100%)
    [1,1,1,2,1,1], [1,1,1,2,1,1], [1,1,1,2,1,1], [1,1,1,2,1,1], // Apr (100%)
    [1,1,1,2,1,1], [1,1,1,2,1,1], [1,1,1,2,1,1], [1,1,1,2,1,1], // May (100%)
  ],
  9: [
    [1,1,1,1,0,0], [1,1,1,1,0,0], [1,1,1,1,1,0], [1,1,1,2,1,0], // Feb (71% -> 85%)
    [1,1,1,2,1,0], [1,1,1,2,1,1], [1,1,1,2,1,1], [1,1,1,2,1,1], // Mar (85% -> 100%)
    [1,1,1,2,1,1], [1,1,1,2,1,1], [1,1,1,2,1,1], [1,1,1,2,1,1], // Apr (100%)
    [1,1,1,2,1,1], [1,1,1,2,1,1], [1,1,1,2,1,1], [1,1,1,2,1,1], // May (100%)
  ],
};

const SUPERVISION_NOTES_PJOK = [
  'Awal semester genap: Guru telah mengunggah Modul Ajar PJOK. Presensi digital mulai diaktifkan. Materi pengenalan kebugaran jasmani disampaikan secara terstruktur. Tugas praktik belum diberikan di minggu pertama.',
  'Pemanfaatan LMS menunjukkan peningkatan. Presensi siswa tercatat lengkap saat sesi teori dan praktik lapangan. Materi video latihan sirkuit telah dibagikan melalui platform.',
  'Pelaksanaan tes TKJI awal terdokumentasi dengan baik. Guru mencatat kehadiran dan hasil tes siswa di platform. Siswa mulai mengunggah dokumentasi tugas kebugaran.',
  'Analisis data kebugaran siswa dibahas di kelas. Guru memberikan umpan balik terhadap hasil tes awal. Pembelajaran lapangan berlangsung aktif dan aman.',
  'Pengenalan materi senam lantai berjalan baik. Guru memberikan materi video panduan keselamatan dan pemanasan khusus sebelum praktik matras.',
  'Praktik guling depan dan belakang terlaksana dengan baik. Guru memandu teknik awalan, putaran, dan pendaratan. Presensi dan materi terintegrasi rapi di LMS.',
  'Peningkatan teknik siswa pada guling lenting terlihat jelas. Guru memberikan pendampingan intensif bagi siswa yang membutuhkan bantuan. Dokumentasi foto pembelajaran diunggah.',
  'Asesmen keterampilan senam lantai berlangsung tertib. Rubrik penilaian keterampilan digunakan secara konsisten. Siswa mendapatkan feedback terperinci melalui LMS.',
  'Transisi ke materi gerak berirama dan bela diri berjalan mulus. Modul ajar dan referensi video tutorial tersedia lengkap di sistem.',
  'Praktik gerakan dasar di lapangan berjalan sangat antusias. Presensi siswa 100% tercatat. Guru aktif memberikan koreksi gerak secara langsung dan melalui catatan sistem.',
  'Latihan rangkaian gerak kelompok berlangsung kreatif. Siswa menunjukkan kerjasama dan disiplin yang tinggi. Materi pendukung diakses siswa secara mandiri.',
  'Pengambilan nilai keterampilan berjalan objektif sesuai rubrik Kurikulum Merdeka. Seluruh administrasi penilaian terdokumentasi lengkap di LMS.',
  'Aktivitas permainan bola besar di lapangan terlaksana dengan protokol keselamatan yang baik. Siswa antusias mempraktikkan teknik dasar dan kerjasama tim.',
  'Pembelajaran taktik dan sportivitas lapangan berjalan efektif. Guru memfasilitasi refleksi nilai-nilai karakter dan sportivitas pasca bermain.',
  'Review menyeluruh terhadap capaian pembelajaran semester genap. Portofolio kebugaran dan keterampilan siswa terkumpul lengkap di LMS.',
  'Sangat memuaskan! Guru berhasil mengintegrasikan pembelajaran praktik lapangan dengan administrasi digital LMS secara sempurna sepanjang semester genap. Sangat direkomendasikan menjadi role model bagi guru lain.',
];

const CATATAN_AUDITOR = [
  'Perlu membiasakan pemberian feedback langsung pada tugas digital siswa.',
  'Presensi digital sudah konsisten, tingkatkan variasi video tutorial.',
  'Dokumentasi tes TKJI sangat rapi, pertahankan konsistensi.',
  'Analisis kebugaran siswa sudah sesuai prinsip FITT.',
  'Prosedur keselamatan senam lantai sangat diperhatikan, sangat baik.',
  'Teknik pendampingan praktik lapangan sangat aman dan efektif.',
  'Kemajuan teknik gerak siswa terpantau jelas di catatan perkembangan.',
  'Penilaian rubrik sangat objektif dan transparan bagi siswa.',
  'Materi pembelajaran digital interaktif dan mudah dipahami siswa.',
  'Koreksi gerak di lapangan sangat komunikatif dan membangun.',
  'Kreativitas koreografi siswa binaan guru patut diapresiasi.',
  'Pencatatan nilai keterampilan sangat rapi dan lengkap.',
  'Manajemen waktu praktik lapangan dan keselamatan sangat optimal.',
  'Penanaman nilai sportivitas dan kerjasama tim sangat kuat.',
  'Dokumentasi portofolio siswa lengkap dan terstruktur rapi.',
  'Kinerja pengajaran dan pemanfaatan LMS luar biasa (Excellence).',
];

function getCategory(pct: number) {
  if (pct >= 90) return { name: 'Sangat Baik', color: '#10b981' };
  if (pct >= 75) return { name: 'Baik', color: '#3b82f6' };
  if (pct >= 60) return { name: 'Cukup', color: '#f59e0b' };
  return { name: 'Perlu Perbaikan', color: '#ef4444' };
}

async function uploadToR2AndLocal(
  sourceFilePath: string,
  r2Key: string,
  localRelPath: string,
  contentType: string
) {
  const fileBuffer = fs.readFileSync(sourceFilePath);

  // 1. Upload to Cloudflare R2
  try {
    await s3Client.send(new PutObjectCommand({
      Bucket: bucketName,
      Key: r2Key,
      Body: fileBuffer,
      ContentType: contentType,
    }));
    console.log(`    ☁️ Uploaded to R2: ${r2Key}`);
  } catch (err: any) {
    console.warn(`    ⚠️ R2 Upload warning for ${r2Key}: ${err.message}`);
  }

  // 2. Save to local backend uploads directory for instant dev serving
  const localFullPath = path.join('c:\\project_adit\\sivara-lms\\sevira-backend', localRelPath);
  const dir = path.dirname(localFullPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(localFullPath, fileBuffer);
  console.log(`    💾 Saved locally: ${localRelPath}`);
}

async function main() {
  console.log('🚀 Starting PJOK Supervision Data Seeder (Feb 2026 - May 2026)...');
  await ds.initialize();
  console.log('✅ Connected to Postgres (sivara_tenant_spensixkita)\n');

  const baseDataDir = 'c:\\project_adit\\sivara-lms\\manipulasi_data';
  const moduleAjarDir = path.join(baseDataDir, 'module_ajar');

  // =========================================================================
  // STEP 1: UPLOAD ALL MODUL AJAR DOCX FILES TO R2 & LOCAL
  // =========================================================================
  console.log('📌 STEP 1: Processing Modul Ajar Documents...');
  const moduleFiles = fs.readdirSync(moduleAjarDir);
  for (const file of moduleFiles) {
    const filePath = path.join(moduleAjarDir, file);
    if (fs.statSync(filePath).isDirectory()) continue;

    const ext = path.extname(file).toLowerCase();
    const contentType = ext === '.docx' 
      ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      : ext === '.pdf' ? 'application/pdf' : 'image/jpeg';

    const safeName = file.replace(/[\s()]/g, '_');
    const r2Key = `spensixkita/lesson-plans/${safeName}`;
    const localRelPath = `uploads/lesson-plans/spensixkita/${safeName}`;

    await uploadToR2AndLocal(filePath, r2Key, localRelPath, contentType);
  }

  // =========================================================================
  // STEP 2: UPLOAD ALL TEACHING EVIDENCE PHOTOS TO R2 & LOCAL
  // =========================================================================
  console.log('\n📌 STEP 2: Processing Teaching Evidence Photos...');
  const teacherUploadedPhotos: Record<string, { r2Key: string; localUrl: string; fileName: string }[]> = {};

  for (const t of TEACHERS) {
    teacherUploadedPhotos[t.teacherId] = [];
    const tDir = path.join(baseDataDir, t.folderName);
    if (!fs.existsSync(tDir)) continue;

    const files = fs.readdirSync(tDir);
    let photoIdx = 1;
    for (const file of files) {
      const filePath = path.join(tDir, file);
      if (fs.statSync(filePath).isDirectory()) continue;

      const safeName = `${t.prefix}-foto-${photoIdx++}.jpg`;
      const r2Key = `spensixkita/evidence/2025-2026/${t.prefix}/${safeName}`;
      const localRelPath = `uploads/evidence/spensixkita/2025-2026/${t.prefix}/${safeName}`;

      await uploadToR2AndLocal(filePath, r2Key, localRelPath, 'image/jpeg');

      teacherUploadedPhotos[t.teacherId].push({
        r2Key,
        localUrl: `http://localhost:3001/${localRelPath}`,
        fileName: file,
      });
    }
  }

  // =========================================================================
  // STEP 3: CLEAN UP EXISTING SUPERVISION DATA OUTSIDE FEB-MAY 2026
  // =========================================================================
  console.log('\n📌 STEP 3: Cleaning Old Supervision Data...');
  await ds.query(`DELETE FROM teaching_evidence`);
  await ds.query(`DELETE FROM supervision_follow_ups`);
  await ds.query(`DELETE FROM supervision_scores`);
  await ds.query(`DELETE FROM supervision_responses`);
  await ds.query(`DELETE FROM supervisions`);
  console.log('  ✅ Cleaned old supervision tables');

  // =========================================================================
  // STEP 4: SETUP SUPERVISION TEMPLATES (Weekly & Formal)
  // =========================================================================
  console.log('\n📌 STEP 4: Setting up Supervision Templates...');

  // 1. Weekly Monitoring Template
  const indWeekly = {
    rpp: uuidv4(),
    presensi: uuidv4(),
    materi: uuidv4(),
    kesesuaian: uuidv4(),
    tugas: uuidv4(),
    feedback: uuidv4(),
    catatan: uuidv4(),
  };
  const secWeekly = {
    admin: uuidv4(),
    materi: uuidv4(),
    asesmen: uuidv4(),
    catatan: uuidv4(),
  };
  const weeklyStructure = {
    sections: [
      {
        id: secWeekly.admin,
        name: 'Kelengkapan Administrasi',
        description: 'Kelengkapan dokumen RPP/Modul Ajar dan presensi siswa digital',
        orderIndex: 1,
        indicators: [
          { id: indWeekly.rpp, name: 'RPP/Modul Ajar PJOK', description: 'Modul Ajar PJOK Kurikulum Merdeka tersedia dan sesuai di LMS', scoringType: 'EXISTS', orderIndex: 1, isRequired: true },
          { id: indWeekly.presensi, name: 'Presensi Siswa', description: 'Presensi kehadiran siswa tercatat lengkap di platform LMS', scoringType: 'EXISTS', orderIndex: 2, isRequired: true },
        ],
      },
      {
        id: secWeekly.materi,
        name: 'Materi Pembelajaran Olahraga',
        description: 'Ketersediaan dan kesesuaian materi teori & video praktik lapangan',
        orderIndex: 2,
        indicators: [
          { id: indWeekly.materi, name: 'Materi Minggu Ini', description: 'Materi pembelajaran PJOK minggu ini tersedia di LMS', scoringType: 'EXISTS', orderIndex: 1, isRequired: true },
          { id: indWeekly.kesesuaian, name: 'Kesesuaian Praktik Lapangan', description: 'Materi dan aktivitas sesuai dengan Modul Ajar dan standar keselamatan', scoringType: 'SCALE_0_2', orderIndex: 2, isRequired: true },
        ],
      },
      {
        id: secWeekly.asesmen,
        name: 'Asesmen & Keterampilan Praktik',
        description: 'Pelaksanaan asesmen keterampilan fisik dan umpan balik siswa',
        orderIndex: 3,
        indicators: [
          { id: indWeekly.tugas, name: 'Tugas/Asesmen Praktik', description: 'Tugas praktik mandiri/kelompok tersedia di LMS untuk minggu ini', scoringType: 'EXISTS', orderIndex: 1, isRequired: true },
          { id: indWeekly.feedback, name: 'Feedback Guru', description: 'Feedback konstruktif diberikan untuk tugas/video praktik siswa', scoringType: 'YES_NO', orderIndex: 2, isRequired: false },
        ],
      },
      {
        id: secWeekly.catatan,
        name: 'Catatan Observasi Auditor',
        description: 'Catatan pengamatan langsung kepala sekolah terhadap pelaksanaan PJOK',
        orderIndex: 4,
        indicators: [
          { id: indWeekly.catatan, name: 'Catatan Khusus Kepala Sekolah', description: 'Catatan evaluasi atau aspek yang perlu ditingkatkan', scoringType: 'CUSTOM_TEXT', orderIndex: 1, isRequired: false },
        ],
      },
    ],
  };
  const scoringRules = {
    rules: [
      { minPercentage: 90, maxPercentage: 100, categoryName: 'Sangat Baik', categoryColor: '#10b981', orderIndex: 1 },
      { minPercentage: 75, maxPercentage: 89, categoryName: 'Baik', categoryColor: '#3b82f6', orderIndex: 2 },
      { minPercentage: 60, maxPercentage: 74, categoryName: 'Cukup', categoryColor: '#f59e0b', orderIndex: 3 },
      { minPercentage: 0, maxPercentage: 59, categoryName: 'Perlu Perbaikan', categoryColor: '#ef4444', orderIndex: 4 },
    ],
  };

  let weeklyTemplateId = uuidv4();
  const existingWT = await ds.query(`SELECT id FROM supervision_templates WHERE type='WEEKLY_MONITORING' LIMIT 1`);
  if (existingWT.length > 0) {
    weeklyTemplateId = existingWT[0].id;
    await ds.query(`UPDATE supervision_templates SET name='Monitoring Mingguan PJOK', structure=$1, "scoringRules"=$2, "evidenceRequired"=false WHERE id=$3`,
      [JSON.stringify(weeklyStructure), JSON.stringify(scoringRules), weeklyTemplateId]);
  } else {
    await ds.query(`INSERT INTO supervision_templates (id,name,description,type,structure,"scoringRules","isActive","evidenceRequired","createdBy","academicYearId","createdAt","updatedAt")
      VALUES ($1,'Monitoring Mingguan PJOK','Template pemantauan rutin pembelajaran PJOK mingguan','WEEKLY_MONITORING',$2,$3,true,false,$4,$5,NOW(),NOW())`,
      [weeklyTemplateId, JSON.stringify(weeklyStructure), JSON.stringify(scoringRules), PRINCIPAL_ID, AY_ID]);
  }
  console.log(`  ✅ Weekly Monitoring Template: ${weeklyTemplateId}`);

  // 2. Formal Supervision Template (with evidence required)
  const indFormal = {
    rpp_lengkap: uuidv4(),
    tujuan_cp: uuidv4(),
    materi_sesuai: uuidv4(),
    metode_variatif: uuidv4(),
    pemanasan: uuidv4(),
    penguasaan_teknik: uuidv4(),
    keselamatan_lapangan: uuidv4(),
    keaktifan_siswa: uuidv4(),
    asesmen_kinerja: uuidv4(),
    rubrik_penilaian: uuidv4(),
    pendinginan_refleksi: uuidv4(),
  };
  const secFormal = {
    perencanaan: uuidv4(),
    pelaksanaan: uuidv4(),
    penilaian: uuidv4(),
    refleksi: uuidv4(),
  };
  const formalStructure = {
    sections: [
      {
        id: secFormal.perencanaan,
        name: 'Perencanaan Pembelajaran PJOK',
        description: 'Kelengkapan Modul Ajar, kesesuaian ATP, dan kesiapan sarana prasarana',
        orderIndex: 1,
        indicators: [
          { id: indFormal.rpp_lengkap, name: 'Kelengkapan Modul Ajar PJOK', description: 'Modul Ajar memuat identitas, profil pelajar Pancasila, dan langkah pembelajaran lengkap', scoringType: 'SCALE_0_2', orderIndex: 1, isRequired: true },
          { id: indFormal.tujuan_cp, name: 'Kejelasan Tujuan Pembelajaran', description: 'Tujuan pembelajaran terukur dan sesuai Capaian Pembelajaran (CP) fase D', scoringType: 'SCALE_0_2', orderIndex: 2, isRequired: true },
          { id: indFormal.materi_sesuai, name: 'Kesesuaian Materi & Sarana', description: 'Materi sesuai karakteristik siswa dan ketersediaan sarana olahraga sekolah', scoringType: 'SCALE_0_2', orderIndex: 3, isRequired: true },
          { id: indFormal.metode_variatif, name: 'Metode Pembelajaran Praktik', description: 'Metode bervariasi: demonstrasi gerak, sirkuit training, dan eksplorasi gerak', scoringType: 'SCALE_0_2', orderIndex: 4, isRequired: true },
        ],
      },
      {
        id: secFormal.pelaksanaan,
        name: 'Pelaksanaan Pembelajaran di Lapangan',
        description: 'Kualitas pengajaran, demonstrasi teknik gerak, dan manajemen keselamatan',
        orderIndex: 2,
        indicators: [
          { id: indFormal.pemanasan, name: 'Kegiatan Pembuka & Pemanasan', description: 'Apersepsi dan pemanasan terstruktur (statis & dinamis) dilakukan dengan disiplin', scoringType: 'SCALE_0_2', orderIndex: 1, isRequired: true },
          { id: indFormal.penguasaan_teknik, name: 'Penguasaan Materi & Teknik Gerak', description: 'Guru mendemonstrasikan teknik gerak olahraga dengan benar, jelas, dan percaya diri', scoringType: 'SCALE_0_2', orderIndex: 2, isRequired: true },
          { id: indFormal.keselamatan_lapangan, name: 'Manajemen Keselamatan Lapangan', description: 'Guru mengantisipasi risiko cedera, memeriksa alat, dan menerapkan SOP keselamatan', scoringType: 'SCALE_0_2', orderIndex: 3, isRequired: true },
          { id: indFormal.keaktifan_siswa, name: 'Keterlibatan & Sportivitas Siswa', description: 'Seluruh siswa terlibat aktif bergerak, menjunjung tinggi sportivitas dan kerjasama', scoringType: 'SCALE_0_2', orderIndex: 4, isRequired: true },
        ],
      },
      {
        id: secFormal.penilaian,
        name: 'Penilaian Keterampilan & Asesmen',
        description: 'Pelaksanaan asesmen kinerja praktik dan pencatatan hasil',
        orderIndex: 3,
        indicators: [
          { id: indFormal.asesmen_kinerja, name: 'Pelaksanaan Asesmen Kinerja', description: 'Asesmen keterampilan praktik gerak dilakukan secara objektif di lapangan', scoringType: 'SCALE_0_2', orderIndex: 1, isRequired: true },
          { id: indFormal.rubrik_penilaian, name: 'Rubrik Penilaian Terstandar', description: 'Rubrik penilaian proses dan hasil keterampilan gerak digunakan secara konsisten', scoringType: 'SCALE_0_2', orderIndex: 2, isRequired: true },
        ],
      },
      {
        id: secFormal.refleksi,
        name: 'Penutup & Refleksi Pembelajaran',
        description: 'Pendinginan, refleksi umpan balik, dan tindak lanjut',
        orderIndex: 4,
        indicators: [
          { id: indFormal.pendinginan_refleksi, name: 'Pendinginan & Refleksi Bersama', description: 'Pendinginan teratur, refleksi pembelajaran, dan penyampaian RTL berlangsung baik', scoringType: 'SCALE_0_2', orderIndex: 1, isRequired: true },
        ],
      },
    ],
  };

  let formalTemplateId = uuidv4();
  const existingFT = await ds.query(`SELECT id FROM supervision_templates WHERE type='FORMAL_SUPERVISION' LIMIT 1`);
  if (existingFT.length > 0) {
    formalTemplateId = existingFT[0].id;
    await ds.query(`UPDATE supervision_templates SET name='Supervisi Formal Pembelajaran PJOK', structure=$1, "scoringRules"=$2, "evidenceRequired"=true WHERE id=$3`,
      [JSON.stringify(formalStructure), JSON.stringify(scoringRules), formalTemplateId]);
  } else {
    await ds.query(`INSERT INTO supervision_templates (id,name,description,type,structure,"scoringRules","isActive","evidenceRequired","createdBy","academicYearId","createdAt","updatedAt")
      VALUES ($1,'Supervisi Formal Pembelajaran PJOK','Template observasi klinis dan formal kegiatan pembelajaran praktik olahraga','FORMAL_SUPERVISION',$2,$3,true,true,$4,$5,NOW(),NOW())`,
      [formalTemplateId, JSON.stringify(formalStructure), JSON.stringify(scoringRules), PRINCIPAL_ID, AY_ID]);
  }
  console.log(`  ✅ Formal Supervision Template: ${formalTemplateId}`);

  // =========================================================================
  // STEP 5: SETUP LESSON PLANS (RPP / Modul Ajar) FOR THE 3 TEACHERS
  // =========================================================================
  console.log('\n📌 STEP 5: Setting up Lesson Plans (Modul Ajar)...');
  await ds.query(`ALTER TABLE lesson_plans ALTER COLUMN "mimeType" TYPE character varying(255)`);
  await ds.query(`DELETE FROM lesson_plans`);

  const lpMap: Record<number, string> = {};
  const lpConfigs = [
    {
      grade: 7,
      teacherId: TEACHERS[0].teacherId,
      subjectCode: 'PJOK701',
      title: 'Modul Ajar PJOK Kelas 7 Semester Genap (Deep Learning Kurikulum Merdeka)',
      desc: 'Modul ajar lengkap PJOK Kelas VII SMP Semester Genap TA 2025/2026. Mencakup ATP, CP, KKTP, Prota, Promes, serta Modul Ajar: Kebugaran Jasmani, Senam Lantai, Gerak Berirama, dan Permainan Lapangan.',
      fileName: 'Modul_Ajar_1_PJOK_K-VII__Deep_Learning_.docx',
      fileSize: 171170,
    },
    {
      grade: 8,
      teacherId: TEACHERS[1].teacherId,
      subjectCode: 'PJOK801',
      title: 'Modul Ajar PJOK Kelas 8 Semester Genap (Deep Learning Kurikulum Merdeka)',
      desc: 'Modul ajar lengkap PJOK Kelas VIII SMP Semester Genap TA 2025/2026. Mencakup Kebugaran Jasmani Lanjutan (Prinsip FITT), Senam Lantai (Guling Lenting), Senam Aerobik, dan Pembelajaran Permainan Lapangan.',
      fileName: 'Modul_Ajar_5_PJOK_K-VII__Deep_Learning_.docx',
      fileSize: 170817,
    },
    {
      grade: 9,
      teacherId: TEACHERS[2].teacherId,
      subjectCode: 'PJOK901',
      title: 'Modul Ajar PJOK Kelas 9 Semester Genap (Deep Learning Kurikulum Merdeka)',
      desc: 'Modul ajar lengkap PJOK Kelas IX SMP Semester Genap TA 2025/2026. Mencakup Program Latihan Kebugaran Pribadi, Tes TKJI, Senam Lantai Tingkat Lanjut (Meroda & Kayang), dan Bela Diri Pencak Silat.',
      fileName: 'Modul_Ajar_8.1_PJOK_K-VII__Deep_Learning_.docx',
      fileSize: 161289,
    },
  ];

  for (const cfg of lpConfigs) {
    const subj = await ds.query(`SELECT id FROM subjects WHERE code=$1`, [cfg.subjectCode]);
    if (subj.length === 0) continue;
    const subjectId = subj[0].id;

    const lpId = uuidv4();
    const filePath = `/uploads/lesson-plans/spensixkita/${cfg.fileName}`;
    await ds.query(`INSERT INTO lesson_plans (id,"teacherId","subjectId","academicYearId",title,description,"filePath","fileName","fileSize","mimeType","createdAt","updatedAt")
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'application/vnd.openxmlformats-officedocument.wordprocessingml.document','2026-01-28'::timestamp,'2026-01-28'::timestamp)`,
      [lpId, cfg.teacherId, subjectId, AY_ID, cfg.title, cfg.desc, filePath, cfg.fileName, cfg.fileSize]);
    
    lpMap[cfg.grade] = lpId;
    console.log(`  ✅ Lesson Plan Kelas ${cfg.grade} created: ${lpId}`);
  }

  // Get Courses for A classes
  const course7A = (await ds.query(`SELECT id FROM courses WHERE name LIKE '%7A%' LIMIT 1`))[0]?.id;
  const course8A = (await ds.query(`SELECT id FROM courses WHERE name LIKE '%8A%' LIMIT 1`))[0]?.id;
  const course9A = (await ds.query(`SELECT id FROM courses WHERE name LIKE '%9A%' LIMIT 1`))[0]?.id;
  const courseMap: Record<number, string> = { 7: course7A, 8: course8A, 9: course9A };

  // =========================================================================
  // STEP 6: INJECT 16 WEEKS OF WEEKLY MONITORING (Feb - May 2026)
  // =========================================================================
  console.log('\n📌 STEP 6: Injecting 16 Weeks of Weekly Monitoring (Feb - May 2026)...');
  const indKeys = ['rpp', 'presensi', 'materi', 'kesesuaian', 'tugas', 'feedback'] as const;

  for (const t of TEACHERS) {
    const cId = courseMap[t.grade];
    const scoresProg = SCORES_16[t.grade];

    for (let wi = 0; wi < WEEKS_DATA.length; wi++) {
      const w = WEEKS_DATA[wi];
      const sc = scoresProg[wi];
      const total = sc.reduce((a, b) => a + b, 0);
      const pct = Math.round((total / 7) * 10000) / 100;
      const cat = getCategory(pct);
      const svId = uuidv4();

      const autoCheck = JSON.stringify({
        has_rpp: true,
        has_material: sc[2] === 1,
        has_attendance: sc[1] === 1,
        has_assignment: sc[4] === 1,
        material_count: Math.min(Math.ceil((wi + 1) / 3), 3),
        attendance_percentage: sc[1] === 1 ? (88 + (wi % 10)) : 0,
        assignment_count: sc[4] === 1 ? Math.min(Math.ceil((wi + 1) / 4), 2) : 0,
      });

      const title = `Monitoring Minggu ${w.num} - PJOK Kelas ${t.grade}A (${w.topic})`;
      const desc = `Monitoring pemanfaatan LMS dan administrasi pembelajaran PJOK minggu ke-${w.num} untuk Kelas ${t.grade}A. Fokus: ${w.topic}.`;

      await ds.query(`INSERT INTO supervisions (id,title,description,type,status,"scheduledDate","completedDate",notes,"weekNumber","weekStartDate","weekEndDate","autoCheckData","templateId","courseId","lessonPlanId","principalId","teacherId","academicYearId","createdAt","updatedAt")
        VALUES ($1,$2,$3,'WEEKLY_MONITORING','COMPLETED',$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17::timestamp,$17::timestamp)`,
        [svId, title, desc, w.sched, w.sched, SUPERVISION_NOTES_PJOK[wi], w.num, w.start, w.end, autoCheck, weeklyTemplateId, cId, lpMap[t.grade], PRINCIPAL_ID, t.teacherId, AY_ID, w.sched]);

      // Responses
      const respValues = [
        { v: sc[0] === 1 ? 'Ada' : 'Tidak Ada', s: sc[0] },
        { v: sc[1] === 1 ? 'Ada' : 'Tidak Ada', s: sc[1] },
        { v: sc[2] === 1 ? 'Ada' : 'Tidak Ada', s: sc[2] },
        { v: String(sc[3]), s: sc[3] },
        { v: sc[4] === 1 ? 'Ada' : 'Tidak Ada', s: sc[4] },
        { v: sc[5] === 1 ? 'Ya' : 'Tidak', s: sc[5] },
      ];
      for (let ri = 0; ri < indKeys.length; ri++) {
        await ds.query(`INSERT INTO supervision_responses (id,"indicatorId","responseValue","responseScore",notes,"supervisionId","createdAt","updatedAt")
          VALUES ($1,$2,$3,$4,NULL,$5,$6::timestamp,$6::timestamp)`,
          [uuidv4(), indWeekly[indKeys[ri]], respValues[ri].v, respValues[ri].s, svId, w.sched]);
      }
      // Catatan khusus
      await ds.query(`INSERT INTO supervision_responses (id,"indicatorId","responseValue","responseScore",notes,"supervisionId","createdAt","updatedAt")
        VALUES ($1,$2,$3,0,NULL,$4,$5::timestamp,$5::timestamp)`,
        [uuidv4(), indWeekly.catatan, CATATAN_AUDITOR[wi], svId, w.sched]);

      // Scores
      const breakdown = JSON.stringify({
        sections: [
          { sectionId: secWeekly.admin, sectionName: 'Kelengkapan Administrasi', score: sc[0] + sc[1], maxScore: 2, percentage: Math.round(((sc[0] + sc[1]) / 2) * 100) },
          { sectionId: secWeekly.materi, sectionName: 'Materi Pembelajaran Olahraga', score: sc[2] + sc[3], maxScore: 3, percentage: Math.round(((sc[2] + sc[3]) / 3) * 100) },
          { sectionId: secWeekly.asesmen, sectionName: 'Asesmen & Keterampilan Praktik', score: sc[4] + sc[5], maxScore: 2, percentage: Math.round(((sc[4] + sc[5]) / 2) * 100) },
        ],
      });
      await ds.query(`INSERT INTO supervision_scores (id,"supervisionId","totalScore","maxScore",percentage,category,"categoryColor",breakdown,"calculatedAt")
        VALUES ($1,$2,$3,7,$4,$5,$6,$7,$8::timestamp)`,
        [uuidv4(), svId, total, pct, cat.name, cat.color, breakdown, w.sched]);
    }
    console.log(`  ✅ 16 Weekly Monitorings created for ${t.fullName}`);
  }

  // =========================================================================
  // STEP 7: INJECT FORMAL SUPERVISIONS WITH EVIDENCE PHOTOS & VIDEOS
  // =========================================================================
  console.log('\n📌 STEP 7: Injecting Formal Supervisions with Teaching Evidence...');

  const formalSupervisionsConfig = [
    {
      grade: 7,
      teacherId: TEACHERS[0].teacherId,
      date: '2026-03-18', // Mid-March (Week 7)
      title: 'Supervisi Klinis Formal: Pembelajaran Senam Lantai Kelas 7',
      desc: 'Observasi formal langsung pembelajaran praktik senam lantai di lapangan. Evaluasi kesiapan Modul Ajar, demonstrasi teknik gerak guling lenting, dan manajemen keselamatan siswa.',
      notes: 'Guru menguasai teknik gerak dengan sangat baik. Pendampingan siswa saat melakukan guling di atas matras dilakukan secara cermat dengan memperhatikan standar keselamatan. Siswa sangat antusias dan disiplin.',
      scores: [2, 2, 2, 2,  2, 2, 2, 2,  2, 2,  2], // 11 indicators x 2 = 22 max
      photos: teacherUploadedPhotos[TEACHERS[0].teacherId] || [],
      video: {
        url: 'https://www.youtube.com/watch?v=xK7bJr2NqLm',
        vid: 'xK7bJr2NqLm',
        desc: 'Video Dokumentasi Praktik Kebugaran Jasmani & Senam Lantai Kelas VII SMP.',
      },
      photoDescriptions: [
        'Dokumentasi Pembelajaran Praktik Kebugaran Jasmani Kelas VII: Siswa melakukan pemanasan terstruktur dan latihan kebugaran jasmani di lapangan sekolah dengan bimbingan guru.',
        'Dokumentasi Pembelajaran Praktik Senam Lantai Kelas VII: Pendampingan guru dalam teknik pendaratan dan keselamatan matras saat siswa mempraktikkan gerakan senam lantai.',
      ],
    },
    {
      grade: 8,
      teacherId: TEACHERS[1].teacherId,
      date: '2026-04-15', // Mid-April (Week 11)
      title: 'Supervisi Klinis Formal: Pembelajaran Gerak Berirama Kelas 8',
      desc: 'Observasi formal pembelajaran senam aerobik dan gerak berirama. Evaluasi kesesuaian ATP, pembimbingan variasi ritme gerak, dan penilaian rubrik keterampilan kelompok.',
      notes: 'Pembelajaran gerak berirama berlangsung sangat dinamis dan terstruktur. Guru mampu memotivasi siswa putri dan putra untuk bergerak aktif mengikuti irama musik. Rubrik penilaian keterampilan diterapkan secara objektif.',
      scores: [2, 2, 2, 2,  2, 2, 2, 2,  2, 2,  2],
      photos: teacherUploadedPhotos[TEACHERS[1].teacherId] || [],
      video: {
        url: 'https://www.youtube.com/watch?v=kL6mN7oP8qR',
        vid: 'kL6mN7oP8qR',
        desc: 'Video Pembelajaran Senam Aerobik Low Impact dan Koreografi Siswa Kelas VIII.',
      },
      photoDescriptions: [
        'Dokumentasi Pembelajaran Gerak Berirama Kelas VIII: Guru memandu rangkaian senam aerobik dengan irama musik dan formasi kelompok siswa di lapangan.',
        'Dokumentasi Asesmen Keterampilan Senam Kelas VIII: Guru melakukan observasi langsung dan pengisian rubrik penilaian keterampilan gerak berirama siswa.',
      ],
    },
    {
      grade: 9,
      teacherId: TEACHERS[2].teacherId,
      date: '2026-04-22', // Late April (Week 12)
      title: 'Supervisi Klinis Formal: Pembelajaran Bela Diri Pencak Silat & Kebugaran Kelas 9',
      desc: 'Observasi klinis pembelajaran praktik pencak silat dan evaluasi kebugaran TKJI. Evaluasi demonstrasi teknik jurus tunggal, penanaman etika bela diri, dan pencatatan hasil penilaian digital.',
      notes: 'Sangat impresif! Guru menunjukkan keteladanan teknik bela diri yang prima serta penanaman karakter sportivitas yang kuat. Siswa menguasai jurus tunggal dengan teknik tenaga yang tepat dan penuh percaya diri.',
      scores: [2, 2, 2, 2,  2, 2, 2, 2,  2, 2,  2],
      photos: teacherUploadedPhotos[TEACHERS[2].teacherId] || [],
      video: {
        url: 'https://www.youtube.com/watch?v=aA1bB2cC3dD',
        vid: 'aA1bB2cC3dD',
        desc: 'Video Panduan Penyusunan Program Latihan Kebugaran Mandiri Berbasis TKJI Kelas IX.',
      },
      photoDescriptions: [
        'Dokumentasi Pengambilan Data Tes Kebugaran Jasmani Indonesia (TKJI) Kelas IX: Pengukuran waktu lari cepat 50 meter siswa di lintasan lapangan.',
        'Dokumentasi Pembelajaran Bela Diri Pencak Silat Kelas IX: Guru mendemonstrasikan teknik kuda-kuda dasar dan pukulan lurus di hadapan siswa.',
        'Dokumentasi Praktik Kelompok Pencak Silat: Siswa mempraktikkan kombinasi tangkisan dan elakan berpasangan dengan penerapan disiplin bela diri.',
        'Dokumentasi Pelaksanaan Tes Daya Tahan Otot Perut (Sit-up) TKJI: Pengawasan ketat teknik pelaksanaan dan pencatatan repetisi digital.',
        'Dokumentasi Evaluasi dan Pendinginan Pembelajaran Lapangan: Guru memberikan umpan balik langsung mengenai performa fisik dan sportivitas.',
        'Dokumentasi Asesmen Praktik Senam Lantai Lanjutan (Meroda): Siswa mempraktikkan gerakan meroda dengan tumpuan tangan yang stabil di lapangan.',
        'Dokumentasi Refleksi Akhir Pembelajaran PJOK: Diskusi bersama siswa mengenai pentingnya menjaga kebugaran jasmani dan gaya hidup sehat berkelanjutan.',
      ],
    },
  ];

  const formalIndKeys = [
    indFormal.rpp_lengkap, indFormal.tujuan_cp, indFormal.materi_sesuai, indFormal.metode_variatif,
    indFormal.pemanasan, indFormal.penguasaan_teknik, indFormal.keselamatan_lapangan, indFormal.keaktifan_siswa,
    indFormal.asesmen_kinerja, indFormal.rubrik_penilaian,
    indFormal.pendinginan_refleksi,
  ];

  for (const f of formalSupervisionsConfig) {
    const cId = courseMap[f.grade];
    const svId = uuidv4();
    const totalScore = f.scores.reduce((a, b) => a + b, 0);
    const maxScore = f.scores.length * 2; // 22
    const pct = Math.round((totalScore / maxScore) * 100);
    const cat = getCategory(pct);

    await ds.query(`INSERT INTO supervisions (id,title,description,type,status,"scheduledDate","completedDate",notes,"templateId","courseId","lessonPlanId","principalId","teacherId","academicYearId","createdAt","updatedAt")
      VALUES ($1,$2,$3,'FORMAL_SUPERVISION','COMPLETED',$4,$5,$6,$7,$8,$9,$10,$11,$12,$13::timestamp,$13::timestamp)`,
      [svId, f.title, f.desc, f.date, f.date, f.notes, formalTemplateId, cId, lpMap[f.grade], PRINCIPAL_ID, f.teacherId, AY_ID, f.date]);

    // Responses
    for (let i = 0; i < formalIndKeys.length; i++) {
      await ds.query(`INSERT INTO supervision_responses (id,"indicatorId","responseValue","responseScore",notes,"supervisionId","createdAt","updatedAt")
        VALUES ($1,$2,'2',2,'Memenuhi kriteria indikator dengan sangat baik',$3,$4::timestamp,$4::timestamp)`,
        [uuidv4(), formalIndKeys[i], svId, f.date]);
    }

    // Scores
    const breakdown = JSON.stringify({
      sections: [
        { sectionId: secFormal.perencanaan, sectionName: 'Perencanaan Pembelajaran PJOK', score: 8, maxScore: 8, percentage: 100 },
        { sectionId: secFormal.pelaksanaan, sectionName: 'Pelaksanaan Pembelajaran di Lapangan', score: 8, maxScore: 8, percentage: 100 },
        { sectionId: secFormal.penilaian, sectionName: 'Penilaian Keterampilan & Asesmen', score: 4, maxScore: 4, percentage: 100 },
        { sectionId: secFormal.refleksi, sectionName: 'Penutup & Refleksi Pembelajaran', score: 2, maxScore: 2, percentage: 100 },
      ],
    });
    await ds.query(`INSERT INTO supervision_scores (id,"supervisionId","totalScore","maxScore",percentage,category,"categoryColor",breakdown,"calculatedAt")
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::timestamp)`,
      [uuidv4(), svId, totalScore, maxScore, pct, cat.name, cat.color, breakdown, f.date]);

    // Teaching Evidence (Photos & Video)
    for (let pi = 0; pi < f.photos.length; pi++) {
      const photo = f.photos[pi];
      const desc = f.photoDescriptions[pi] || `Dokumentasi Bukti Praktik Pembelajaran PJOK Kelas ${f.grade} oleh ${TEACHERS.find(t=>t.grade===f.grade)?.fullName}.`;
      await ds.query(`INSERT INTO teaching_evidence (id,"supervisionId","evidenceType",url,"videoId",description,"createdAt","updatedAt")
        VALUES ($1,$2,'PHOTO',$3,NULL,$4,$5::timestamp,$5::timestamp)`,
        [uuidv4(), svId, photo.localUrl, desc, f.date]);
    }

    // Video evidence
    if (f.video) {
      await ds.query(`INSERT INTO teaching_evidence (id,"supervisionId","evidenceType",url,"videoId",description,"createdAt","updatedAt")
        VALUES ($1,$2,'VIDEO',$3,$4,$5,$6::timestamp,$6::timestamp)`,
        [uuidv4(), svId, f.video.url, f.video.vid, f.video.desc, f.date]);
    }

    console.log(`  ✅ Formal Supervision for Kelas ${f.grade} created with ${f.photos.length} photos + 1 video!`);
  }

  // =========================================================================
  // STEP 8: INJECT SUPERVISION FOLLOW-UPS (Tindak Lanjut)
  // =========================================================================
  console.log('\n📌 STEP 8: Injecting Supervision Follow-Ups...');
  const followUpTemplates = [
    {
      title: 'Penyusunan Video Pembelajaran & Portofolio Digital PJOK',
      type: 'TRAINING',
      priority: 'MEDIUM',
      desc: 'Pelatihan pembuatan konten video panduan teknik gerak olahraga untuk diunggah ke platform LMS sebagai referensi mandiri siswa.',
      action: 'Guru mengikuti sesi workshop pembuatan video instruksional olahraga selama 1 hari dan mengunggah video panduan latihan sirkuit ke LMS.',
      result: 'Guru berhasil memproduksi dan mengunggah 3 video pembelajaran PJOK berkualitas tinggi ke LMS. Siswa dapat mempraktikkan gerakan secara mandiri di rumah.',
      due: '2026-03-05',
      comp: '2026-03-08',
    },
    {
      title: 'Optimalisasi Rubrik Asesmen Keterampilan Kurikulum Merdeka',
      type: 'MENTORING',
      priority: 'HIGH',
      desc: 'Pendampingan klinis 1-on-1 bersama Kepala Sekolah dalam menyusun rubrik asesmen autentik untuk keterampilan praktik senam lantai dan atletik.',
      action: 'Dilakukan sesi diskusi evaluasi instrumen penilaian praktik dan format rubrik analitik berbasis Capaian Pembelajaran (CP).',
      result: 'Instrumen penilaian praktik menjadi lebih terstandar, transparan, dan terintegrasi dengan rapor perkembangan siswa di LMS.',
      due: '2026-04-02',
      comp: '2026-04-05',
    },
    {
      title: 'Optimalisasi Sarana Matras & SOP Keselamatan Senam Lantai',
      type: 'DOCUMENTATION',
      priority: 'MEDIUM',
      desc: 'Penyusunan dokumen SOP keselamatan lapangan, prosedur penggunaan matras senam, dan kelengkapan medis darurat UKS.',
      action: 'Guru menyusun panduan keselamatan pembelajaran senam lantai dan melakukan inventarisasi sarana matras.',
      result: 'Dokumen SOP keselamatan telah disahkan dan diterapkan dalam seluruh sesi praktik senam lantai. Pembelajaran menjadi jauh lebih aman.',
      due: '2026-04-20',
      comp: '2026-04-25',
    },
  ];

  for (const t of TEACHERS) {
    const svs = await ds.query(`SELECT id,"scheduledDate" FROM supervisions WHERE "teacherId"=$1 ORDER BY "scheduledDate" ASC LIMIT 3`, [t.teacherId]);
    for (let fi = 0; fi < Math.min(svs.length, followUpTemplates.length); fi++) {
      const sv = svs[fi];
      const fu = followUpTemplates[fi];

      await ds.query(`INSERT INTO supervision_follow_ups (id,title,description,type,status,priority,"dueDate","completedDate","actionTaken",results,notes,"supervisionId","createdAt","updatedAt")
        VALUES ($1,$2,$3,$4,'COMPLETED',$5,$6,$7,$8,$9,$10,$11,$12::timestamp,$12::timestamp)`,
        [uuidv4(), fu.title, fu.desc, fu.type, fu.priority, fu.due, fu.comp, fu.action, fu.result,
         `Tindak lanjut telah diselesaikan dengan sangat baik oleh ${t.fullName}. Rekomendasi diterapkan secara konsisten dalam pembelajaran.`,
         sv.id, sv.scheduledDate]);
    }
  }
  console.log('  ✅ Follow-ups successfully created');

  // =========================================================================
  // STEP 9: UPDATE ATTENDANCE, MATERIALS & ASSIGNMENTS TO FEB - MAY 2026
  // =========================================================================
  console.log('\n📌 STEP 9: Updating Materials, Assignments & Attendance Dates to Feb-May 2026...');

  // Update Materials timestamps to Feb - May 2026
  const matDates = ['2026-02-02', '2026-03-02', '2026-04-06'];
  const mats = await ds.query(`SELECT id FROM materials ORDER BY created_at ASC`);
  for (let i = 0; i < mats.length; i++) {
    const d = matDates[i % matDates.length];
    await ds.query(`UPDATE materials SET created_at=$1::timestamp, updated_at=$1::timestamp WHERE id=$2`, [d, mats[i].id]);
    await ds.query(`UPDATE material_details SET created_at=$1::timestamp, updated_at=$1::timestamp WHERE material_id=$2`, [d, mats[i].id]);
  }

  // Update Assignments due dates to Feb - May 2026
  const assignDates = ['2026-02-20', '2026-03-20', '2026-04-24', '2026-05-15'];
  const assigns = await ds.query(`SELECT id FROM assignments ORDER BY "createdAt" ASC`);
  for (let i = 0; i < assigns.length; i++) {
    const d = assignDates[i % assignDates.length];
    await ds.query(`UPDATE assignments SET "dueDate"=$1, "createdAt"=$2::timestamp, "updatedAt"=$2::timestamp WHERE id=$3`, [d, `${d} 08:00:00`, assigns[i].id]);
    await ds.query(`UPDATE assignment_submission SET "submissionDate"=$1::timestamp, "createdAt"=$1::timestamp, "updatedAt"=$1::timestamp WHERE "assignmentId"=$2`, [`${d} 10:30:00`, assigns[i].id]);
  }

  // Generate / refresh Attendances for Feb 2 - May 29, 2026
  console.log('  Regenerating Attendance records for Feb 2 - May 29, 2026...');
  await ds.query(`DELETE FROM live_course_attendances`);

  const coursesAll: { id: string; class_id: string; schedule: string; teacher_id: string }[] = await ds.query(`
    SELECT c.id, c.class_id, c.schedule, c.teacher_id FROM courses c
  `);

  const dayMap: Record<string, number> = { 'Senin': 1, 'Selasa': 2, 'Rabu': 3, 'Kamis': 4, 'Jumat': 5 };

  let totalAtt = 0;
  let attIdx = 0;

  for (const c of coursesAll) {
    const dayName = c.schedule?.split(' ')[0] || 'Senin';
    const dayOfWeek = dayMap[dayName] || 1;
    const timeSlot = c.schedule?.split(' ')[1] || '07:30-09:00';
    const [startH, endH] = timeSlot.split('-');
    const [startHour, startMin] = (startH || '07:30').split(':');
    const [endHour, endMin] = (endH || '09:00').split(':');
    const sessionStartStr = `${startHour || '07'}:${startMin || '30'}:00`;
    const sessionEndStr = `${endHour || '09'}:${endMin || '00'}:00`;
    const markedMinStr = String(Math.min(Number(startMin || '30') + 5, 59)).padStart(2, '0');
    const markedTimeStr = `${startHour || '07'}:${markedMinStr}:00`;

    // Get all dates for this day of week between 2026-02-02 and 2026-05-29
    const dates: string[] = [];
    const cur = new Date('2026-02-02');
    const end = new Date('2026-05-29');
    while (cur.getDay() !== dayOfWeek) cur.setDate(cur.getDate() + 1);
    while (cur <= end) {
      dates.push(cur.toISOString().split('T')[0]);
      cur.setDate(cur.getDate() + 7);
    }

    const students: { student_id: string }[] = await ds.query(`
      SELECT student_id FROM class_enrollments WHERE class_id=$1 AND status='active'
    `, [c.class_id]);

    const vals: string[] = [];
    for (const dateStr of dates) {
      for (const stu of students) {
        const id = uuidv4();
        const m = ((attIdx++) * 2654435761) >>> 0;
        const r = m % 100;
        const status = r < 88 ? 'present' : r < 93 ? 'late' : r < 97 ? 'excused' : 'absent';
        const markedTime = `${dateStr} ${markedTimeStr}`;
        vals.push(`('${id}','${dateStr}','${dateStr} ${sessionStartStr}','${dateStr} ${sessionEndStr}','${status}',NULL,'${markedTime}','${c.teacher_id}','${c.id}','${stu.student_id}','${AY_ID}',NOW(),NOW())`);
      }
    }

    for (let i = 0; i < vals.length; i += 500) {
      await ds.query(`INSERT INTO live_course_attendances (id,session_date,session_start,session_end,status,notes,marked_at,marked_by,course_id,student_id,academic_year_id,created_at,updated_at)
        VALUES ${vals.slice(i, i + 500).join(',')} ON CONFLICT (course_id,student_id,session_date) DO NOTHING`);
    }
    totalAtt += vals.length;
  }
  console.log(`  ✅ Generated ${totalAtt} attendance records across Feb-May 2026`);

  // =========================================================================
  // SUMMARY REPORT
  // =========================================================================
  const summary = await ds.query(`SELECT
    (SELECT COUNT(*) FROM supervisions WHERE type='WEEKLY_MONITORING') as weekly_supervisions,
    (SELECT COUNT(*) FROM supervisions WHERE type='FORMAL_SUPERVISION') as formal_supervisions,
    (SELECT COUNT(*) FROM supervision_responses) as responses,
    (SELECT COUNT(*) FROM supervision_scores) as scores,
    (SELECT COUNT(*) FROM supervision_follow_ups) as followups,
    (SELECT COUNT(*) FROM teaching_evidence WHERE "evidenceType"='PHOTO') as photo_evidence,
    (SELECT COUNT(*) FROM teaching_evidence WHERE "evidenceType"='VIDEO') as video_evidence,
    (SELECT COUNT(*) FROM lesson_plans) as lesson_plans,
    (SELECT COUNT(*) FROM live_course_attendances) as attendances`);

  console.log('\n======================================================');
  console.log('🎉 PJOK SUPERVISION DATA INJECTION COMPLETE!');
  console.log('======================================================');
  console.log(summary[0]);
  console.log('======================================================\n');

  await ds.destroy();
}

main().catch(e => {
  console.error('❌ SEED ERROR:', e);
  process.exit(1);
});

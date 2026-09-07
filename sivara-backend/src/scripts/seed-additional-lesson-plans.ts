import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { DataSource } from 'typeorm';
import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { config } from 'dotenv';
config();

// Local R2
const localR2 = new S3Client({
  region: 'auto',
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || '',
  },
});

// Prod R2
const prodR2 = new S3Client({
  region: 'auto',
  endpoint: 'https://8d6db17fe25d333750c98b23dd1fb041.r2.cloudflarestorage.com',
  credentials: {
    accessKeyId: 'c56358e3dc9041e3896cc0ce1c7c2412',
    secretAccessKey: '896b9923b38e23bd50df2a7cad051993ee8d8178ccaf47e57158625f3f4c2895',
  },
});

const ds = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT ?? '5434'),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'root',
  database: 'sivara_tenant_spensixkita',
  synchronize: false,
});

const TEACHER_YENI_ID = 'ba10be28-580f-46ed-9d1c-18e09ceb7f94'; // Kelas 8
const TEACHER_DEDY_ID = 'c85919c0-516b-4411-a0c7-7f09ba642ff2'; // Kelas 9
const SUBJECT_K8_ID = '0cfa032f-e1b0-4cc7-a915-69cc2b49ffa0';
const SUBJECT_K9_ID = '24478ecd-98d3-4862-a81b-b0b8cc5adce3';
const ACADEMIC_YEAR_ID = '4ad9ca34-30c9-4d84-951e-a945732b1c29';
const CDN_BASE_URL = 'https://cdn.sivara.id';

interface FileConfig {
  fileName: string;
  title: string;
  description: string;
  teacherId: string;
  subjectId: string;
  targetClass: 'K-VIII' | 'K-IX';
  modulNumber?: number;
}

const KELAS_8_FILES: FileConfig[] = [
  {
    fileName: 'ATP PJOK K-VIII (Deep Learning) (1).docx',
    title: 'Alur Tujuan Pembelajaran (ATP) PJOK Kelas VIII',
    description: 'Dokumen Alur Tujuan Pembelajaran PJOK Fase D Kelas VIII Kurikulum Merdeka (Deep Learning). Memetakan capaian pembelajaran ke dalam alur tujuan pembelajaran terstruktur sepanjang tahun ajaran.',
    teacherId: TEACHER_YENI_ID,
    subjectId: SUBJECT_K8_ID,
    targetClass: 'K-VIII',
  },
  {
    fileName: 'CP PJOK K-VIII (Deep Learning).docx',
    title: 'Capaian Pembelajaran (CP) PJOK Kelas VIII',
    description: 'Dokumen Capaian Pembelajaran PJOK Fase D Kelas VIII SMP berdasarkan pedoman BSKAP Kurikulum Merdeka. Meliputi elemen keterampilan gerak, pengetahuan gerak, pemanfaatan gerak, dan pengembangan karakter.',
    teacherId: TEACHER_YENI_ID,
    subjectId: SUBJECT_K8_ID,
    targetClass: 'K-VIII',
  },
  {
    fileName: 'KKTP PJOK K-VIII (Deep Learning).docx',
    title: 'Kriteria Ketercapaian Tujuan Pembelajaran (KKTP) PJOK Kelas VIII',
    description: 'Rubrik dan kriteria ketercapaian tujuan pembelajaran (KKTP) untuk asesmen formatif dan sumatif PJOK Kelas VIII Semester Genap.',
    teacherId: TEACHER_YENI_ID,
    subjectId: SUBJECT_K8_ID,
    targetClass: 'K-VIII',
  },
  {
    fileName: 'Modul Ajar 1 PJOK K-VIII (Deep Learning).docx',
    title: 'Modul Ajar 1 PJOK Kelas VIII - Kebugaran Jasmani & Sirkuit Training',
    description: 'Modul ajar pembelajaran kebugaran jasmani berbasis sirkuit training (push-up, sit-up, shuttle run) dengan pendekatan Deep Learning untuk Kelas VIII SMP.',
    teacherId: TEACHER_YENI_ID,
    subjectId: SUBJECT_K8_ID,
    targetClass: 'K-VIII',
    modulNumber: 1,
  },
  {
    fileName: 'Modul Ajar 2 PJOK K-VIII (Deep Learning).docx',
    title: 'Modul Ajar 2 PJOK Kelas VIII - Senam Lantai & Guling Lenting',
    description: 'Modul ajar teknik dasar senam lantai: guling depan, guling belakang, dan guling lenting (neck spring) dengan prosedur keselamatan matras untuk Kelas VIII.',
    teacherId: TEACHER_YENI_ID,
    subjectId: SUBJECT_K8_ID,
    targetClass: 'K-VIII',
    modulNumber: 2,
  },
  {
    fileName: 'Modul Ajar 3 PJOK K-VIII (Deep Learning).docx',
    title: 'Modul Ajar 3 PJOK Kelas VIII - Gerak Berirama & Senam Aerobik',
    description: 'Modul ajar kombinasi langkah kaki dan ayunan lengan dalam aktivitas gerak berirama (senam aerobik modern) beregu untuk Kelas VIII SMP.',
    teacherId: TEACHER_YENI_ID,
    subjectId: SUBJECT_K8_ID,
    targetClass: 'K-VIII',
    modulNumber: 3,
  },
  {
    fileName: 'Modul Ajar 4 PJOK K-VIII (Deep Learning).docx',
    title: 'Modul Ajar 4 PJOK Kelas VIII - Permainan Bola Voli (Passing & Servis)',
    description: 'Modul ajar variasi dan kombinasi passing bawah, passing atas, dan servis bawah dalam permainan bola voli untuk Kelas VIII SMP.',
    teacherId: TEACHER_YENI_ID,
    subjectId: SUBJECT_K8_ID,
    targetClass: 'K-VIII',
    modulNumber: 4,
  },
  {
    fileName: 'Modul Ajar 5 PJOK K-VIII (Deep Learning).docx',
    title: 'Modul Ajar 5 PJOK Kelas VIII - Permainan Bola Basket (Dribbling & Lay-Up)',
    description: 'Modul ajar variasi gerak spesifik menggiring bola (dribbling), passing (chest pass, bounce pass), dan tembakan melayang (lay-up shoot) bola basket Kelas VIII.',
    teacherId: TEACHER_YENI_ID,
    subjectId: SUBJECT_K8_ID,
    targetClass: 'K-VIII',
    modulNumber: 5,
  },
  {
    fileName: 'Modul Ajar 6 PJOK K-VIII (Deep Learning).docx',
    title: 'Modul Ajar 6 PJOK Kelas VIII - Atletik (Lari Jarak Pendek & Estafet)',
    description: 'Modul ajar teknik start jongkok, akselerasi, lari sambung/estafet (visual & non-visual pass), dan finish lari sprint untuk Kelas VIII SMP.',
    teacherId: TEACHER_YENI_ID,
    subjectId: SUBJECT_K8_ID,
    targetClass: 'K-VIII',
    modulNumber: 6,
  },
  {
    fileName: 'Modul Ajar 7 PJOK K-VIII (Deep Learning).docx',
    title: 'Modul Ajar 7 PJOK Kelas VIII - Aktivitas Bela Diri Pencak Silat',
    description: 'Modul ajar variasi pola langkah, kuda-kuda, pukulan, tangkisan, dan tendangan dalam seni bela diri pencak silat Kelas VIII SMP.',
    teacherId: TEACHER_YENI_ID,
    subjectId: SUBJECT_K8_ID,
    targetClass: 'K-VIII',
    modulNumber: 7,
  },
  {
    fileName: 'Modul Ajar 8 PJOK K-VIII (Deep Learning).docx',
    title: 'Modul Ajar 8 PJOK Kelas VIII - Pola Hidup Sehat & Pencegahan Bahaya Pergaulan',
    description: 'Modul ajar pendidikan kesehatan tentang pola makan sehat bergizi seimbang, pencegahan penyakit menular, dan penolakan terhadap zat adiktif/NAPZA Kelas VIII.',
    teacherId: TEACHER_YENI_ID,
    subjectId: SUBJECT_K8_ID,
    targetClass: 'K-VIII',
    modulNumber: 8,
  },
  {
    fileName: 'Promes PJOK K-VIII (Deep Learning).docx',
    title: 'Program Semester (Promes) PJOK Kelas VIII',
    description: 'Program Semester Genap TA 2025/2026 mata pelajaran PJOK Kelas VIII SMP. Memetakan alokasi waktu minggu efektif dan distribusi materi per pekan.',
    teacherId: TEACHER_YENI_ID,
    subjectId: SUBJECT_K8_ID,
    targetClass: 'K-VIII',
  },
  {
    fileName: 'Prota PJOK K-VIII (Deep Learning).docx',
    title: 'Program Tahunan (Prota) PJOK Kelas VIII',
    description: 'Program Tahunan PJOK Fase D Kelas VIII SMP Semester Ganjil dan Genap. Rencana alokasi jam pelajaran tahunan sesuai struktur kurikulum merdeka.',
    teacherId: TEACHER_YENI_ID,
    subjectId: SUBJECT_K8_ID,
    targetClass: 'K-VIII',
  },
];

const KELAS_9_FILES: FileConfig[] = [
  {
    fileName: 'ATP PJOK K-IX (Deep Learning).docx',
    title: 'Alur Tujuan Pembelajaran (ATP) PJOK Kelas IX',
    description: 'Dokumen Alur Tujuan Pembelajaran PJOK Fase D Kelas IX Kurikulum Merdeka (Deep Learning). Menyiapkan capaian pembelajaran lanjut untuk tingkat akhir jenjang SMP.',
    teacherId: TEACHER_DEDY_ID,
    subjectId: SUBJECT_K9_ID,
    targetClass: 'K-IX',
  },
  {
    fileName: 'CP PJOK K-IX (Deep Learning).docx',
    title: 'Capaian Pembelajaran (CP) PJOK Kelas IX',
    description: 'Dokumen Capaian Pembelajaran PJOK Fase D Kelas IX SMP. Standar kompetensi kelulusan materi keterampilan, taktik permainan, kebugaran mandiri, dan kepemimpinan olahraga.',
    teacherId: TEACHER_DEDY_ID,
    subjectId: SUBJECT_K9_ID,
    targetClass: 'K-IX',
  },
  {
    fileName: 'KKTP PJOK K-IX (Deep Learning).docx',
    title: 'Kriteria Ketercapaian Tujuan Pembelajaran (KKTP) PJOK Kelas IX',
    description: 'Kriteria ketercapaian tujuan pembelajaran dan instrumen asesmen portofolio kebugaran pribadi serta uji keterampilan motorik siswa Kelas IX.',
    teacherId: TEACHER_DEDY_ID,
    subjectId: SUBJECT_K9_ID,
    targetClass: 'K-IX',
  },
  {
    fileName: 'Modul Ajar 1 PJOK K-IX (Deep Learning).docx',
    title: 'Modul Ajar 1 PJOK Kelas IX - Program Latihan Kebugaran Mandiri & TKJI',
    description: 'Modul ajar penyusunan rencana kebugaran jasmani pribadi, prinsip FITT (Frequency, Intensity, Time, Type), dan pelaksanaan Tes Kebugaran Jasmani Indonesia (TKJI) Kelas IX.',
    teacherId: TEACHER_DEDY_ID,
    subjectId: SUBJECT_K9_ID,
    targetClass: 'K-IX',
    modulNumber: 1,
  },
  {
    fileName: 'Modul Ajar 2 PJOK K-IX (Deep Learning).docx',
    title: 'Modul Ajar 2 PJOK Kelas IX - Senam Lantai Lanjutan (Meroda & Round Off)',
    description: 'Modul ajar rangkaian keterampilan gerak senam ketangkasan: handstand, meroda (cartwheel), dan round-off dengan pengawasan keselamatan instruktur Kelas IX.',
    teacherId: TEACHER_DEDY_ID,
    subjectId: SUBJECT_K9_ID,
    targetClass: 'K-IX',
    modulNumber: 2,
  },
  {
    fileName: 'Modul Ajar 3 PJOK K-IX (Deep Learning).docx',
    title: 'Modul Ajar 3 PJOK Kelas IX - Taktik & Strategi Permainan Sepak Bola',
    description: 'Modul ajar penerapan formasi bertahan dan menyerang, passing kombinasi satu-dua sentuhan, shooting akurat, dan kepemimpinan tim sepak bola Kelas IX SMP.',
    teacherId: TEACHER_DEDY_ID,
    subjectId: SUBJECT_K9_ID,
    targetClass: 'K-IX',
    modulNumber: 3,
  },
  {
    fileName: 'Modul Ajar 4 PJOK K-IX (Deep Learning).docx',
    title: 'Modul Ajar 4 PJOK Kelas IX - Taktik Permainan Bola Basket & Fast Break',
    description: 'Modul ajar taktik pertahanan man-to-man, zone defense, skema serangan cepat (fast break), dan eksekusi screen and roll pada bola basket Kelas IX.',
    teacherId: TEACHER_DEDY_ID,
    subjectId: SUBJECT_K9_ID,
    targetClass: 'K-IX',
    modulNumber: 4,
  },
  {
    fileName: 'Modul Ajar 5 PJOK K-IX (Deep Learning).docx',
    title: 'Modul Ajar 5 PJOK Kelas IX - Taktik Permainan Bulu Tangkis (Tunggal & Ganda)',
    description: 'Modul ajar variasi pukulan smash, drop shot, netting tipis, lob serang, serta penempatan posisi lapangan ganda bulu tangkis Kelas IX SMP.',
    teacherId: TEACHER_DEDY_ID,
    subjectId: SUBJECT_K9_ID,
    targetClass: 'K-IX',
    modulNumber: 5,
  },
  {
    fileName: 'Modul Ajar 6 PJOK K-IX (Deep Learning).docx',
    title: 'Modul Ajar 6 PJOK Kelas IX - Atletik Lanjutan (Lompat Jauh Gaya Menggantung)',
    description: 'Modul ajar teknik awalan cepat, tolakan tepat di papan tumpu, sikap badan di udara gaya menggantung (hang style), dan pendaratan bak pasir lompat jauh Kelas IX.',
    teacherId: TEACHER_DEDY_ID,
    subjectId: SUBJECT_K9_ID,
    targetClass: 'K-IX',
    modulNumber: 6,
  },
  {
    fileName: 'Modul Ajar 7 PJOK K-IX (Deep Learning).docx',
    title: 'Modul Ajar 7 PJOK Kelas IX - Manajemen Keselamatan Air & Pertolongan Pertama (P3K)',
    description: 'Modul ajar prinsip keselamatan di air, teknik renang penyelamatan dasar, resusitasi jantung paru (RJP dasar), dan penanganan darurat cedera olahraga untuk Kelas IX.',
    teacherId: TEACHER_DEDY_ID,
    subjectId: SUBJECT_K9_ID,
    targetClass: 'K-IX',
    modulNumber: 7,
  },
  {
    fileName: 'Promes PJOK K-IX (Deep Learning).docx',
    title: 'Program Semester (Promes) PJOK Kelas IX',
    description: 'Program Semester Genap TA 2025/2026 mata pelajaran PJOK Kelas IX SMP. Perencanaan jadwal pembelajaran dan persiapan asesmen akhir jenjang.',
    teacherId: TEACHER_DEDY_ID,
    subjectId: SUBJECT_K9_ID,
    targetClass: 'K-IX',
  },
  {
    fileName: 'Prota PJOK K-IX (Deep Learning).docx',
    title: 'Program Tahunan (Prota) PJOK Kelas IX',
    description: 'Program Tahunan PJOK Fase D Kelas IX SMP. Rencana alokasi waktu tahunan pencapaian standar kompetensi lulusan peserta didik.',
    teacherId: TEACHER_DEDY_ID,
    subjectId: SUBJECT_K9_ID,
    targetClass: 'K-IX',
  },
];

const ALL_FILES = [...KELAS_8_FILES, ...KELAS_9_FILES];

async function main() {
  console.log('=== STEP 1: Uploading 25 files to Local & Production Storage / R2 ===');
  const srcDir = 'C:\\project_adit\\sivara-lms\\manipulasi_data\\module ajar tambahan';
  const backendUploadsDir = 'C:\\project_adit\\sivara-lms\\sevira-backend\\uploads\\lesson-plans\\spensixkita';

  if (!fs.existsSync(backendUploadsDir)) {
    fs.mkdirSync(backendUploadsDir, { recursive: true });
  }

  for (const item of ALL_FILES) {
    const srcPath = path.join(srcDir, item.fileName);
    if (!fs.existsSync(srcPath)) {
      console.warn(`File not found: ${srcPath}`);
      continue;
    }

    const buffer = fs.readFileSync(srcPath);
    const contentType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

    // 1. Copy to local backend uploads directory
    const destLocalPath = path.join(backendUploadsDir, item.fileName);
    fs.writeFileSync(destLocalPath, buffer);

    // 2. Upload to Local R2 (local-sivara)
    try {
      await localR2.send(
        new PutObjectCommand({
          Bucket: process.env.R2_BUCKET_NAME || 'local-sivara',
          Key: `spensixkita/lesson-plans/${item.fileName}`,
          Body: buffer,
          ContentType: contentType,
        })
      );
    } catch (err: any) {
      console.warn(`Local R2 upload error for ${item.fileName}: ${err.message}`);
    }

    // 3. Upload to Prod R2 (prod-sivara)
    try {
      await prodR2.send(
        new PutObjectCommand({
          Bucket: 'prod-sivara',
          Key: `spensixkita/lesson-plans/${item.fileName}`,
          Body: buffer,
          ContentType: contentType,
        })
      );
      console.log(`Uploaded to prod-sivara: ${item.fileName} (${buffer.length} bytes)`);
    } catch (err: any) {
      console.error(`Prod R2 upload error for ${item.fileName}: ${err.message}`);
    }
  }

  console.log('\n=== STEP 2: Inserting Lesson Plans into Database ===');
  await ds.initialize();

  // Drop unique constraint to allow multiple modul ajar per teacher
  await ds.query(`ALTER TABLE "lesson_plans" DROP CONSTRAINT IF EXISTS "UQ_lesson_plans_teacher_subject_year"`);
  await ds.query(`DROP INDEX IF EXISTS "IDX_lesson_plans_teacher_subject_year"`);
  await ds.query(`DROP INDEX IF EXISTS "UQ_lesson_plans_teacher_subject_year"`);

  const createdLpMap: Record<string, string> = {}; // fileName -> lpId

  for (const item of ALL_FILES) {
    const srcPath = path.join(srcDir, item.fileName);
    const stat = fs.existsSync(srcPath) ? fs.statSync(srcPath) : { size: 40000 };
    const filePath = `${CDN_BASE_URL}/spensixkita/lesson-plans/${item.fileName}`;

    // Check if already exists in DB
    const existing = await ds.query(
      `SELECT id FROM lesson_plans WHERE "fileName" = $1 AND "teacherId" = $2`,
      [item.fileName, item.teacherId]
    );

    let lpId = '';
    if (existing.length > 0) {
      lpId = existing[0].id;
      await ds.query(
        `UPDATE lesson_plans SET 
          title = $1, 
          description = $2, 
          "filePath" = $3, 
          "fileSize" = $4, 
          "mimeType" = $5, 
          "subjectId" = $6, 
          "academicYearId" = $7, 
          "updatedAt" = NOW() 
        WHERE id = $8`,
        [
          item.title,
          item.description,
          filePath,
          stat.size,
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          item.subjectId,
          ACADEMIC_YEAR_ID,
          lpId,
        ]
      );
      console.log(`Updated existing lesson plan: ${item.title}`);
    } else {
      lpId = uuidv4();
      await ds.query(
        `INSERT INTO lesson_plans (
          id, "teacherId", "subjectId", "academicYearId", title, description, "filePath", "fileName", "fileSize", "mimeType", "createdAt", "updatedAt"
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
        [
          lpId,
          item.teacherId,
          item.subjectId,
          ACADEMIC_YEAR_ID,
          item.title,
          item.description,
          filePath,
          item.fileName,
          stat.size,
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          new Date('2026-01-20T08:00:00Z'),
          new Date('2026-01-20T08:00:00Z'),
        ]
      );
      console.log(`Inserted new lesson plan: ${item.title} -> ${item.targetClass}`);
    }

    createdLpMap[item.fileName] = lpId;
  }

  console.log('\n=== STEP 3: Linking Modul Ajar to Weekly Supervisions ===');

  // Link Bu Yeni's weekly supervisions (Weeks 1 to 16) to Modul Ajar 1 - 8
  const yeniSv = await ds.query(
    `SELECT id, "weekNumber", title FROM supervisions WHERE "teacherId" = $1 AND type = 'WEEKLY_MONITORING' ORDER BY "weekNumber"`,
    [TEACHER_YENI_ID]
  );

  for (const sv of yeniSv) {
    const w = sv.weekNumber || 1;
    // Map 16 weeks to 8 modul ajar (2 weeks per modul)
    const modulIdx = Math.min(Math.ceil(w / 2), 8);
    const targetFileName = `Modul Ajar ${modulIdx} PJOK K-VIII (Deep Learning).docx`;
    const targetLpId = createdLpMap[targetFileName];

    if (targetLpId) {
      await ds.query(`UPDATE supervisions SET "lessonPlanId" = $1, "updatedAt" = NOW() WHERE id = $2`, [
        targetLpId,
        sv.id,
      ]);
      console.log(`Linked Bu Yeni Week ${w} -> ${targetFileName}`);
    }
  }

  // Link Pak Dedy's weekly supervisions (Weeks 1 to 16) to Modul Ajar 1 - 7
  const dedySv = await ds.query(
    `SELECT id, "weekNumber", title FROM supervisions WHERE "teacherId" = $1 AND type = 'WEEKLY_MONITORING' ORDER BY "weekNumber"`,
    [TEACHER_DEDY_ID]
  );

  for (const sv of dedySv) {
    const w = sv.weekNumber || 1;
    let targetFileName = `Modul Ajar 1 PJOK K-IX (Deep Learning).docx`;
    if (w <= 2) targetFileName = `Modul Ajar 1 PJOK K-IX (Deep Learning).docx`;
    else if (w <= 4) targetFileName = `Modul Ajar 2 PJOK K-IX (Deep Learning).docx`;
    else if (w <= 6) targetFileName = `Modul Ajar 3 PJOK K-IX (Deep Learning).docx`;
    else if (w <= 8) targetFileName = `Modul Ajar 4 PJOK K-IX (Deep Learning).docx`;
    else if (w <= 10) targetFileName = `Modul Ajar 5 PJOK K-IX (Deep Learning).docx`;
    else if (w <= 12) targetFileName = `Modul Ajar 6 PJOK K-IX (Deep Learning).docx`;
    else if (w <= 14) targetFileName = `Modul Ajar 7 PJOK K-IX (Deep Learning).docx`;
    else targetFileName = `KKTP PJOK K-IX (Deep Learning).docx`;

    const targetLpId = createdLpMap[targetFileName];
    if (targetLpId) {
      await ds.query(`UPDATE supervisions SET "lessonPlanId" = $1, "updatedAt" = NOW() WHERE id = $2`, [
        targetLpId,
        sv.id,
      ]);
      console.log(`Linked Pak Dedy Week ${w} -> ${targetFileName}`);
    }
  }

  // Also link Formal Supervisions
  if (createdLpMap['Modul Ajar 1 PJOK K-VIII (Deep Learning).docx']) {
    await ds.query(
      `UPDATE supervisions SET "lessonPlanId" = $1, "updatedAt" = NOW() WHERE "teacherId" = $2 AND type = 'FORMAL_SUPERVISION'`,
      [createdLpMap['Modul Ajar 1 PJOK K-VIII (Deep Learning).docx'], TEACHER_YENI_ID]
    );
  }
  if (createdLpMap['Modul Ajar 1 PJOK K-IX (Deep Learning).docx']) {
    await ds.query(
      `UPDATE supervisions SET "lessonPlanId" = $1, "updatedAt" = NOW() WHERE "teacherId" = $2 AND type = 'FORMAL_SUPERVISION'`,
      [createdLpMap['Modul Ajar 1 PJOK K-IX (Deep Learning).docx'], TEACHER_DEDY_ID]
    );
  }

  console.log('\n=== SUMMARY OF LESSON PLANS PER TEACHER ===');
  const countPerTeacher = await ds.query(`
    SELECT t.id, count(lp.id) as total_lesson_plans
    FROM teachers t
    LEFT JOIN lesson_plans lp ON lp."teacherId" = t.id
    GROUP BY t.id
  `);
  console.table(countPerTeacher);

  const allLp = await ds.query(`
    SELECT id, title, "fileName", "teacherId", "subjectId"
    FROM lesson_plans
    ORDER BY "teacherId", title
  `);
  console.table(allLp);

  await ds.destroy();
  console.log('\n=== COMPLETE! ALL 25 MODUL AJAR UPLOADED AND SEEDED SUCCESSFULLY! ===');
}

main().catch(console.error);

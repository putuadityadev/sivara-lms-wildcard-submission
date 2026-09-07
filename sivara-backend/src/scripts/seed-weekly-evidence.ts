import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { v4 as uuidv4 } from 'uuid';
config();

const ds = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT ?? '5434'),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'root',
  database: 'sivara_tenant_spensixkita',
  synchronize: false,
});

async function run() {
  await ds.initialize();
  console.log('Seeding weekly supervision evidence photos...');

  const supervisions = await ds.query(`
    SELECT s.id, s.title, s."weekNumber", s.type, u."fullName" as teacher_name, t.id as teacher_id
    FROM supervisions s
    JOIN teachers t ON s."teacherId" = t.id
    JOIN "user" u ON t.user_id = u.id
    WHERE s.type = 'WEEKLY_MONITORING'
    ORDER BY u."fullName", s."weekNumber" ASC
  `);

  console.log(`Found ${supervisions.length} weekly supervisions.`);

  // Dodi's photos
  const dodiPhotos = [
    {
      url: 'http://localhost:3001/uploads/evidence/spensixkita/2025-2026/dodi/dodi-foto-1.jpg',
      desc: 'Dokumentasi Praktik Kebugaran Jasmani Siswa Kelas VII: Siswa melakukan pemanasan terstruktur dan latihan kebugaran jasmani di lapangan sekolah.',
    },
    {
      url: 'http://localhost:3001/uploads/evidence/spensixkita/2025-2026/dodi/dodi-foto-2.jpg',
      desc: 'Dokumentasi Praktik Keterampilan Gerak Olahraga Kelas VII: Bimbingan teknik dan postur tubuh siswa saat aktivitas fisik di lapangan.',
    },
  ];

  // Yeni's photos
  const yeniPhotos = [
    {
      url: 'http://localhost:3001/uploads/evidence/spensixkita/2025-2026/yeni/yeni-foto-1.jpg',
      desc: 'Dokumentasi Pembelajaran Gerak Berirama Kelas VIII: Siswa melaksanakan pendinginan dan peregangan kelompok di lapangan sekolah.',
    },
    {
      url: 'http://localhost:3001/uploads/evidence/spensixkita/2025-2026/yeni/yeni-foto-2.jpg',
      desc: 'Dokumentasi Senam Irama & Kebugaran Siswa Kelas VIII: Pengamatan keselarasan ritme gerak kelompok oleh guru PJOK.',
    },
  ];

  // Dedy's photos
  const dedyPhotos = [
    {
      url: 'http://localhost:3001/uploads/evidence/spensixkita/2025-2026/dedy/dedy-foto-1.jpg',
      desc: 'Pengarahan Materi Lapangan Kelas IX: Guru menjelaskan tujuan pembelajaran PJOK dan pemanasan terstruktur.',
    },
    {
      url: 'http://localhost:3001/uploads/evidence/spensixkita/2025-2026/dedy/dedy-foto-2.jpg',
      desc: 'Latihan Sikap Pasang & Kuda-Kuda Pencak Silat Kelas IX: Bimbingan postur dasar bela diri siswa di lapangan.',
    },
    {
      url: 'http://localhost:3001/uploads/evidence/spensixkita/2025-2026/dedy/dedy-foto-3.jpg',
      desc: 'Evaluasi Formasi & Gerak Jurus Siswa Kelas IX: Guru memantau kekompakan gerak jurus tunggal kelompok siswa.',
    },
    {
      url: 'http://localhost:3001/uploads/evidence/spensixkita/2025-2026/dedy/dedy-foto-4.jpg',
      desc: 'Latihan Sirkuit Kebugaran Jasmani Kelas IX: Siswa melakukan latihan kelincahan dan daya tahan otot di pos latihan.',
    },
    {
      url: 'http://localhost:3001/uploads/evidence/spensixkita/2025-2026/dedy/dedy-foto-5.jpg',
      desc: 'Demonstrasi Teknik Tangkisan Olahraga Bela Diri Kelas IX: Peragaan teknik bertahan dan serangan oleh guru.',
    },
    {
      url: 'http://localhost:3001/uploads/evidence/spensixkita/2025-2026/dedy/dedy-foto-6.jpg',
      desc: 'Asesmen Formatif Praktik PJOK Kelas IX: Pengambilan nilai keterampilan gerak dan sikap sportivitas siswa.',
    },
    {
      url: 'http://localhost:3001/uploads/evidence/spensixkita/2025-2026/dedy/dedy-foto-7.jpg',
      desc: 'Refleksi Pembelajaran Olahraga Lapangan Kelas IX: Evaluasi capaian fisik dan pendinginan bersama seluruh siswa.',
    },
  ];

  let totalInserted = 0;

  for (const sv of supervisions) {
    const weekNum = sv.weekNumber || 1;
    let selectedPhoto: { url: string; desc: string };

    if (sv.teacher_name.includes('Dodi')) {
      selectedPhoto = dodiPhotos[(weekNum - 1) % dodiPhotos.length];
    } else if (sv.teacher_name.includes('Yeni')) {
      selectedPhoto = yeniPhotos[(weekNum - 1) % yeniPhotos.length];
    } else {
      selectedPhoto = dedyPhotos[(weekNum - 1) % dedyPhotos.length];
    }

    // Check if evidence already exists for this supervision
    const existing = await ds.query(`SELECT id FROM teaching_evidence WHERE "supervisionId" = $1`, [sv.id]);
    if (existing.length === 0) {
      await ds.query(`
        INSERT INTO teaching_evidence (id, "supervisionId", "evidenceType", url, description, "createdAt", "updatedAt")
        VALUES ($1, $2, 'PHOTO', $3, $4, NOW(), NOW())
      `, [uuidv4(), sv.id, selectedPhoto.url, `[Minggu ke-${weekNum}] ${selectedPhoto.desc}`]);
      totalInserted++;
    }
  }

  console.log(`Successfully attached ${totalInserted} evidence photos to weekly supervisions.`);

  // Verify sample on target supervision 1cddda7c-a0b3-4597-81a3-ab98bb3e6ab7
  const targetCheck = await ds.query(`
    SELECT te.id, te.url, te.description, s.title, u."fullName"
    FROM teaching_evidence te
    JOIN supervisions s ON te."supervisionId" = s.id
    JOIN teachers t ON s."teacherId" = t.id
    JOIN "user" u ON t.user_id = u.id
    WHERE s.id = '1cddda7c-a0b3-4597-81a3-ab98bb3e6ab7'
  `);
  console.log('Target Supervision (1cddda7c-a0b3-4597-81a3-ab98bb3e6ab7) Evidence:');
  console.table(targetCheck);

  await ds.destroy();
}

run().catch(console.error);

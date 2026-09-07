import { S3Client, PutObjectCommand, ListObjectsV2Command, HeadObjectCommand } from '@aws-sdk/client-s3';
import { DataSource } from 'typeorm';
import * as fs from 'fs';
import * as path from 'path';
import { config } from 'dotenv';
config();

// Production R2 Config provided by user
const PROD_R2_CONFIG = {
  accountId: '8d6db17fe25d333750c98b23dd1fb041',
  accessKeyId: 'c56358e3dc9041e3896cc0ce1c7c2412',
  secretAccessKey: '896b9923b38e23bd50df2a7cad051993ee8d8178ccaf47e57158625f3f4c2895',
  bucketName: 'prod-sivara',
  publicDomain: 'https://cdn.sivara.id',
};

const prodS3 = new S3Client({
  region: 'auto',
  endpoint: `https://${PROD_R2_CONFIG.accountId}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: PROD_R2_CONFIG.accessKeyId,
    secretAccessKey: PROD_R2_CONFIG.secretAccessKey,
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

async function migrate() {
  console.log('=== STEP 1: Uploading files to Production R2 (prod-sivara) ===');

  const baseLocalDir = 'C:\\project_adit\\sivara-lms\\manipulasi_data';
  const lessonPlansDir = path.join(baseLocalDir, 'module_ajar');
  const dodiDir = path.join(baseLocalDir, 'fotoMengajar I Kadek Dodi Hendra Cipta');
  const yeniDir = path.join(baseLocalDir, 'fotoMengajar Ni Komang Yeni S.Pd');
  const dedyDir = path.join(baseLocalDir, 'fotoMengajar I Nengah Dedy Setiawan, S.Pd');

  const uploads: { localPath: string; r2Key: string; contentType: string }[] = [];

  // 1. Modul Ajar
  if (fs.existsSync(lessonPlansDir)) {
    const files = fs.readdirSync(lessonPlansDir);
    for (const f of files) {
      const fullPath = path.join(lessonPlansDir, f);
      if (fs.statSync(fullPath).isFile()) {
        const ct = f.endsWith('.docx')
          ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
          : f.endsWith('.jpeg') || f.endsWith('.jpg')
          ? 'image/jpeg'
          : 'application/octet-stream';
        uploads.push({
          localPath: fullPath,
          r2Key: `spensixkita/lesson-plans/${f}`,
          contentType: ct,
        });
      }
    }
  }

  // 2. Evidence Photos - Dodi
  if (fs.existsSync(dodiDir)) {
    const files = fs.readdirSync(dodiDir);
    let idx = 1;
    for (const f of files) {
      if (f.endsWith('.jpeg') || f.endsWith('.jpg')) {
        uploads.push({
          localPath: path.join(dodiDir, f),
          r2Key: `spensixkita/evidence/2025-2026/dodi/dodi-foto-${idx++}.jpg`,
          contentType: 'image/jpeg',
        });
      }
    }
  }

  // 3. Evidence Photos - Yeni
  if (fs.existsSync(yeniDir)) {
    const files = fs.readdirSync(yeniDir);
    let idx = 1;
    for (const f of files) {
      if (f.endsWith('.jpeg') || f.endsWith('.jpg')) {
        uploads.push({
          localPath: path.join(yeniDir, f),
          r2Key: `spensixkita/evidence/2025-2026/yeni/yeni-foto-${idx++}.jpg`,
          contentType: 'image/jpeg',
        });
      }
    }
  }

  // 4. Evidence Photos - Dedy
  if (fs.existsSync(dedyDir)) {
    const files = fs.readdirSync(dedyDir);
    let idx = 1;
    for (const f of files) {
      if (f.endsWith('.jpeg') || f.endsWith('.jpg')) {
        uploads.push({
          localPath: path.join(dedyDir, f),
          r2Key: `spensixkita/evidence/2025-2026/dedy/dedy-foto-${idx++}.jpg`,
          contentType: 'image/jpeg',
        });
      }
    }
  }

  console.log(`Found ${uploads.length} files to upload to prod-sivara.`);

  for (const item of uploads) {
    const buffer = fs.readFileSync(item.localPath);
    await prodS3.send(
      new PutObjectCommand({
        Bucket: PROD_R2_CONFIG.bucketName,
        Key: item.r2Key,
        Body: buffer,
        ContentType: item.contentType,
      })
    );
    console.log(`Uploaded to R2 prod: ${item.r2Key} (${buffer.length} bytes)`);
  }

  // Verify list from prod bucket
  const listRes = await prodS3.send(
    new ListObjectsV2Command({
      Bucket: PROD_R2_CONFIG.bucketName,
      Prefix: 'spensixkita/',
    })
  );
  console.log(`\nVerified ${listRes.Contents?.length || 0} objects in prod-sivara bucket under spensixkita/`);

  console.log('\n=== STEP 2: Updating Database to Production CDN URLs ===');
  await ds.initialize();

  // 1. Update teaching_evidence URLs
  const evidenceRows = await ds.query(`SELECT id, url, description FROM teaching_evidence`);
  console.log(`Updating ${evidenceRows.length} teaching_evidence rows...`);

  for (const row of evidenceRows) {
    let newUrl = row.url;
    if (newUrl.includes('dodi-foto-1.jpg')) {
      newUrl = `${PROD_R2_CONFIG.publicDomain}/spensixkita/evidence/2025-2026/dodi/dodi-foto-1.jpg`;
    } else if (newUrl.includes('dodi-foto-2.jpg')) {
      newUrl = `${PROD_R2_CONFIG.publicDomain}/spensixkita/evidence/2025-2026/dodi/dodi-foto-2.jpg`;
    } else if (newUrl.includes('yeni-foto-1.jpg')) {
      newUrl = `${PROD_R2_CONFIG.publicDomain}/spensixkita/evidence/2025-2026/yeni/yeni-foto-1.jpg`;
    } else if (newUrl.includes('yeni-foto-2.jpg')) {
      newUrl = `${PROD_R2_CONFIG.publicDomain}/spensixkita/evidence/2025-2026/yeni/yeni-foto-2.jpg`;
    } else if (newUrl.includes('dedy-foto-')) {
      const match = newUrl.match(/dedy-foto-(\d+)\.jpg/);
      if (match) {
        newUrl = `${PROD_R2_CONFIG.publicDomain}/spensixkita/evidence/2025-2026/dedy/dedy-foto-${match[1]}.jpg`;
      }
    }

    await ds.query(`UPDATE teaching_evidence SET url = $1, "updatedAt" = NOW() WHERE id = $2`, [newUrl, row.id]);
  }

  // 2. Update lesson_plans filePath
  const lpRows = await ds.query(`SELECT id, "fileName", "filePath" FROM lesson_plans`);
  console.log(`Updating ${lpRows.length} lesson_plans rows...`);

  for (const lp of lpRows) {
    const newPath = `${PROD_R2_CONFIG.publicDomain}/spensixkita/lesson-plans/${lp.fileName}`;
    await ds.query(`UPDATE lesson_plans SET "filePath" = $1, "updatedAt" = NOW() WHERE id = $2`, [newPath, lp.id]);
  }

  // Sample check
  const sampleEvidence = await ds.query(`SELECT id, url, description FROM teaching_evidence LIMIT 3`);
  console.log('\nSample Updated Evidence:');
  console.table(sampleEvidence);

  const sampleLp = await ds.query(`SELECT id, title, "fileName", "filePath" FROM lesson_plans LIMIT 3`);
  console.log('\nSample Updated Lesson Plans:');
  console.table(sampleLp);

  await ds.destroy();
  console.log('\n=== MIGRATION COMPLETE! Ready to export and deploy to production! ===');
}

migrate().catch(console.error);

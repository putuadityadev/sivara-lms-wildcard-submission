import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import * as fs from 'fs';
import * as path from 'path';

const prodS3 = new S3Client({
  region: 'auto',
  endpoint: 'https://8d6db17fe25d333750c98b23dd1fb041.r2.cloudflarestorage.com',
  credentials: {
    accessKeyId: 'c56358e3dc9041e3896cc0ce1c7c2412',
    secretAccessKey: '896b9923b38e23bd50df2a7cad051993ee8d8178ccaf47e57158625f3f4c2895',
  },
});

async function syncAll() {
  const baseLocalDir = 'C:\\project_adit\\sivara-lms\\manipulasi_data\\module_ajar';
  const files = fs.readdirSync(baseLocalDir);

  for (const f of files) {
    const fullPath = path.join(baseLocalDir, f);
    if (fs.statSync(fullPath).isFile()) {
      const buffer = fs.readFileSync(fullPath);
      const ct = f.endsWith('.docx')
        ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        : 'image/jpeg';

      const sanitizedName = f.replace(/[^a-zA-Z0-9.-]/g, '_');

      // Upload with sanitized name
      await prodS3.send(
        new PutObjectCommand({
          Bucket: 'prod-sivara',
          Key: `spensixkita/lesson-plans/${sanitizedName}`,
          Body: buffer,
          ContentType: ct,
        })
      );
      console.log(`Uploaded sanitized: spensixkita/lesson-plans/${sanitizedName}`);

      // Also upload original name if different
      if (sanitizedName !== f) {
        await prodS3.send(
          new PutObjectCommand({
            Bucket: 'prod-sivara',
            Key: `spensixkita/lesson-plans/${f}`,
            Body: buffer,
            ContentType: ct,
          })
        );
        console.log(`Uploaded original: spensixkita/lesson-plans/${f}`);
      }
    }
  }
  console.log('All lesson plans synced with all variations!');
}

syncAll().catch(console.error);

import { S3Client, ListObjectsV2Command } from '@aws-sdk/client-s3';
import { config } from 'dotenv';
config();

const r2 = new S3Client({
  region: 'auto',
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || '',
  },
});

async function listR2Files() {
  const bucketName = process.env.R2_BUCKET_NAME || 'local-sivara';
  const res = await r2.send(new ListObjectsV2Command({ Bucket: bucketName, Prefix: 'spensixkita/' }));
  console.log(`Bucket: ${bucketName}`);
  console.log(`Total objects in spensixkita/: ${res.Contents?.length || 0}`);
  for (const item of res.Contents || []) {
    console.log(`- ${item.Key} (${item.Size} bytes)`);
  }
}

listR2Files().catch(console.error);

import { S3Client, ListBucketsCommand, ListObjectsV2Command } from '@aws-sdk/client-s3';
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

async function checkBuckets() {
  try {
    const res = await r2.send(new ListBucketsCommand({}));
    console.log('Available R2 Buckets:');
    console.table(res.Buckets);

    for (const b of res.Buckets || []) {
      if (b.Name) {
        const objs = await r2.send(new ListObjectsV2Command({ Bucket: b.Name, MaxKeys: 10 }));
        console.log(`\nBucket: ${b.Name} (sample objects count: ${objs.KeyCount || 0})`);
        if (objs.Contents) {
          console.log(objs.Contents.map(c => c.Key));
        }
      }
    }
  } catch (err) {
    console.error('Error listing R2 buckets:', err);
  }
}

checkBuckets();

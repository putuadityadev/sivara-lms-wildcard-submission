import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import * as http from 'http';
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

async function testApiData() {
  await ds.initialize();
  const formalSvs = await ds.query(`
    SELECT s.id, s.title, s.type, u."fullName" as teacher_name,
      (SELECT COUNT(*) FROM teaching_evidence te WHERE te."supervisionId" = s.id) as ev_count,
      lp.title as lp_title, lp."fileName" as lp_file, lp."filePath" as lp_path
    FROM supervisions s
    JOIN teachers t ON s."teacherId" = t.id
    JOIN "user" u ON t.user_id = u.id
    LEFT JOIN lesson_plans lp ON s."lessonPlanId" = lp.id
    WHERE s.type = 'FORMAL_SUPERVISION'
  `);
  console.log('=== FORMAL SUPERVISIONS WITH LESSON PLANS & EVIDENCE ===');
  console.table(formalSvs);

  // Check an actual evidence image file HTTP response
  const sampleEvidence = await ds.query(`SELECT url, description FROM teaching_evidence WHERE "evidenceType"='PHOTO' LIMIT 1`);
  console.log('\nSample Evidence Photo URL:', sampleEvidence[0]);

  await ds.destroy();
}

testApiData().catch(console.error);

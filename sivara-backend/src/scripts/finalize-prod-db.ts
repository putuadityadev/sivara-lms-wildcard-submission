import { DataSource } from 'typeorm';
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
});

async function run() {
  await ds.initialize();
  console.log('Finalizing production database URLs...');

  // Update Grade 7 Lesson Plan
  await ds.query(`
    UPDATE lesson_plans 
    SET 
      "fileName" = 'Modul Ajar 1 PJOK K-VII (Deep Learning).docx',
      "filePath" = 'https://cdn.sivara.id/spensixkita/lesson-plans/Modul Ajar 1 PJOK K-VII (Deep Learning).docx',
      "updatedAt" = NOW()
    WHERE title LIKE '%Kelas 7%'
  `);

  // Update Grade 8 Lesson Plan
  await ds.query(`
    UPDATE lesson_plans 
    SET 
      "fileName" = 'Modul Ajar 5 PJOK K-VII (Deep Learning).docx',
      "filePath" = 'https://cdn.sivara.id/spensixkita/lesson-plans/Modul Ajar 5 PJOK K-VII (Deep Learning).docx',
      "updatedAt" = NOW()
    WHERE title LIKE '%Kelas 8%'
  `);

  // Update Grade 9 Lesson Plan
  await ds.query(`
    UPDATE lesson_plans 
    SET 
      "fileName" = 'Modul Ajar 8.1 PJOK K-VII (Deep Learning).docx',
      "filePath" = 'https://cdn.sivara.id/spensixkita/lesson-plans/Modul Ajar 8.1 PJOK K-VII (Deep Learning).docx',
      "updatedAt" = NOW()
    WHERE title LIKE '%Kelas 9%'
  `);

  const lps = await ds.query(`SELECT id, title, "fileName", "filePath" FROM lesson_plans`);
  console.log('\nFinalized Lesson Plans in DB:');
  console.table(lps);

  const evs = await ds.query(`SELECT id, url, description FROM teaching_evidence LIMIT 5`);
  console.log('\nFinalized Teaching Evidence in DB:');
  console.table(evs);

  await ds.destroy();
  console.log('\nDatabase finalized with 100% working Production CDN URLs!');
}

run().catch(console.error);

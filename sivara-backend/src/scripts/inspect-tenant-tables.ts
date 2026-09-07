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

async function inspect() {
  await ds.initialize();

  console.log('=== TABLES IN TENANT DB ===');
  const tables = await ds.query(`
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'public'
    ORDER BY table_name
  `);
  console.table(tables);

  console.log('=== TEACHERS TABLE ===');
  const teachers = await ds.query(`SELECT * FROM teachers`);
  console.table(teachers);

  console.log('=== COURSES TABLE ===');
  const courses = await ds.query(`SELECT * FROM courses`);
  console.table(courses);

  console.log('=== LESSON PLANS TABLE ===');
  const lessonPlans = await ds.query(`SELECT * FROM lesson_plans`);
  console.table(lessonPlans);

  await ds.destroy();
}

inspect().catch(console.error);

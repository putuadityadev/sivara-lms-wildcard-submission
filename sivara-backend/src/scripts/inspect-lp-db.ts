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

  console.log('=== TEACHERS ===');
  const teachers = await ds.query(`
    SELECT t.id, t."userId", u.name, u.email, t.nip
    FROM teachers t
    JOIN users u ON t."userId" = u.id
    ORDER BY u.name
  `);
  console.table(teachers);

  console.log('=== COURSES ===');
  const courses = await ds.query(`
    SELECT c.id, c.name, c.code, c."teacherId", c."academicYearId", c."classId", cl.name as class_name, u.name as teacher_name
    FROM courses c
    LEFT JOIN classes cl ON c."classId" = cl.id
    LEFT JOIN teachers t ON c."teacherId" = t.id
    LEFT JOIN users u ON t."userId" = u.id
  `);
  console.table(courses);

  console.log('=== ACADEMIC YEARS ===');
  const ay = await ds.query(`SELECT id, name, "isActive" FROM academic_years`);
  console.table(ay);

  console.log('=== LESSON PLANS SCHEMA & EXISTING ===');
  const lpCols = await ds.query(`
    SELECT column_name, data_type, is_nullable
    FROM information_schema.columns
    WHERE table_name = 'lesson_plans'
    ORDER BY ordinal_position
  `);
  console.table(lpCols);

  const existingLp = await ds.query(`
    SELECT lp.id, lp.title, lp."teacherId", lp."courseId", lp."fileName", lp."filePath", lp.status, u.name as teacher_name
    FROM lesson_plans lp
    LEFT JOIN teachers t ON lp."teacherId" = t.id
    LEFT JOIN users u ON t."userId" = u.id
  `);
  console.table(existingLp);

  console.log('=== SUPERVISIONS AND CURRENT LESSON PLAN LINKS ===');
  const svList = await ds.query(`
    SELECT s.id, s.type, s.title, s."weekNumber", s."teacherId", s."lessonPlanId", u.name as teacher_name
    FROM supervisions s
    LEFT JOIN teachers t ON s."teacherId" = t.id
    LEFT JOIN users u ON t."userId" = u.id
    ORDER BY u.name, s."weekNumber"
    LIMIT 20
  `);
  console.table(svList);

  await ds.destroy();
}

inspect().catch(console.error);

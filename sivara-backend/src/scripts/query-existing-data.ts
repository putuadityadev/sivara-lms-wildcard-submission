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
  logging: false,
});

async function queryAll() {
  await ds.initialize();

  // User counts
  const userCounts = await ds.query(`SELECT role, COUNT(*) as count FROM "user" GROUP BY role ORDER BY role`);
  console.log('USER_COUNTS=' + JSON.stringify(userCounts));

  // Teachers
  const teachers = await ds.query(`SELECT t.id as teacher_id, t.user_id, u."fullName", u.email FROM teachers t JOIN "user" u ON t.user_id = u.id`);
  console.log('TEACHERS=' + JSON.stringify(teachers));

  // Principals
  const principals = await ds.query(`SELECT id, "fullName", email, "IDNumber" FROM "user" WHERE role = 'PRINCIPAL'`);
  console.log('PRINCIPALS=' + JSON.stringify(principals));

  // Academic Years
  const ay = await ds.query(`SELECT id, year, semester, name, start_date::text, end_date::text, is_active FROM academic_years`);
  console.log('ACADEMIC_YEARS=' + JSON.stringify(ay));

  // Classes summary
  const classes = await ds.query(`SELECT id, name, level, current_students, academic_year_id FROM classes ORDER BY level, name LIMIT 5`);
  console.log('CLASSES_SAMPLE=' + JSON.stringify(classes));

  // Total class count
  const classCount = await ds.query(`SELECT level, COUNT(*) as count FROM classes GROUP BY level ORDER BY level`);
  console.log('CLASS_COUNTS=' + JSON.stringify(classCount));

  // Total student count  
  const studentCount = await ds.query(`SELECT COUNT(*) as count FROM students`);
  console.log('STUDENT_COUNT=' + JSON.stringify(studentCount));

  // Get student IDs for class 7A (for attendance seeding)
  const class7a = await ds.query(`SELECT id FROM classes WHERE name = 'Kelas 7A' LIMIT 1`);
  if (class7a.length > 0) {
    const students7a = await ds.query(`SELECT ce.student_id FROM class_enrollments ce WHERE ce.class_id = $1 LIMIT 3`, [class7a[0].id]);
    console.log('SAMPLE_STUDENTS_7A=' + JSON.stringify(students7a));
  }

  await ds.destroy();
}

queryAll().catch(e => { console.error(e); process.exit(1); });

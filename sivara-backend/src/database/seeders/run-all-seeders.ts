import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { resolve } from 'path';

config({ path: resolve(__dirname, '../../../.env') });

import { seedAcademicYears } from './01-academic-year.seeder';
import { seedSubjects } from './02-subject.seeder';
import { seedClasses } from './03-class.seeder';
import { seedPrincipalAndAdmin } from './04-principal-admin.seeder';
import { seedTeachers } from './05-teacher.seeder';
import { seedStudents } from './06-student.seeder';
import { seedEnrollments } from './07-enrollment.seeder';
import { seedCourses } from './08-course.seeder';
import { seedCourseSchedules } from './09-course-schedule.seeder';
import { seedCourseSessions } from './10-course-session.seeder';
import { seedMaterials } from './11-material.seeder';
import { seedAssignments } from './12-assignment.seeder';
import { seedAttendance } from './13-attendance.seeder';
import { seedSupervisionAndExams } from './14-supervision-exam.seeder';

async function runAllSeeders() {
  const dbName = process.env.TENANT_DB_NAME || 'sivara_tenant_spensixkita';
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║        SIVARA LMS — MASTER PROTOTYPE SEEDER (01-14)        ║');
  console.log('╚════════════════════════════════════════════════════════════╝');
  console.log(`📡 Connecting to tenant database: ${dbName}...`);

  const startTime = Date.now();
  const ds = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5434', 10),
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'root',
    database: dbName,
    synchronize: false,
    logging: false,
  });

  await ds.initialize();
  console.log('✓ Database connection established successfully!\n');

  try {
    process.stdout.write('[01/14] Seeding Academic Year ......... ');
    const ayId = await seedAcademicYears(ds);
    console.log(`[OK] (${ayId})`);

    process.stdout.write('[02/14] Seeding Subjects .............. ');
    await seedSubjects(ds);
    console.log('[OK] (9 Subjects)');

    process.stdout.write('[03/14] Seeding Classes (Rombel) ...... ');
    const classMap = await seedClasses(ds);
    console.log(`[OK] (${classMap.size} Classes: 7A-9I)`);

    process.stdout.write('[04/14] Seeding Principal & Admin ..... ');
    await seedPrincipalAndAdmin(ds);
    console.log('[OK] (Kepsek Suartana & Admin)');

    process.stdout.write('[05/14] Seeding Teachers & Profiles ... ');
    await seedTeachers(ds);
    console.log('[OK] (5 Teachers with Profiles)');

    process.stdout.write('[06/14] Seeding Students & Profiles ... ');
    const students = await seedStudents(ds);
    console.log(`[OK] (${students.length} Students for Kelas 7A)`);

    process.stdout.write('[07/14] Seeding Class Enrollments ..... ');
    await seedEnrollments(ds, classMap);
    console.log('[OK] (32 Active Enrollments)');

    process.stdout.write('[08/14] Seeding Courses ............... ');
    const courseMap = await seedCourses(ds, classMap);
    console.log(`[OK] (${courseMap.size} Courses created/verified)`);

    process.stdout.write('[09/14] Seeding Course Schedules ...... ');
    await seedCourseSchedules(ds, courseMap);
    console.log('[OK] (Weekly routine timetable)');

    process.stdout.write('[10/14] Seeding Course Sessions ....... ');
    const sessionMap = await seedCourseSessions(ds, courseMap);
    const totalSessions = Array.from(sessionMap.values()).reduce((acc, cur) => acc + cur.length, 0);
    console.log(`[OK] (${totalSessions} Semester Sessions: 1-14)`);

    process.stdout.write('[11/14] Seeding Materials & Details ... ');
    await seedMaterials(ds, courseMap, sessionMap);
    console.log('[OK] (3 Curated Materials with YouTube & Kemdikbud)');

    process.stdout.write('[12/14] Seeding Assignments & Grades .. ');
    await seedAssignments(ds, courseMap, sessionMap);
    console.log('[OK] (2 Assignments with 32 graded submissions)');

    process.stdout.write('[13/14] Seeding Real-time Attendance .. ');
    await seedAttendance(ds, sessionMap);
    console.log('[OK] (Session 1-5 attendances with ~96% present rate)');

    process.stdout.write('[14/14] Seeding Supervisions & Exams .. ');
    await seedSupervisionAndExams(ds, courseMap);
    console.log('[OK] (RPP, Weekly Supervision, and Session Quiz)');

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log('\n============================================================');
    console.log(`🎉 ALL 14 SEEDERS EXECUTED SUCCESSFULLY IN ${duration}s!`);
    console.log('============================================================\n');
  } catch (error) {
    console.error('\n❌ Error during seeding execution:', error);
    throw error;
  } finally {
    await ds.destroy();
  }
}

runAllSeeders().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});

const { Client } = require('pg');

async function runForDb(dbName) {
  const client = new Client({
    host: 'localhost',
    port: 5434,
    user: 'postgres',
    password: 'root',
    database: dbName
  });
  try {
    await client.connect();
    console.log(`Migrating FKs on ${dbName}...`);
    
    // class_enrollments -> student_id
    await client.query('ALTER TABLE class_enrollments DROP CONSTRAINT IF EXISTS "FK_65522583556b72ff2e3ce25d218"');
    await client.query('ALTER TABLE class_enrollments ADD CONSTRAINT "FK_65522583556b72ff2e3ce25d218" FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE');

    // class_enrollments -> class_id
    await client.query('ALTER TABLE class_enrollments DROP CONSTRAINT IF EXISTS "FK_dfd6aaba34336d3c77b06c5038c"');
    await client.query('ALTER TABLE class_enrollments ADD CONSTRAINT "FK_dfd6aaba34336d3c77b06c5038c" FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE');

    // assignment_submissions -> student_id
    await client.query('ALTER TABLE assignment_submissions DROP CONSTRAINT IF EXISTS "FK_58b229fda1b625d05ee680760fc"');
    await client.query('ALTER TABLE assignment_submissions ADD CONSTRAINT "FK_58b229fda1b625d05ee680760fc" FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE');

    // exam_sessions -> student_id
    await client.query('ALTER TABLE exam_sessions DROP CONSTRAINT IF EXISTS "FK_exam_sessions_student"');
    await client.query('ALTER TABLE exam_sessions ADD CONSTRAINT "FK_exam_sessions_student" FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE');

    // student_semester_grades -> student_id
    await client.query('ALTER TABLE student_semester_grades DROP CONSTRAINT IF EXISTS "student_semester_grades_student_id_fkey"');
    await client.query('ALTER TABLE student_semester_grades ADD CONSTRAINT "student_semester_grades_student_id_fkey" FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE');

    console.log(`Successfully updated constraints on ${dbName}`);
  } catch (err) {
    console.error(`Error on ${dbName}:`, err);
  } finally {
    await client.end();
  }
}

async function main() {
  await runForDb('sivara_tenant_spensixkita');
  await runForDb('sivara_tenant_smpdemo');
}

main().catch(console.error);

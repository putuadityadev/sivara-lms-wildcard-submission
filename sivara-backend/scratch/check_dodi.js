const { Client } = require('pg');
const client = new Client({
  host: 'localhost',
  port: 5434,
  user: 'postgres',
  password: 'root',
  database: 'sivara_tenant_spensixkita'
});

async function main() {
  await client.connect();
  const scheds = await client.query("SELECT * FROM course_schedules WHERE course_id = '19eef423-357b-4153-bedc-bd958cada90d'");
  console.log('SCHEDULES FOR PJOK 7A:', scheds.rows);

  const courses = await client.query("SELECT c.id, c.name, c.teacher_id, u.full_name as teacher_name FROM courses c LEFT JOIN users u ON c.teacher_id = u.id");
  console.log('COURSES COUNT:', courses.rows.length);

  const materials = await client.query("SELECT m.id, m.title, m.course_id, m.subject_id FROM materials m");
  console.log('MATERIALS IN DB:', materials.rows);

  const bcrypt = require('bcrypt');
  const hash = await bcrypt.hash('Teacher123!', 10);
  if (teacherId) {
    await client.query("UPDATE users SET password = $1 WHERE id = $2", [hash, teacherId]);
    console.log('Reset teacher password to Teacher123! for', teacherEmail);
  }

  const sessionMaterials = await client.query("SELECT * FROM session_materials");
  console.log('SESSION MATERIALS:', sessionMaterials.rows);

  const sessions = await client.query("SELECT id, course_id, session_number, topic FROM course_sessions WHERE course_id = '19eef423-357b-4153-bedc-bd958cada90d'");
  console.log('SESSIONS FOR PJOK 7A:', sessions.rows.length);

  await client.end();
}

main().catch(console.error);

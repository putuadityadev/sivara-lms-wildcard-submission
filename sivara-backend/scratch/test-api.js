const { Client } = require('pg');
const bcrypt = require('bcrypt');

const client = new Client({
  host: 'localhost',
  port: 5434,
  user: 'postgres',
  password: 'root',
  database: 'sivara_tenant_spensixkita'
});

async function main() {
  await client.connect();
  const hash = await bcrypt.hash('Teacher123!', 10);
  await client.query(`UPDATE users SET password = $1 WHERE email = 'ikadekdodihendracipta@sivara.id'`, [hash]);
  console.log('Reset dodi password to Teacher123!');
  await client.end();

  const loginRes = await fetch('http://localhost:3001/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Tenant-Slug': 'spensixkita'
    },
    body: JSON.stringify({
      email: 'ikadekdodihendracipta@sivara.id',
      password: 'Teacher123!'
    })
  });
  const loginData = await loginRes.json();
  const token = loginData.access_token || loginData.data?.access_token || loginData.token;
  console.log('DODI LOGGED IN, token:', !!token);

  const headers = {
    Authorization: `Bearer ${token}`,
    'X-Tenant-Slug': 'spensixkita'
  };

  const myCoursesRes = await fetch('http://localhost:3001/api/courses/my-courses', { headers });
  const myCourses = await myCoursesRes.json();
  console.log('MY COURSES:', myCourses.map(c => ({ id: c.id, name: c.name, class_id: c.class_id, class: c.class })));

  const courseId = myCourses[0].id;
  const withStudentsRes = await fetch(`http://localhost:3001/api/courses/${courseId}/with-students`, { headers });
  const withStudents = await withStudentsRes.json();
  console.log('WITH STUDENTS:', {
    id: withStudents.id,
    name: withStudents.name,
    enrolled_count: withStudents.enrolled_students?.length,
    students: withStudents.enrolled_students?.slice(0, 3)
  });

  const attSummaryRes = await fetch(`http://localhost:3001/api/courses/${courseId}/attendance/summary`, { headers });
  const attSummary = await attSummaryRes.json();
  console.log('ATT SUMMARY:', attSummary);

  const sessionsRes = await fetch(`http://localhost:3001/api/courses/${courseId}/sessions`, { headers });
  const sessions = await sessionsRes.json();
  console.log('SESSIONS COUNT:', (sessions.data || sessions)?.length);

  const materialsRes = await fetch(`http://localhost:3001/api/materials/course/${courseId}`, { headers });
  const materials = await materialsRes.json();
  console.log('MATERIALS COUNT:', (materials.data || materials)?.length);

  const assignmentsRes = await fetch(`http://localhost:3001/api/courses/${courseId}/assignments`, { headers });
  const assignments = await assignmentsRes.json();
  console.log('ASSIGNMENTS COUNT:', (assignments.data || assignments)?.length);
}

main().catch(console.error);

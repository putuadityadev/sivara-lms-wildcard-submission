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
  const res = await client.query(`SELECT id, full_name, email, password FROM users WHERE email = 'adityapratama@sivara.id'`);
  console.log('USER ADITYA:', res.rows[0]?.id, res.rows[0]?.email);
  const match = await bcrypt.compare('Teacher123!', res.rows[0]?.password);
  console.log('PASSWORD MATCHES Teacher123!:', match);
  if (!match) {
    const hash = await bcrypt.hash('Teacher123!', 10);
    await client.query(`UPDATE users SET password = $1 WHERE email = 'adityapratama@sivara.id'`, [hash]);
    console.log('UPDATED PASSWORD TO Teacher123!');
  }

  // Also check courses taught by Aditya Pratama
  const coursesRes = await client.query(`SELECT c.id, c.name, c.class_id, c.teacher_id, cl.name as class_name FROM courses c LEFT JOIN classes cl ON c.class_id = cl.id WHERE c.teacher_id = $1`, [res.rows[0].id]);
  console.log('COURSES TAUGHT BY ADITYA:', coursesRes.rows);

  await client.end();
}

main().catch(console.error);

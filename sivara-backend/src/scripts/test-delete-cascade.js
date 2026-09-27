const { Client } = require('pg');

async function main() {
  const client = new Client({
    host: 'localhost',
    port: 5434,
    user: 'postgres',
    password: 'root',
    database: 'sivara_tenant_spensixkita'
  });

  await client.connect();
  const testUserId = '11111111-2222-3333-4444-555555555555';
  const testEnrollId = '22222222-3333-4444-5555-666666666666';

  // Clean if existed
  await client.query('DELETE FROM class_enrollments WHERE student_id = $1', [testUserId]);
  await client.query('DELETE FROM student_profiles WHERE user_id = $1', [testUserId]);
  await client.query('DELETE FROM users WHERE id = $1', [testUserId]);

  const cls = (await client.query('SELECT id, name, current_students FROM classes LIMIT 1')).rows[0];
  console.log('Target class before test:', cls);

  // Insert user
  await client.query(
    `INSERT INTO users (id, full_name, email, password, role, is_active, created_at, updated_at)
     VALUES ($1, 'Test Delete Student', 'test.delete@sivara.id', 'hashed', 'STUDENT', true, NOW(), NOW())`,
    [testUserId]
  );

  // Insert student profile
  await client.query(
    `INSERT INTO student_profiles (user_id, grade) VALUES ($1, '7')`,
    [testUserId]
  );

  // Insert class enrollment
  await client.query(
    `INSERT INTO class_enrollments (id, class_id, student_id, student_number, status, enrollment_date, created_at, updated_at)
     VALUES ($1, $2, $3, '99', 'ACTIVE', NOW(), NOW(), NOW())`,
    [testEnrollId, cls.id, testUserId]
  );

  console.log('Successfully inserted test student with class enrollment.');

  // Now delete user to verify no FK error
  const resDel = await client.query('DELETE FROM users WHERE id = $1', [testUserId]);
  console.log('Delete from users successful! Rows affected:', resDel.rowCount);

  // Check enrollment is cleanly removed
  const checkEnroll = await client.query('SELECT * FROM class_enrollments WHERE id = $1', [testEnrollId]);
  console.log('Remaining enrollment rows (should be 0):', checkEnroll.rows.length);

  await client.end();
}

main().catch(console.error);

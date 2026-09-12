const { Client } = require('pg');

async function run() {
  const c = new Client({
    host: 'localhost',
    port: 5434,
    user: 'postgres',
    password: 'root',
    database: 'sivara_tenant_spensixkita'
  });

  await c.connect();

  const missing = await c.query(
    'SELECT c.id, c.name, c.schedule, c.room FROM courses c LEFT JOIN course_schedules cs ON c.id = cs.course_id WHERE cs.id IS NULL'
  );

  console.log('Missing count:', missing.rows.length);

  for (const row of missing.rows) {
    let day = 'MONDAY';
    let start = '07:30:00';
    let end = '09:00:00';

    if (row.schedule) {
      if (row.schedule.includes('Selasa')) day = 'TUESDAY';
      else if (row.schedule.includes('Rabu')) day = 'WEDNESDAY';
      else if (row.schedule.includes('Kamis')) day = 'THURSDAY';
      else if (row.schedule.includes('Jumat')) day = 'FRIDAY';
      else if (row.schedule.includes('Sabtu')) day = 'SATURDAY';
      else if (row.schedule.includes('Minggu')) day = 'SUNDAY';

      const m = row.schedule.match(/(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})/);
      if (m) {
        start = m[1].length === 5 ? m[1] + ':00' : m[1];
        end = m[2].length === 5 ? m[2] + ':00' : m[2];
      }
    }

    await c.query(
      `INSERT INTO course_schedules (id, course_id, day_of_week, start_time, end_time, room, is_active, created_at, updated_at)
       VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, true, NOW(), NOW())
       ON CONFLICT (course_id, day_of_week) DO NOTHING`,
      [row.id, day, start, end, row.room || 'Lapangan']
    );

    console.log('Migrated schedule for:', row.name, day, start, end);
  }

  const remaining = await c.query(
    'SELECT c.id, c.name FROM courses c LEFT JOIN course_schedules cs ON c.id = cs.course_id WHERE cs.id IS NULL'
  );
  console.log('Remaining courses without schedule:', remaining.rows.length);

  await c.end();
}

run().catch(console.error);

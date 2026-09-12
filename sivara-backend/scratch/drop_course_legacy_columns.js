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

  console.log('Dropping legacy columns from courses table...');
  await c.query('ALTER TABLE "courses" DROP COLUMN IF EXISTS "schedule"');
  await c.query('ALTER TABLE "courses" DROP COLUMN IF EXISTS "time_start"');
  await c.query('ALTER TABLE "courses" DROP COLUMN IF EXISTS "time_end"');

  const crsCols = await c.query(
    "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'courses'"
  );
  console.log('Remaining columns in courses:');
  crsCols.rows.forEach((col) => console.log(` - ${col.column_name} (${col.data_type})`));

  await c.end();
}

run().catch(console.error);

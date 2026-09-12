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
  await client.query("UPDATE course_schedules SET day_of_week = 'SATURDAY' WHERE course_id = '19eef423-357b-4153-bedc-bd958cada90d'");
  console.log('Updated PJOK 7A schedule to SATURDAY');
  const res = await client.query("SELECT * FROM course_schedules WHERE course_id = '19eef423-357b-4153-bedc-bd958cada90d'");
  console.log('New schedule:', res.rows[0]);
  await client.end();
}

main().catch(console.error);

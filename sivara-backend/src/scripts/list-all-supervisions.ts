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
});

async function run() {
  await ds.initialize();
  const res = await ds.query(`
    SELECT s.id, s.title, s."weekNumber", s.type, u."fullName" as teacher_name
    FROM supervisions s
    JOIN teachers t ON s."teacherId" = t.id
    JOIN "user" u ON t.user_id = u.id
    ORDER BY u."fullName", s."weekNumber" ASC NULLS LAST
  `);
  console.table(res);
  await ds.destroy();
}

run().catch(console.error);

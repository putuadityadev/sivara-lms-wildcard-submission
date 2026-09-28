import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';

async function main() {
  const ds = new DataSource({
    type: 'postgres',
    host: 'localhost',
    port: 5434,
    username: 'postgres',
    password: 'root',
    database: 'sivara_tenant_spensixkita',
  });

  await ds.initialize();
  console.log('Connected to sivara_tenant_spensixkita');

  const users = await ds.query(
    `SELECT id, email, password, role, full_name, is_active FROM users WHERE role IN ('ADMIN', 'PRINCIPAL', 'TEACHER') LIMIT 10`,
  );
  console.log('Sample Users:');
  for (const u of users) {
    console.log(`- [${u.role}] ${u.email} (${u.full_name})`);
  }

  const admin = users.find((u: any) => u.role === 'ADMIN');
  if (admin) {
    const isMatch = await bcrypt.compare('Admin123!', admin.password);
    console.log(`\nAdmin password test ('Admin123!'):`, isMatch);
    if (!isMatch) {
      console.log('Resetting admin password to Admin123!...');
      const newHash = await bcrypt.hash('Admin123!', 10);
      await ds.query(`UPDATE users SET password = $1 WHERE id = $2`, [newHash, admin.id]);
      console.log('Admin password updated successfully to Admin123!');
    }
  }

  await ds.destroy();
}

main().catch(console.error);

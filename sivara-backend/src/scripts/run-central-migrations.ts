import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { resolve } from 'path';

// Load environment variables
config({ path: resolve(__dirname, '../../.env') });

/**
 * Script to run migrations on the central database (sivara_central)
 *
 * This script runs pending migrations for system-wide tables:
 * tenants, super_admins, audit_logs, etc.
 *
 * Usage:
 *   npm run migration:central:run-script
 */
async function runCentralMigrations() {
  console.log('=== Running Migrations for Central Database ===\n');

  const host =
    process.env.CENTRAL_DB_HOST || process.env.DB_HOST || 'localhost';
  const port = parseInt(
    process.env.CENTRAL_DB_PORT || process.env.DB_PORT || '5432',
    10,
  );
  const username =
    process.env.CENTRAL_DB_USERNAME || process.env.DB_USERNAME || 'postgres';
  const password =
    process.env.CENTRAL_DB_PASSWORD || process.env.DB_PASSWORD || 'password';
  const database =
    process.env.CENTRAL_DB_NAME || 'sivara_central';

  const centralDataSource = new DataSource({
    type: 'postgres',
    host,
    port,
    username,
    password,
    database,
    migrations: [resolve(__dirname, '../database/central-migrations/*{.ts,.js}')],
    migrationsTransactionMode: 'each',
    migrationsTableName: 'migrations',
  });

  try {
    await centralDataSource.initialize();
    console.log(`✓ Connected to central database: ${database} (${host}:${port})\n`);

    const pendingMigrations = await centralDataSource.showMigrations();
    if (!pendingMigrations) {
      console.log('✓ No pending central migrations. Database is up to date.');
      return;
    }

    console.log('→ Running pending central migrations...');
    const migrations = await centralDataSource.runMigrations({
      transaction: 'each',
    });

    if (migrations.length === 0) {
      console.log('✓ Database is up to date');
    } else {
      console.log(`✓ Ran ${migrations.length} central migration(s):`);
      migrations.forEach((m) => console.log(`  - ${m.name}`));
    }

    console.log('\n=== Central Migration Run Complete ===');
  } catch (error) {
    console.error('✗ Central migration error:', error);
    throw error;
  } finally {
    if (centralDataSource.isInitialized) {
      await centralDataSource.destroy();
    }
  }
}

runCentralMigrations()
  .then(() => {
    console.log('\n✓ Central migrations completed successfully');
    process.exit(0);
  })
  .catch((err) => {
    console.error('\n✗ Central migrations failed:', err);
    process.exit(1);
  });

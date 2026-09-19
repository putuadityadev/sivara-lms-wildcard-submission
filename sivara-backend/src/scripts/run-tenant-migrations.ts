import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { resolve } from 'path';

// Load environment variables
config({ path: resolve(__dirname, '../../.env') });

/**
 * Script to run migrations on all existing tenant databases
 *
 * This script connects to the central database to get all tenants,
 * then runs pending migrations on each tenant's database.
 *
 * Usage:
 *   npm run migration:run-all-tenants
 *
 * This is critical for SDLC when you add new migrations that need
 * to be applied to existing tenants, not just new ones.
 */

interface Tenant {
  id: string;
  slug: string;
  database_name: string;
  database_host: string;
  database_port: number;
  status: string;
}

async function runMigrationsForAllTenants() {
  console.log('=== Running Migrations for All Tenants ===\n');

  // Connect to central database to get tenant list
  const centralDataSource = new DataSource({
    type: 'postgres',
    host: process.env.CENTRAL_DB_HOST || process.env.DB_HOST,
    port: parseInt(
      process.env.CENTRAL_DB_PORT || process.env.DB_PORT || '5432',
    ),
    username: process.env.CENTRAL_DB_USERNAME || process.env.DB_USERNAME,
    password: process.env.CENTRAL_DB_PASSWORD || process.env.DB_PASSWORD,
    database: process.env.CENTRAL_DB_NAME || 'sivara_central',
  });

  try {
    await centralDataSource.initialize();
    console.log('✓ Connected to central database\n');

    // Get all active tenants
    const tenants = await centralDataSource.query<Tenant[]>(
      `SELECT id, slug, database_name, database_host, database_port, status 
       FROM tenants 
       WHERE status = 'active'
       ORDER BY slug`,
    );

    console.log(`Found ${tenants.length} active tenant(s)\n`);

    if (tenants.length === 0) {
      console.log('No active tenants found. Exiting.');
      return;
    }

    // Run migrations for each tenant
    for (const tenant of tenants) {
      console.log(`\n${'='.repeat(60)}`);
      console.log(`Tenant: ${tenant.slug}`);
      console.log(`Database: ${tenant.database_name}`);
      console.log(`${'='.repeat(60)}\n`);

      try {
        await runMigrationsForTenant(tenant);
        console.log(`✓ Migrations completed for ${tenant.slug}\n`);
      } catch (error) {
        console.error(
          `✗ Error running migrations for ${tenant.slug}:`,
          error.message,
        );
        console.error('Stack:', error.stack);
        console.log('\nContinuing with next tenant...\n');
      }
    }

    console.log('\n=== Migration Run Complete ===');
  } catch (error) {
    console.error('Error connecting to central database:', error);
    throw error;
  } finally {
    await centralDataSource.destroy();
  }
}

async function runMigrationsForTenant(tenant: Tenant) {
  const tenantDataSource = new DataSource({
    type: 'postgres',
    host: tenant.database_host,
    port: tenant.database_port,
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: tenant.database_name,
    migrations: [resolve(__dirname, '../database/migrations/*{.ts,.js}')],
    migrationsTransactionMode: 'each',
    migrationsTableName: 'migrations',
  });

  try {
    await tenantDataSource.initialize();
    console.log(`  ✓ Connected to ${tenant.database_name}`);

    // Get pending migrations
    const pendingMigrations = await tenantDataSource.showMigrations();

    if (!pendingMigrations) {
      console.log('  ✓ No pending migrations');
      return;
    }

    console.log('  → Running pending migrations...');

    // Run migrations
    const migrations = await tenantDataSource.runMigrations({
      transaction: 'each', // Run each migration with its own transaction setting
    });

    if (migrations.length === 0) {
      console.log('  ✓ Database is up to date');
    } else {
      console.log(`  ✓ Ran ${migrations.length} migration(s):`);
      migrations.forEach((migration) => {
        console.log(`    - ${migration.name}`);
      });
    }
  } finally {
    if (tenantDataSource.isInitialized) {
      await tenantDataSource.destroy();
    }
  }
}

// Run the script
runMigrationsForAllTenants()
  .then(() => {
    console.log('\n✓ Script completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n✗ Script failed:', error);
    process.exit(1);
  });

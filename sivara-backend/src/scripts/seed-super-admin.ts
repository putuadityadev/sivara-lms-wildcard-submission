import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { config } from 'dotenv';

// Load environment variables
config();

async function seedSuperAdmin() {
  // Validate environment variables
  const email = process.env.SUPER_ADMIN_EMAIL;
  const password = process.env.SUPER_ADMIN_PASSWORD;
  const fullName = process.env.SUPER_ADMIN_NAME || 'Super Admin';

  if (!email || !password) {
    console.error(
      '❌ Error: SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD must be set in .env file',
    );
    console.error('');
    console.error('Add to your .env file:');
    console.error('  SUPER_ADMIN_EMAIL=admin@sivara.cloud');
    console.error('  SUPER_ADMIN_PASSWORD=YourSecurePassword123!');
    console.error('  SUPER_ADMIN_NAME=Super Admin (optional)');
    console.error('');
    process.exit(1);
  }

  // Validate password strength
  if (password.length < 12) {
    console.error('❌ Error: Password must be at least 12 characters long');
    console.error(
      'Current password length: ' + password.length + ' characters',
    );
    process.exit(1);
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    console.error('❌ Error: Invalid email format');
    process.exit(1);
  }

  const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.CENTRAL_DB_HOST || 'localhost',
    port: parseInt(process.env.CENTRAL_DB_PORT || '5432'),
    username: process.env.CENTRAL_DB_USERNAME || 'postgres',
    password: process.env.CENTRAL_DB_PASSWORD || 'password',
    database: process.env.CENTRAL_DB_NAME || 'sevira_central',
  });

  try {
    await dataSource.initialize();
    console.log('✅ Connected to central database');

    // Check if super admin already exists
    const existingAdmin = await dataSource.query(
      `SELECT * FROM super_admins WHERE email = $1`,
      [email],
    );

    if (existingAdmin.length > 0) {
      console.log('⚠️  Super admin with this email already exists');
      console.log(
        'If you want to create a new super admin, use a different email address',
      );
      await dataSource.destroy();
      return;
    }

    // Hash password
    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS || '12');
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Insert super admin
    await dataSource.query(
      `INSERT INTO super_admins (id, full_name, email, password, is_active, created_at, updated_at)
       VALUES (gen_random_uuid(), $1, $2, $3, $4, NOW(), NOW())`,
      [fullName, email, hashedPassword, true],
    );

    console.log('');
    console.log('✅ Super admin created successfully!');
    console.log('');
    console.log(
      '📧 Email: ' + email.substring(0, 3) + '***@' + email.split('@')[1],
    );
    console.log('🔒 Password: (securely stored)');
    console.log('');
    console.log('⚠️  IMPORTANT:');
    console.log('   1. Login immediately and change your password');
    console.log('   2. Never share these credentials with anyone');
    console.log('   3. Store the password in a secure location');
    console.log('');

    await dataSource.destroy();
  } catch (error) {
    console.error('❌ Error seeding super admin:', error);
    process.exit(1);
  }
}

seedSuperAdmin();

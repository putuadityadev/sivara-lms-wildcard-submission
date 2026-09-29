import { DataSource } from 'typeorm';
import { User, UserRole } from '../user/entities/user.entity';
import * as bcrypt from 'bcryptjs';
import { config } from 'dotenv';

// Load environment variables
config();

// Database configuration
const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT ?? '5432'),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
  database: process.env.DB_NAME || 'sevira_lms',
  entities: [User],
  synchronize: false,
  logging: true,
});

async function seedAdmin() {
  try {
    // Initialize database connection
    await AppDataSource.initialize();
    console.log('Database connection established');

    const userRepository = AppDataSource.getRepository(User);

    // Check if admin already exists
    const existingAdmin = await userRepository.findOne({
      where: { role: UserRole.PRINCIPAL },
    });

    if (existingAdmin) {
      console.log('Admin PRINCIPAL already exists:', existingAdmin.email);
      console.log('Skipping admin creation...');
      return;
    }

    // Default admin data
    const adminData = {
      fullName: 'Administrator',
      email: 'admin@sevira.com',
      password: process.env.ADMIN_DEFAULT_PASSWORD || 'Admin123!',
      role: UserRole.PRINCIPAL,
      IDNumber: 'ADMIN001',
    };

    // Hash password
    const hashedPassword = await bcrypt.hash(adminData.password, 12);

    // Create admin user
    const admin = new User();
    admin.fullName = adminData.fullName;
    admin.email = adminData.email;
    admin.password = hashedPassword;
    admin.role = adminData.role;
    admin.IDNumber = adminData.IDNumber;
    admin.createdAt = new Date();
    admin.updatedAt = new Date();

    // Save admin to database
    const savedAdmin = await userRepository.save(admin);

    console.log('✅ Admin PRINCIPAL created successfully!');
    console.log('📧 Email:', savedAdmin.email);
    console.log('🔑 Password:', adminData.password);
    console.log('👤 Role:', savedAdmin.role);
    console.log('🆔 ID Number:', savedAdmin.IDNumber);
    console.log('');
    console.log(
      '⚠️  IMPORTANT: Please change the default password after first login!',
    );
  } catch (error) {
    console.error('❌ Error seeding admin:', error);
    throw error;
  } finally {
    // Close database connection
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
      console.log('Database connection closed');
    }
  }
}

// Run the seeding function
if (require.main === module) {
  seedAdmin()
    .then(() => {
      console.log('🎉 Admin seeding completed successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Admin seeding failed:', error);
      process.exit(1);
    });
}

export { seedAdmin };

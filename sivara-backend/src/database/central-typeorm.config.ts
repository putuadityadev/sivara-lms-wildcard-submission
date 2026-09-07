import { DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { config } from 'dotenv';

// Load environment variables
config();

const configService = new ConfigService();

/**
 * Central database TypeORM configuration
 * Used for tenant metadata, super admin accounts, and audit logs
 */
export default new DataSource({
  type: 'postgres',
  host: configService.get('CENTRAL_DB_HOST') || 'localhost',
  port: configService.get('CENTRAL_DB_PORT') || 5432,
  username: configService.get('CENTRAL_DB_USERNAME') || 'postgres',
  password: configService.get('CENTRAL_DB_PASSWORD') || 'password',
  database: configService.get('CENTRAL_DB_NAME') || 'sevira_central',
  entities: ['src/extranet/entities/*{.ts,.js}'],
  migrations: ['src/database/central-migrations/*{.ts,.js}'],
  synchronize: false,
  logging: true,
});

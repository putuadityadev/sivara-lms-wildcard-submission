import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

/**
 * Tenant status enumeration
 * Represents the lifecycle states of a tenant
 */
export enum TenantStatus {
  PENDING = 'pending',
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
}

/**
 * Tenant entity for the central database
 * Stores metadata about each school/organization using Sivara LMS
 */
@Entity('tenants')
export class Tenant {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'varchar', length: 50, unique: true })
  slug: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  domain: string;

  @Column({ name: 'database_name', type: 'varchar', length: 100 })
  databaseName: string;

  @Column({
    name: 'database_host',
    type: 'varchar',
    length: 255,
    default: 'localhost',
  })
  databaseHost: string;

  @Column({ name: 'database_port', type: 'int', default: 5432 })
  databasePort: number;

  @Column({
    type: 'enum',
    enum: TenantStatus,
    default: TenantStatus.PENDING,
  })
  status: TenantStatus;

  @Column({ name: 'admin_email', type: 'varchar', length: 255 })
  adminEmail: string;

  @Column({ name: 'admin_name', type: 'varchar', length: 100 })
  adminName: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}


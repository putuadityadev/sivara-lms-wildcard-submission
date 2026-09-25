import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('school_settings')
export class SchoolSetting {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 20, default: '' })
  npsn: string;

  @Column({
    name: 'school_name',
    type: 'varchar',
    length: 150,
    default: '',
  })
  schoolName: string;

  @Column({
    name: 'education_level',
    type: 'varchar',
    length: 50,
    default: '',
  })
  educationLevel: string;

  @Column({
    name: 'school_status',
    type: 'varchar',
    length: 30,
    default: 'Negeri',
  })
  schoolStatus: string;

  @Column({ type: 'varchar', length: 30, default: '' })
  accreditation: string;

  @Column({
    name: 'headmaster_name',
    type: 'varchar',
    length: 100,
    default: '',
  })
  headmasterName: string;

  @Column({
    name: 'headmaster_nip',
    type: 'varchar',
    length: 50,
    default: '',
  })
  headmasterNip: string;

  @Column({
    type: 'text',
    default: '',
  })
  address: string;

  @Column({ type: 'varchar', length: 100, default: '' })
  village: string;

  @Column({ type: 'varchar', length: 100, default: '' })
  district: string;

  @Column({ type: 'varchar', length: 100, default: '' })
  city: string;

  @Column({ type: 'varchar', length: 100, default: '' })
  province: string;

  @Column({
    name: 'postal_code',
    type: 'varchar',
    length: 10,
    default: '',
  })
  postalCode: string;

  @Column({ type: 'varchar', length: 30, default: '' })
  phone: string;

  @Column({
    type: 'varchar',
    length: 100,
    default: '',
  })
  email: string;

  @Column({
    type: 'varchar',
    length: 150,
    default: '',
  })
  website: string;

  @Column({
    name: 'logo_url',
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  logoUrl: string | null;

  @Column({
    name: 'background_url',
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  backgroundUrl: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}

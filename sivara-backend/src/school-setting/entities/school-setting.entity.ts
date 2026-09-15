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

  @Column({ type: 'varchar', length: 20, default: '50103456' })
  npsn: string;

  @Column({
    name: 'school_name',
    type: 'varchar',
    length: 150,
    default: 'SMP Negeri 6 Denpasar',
  })
  schoolName: string;

  @Column({
    name: 'education_level',
    type: 'varchar',
    length: 50,
    default: 'Sekolah Menengah Pertama (SMP)',
  })
  educationLevel: string;

  @Column({
    name: 'school_status',
    type: 'varchar',
    length: 30,
    default: 'Negeri',
  })
  schoolStatus: string;

  @Column({ type: 'varchar', length: 30, default: 'A (Unggul)' })
  accreditation: string;

  @Column({
    name: 'headmaster_name',
    type: 'varchar',
    length: 100,
    default: 'Dra. Hj. Sri Wahyuni, M.Pd.',
  })
  headmasterName: string;

  @Column({
    name: 'headmaster_nip',
    type: 'varchar',
    length: 50,
    default: '196805121994032001',
  })
  headmasterNip: string;

  @Column({
    type: 'text',
    default: 'Jl. Pendidikan No. 45, Kompleks Pendidikan Terpadu',
  })
  address: string;

  @Column({ type: 'varchar', length: 100, default: 'Kertajaya' })
  village: string;

  @Column({ type: 'varchar', length: 100, default: 'Padalarang' })
  district: string;

  @Column({ type: 'varchar', length: 100, default: 'Kota Denpasar' })
  city: string;

  @Column({ type: 'varchar', length: 100, default: 'Bali' })
  province: string;

  @Column({
    name: 'postal_code',
    type: 'varchar',
    length: 10,
    default: '80111',
  })
  postalCode: string;

  @Column({ type: 'varchar', length: 30, default: '(0361) 223456' })
  phone: string;

  @Column({
    type: 'varchar',
    length: 100,
    default: 'tatausaha@smpn6denpasar.sch.id',
  })
  email: string;

  @Column({
    type: 'varchar',
    length: 150,
    default: 'https://smpn6denpasar.sch.id',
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

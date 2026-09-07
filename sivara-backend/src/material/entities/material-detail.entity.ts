import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Material } from './material.entity';

export enum MaterialDetailContentType {
  PDF = 'pdf',
  YOUTUBE = 'youtube',
  EXTERNAL_LINK = 'external_link',
}

@Entity('material_details')
@Index(['material_id'])
@Index(['content_type'])
@Index(['material_id', 'order_index'])
export class MaterialDetail {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Field Wajib: Material ID (relasi ke tabel materials)
  @Column({ type: 'uuid' })
  material_id: string;

  // Field Wajib: Jenis konten (PDF, YouTube, External Link)
  @Column({
    type: 'enum',
    enum: MaterialDetailContentType,
  })
  content_type: MaterialDetailContentType;

  // Field Wajib: Judul konten
  @Column({ type: 'varchar', length: 255 })
  title: string;

  // Field Opsional: Deskripsi konten
  @Column({ type: 'text', nullable: true })
  description?: string;

  // Field Opsional: Path file untuk PDF
  @Column({ type: 'varchar', length: 500, nullable: true })
  file_path?: string;

  // Field Opsional: URL eksternal
  @Column({ type: 'varchar', length: 1000, nullable: true })
  external_url?: string;

  // Field Opsional: URL YouTube
  @Column({ type: 'varchar', length: 500, nullable: true })
  youtube_url?: string;

  // Field Opsional: YouTube Video ID (extracted from URL)
  @Column({ type: 'varchar', length: 50, nullable: true })
  youtube_video_id?: string;

  // Field Opsional: Ukuran file (untuk PDF)
  @Column({ type: 'bigint', nullable: true })
  file_size?: number;

  // Field Opsional: Tipe file (untuk PDF)
  @Column({ type: 'varchar', length: 100, nullable: true })
  file_type?: string;

  // Field untuk urutan konten
  @Column({ type: 'smallint', default: 1 })
  order_index: number;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // Relasi ke Material
  @ManyToOne(() => Material, (material) => material.materialDetails, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'material_id' })
  material: Material;
}

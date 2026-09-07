import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { v4 as uuidv4 } from 'uuid';
import {
  SupervisionTemplate,
  TemplateType,
  ScoringType,
  TemplateStructure,
  ScoringRules,
} from '../supervision/entities/supervision-template.entity';
import { AcademicYear } from '../academic-year/entities/academic-year.entity';
import { User, UserRole } from '../user/entities/user.entity';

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
  entities: [SupervisionTemplate, AcademicYear, User],
  synchronize: false,
  logging: true,
});

/**
 * Weekly Monitoring Template
 * Simplified template for weekly supervision with auto-check integration
 */
function createWeeklyMonitoringTemplate(): {
  structure: TemplateStructure;
  scoringRules: ScoringRules;
} {
  const structure: TemplateStructure = {
    sections: [
      {
        id: uuidv4(),
        name: 'Kelengkapan Administrasi',
        description: 'Kelengkapan dokumen dan administrasi pembelajaran',
        orderIndex: 1,
        indicators: [
          {
            id: uuidv4(),
            name: 'RPP/Modul Ajar',
            description: 'RPP atau Modul Ajar tersedia dan sesuai',
            scoringType: ScoringType.EXISTS,
            orderIndex: 1,
            isRequired: true,
          },
          {
            id: uuidv4(),
            name: 'Presensi Siswa',
            description: 'Presensi siswa terisi lengkap',
            scoringType: ScoringType.EXISTS,
            orderIndex: 2,
            isRequired: true,
          },
        ],
      },
      {
        id: uuidv4(),
        name: 'Materi Pembelajaran',
        description: 'Kelengkapan dan kualitas materi pembelajaran',
        orderIndex: 2,
        indicators: [
          {
            id: uuidv4(),
            name: 'Materi Minggu Ini',
            description: 'Materi pembelajaran minggu ini tersedia',
            scoringType: ScoringType.EXISTS,
            orderIndex: 1,
            isRequired: true,
          },
          {
            id: uuidv4(),
            name: 'Kesesuaian Materi',
            description: 'Materi sesuai dengan RPP dan tujuan pembelajaran',
            scoringType: ScoringType.SCALE_0_2,
            orderIndex: 2,
            isRequired: true,
          },
        ],
      },
      {
        id: uuidv4(),
        name: 'Asesmen',
        description: 'Pelaksanaan asesmen dan evaluasi',
        orderIndex: 3,
        indicators: [
          {
            id: uuidv4(),
            name: 'Tugas/Asesmen',
            description: 'Tugas atau asesmen tersedia untuk minggu ini',
            scoringType: ScoringType.EXISTS,
            orderIndex: 1,
            isRequired: true,
          },
          {
            id: uuidv4(),
            name: 'Feedback Tugas',
            description: 'Feedback diberikan untuk tugas siswa',
            scoringType: ScoringType.YES_NO,
            orderIndex: 2,
            isRequired: false,
          },
        ],
      },
      {
        id: uuidv4(),
        name: 'Catatan Tambahan',
        description: 'Catatan observasi dan hal-hal penting lainnya',
        orderIndex: 4,
        indicators: [
          {
            id: uuidv4(),
            name: 'Catatan Khusus',
            description: 'Catatan khusus atau hal yang perlu diperhatikan',
            scoringType: ScoringType.CUSTOM_TEXT,
            orderIndex: 1,
            isRequired: false,
          },
        ],
      },
    ],
  };

  const scoringRules: ScoringRules = {
    rules: [
      {
        minPercentage: 90,
        maxPercentage: 100,
        categoryName: 'Sangat Baik',
        categoryColor: '#10b981',
        orderIndex: 1,
      },
      {
        minPercentage: 75,
        maxPercentage: 89,
        categoryName: 'Baik',
        categoryColor: '#3b82f6',
        orderIndex: 2,
      },
      {
        minPercentage: 60,
        maxPercentage: 74,
        categoryName: 'Cukup',
        categoryColor: '#f59e0b',
        orderIndex: 3,
      },
      {
        minPercentage: 0,
        maxPercentage: 59,
        categoryName: 'Perlu Perbaikan',
        categoryColor: '#ef4444',
        orderIndex: 4,
      },
    ],
  };

  return { structure, scoringRules };
}

/**
 * Formal Supervision Template
 * Comprehensive template for formal supervision with detailed indicators
 */
function createFormalSupervisionTemplate(): {
  structure: TemplateStructure;
  scoringRules: ScoringRules;
} {
  const structure: TemplateStructure = {
    sections: [
      {
        id: uuidv4(),
        name: 'Perencanaan Pembelajaran',
        description: 'Kualitas perencanaan dan persiapan pembelajaran',
        orderIndex: 1,
        indicators: [
          {
            id: uuidv4(),
            name: 'Kelengkapan RPP',
            description: 'RPP lengkap dengan komponen yang diperlukan',
            scoringType: ScoringType.SCALE_0_2,
            orderIndex: 1,
            isRequired: true,
          },
          {
            id: uuidv4(),
            name: 'Tujuan Pembelajaran',
            description: 'Tujuan pembelajaran jelas, terukur, dan sesuai CP',
            scoringType: ScoringType.SCALE_0_2,
            orderIndex: 2,
            isRequired: true,
          },
          {
            id: uuidv4(),
            name: 'Kesesuaian Materi',
            description: 'Materi sesuai dengan tujuan dan karakteristik siswa',
            scoringType: ScoringType.SCALE_0_2,
            orderIndex: 3,
            isRequired: true,
          },
          {
            id: uuidv4(),
            name: 'Metode Pembelajaran',
            description: 'Metode pembelajaran bervariasi dan sesuai',
            scoringType: ScoringType.SCALE_0_2,
            orderIndex: 4,
            isRequired: true,
          },
        ],
      },
      {
        id: uuidv4(),
        name: 'Pelaksanaan Pembelajaran',
        description: 'Kualitas pelaksanaan pembelajaran di kelas',
        orderIndex: 2,
        indicators: [
          {
            id: uuidv4(),
            name: 'Kegiatan Pembuka',
            description: 'Apersepsi dan motivasi siswa dilakukan dengan baik',
            scoringType: ScoringType.SCALE_0_2,
            orderIndex: 1,
            isRequired: true,
          },
          {
            id: uuidv4(),
            name: 'Penguasaan Materi',
            description: 'Guru menguasai materi dengan baik',
            scoringType: ScoringType.SCALE_0_2,
            orderIndex: 2,
            isRequired: true,
          },
          {
            id: uuidv4(),
            name: 'Strategi Pembelajaran',
            description: 'Strategi pembelajaran efektif dan melibatkan siswa',
            scoringType: ScoringType.SCALE_0_2,
            orderIndex: 3,
            isRequired: true,
          },
          {
            id: uuidv4(),
            name: 'Penggunaan Media',
            description: 'Media pembelajaran digunakan secara efektif',
            scoringType: ScoringType.SCALE_0_2,
            orderIndex: 4,
            isRequired: true,
          },
          {
            id: uuidv4(),
            name: 'Interaksi dengan Siswa',
            description:
              'Interaksi positif dan komunikasi efektif dengan siswa',
            scoringType: ScoringType.SCALE_0_2,
            orderIndex: 5,
            isRequired: true,
          },
          {
            id: uuidv4(),
            name: 'Pengelolaan Kelas',
            description: 'Kelas dikelola dengan baik dan kondusif',
            scoringType: ScoringType.SCALE_0_2,
            orderIndex: 6,
            isRequired: true,
          },
        ],
      },
      {
        id: uuidv4(),
        name: 'Penilaian dan Evaluasi',
        description: 'Pelaksanaan penilaian dan evaluasi pembelajaran',
        orderIndex: 3,
        indicators: [
          {
            id: uuidv4(),
            name: 'Teknik Penilaian',
            description: 'Teknik penilaian sesuai dengan tujuan pembelajaran',
            scoringType: ScoringType.SCALE_0_2,
            orderIndex: 1,
            isRequired: true,
          },
          {
            id: uuidv4(),
            name: 'Instrumen Penilaian',
            description: 'Instrumen penilaian valid dan reliabel',
            scoringType: ScoringType.SCALE_0_2,
            orderIndex: 2,
            isRequired: true,
          },
          {
            id: uuidv4(),
            name: 'Pemberian Feedback',
            description:
              'Feedback diberikan secara konstruktif dan tepat waktu',
            scoringType: ScoringType.SCALE_0_2,
            orderIndex: 3,
            isRequired: true,
          },
        ],
      },
      {
        id: uuidv4(),
        name: 'Profesionalisme Guru',
        description: 'Sikap dan profesionalisme guru',
        orderIndex: 4,
        indicators: [
          {
            id: uuidv4(),
            name: 'Kedisiplinan',
            description: 'Guru disiplin waktu dan administrasi',
            scoringType: ScoringType.SCALE_0_2,
            orderIndex: 1,
            isRequired: true,
          },
          {
            id: uuidv4(),
            name: 'Penampilan',
            description: 'Penampilan rapi dan profesional',
            scoringType: ScoringType.YES_NO,
            orderIndex: 2,
            isRequired: true,
          },
          {
            id: uuidv4(),
            name: 'Sikap dan Perilaku',
            description: 'Sikap dan perilaku mencerminkan nilai-nilai pendidik',
            scoringType: ScoringType.SCALE_0_2,
            orderIndex: 3,
            isRequired: true,
          },
        ],
      },
      {
        id: uuidv4(),
        name: 'Catatan dan Rekomendasi',
        description: 'Catatan observasi dan rekomendasi perbaikan',
        orderIndex: 5,
        indicators: [
          {
            id: uuidv4(),
            name: 'Kekuatan',
            description: 'Aspek yang sudah baik dan perlu dipertahankan',
            scoringType: ScoringType.CUSTOM_TEXT,
            orderIndex: 1,
            isRequired: false,
          },
          {
            id: uuidv4(),
            name: 'Area Perbaikan',
            description: 'Aspek yang perlu ditingkatkan',
            scoringType: ScoringType.CUSTOM_TEXT,
            orderIndex: 2,
            isRequired: false,
          },
        ],
      },
    ],
  };

  const scoringRules: ScoringRules = {
    rules: [
      {
        minPercentage: 90,
        maxPercentage: 100,
        categoryName: 'Amat Baik',
        categoryColor: '#10b981',
        orderIndex: 1,
      },
      {
        minPercentage: 80,
        maxPercentage: 89,
        categoryName: 'Baik',
        categoryColor: '#3b82f6',
        orderIndex: 2,
      },
      {
        minPercentage: 70,
        maxPercentage: 79,
        categoryName: 'Cukup',
        categoryColor: '#f59e0b',
        orderIndex: 3,
      },
      {
        minPercentage: 60,
        maxPercentage: 69,
        categoryName: 'Kurang',
        categoryColor: '#f97316',
        orderIndex: 4,
      },
      {
        minPercentage: 0,
        maxPercentage: 59,
        categoryName: 'Sangat Kurang',
        categoryColor: '#ef4444',
        orderIndex: 5,
      },
    ],
  };

  return { structure, scoringRules };
}

async function seedSupervisionTemplates() {
  try {
    // Initialize database connection
    await AppDataSource.initialize();
    console.log('✅ Database connection established');

    const templateRepository = AppDataSource.getRepository(SupervisionTemplate);
    const academicYearRepository = AppDataSource.getRepository(AcademicYear);
    const userRepository = AppDataSource.getRepository(User);

    // Get active academic year
    const activeAcademicYear = await academicYearRepository.findOne({
      where: { is_active: true },
      order: { created_at: 'DESC' },
    });

    if (!activeAcademicYear) {
      console.error('❌ No active academic year found');
      console.log(
        'Please create an academic year first before seeding templates',
      );
      return;
    }

    console.log(
      `📅 Using academic year: ${activeAcademicYear.year} - ${activeAcademicYear.semester}`,
    );

    // Get a principal user to set as creator
    const principal = await userRepository.findOne({
      where: { role: UserRole.PRINCIPAL },
    });

    if (!principal) {
      console.error('❌ No principal user found');
      console.log(
        'Please create a principal user first before seeding templates',
      );
      return;
    }

    console.log(
      `👤 Using principal: ${principal.fullName} (${principal.email})`,
    );

    // Check if templates already exist for this academic year
    const existingWeekly = await templateRepository.findOne({
      where: {
        type: TemplateType.WEEKLY_MONITORING,
        academicYearId: activeAcademicYear.id,
      },
    });

    const existingFormal = await templateRepository.findOne({
      where: {
        type: TemplateType.FORMAL_SUPERVISION,
        academicYearId: activeAcademicYear.id,
      },
    });

    // Seed Weekly Monitoring Template
    if (existingWeekly) {
      console.log('⚠️  Weekly Monitoring template already exists, skipping...');
    } else {
      const weeklyTemplate = createWeeklyMonitoringTemplate();
      const weekly = new SupervisionTemplate();
      weekly.name = 'Monitoring Mingguan';
      weekly.description =
        'Template untuk monitoring pembelajaran mingguan dengan fokus pada kelengkapan administrasi dan materi';
      weekly.type = TemplateType.WEEKLY_MONITORING;
      weekly.structure = weeklyTemplate.structure;
      weekly.scoringRules = weeklyTemplate.scoringRules;
      weekly.isActive = true;
      weekly.createdBy = principal.id;
      weekly.academicYearId = activeAcademicYear.id;

      await templateRepository.save(weekly);
      console.log('✅ Weekly Monitoring template created successfully');
      console.log(`   - Sections: ${weekly.structure.sections.length}`);
      console.log(
        `   - Total indicators: ${weekly.structure.sections.reduce((sum, s) => sum + s.indicators.length, 0)}`,
      );
    }

    // Seed Formal Supervision Template
    if (existingFormal) {
      console.log(
        '⚠️  Formal Supervision template already exists, skipping...',
      );
    } else {
      const formalTemplate = createFormalSupervisionTemplate();
      const formal = new SupervisionTemplate();
      formal.name = 'Supervisi Formal';
      formal.description =
        'Template untuk supervisi formal dengan observasi kelas lengkap dan penilaian komprehensif';
      formal.type = TemplateType.FORMAL_SUPERVISION;
      formal.structure = formalTemplate.structure;
      formal.scoringRules = formalTemplate.scoringRules;
      formal.isActive = true;
      formal.createdBy = principal.id;
      formal.academicYearId = activeAcademicYear.id;

      await templateRepository.save(formal);
      console.log('✅ Formal Supervision template created successfully');
      console.log(`   - Sections: ${formal.structure.sections.length}`);
      console.log(
        `   - Total indicators: ${formal.structure.sections.reduce((sum, s) => sum + s.indicators.length, 0)}`,
      );
    }

    console.log('');
    console.log('🎉 Template seeding completed successfully!');
    console.log('');
    console.log('📋 Summary:');
    console.log(
      '   - Weekly Monitoring: Simplified template for weekly checks',
    );
    console.log(
      '   - Formal Supervision: Comprehensive template for formal observations',
    );
    console.log('');
    console.log('💡 Next steps:');
    console.log('   1. Review templates in the admin panel');
    console.log('   2. Customize templates if needed');
    console.log('   3. Start using templates for supervision');
  } catch (error) {
    console.error('❌ Error seeding supervision templates:', error);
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
  seedSupervisionTemplates()
    .then(() => {
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Template seeding failed:', error);
      process.exit(1);
    });
}

export { seedSupervisionTemplates };

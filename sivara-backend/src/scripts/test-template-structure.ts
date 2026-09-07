/**
 * Test script to validate template structure without database connection
 * This script validates that the template structures are correctly formed
 */

import { v4 as uuidv4 } from 'uuid';
import {
  TemplateType,
  ScoringType,
  TemplateStructure,
  ScoringRules,
} from '../supervision/entities/supervision-template.entity';

/**
 * Weekly Monitoring Template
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

function validateTemplate(
  name: string,
  template: { structure: TemplateStructure; scoringRules: ScoringRules },
): boolean {
  console.log(`\n📋 Validating ${name}...`);

  let isValid = true;

  // Validate structure
  if (!template.structure || !template.structure.sections) {
    console.error('❌ Invalid structure: missing sections');
    return false;
  }

  console.log(`✅ Sections: ${template.structure.sections.length}`);

  let totalIndicators = 0;
  let requiredIndicators = 0;

  template.structure.sections.forEach((section, idx) => {
    if (!section.id || !section.name || !section.indicators) {
      console.error(`❌ Invalid section at index ${idx}`);
      isValid = false;
      return;
    }

    totalIndicators += section.indicators.length;
    requiredIndicators += section.indicators.filter((i) => i.isRequired).length;

    section.indicators.forEach((indicator, iIdx) => {
      if (!indicator.id || !indicator.name || !indicator.scoringType) {
        console.error(
          `❌ Invalid indicator at section ${idx}, indicator ${iIdx}`,
        );
        isValid = false;
      }
    });
  });

  console.log(`✅ Total indicators: ${totalIndicators}`);
  console.log(`✅ Required indicators: ${requiredIndicators}`);

  // Validate scoring rules
  if (!template.scoringRules || !template.scoringRules.rules) {
    console.error('❌ Invalid scoring rules: missing rules');
    return false;
  }

  console.log(`✅ Scoring categories: ${template.scoringRules.rules.length}`);

  template.scoringRules.rules.forEach((rule, idx) => {
    if (
      rule.minPercentage === undefined ||
      rule.maxPercentage === undefined ||
      !rule.categoryName ||
      !rule.categoryColor
    ) {
      console.error(`❌ Invalid scoring rule at index ${idx}`);
      isValid = false;
    }
  });

  if (isValid) {
    console.log(`✅ ${name} is valid!`);
  }

  return isValid;
}

function main() {
  console.log('🧪 Testing Template Structures\n');
  console.log('='.repeat(50));

  const weeklyTemplate = createWeeklyMonitoringTemplate();
  const weeklyValid = validateTemplate(
    'Weekly Monitoring Template',
    weeklyTemplate,
  );

  console.log('\n' + '='.repeat(50));

  const formalTemplate = createFormalSupervisionTemplate();
  const formalValid = validateTemplate(
    'Formal Supervision Template',
    formalTemplate,
  );

  console.log('\n' + '='.repeat(50));
  console.log('\n📊 Summary:');
  console.log(`Weekly Monitoring: ${weeklyValid ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Formal Supervision: ${formalValid ? '✅ PASS' : '❌ FAIL'}`);

  if (weeklyValid && formalValid) {
    console.log('\n🎉 All templates are valid!');
    console.log('\n💡 Next step: Run the seeder with database connection');
    console.log('   npm run seed:supervision-templates');
    process.exit(0);
  } else {
    console.log('\n❌ Some templates are invalid. Please fix the errors.');
    process.exit(1);
  }
}

main();

// ==============================|| SIVARA LMS — STUDENT GRADES VIEW ||============================== //

import { IconAward, IconChartBar, IconReportAnalytics, IconChecklist } from '@tabler/icons-react';
import RolePlaceholderCard from 'ui-component/cards/RolePlaceholderCard';

export default function StudentGrades() {
  return (
    <RolePlaceholderCard
      role="student"
      roleLabel="Siswa"
      title="Nilai & Rapor Akademik"
      subtitle="Pantau rekapan capaian kompetensi, progres nilai harian, dan ketuntasan belajar."
      icon={IconAward}
      badgeColor="success"
      features={[
        {
          title: 'Rekap Rapor Semester',
          description: 'Rangkuman nilai akhir per mata pelajaran, predikat kelulusan, dan status KKM.',
          icon: IconReportAnalytics,
          status: 'Inisialisasi Role Siswa'
        },
        {
          title: 'Grafik Capaian Belajar',
          description: 'Visualisasi performa akademik sepanjang semester untuk memotivasi belajar.',
          icon: IconChartBar,
          status: 'Inisialisasi Role Siswa'
        },
        {
          title: 'Rincian Tugas & Ulangan',
          description: 'Riwayat terperinci bobot nilai dari setiap tugas, kuis, dan ujian.',
          icon: IconChecklist,
          status: 'Inisialisasi Role Siswa'
        }
      ]}
    />
  );
}

// ==============================|| SIVARA LMS — PRINCIPAL REPORTS VIEW ||============================== //

import { IconFileAnalytics, IconPrinter, IconFileSpreadsheet, IconChartDots } from '@tabler/icons-react';
import RolePlaceholderCard from 'ui-component/cards/RolePlaceholderCard';

export default function PrincipalReports() {
  return (
    <RolePlaceholderCard
      role="principal"
      roleLabel="Kepala Sekolah"
      title="Laporan & Rekapitulasi Akademik"
      subtitle="Unduh dan cetak laporan presensi, nilai rapor, dan rekapitulasi evaluasi institusi."
      icon={IconFileAnalytics}
      badgeColor="orange"
      features={[
        {
          title: 'Ekspor Rekap Presensi Sekolah',
          description: 'Laporan kehadiran bulanan dan semesteran dalam format PDF dan Excel resmi sekolah.',
          icon: IconFileSpreadsheet,
          status: 'Inisialisasi Role Kepsek'
        },
        {
          title: 'Rekapitulasi Nilai & Leger Rapor',
          description: 'Cetak leger nilai siswa per jenjang kelas untuk evaluasi kenaikan kelas dan kelulusan.',
          icon: IconPrinter,
          status: 'Inisialisasi Role Kepsek'
        },
        {
          title: 'Laporan Analisis Mutu Sekolah',
          description: 'Dokumentasi mutu pembelajaran untuk pelaporan ke dinas pendidikan dan yayasan.',
          icon: IconChartDots,
          status: 'Inisialisasi Role Kepsek'
        }
      ]}
    />
  );
}

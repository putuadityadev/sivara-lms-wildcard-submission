// ==============================|| SIVARA LMS — PRINCIPAL CLASS MONITORING VIEW ||============================== //

import { IconSchool, IconCalendarTime, IconDoorEnter, IconCheckupList } from '@tabler/icons-react';
import RolePlaceholderCard from 'ui-component/cards/RolePlaceholderCard';

export default function PrincipalClasses() {
  return (
    <RolePlaceholderCard
      userRole="principal"
      roleLabel="Kepala Sekolah"
      title="Monitoring KBM & Ruang Kelas"
      subtitle="Pantau dinamika pembelajaran dan jalannya sesi tatap muka seluruh rombongan belajar."
      icon={IconSchool}
      badgeColor="orange"
      features={[
        {
          title: 'Status KBM Berjalan (Live)',
          description: 'Melihat sesi yang sedang berlangsung secara realtime di setiap kelas dan laboratorium.',
          icon: IconCalendarTime,
          status: 'Inisialisasi Role Kepsek'
        },
        {
          title: 'Audit Agenda & Jurnal Kelas',
          description: 'Pemeriksaan ringkasan materi dan catatan agenda yang dituliskan guru pada setiap pertemuan.',
          icon: IconDoorEnter,
          status: 'Inisialisasi Role Kepsek'
        },
        {
          title: 'Evaluasi Lingkungan Belajar',
          description: 'Catatan feedback siswa dan tingkat keaktifan kelas dalam pembelajaran digital.',
          icon: IconCheckupList,
          status: 'Inisialisasi Role Kepsek'
        }
      ]}
    />
  );
}

// ==============================|| SIVARA LMS — STUDENT EXAMS VIEW ||============================== //

import { IconFileCheck, IconDeviceLaptop, IconClock, IconAward } from '@tabler/icons-react';
import RolePlaceholderCard from 'ui-component/cards/RolePlaceholderCard';

export default function StudentExams() {
  return (
    <RolePlaceholderCard
      role="student"
      roleLabel="Siswa"
      title="Ujian & Kuis Online Siswa"
      subtitle="Portal pelaksanaan evaluasi, penilaian harian, UTS, UAS, dan kuis interaktif."
      icon={IconFileCheck}
      badgeColor="success"
      features={[
        {
          title: 'Ruang Ujian Online (CBT)',
          description: 'Antarmuka pengerjaan soal pilihan ganda & esai dengan timer hitung mundur akurat.',
          icon: IconDeviceLaptop,
          status: 'Inisialisasi Role Siswa'
        },
        {
          title: 'Jadwal Ujian Terjadwal',
          description: 'Informasi tanggal pelaksanaan, durasi menit, dan tata tertib ujian dari guru.',
          icon: IconClock,
          status: 'Inisialisasi Role Siswa'
        },
        {
          title: 'Hasil Langsung & Pembahasan',
          description: 'Melihat skor perolehan dan lembar kunci jawaban setelah evaluasi berakhir.',
          icon: IconAward,
          status: 'Inisialisasi Role Siswa'
        }
      ]}
    />
  );
}

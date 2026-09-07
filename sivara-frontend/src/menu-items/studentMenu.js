// assets
import {
  IconHome,
  IconCalendarEvent,
  IconClipboardList,
  IconBook,
  IconFileCheck,
  IconAward
} from '@tabler/icons-react';

// ==============================|| SIVARA LMS — STUDENT MENU ITEMS ||============================== //

const studentMenu = {
  id: 'student-menu',
  title: 'Menu Siswa',
  type: 'group',
  children: [
    {
      id: 'student-dashboard',
      title: 'Beranda Belajar',
      type: 'item',
      url: '/student/dashboard',
      icon: IconHome,
      breadcrumbs: false
    },
    {
      id: 'student-classes',
      title: 'Jadwal & Kelas',
      type: 'item',
      url: '/student/classes',
      icon: IconCalendarEvent,
      breadcrumbs: false
    },
    {
      id: 'student-assignments',
      title: 'Tugas Saya',
      type: 'item',
      url: '/student/assignments',
      icon: IconClipboardList,
      breadcrumbs: false
    },
    {
      id: 'student-materials',
      title: 'Materi Pelajaran',
      type: 'item',
      url: '/student/materials',
      icon: IconBook,
      breadcrumbs: false
    },
    {
      id: 'student-exams',
      title: 'Ujian & Kuis',
      type: 'item',
      url: '/student/exams',
      icon: IconFileCheck,
      breadcrumbs: false
    },
    {
      id: 'student-grades',
      title: 'Nilai & Rapor',
      type: 'item',
      url: '/student/grades',
      icon: IconAward,
      breadcrumbs: false
    }
  ]
};

export default studentMenu;

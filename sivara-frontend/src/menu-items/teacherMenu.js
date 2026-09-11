// assets
import {
  IconHome,
  IconSchool,
  IconCalendarCheck,
  IconClipboardText,
  IconBook,
  IconFileCheck
} from '@tabler/icons-react';

// ==============================|| SIVARA LMS — TEACHER MENU ITEMS ||============================== //

const teacherMenu = {
  id: 'teacher-menu',
  title: 'Menu Utama',
  type: 'group',
  children: [
    {
      id: 'dashboard',
      title: 'Beranda',
      type: 'item',
      url: '/teacher/dashboard',
      icon: IconHome,
      breadcrumbs: false
    },
    {
      id: 'classes',
      title: 'Kelas',
      type: 'item',
      url: '/teacher/classes',
      icon: IconSchool,
      breadcrumbs: false
    },
    {
      id: 'attendance',
      title: 'Absensi',
      type: 'item',
      url: '/teacher/attendance',
      icon: IconCalendarCheck,
      breadcrumbs: false
    },
    {
      id: 'assignments',
      title: 'Tugas',
      type: 'item',
      url: '/teacher/assignments',
      icon: IconClipboardText,
      breadcrumbs: false
    },
    {
      id: 'materials',
      title: 'Materi',
      type: 'item',
      url: '/teacher/materials',
      icon: IconBook,
      breadcrumbs: false
    },
    {
      id: 'exams',
      title: 'Ujian',
      type: 'item',
      url: '/teacher/exams',
      icon: IconFileCheck,
      breadcrumbs: false
    }
  ]
};

export default teacherMenu;

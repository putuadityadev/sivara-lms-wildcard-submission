// assets
import {
  IconSettings,
  IconUsers,
  IconLayoutDashboard,
  IconSchool,
  IconBooks,
  IconBriefcase,
  IconCalendarTime,
  IconCertificate,
  IconAward,
  IconCalendarEvent,
  IconUserCheck,
  IconDeviceLaptop,
  IconFileAnalytics
} from '@tabler/icons-react';

// ==============================|| SIVARA LMS — ADMIN MENU ITEMS ||============================== //

const adminMenu = {
  id: 'admin-menu',
  title: 'Menu Administrator',
  type: 'group',
  children: [
    {
      id: 'admin-dashboard',
      title: 'Dashboard',
      type: 'item',
      url: '/admin/dashboard',
      icon: IconLayoutDashboard,
      breadcrumbs: false
    },
    {
      id: 'admin-academic-years',
      title: 'Periode Akademik',
      type: 'item',
      url: '/admin/academic-years',
      icon: IconCalendarTime,
      breadcrumbs: false
    },
    {
      id: 'admin-users',
      title: 'Data Pengguna',
      type: 'item',
      url: '/admin/users',
      icon: IconUsers,
      breadcrumbs: false
    },
    {
      id: 'admin-classes',
      title: 'Rombel & Kelas',
      type: 'item',
      url: '/admin/classes',
      icon: IconSchool,
      breadcrumbs: false
    },
    {
      id: 'admin-subjects',
      title: 'Mata Pelajaran',
      type: 'item',
      url: '/admin/subjects',
      icon: IconBooks,
      breadcrumbs: false
    },
    {
      id: 'admin-academic',
      title: 'Penugasan KBM',
      type: 'item',
      url: '/admin/academic',
      icon: IconBriefcase,
      breadcrumbs: false
    },
    {
      id: 'admin-monitoring-kbm',
      title: 'Monitoring KBM (14 Sesi)',
      type: 'item',
      url: '/admin/monitoring-kbm',
      icon: IconCalendarEvent,
      breadcrumbs: false
    },
    {
      id: 'admin-attendance',
      title: 'Rekapitulasi Presensi',
      type: 'item',
      url: '/admin/attendance',
      icon: IconUserCheck,
      breadcrumbs: false
    },
    {
      id: 'admin-exams-live',
      title: 'Live Ujian CBT',
      type: 'item',
      url: '/admin/exams/live',
      icon: IconDeviceLaptop,
      breadcrumbs: false
    },
    {
      id: 'admin-gradebook',
      title: 'Buku Nilai & Rapor',
      type: 'item',
      url: '/admin/gradebook',
      icon: IconCertificate,
      breadcrumbs: false
    },
    {
      id: 'admin-supervision',
      title: 'Supervisi Guru',
      type: 'item',
      url: '/admin/supervision',
      icon: IconFileAnalytics,
      breadcrumbs: false
    },
    {
      id: 'admin-promotion',
      title: 'Kenaikan & Kelulusan',
      type: 'item',
      url: '/admin/promotion',
      icon: IconAward,
      breadcrumbs: false
    },
    {
      id: 'admin-settings',
      title: 'Pengaturan',
      type: 'item',
      url: '/admin/settings',
      icon: IconSettings,
      breadcrumbs: false
    }
  ]
};

export default adminMenu;

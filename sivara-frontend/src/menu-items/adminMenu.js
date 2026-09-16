// assets
import {
  IconSettings,
  IconUsers,
  IconBuildingArch,
  IconLayoutDashboard,
  IconSchool,
  IconBooks,
  IconBriefcase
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

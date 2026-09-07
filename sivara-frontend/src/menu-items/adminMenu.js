// assets
import {
  IconSettings,
  IconUsers,
  IconBuildingArch,
  IconLayoutDashboard,
  IconShieldLock
} from '@tabler/icons-react';

// ==============================|| SIVARA LMS — ADMIN MENU ITEMS ||============================== //

const adminMenu = {
  id: 'admin-menu',
  title: 'Menu Administrator',
  type: 'group',
  children: [
    {
      id: 'admin-dashboard',
      title: 'Dashboard Admin',
      type: 'item',
      url: '/admin/dashboard',
      icon: IconLayoutDashboard,
      breadcrumbs: false
    },
    {
      id: 'admin-users',
      title: 'Manajemen Pengguna',
      type: 'item',
      url: '/admin/users',
      icon: IconUsers,
      breadcrumbs: false
    },
    {
      id: 'admin-academic',
      title: 'Akademik & Mapel',
      type: 'item',
      url: '/admin/academic',
      icon: IconBuildingArch,
      breadcrumbs: false
    },
    {
      id: 'admin-settings',
      title: 'Pengaturan Sekolah',
      type: 'item',
      url: '/admin/settings',
      icon: IconSettings,
      breadcrumbs: false
    }
  ]
};

export default adminMenu;

// assets
import {
  IconHome,
  IconSchool,
  IconFileAnalytics
} from '@tabler/icons-react';

// ==============================|| SIVARA LMS — PRINCIPAL MENU ITEMS ||============================== //

const principalMenu = {
  id: 'principal-menu',
  title: 'Menu Utama',
  type: 'group',
  children: [
    {
      id: 'principal-dashboard',
      title: 'Beranda',
      type: 'item',
      url: '/principal/dashboard',
      icon: IconHome,
      breadcrumbs: false
    },
    {
      id: 'principal-teachers',
      title: 'Supervisi Guru',
      type: 'item',
      url: '/principal/teachers',
      icon: IconSchool,
      breadcrumbs: false
    },
    {
      id: 'principal-reports',
      title: 'Laporan & Rekapitulasi',
      type: 'item',
      url: '/principal/reports',
      icon: IconFileAnalytics,
      breadcrumbs: false
    }
  ]
};

export default principalMenu;

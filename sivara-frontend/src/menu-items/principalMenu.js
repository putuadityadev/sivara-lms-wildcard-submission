// assets
import {
  IconDashboard,
  IconUsers,
  IconSchool,
  IconChartBar,
  IconFileAnalytics
} from '@tabler/icons-react';

// ==============================|| SIVARA LMS — PRINCIPAL MENU ITEMS ||============================== //

const principalMenu = {
  id: 'principal-menu',
  title: 'Menu Kepala Sekolah',
  type: 'group',
  children: [
    {
      id: 'principal-dashboard',
      title: 'Dashboard Eksekutif',
      type: 'item',
      url: '/principal/dashboard',
      icon: IconDashboard,
      breadcrumbs: false
    },
    {
      id: 'principal-teachers',
      title: 'Supervisi Guru',
      type: 'item',
      url: '/principal/teachers',
      icon: IconUsers,
      breadcrumbs: false
    }
  ]
};

export default principalMenu;

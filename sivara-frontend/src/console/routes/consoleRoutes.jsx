import React, { lazy } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import Loadable from '../../ui-component/Loadable';
import ConsoleLayout from '../layout/ConsoleLayout';
import ConsoleAuthGuard from '../guards/ConsoleAuthGuard';

const ConsoleLoginView = Loadable(lazy(() => import('../views/auth/ConsoleLoginView')));
const ConsoleDashboardView = Loadable(lazy(() => import('../views/dashboard/ConsoleDashboardView')));
const TenantListView = Loadable(lazy(() => import('../views/tenants/TenantListView')));
const TenantDetailView = Loadable(lazy(() => import('../views/tenants/TenantDetailView')));
const ConsoleAuditLogView = Loadable(lazy(() => import('../views/audit/ConsoleAuditLogView')));
const SystemHealthView = Loadable(lazy(() => import('../views/health/SystemHealthView')));

export const consoleRouter = createBrowserRouter([
  {
    path: '/login',
    element: <ConsoleLoginView />,
  },
  {
    path: '/',
    element: (
      <ConsoleAuthGuard>
        <ConsoleLayout />
      </ConsoleAuthGuard>
    ),
    children: [
      {
        path: '/',
        element: <Navigate to="/dashboard" replace />,
      },
      {
        path: '/dashboard',
        element: <ConsoleDashboardView />,
      },
      {
        path: '/tenants',
        element: <TenantListView />,
      },
      {
        path: '/tenants/:id',
        element: <TenantDetailView />,
      },
      {
        path: '/audit-logs',
        element: <ConsoleAuditLogView />,
      },
      {
        path: '/health',
        element: <SystemHealthView />,
      },
      {
        path: '*',
        element: <Navigate to="/dashboard" replace />,
      },
    ],
  },
]);

export default consoleRouter;


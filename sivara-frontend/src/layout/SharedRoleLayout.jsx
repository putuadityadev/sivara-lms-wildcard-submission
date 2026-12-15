import { Outlet } from 'react-router-dom';
import useAuth from 'hooks/useAuth';
import MainLayout from './MainLayout';
import StudentMobileLayout from 'views/student/components/StudentMobileLayout';

/**
 * ========================================================
 * SIVARA LMS — SHARED ROLE LAYOUT
 * ========================================================
 * Selects the appropriate layout based on user's active role.
 * - Students receive the mobile-first app layout (StudentMobileLayout)
 * - Teachers, Admins, and Principals receive the desktop backoffice layout (MainLayout)
 */
export default function SharedRoleLayout() {
  const { role } = useAuth();

  if (role === 'student') {
    return (
      <StudentMobileLayout>
        <Outlet />
      </StudentMobileLayout>
    );
  }

  return <MainLayout />;
}

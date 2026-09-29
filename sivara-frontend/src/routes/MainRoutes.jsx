import { lazy } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

// project imports
import Loadable from 'ui-component/Loadable';
import MainLayout from 'layout/MainLayout';
import SharedRoleLayout from 'layout/SharedRoleLayout';
import StudentMobileLayout from 'views/student/components/StudentMobileLayout';

import AuthGuard from './guards/AuthGuard';
import RoleGuard from './guards/RoleGuard';
import useAuth from 'hooks/useAuth';
import { ROLES } from 'contexts/AuthContext';

// error views
import UnauthorizedPage from 'views/error/UnauthorizedPage';
import NotFoundPage from 'views/error/NotFoundPage';

// ==============================|| SIVARA LMS — MULTI-ROLE MAIN ROUTING ||============================== //

// 1. Teacher Views
const TeacherDashboardPage = Loadable(lazy(() => import('views/teacher/dashboard')));
const TeacherClassesPage = Loadable(lazy(() => import('views/teacher/classes')));
const TeacherAttendancePage = Loadable(lazy(() => import('views/teacher/attendance')));
const TeacherAssignmentsPage = Loadable(lazy(() => import('views/teacher/assignments')));
const TeacherMaterialsPage = Loadable(lazy(() => import('views/teacher/materials')));
const TeacherExamsPage = Loadable(lazy(() => import('views/teacher/exams')));
const TeacherExamSubmissionDetailPage = Loadable(lazy(() => import('views/teacher/exams/ExamSubmissionDetailView')));

// 2. Student Views
const StudentDashboardPage = Loadable(lazy(() => import('views/student/dashboard')));
const StudentClassesPage = Loadable(lazy(() => import('views/student/classes')));
const StudentAssignmentsPage = Loadable(lazy(() => import('views/student/assignments')));
const StudentMaterialsPage = Loadable(lazy(() => import('views/student/materials')));
const StudentExamsPage = Loadable(lazy(() => import('views/student/exams')));
const StudentExamRunnerPage = Loadable(lazy(() => import('views/student/exams/StudentExamRunnerView')));
const StudentGradesPage = Loadable(lazy(() => import('views/student/grades')));

// 3. Principal Views
const PrincipalDashboardPage = Loadable(lazy(() => import('views/principal/dashboard')));
const PrincipalTeachersPage = Loadable(lazy(() => import('views/principal/teachers')));
const PrincipalTeacherDetailPage = Loadable(lazy(() => import('views/principal/teachers/SupervisionDetailPage')));
const PrincipalClassesPage = Loadable(lazy(() => import('views/principal/classes')));
const PrincipalReportsPage = Loadable(lazy(() => import('views/principal/reports')));

// 4. Admin Views
const AdminDashboardPage = Loadable(lazy(() => import('views/admin/dashboard')));
const AdminAcademicYearsPage = Loadable(lazy(() => import('views/admin/academic-years')));
const AdminUsersPage = Loadable(lazy(() => import('views/admin/users')));
const AdminClassesPage = Loadable(lazy(() => import('views/admin/classes')));
const AdminSubjectsPage = Loadable(lazy(() => import('views/admin/subjects')));
const AdminAcademicPage = Loadable(lazy(() => import('views/admin/academic')));
const AdminGradebookPage = Loadable(lazy(() => import('views/admin/gradebook')));
const AdminPromotionPage = Loadable(lazy(() => import('views/admin/promotion')));
const AdminSettingsPage = Loadable(lazy(() => import('views/admin/settings')));
const AdminMonitoringKbmPage = Loadable(lazy(() => import('views/admin/monitoring-kbm')));
const AdminMonitoringSessionDetailPage = Loadable(lazy(() => import('views/admin/monitoring-kbm/SessionDetailView')));
const AdminAttendancePage = Loadable(lazy(() => import('views/admin/attendance')));
const AdminLiveExamPage = Loadable(lazy(() => import('views/admin/exams-live')));
const AdminSupervisionPage = Loadable(lazy(() => import('views/admin/supervision')));

// 5. Shared Views
const ProfilePage = Loadable(lazy(() => import('views/profile')));

/**
 * Dynamic Home Dispatcher:
 * Automatically redirects '/' or '/dashboard' to the user's canonical role dashboard
 * (e.g., /student/dashboard, /teacher/dashboard, /admin/dashboard, /principal/dashboard)
 */
function RoleHomeDispatcher() {
  const { user, role, isLoading } = useAuth();
  if (isLoading) return null;
  const target = user?.homePath || (role ? `/${role}/dashboard` : '/login');
  return <Navigate to={target} replace />;
}

/**
 * Role-Aware Legacy Redirect Dispatcher:
 * Safely resolves un-prefixed legacy routes (e.g. /classes, /assignments) to the
 * corresponding role-specific route based on active user role.
 */
function RoleRedirectDispatcher({ feature }) {
  const { user, role, isLoading } = useAuth();
  const location = useLocation();
  if (isLoading) return null;
  const userRole = role || ROLES.TEACHER;

  const featureMap = {
    classes: {
      student: '/student/classes',
      teacher: '/teacher/classes',
      admin: '/admin/classes',
      principal: '/principal/classes'
    },
    attendance: {
      teacher: '/teacher/attendance',
      admin: '/admin/dashboard',
      principal: '/principal/reports',
      student: '/student/dashboard'
    },
    assignments: {
      student: '/student/assignments',
      teacher: '/teacher/assignments',
      admin: '/admin/dashboard',
      principal: '/principal/dashboard'
    },
    materials: {
      student: '/student/materials',
      teacher: '/teacher/materials',
      admin: '/admin/dashboard',
      principal: '/principal/dashboard'
    },
    exams: {
      student: '/student/exams',
      teacher: '/teacher/exams',
      admin: '/admin/dashboard',
      principal: '/principal/dashboard'
    }
  };

  const target = featureMap[feature]?.[userRole] || user?.homePath || `/${userRole}/dashboard`;
  return <Navigate to={`${target}${location.search}`} replace />;
}

const MainRoutes = {
  path: '/',
  element: <AuthGuard />,
  children: [
    // ─── 1. Canonical Root / Dashboard Dispatchers ───
    {
      index: true,
      element: <RoleHomeDispatcher />
    },
    {
      path: '/',
      element: <RoleHomeDispatcher />
    },
    {
      path: 'dashboard',
      element: <RoleHomeDispatcher />
    },

    // ─── 2. ADMIN ROUTES (Admin RoleGuard + Desktop Layout) ───
    {
      element: <RoleGuard allowedRoles={[ROLES.ADMIN]} />,
      children: [
        {
          element: <MainLayout />,
          children: [
            { path: 'admin/dashboard', element: <AdminDashboardPage /> },
            { path: 'admin/academic-years', element: <AdminAcademicYearsPage /> },
            { path: 'admin/users', element: <AdminUsersPage /> },
            { path: 'admin/classes', element: <AdminClassesPage /> },
            { path: 'admin/classes/:id', element: <AdminClassesPage /> },
            { path: 'admin/subjects', element: <AdminSubjectsPage /> },
            { path: 'admin/academic', element: <AdminAcademicPage /> },
            { path: 'admin/monitoring-kbm', element: <AdminMonitoringKbmPage /> },
            { path: 'admin/monitoring-kbm/sessions/:sessionId', element: <AdminMonitoringSessionDetailPage /> },
            { path: 'admin/monitoring-kbm/session/:sessionId', element: <AdminMonitoringSessionDetailPage /> },
            { path: 'admin/attendance', element: <AdminAttendancePage /> },
            { path: 'admin/exams/live', element: <AdminLiveExamPage /> },
            { path: 'admin/gradebook', element: <AdminGradebookPage /> },
            { path: 'admin/supervision', element: <AdminSupervisionPage /> },
            { path: 'admin/promotion', element: <AdminPromotionPage /> },
            { path: 'admin/settings', element: <AdminSettingsPage /> }
          ]
        }
      ]
    },

    // ─── 3. TEACHER ROUTES (Teacher RoleGuard + Desktop Layout) ───
    {
      element: <RoleGuard allowedRoles={[ROLES.TEACHER]} />,
      children: [
        {
          element: <MainLayout />,
          children: [
            { path: 'teacher/dashboard', element: <TeacherDashboardPage /> },
            { path: 'teacher/classes', element: <TeacherClassesPage /> },
            { path: 'teacher/attendance', element: <TeacherAttendancePage /> },
            { path: 'teacher/assignments', element: <TeacherAssignmentsPage /> },
            { path: 'teacher/assignments/:assignmentId', element: <TeacherAssignmentsPage /> },
            { path: 'teacher/assessment', element: <TeacherAssignmentsPage /> },
            { path: 'teacher/assessment/:assignmentId', element: <TeacherAssignmentsPage /> },
            { path: 'teacher/materials', element: <TeacherMaterialsPage /> },
            { path: 'teacher/exams', element: <TeacherExamsPage /> },
            { path: 'teacher/exams/:examId/submissions/:sessionId', element: <TeacherExamSubmissionDetailPage /> }
          ]
        }
      ]
    },

    // ─── 4. PRINCIPAL ROUTES (Principal RoleGuard + Desktop Layout) ───
    {
      element: <RoleGuard allowedRoles={[ROLES.PRINCIPAL]} />,
      children: [
        {
          element: <MainLayout />,
          children: [
            { path: 'principal/dashboard', element: <PrincipalDashboardPage /> },
            { path: 'principal/teachers', element: <PrincipalTeachersPage /> },
            { path: 'principal/teachers/:id', element: <PrincipalTeacherDetailPage /> },
            { path: 'principal/classes', element: <PrincipalClassesPage /> },
            { path: 'principal/reports', element: <PrincipalReportsPage /> }
          ]
        }
      ]
    },

    // ─── 5. STUDENT ROUTES (Student RoleGuard + Mobile-First App Layout) ───
    {
      element: <RoleGuard allowedRoles={[ROLES.STUDENT]} />,
      children: [
        {
          element: <StudentMobileLayout />,
          children: [
            { path: 'student/dashboard', element: <StudentDashboardPage /> },
            { path: 'student/classes', element: <StudentClassesPage /> },
            { path: 'student/assignments', element: <StudentAssignmentsPage /> },
            { path: 'student/materials', element: <StudentMaterialsPage /> },
            { path: 'student/exams', element: <StudentExamsPage /> },
            { path: 'student/exams/:examId', element: <StudentExamRunnerPage /> },
            { path: 'student/grades', element: <StudentGradesPage /> }
          ]
        }
      ]
    },

    // ─── 6. SHARED ROUTES (Profile / Settings - Adaptive Layout by Role) ───
    {
      element: <SharedRoleLayout />,
      children: [
        { path: 'profile', element: <ProfilePage /> },
        { path: 'my-profile', element: <ProfilePage /> }
      ]
    },

    // ─── 7. SMART ROLE-AWARE LEGACY REDIRECT DISPATCHERS ───
    { path: 'classes', element: <RoleRedirectDispatcher feature="classes" /> },
    { path: 'attendance', element: <RoleRedirectDispatcher feature="attendance" /> },
    { path: 'assignments', element: <RoleRedirectDispatcher feature="assignments" /> },
    { path: 'assignments/:assignmentId', element: <RoleRedirectDispatcher feature="assignments" /> },
    { path: 'materials', element: <RoleRedirectDispatcher feature="materials" /> },
    { path: 'exams', element: <RoleRedirectDispatcher feature="exams" /> },

    // ─── 8. ERROR & CATCH-ALL ROUTES ───
    { path: 'unauthorized', element: <UnauthorizedPage /> },
    { path: '*', element: <NotFoundPage /> }
  ]
};

export default MainRoutes;

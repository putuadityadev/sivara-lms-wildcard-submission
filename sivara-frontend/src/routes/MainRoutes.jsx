import { lazy } from 'react';

// project imports
import MainLayout from 'layout/MainLayout';
import Loadable from 'ui-component/Loadable';
import useAuth from 'hooks/useAuth';

// ==============================|| SIVARA LMS — MULTI-ROLE MAIN ROUTING ||============================== //

// 1. Teacher Views
const TeacherDashboardPage = Loadable(lazy(() => import('views/teacher/dashboard')));
const TeacherClassesPage = Loadable(lazy(() => import('views/teacher/classes')));
const TeacherAttendancePage = Loadable(lazy(() => import('views/teacher/attendance')));
const TeacherAssignmentsPage = Loadable(lazy(() => import('views/teacher/assignments')));
const TeacherMaterialsPage = Loadable(lazy(() => import('views/teacher/materials')));
const TeacherExamsPage = Loadable(lazy(() => import('views/teacher/exams')));

// 2. Student Views
const StudentDashboardPage = Loadable(lazy(() => import('views/student/dashboard')));
const StudentClassesPage = Loadable(lazy(() => import('views/student/classes')));
const StudentAssignmentsPage = Loadable(lazy(() => import('views/student/assignments')));
const StudentMaterialsPage = Loadable(lazy(() => import('views/student/materials')));
const StudentExamsPage = Loadable(lazy(() => import('views/student/exams')));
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

// 5. Shared Views
const ProfilePage = Loadable(lazy(() => import('views/profile')));

// Dynamic Home Dispatcher based on active authenticated role
function RoleHomeDispatcher() {
  const { role } = useAuth();

  switch (role) {
    case 'student':
      return <StudentDashboardPage />;
    case 'principal':
      return <PrincipalDashboardPage />;
    case 'admin':
      return <AdminDashboardPage />;
    case 'teacher':
    default:
      return <TeacherDashboardPage />;
  }
}

const MainRoutes = {
  path: '/',
  element: <MainLayout />,
  children: [
    // Dynamic Root / Dashboard
    {
      path: '/',
      element: <RoleHomeDispatcher />
    },
    {
      path: 'dashboard',
      element: <RoleHomeDispatcher />
    },

    // ==================== TEACHER ROUTES ==================== //
    {
      path: 'teacher/dashboard',
      element: <TeacherDashboardPage />
    },
    {
      path: 'teacher/classes',
      element: <TeacherClassesPage />
    },
    {
      path: 'teacher/attendance',
      element: <TeacherAttendancePage />
    },
    {
      path: 'teacher/assignments',
      element: <TeacherAssignmentsPage />
    },
    {
      path: 'teacher/assignments/:assignmentId',
      element: <TeacherAssignmentsPage />
    },
    {
      path: 'teacher/assessment',
      element: <TeacherAssignmentsPage />
    },
    {
      path: 'teacher/assessment/:assignmentId',
      element: <TeacherAssignmentsPage />
    },
    {
      path: 'teacher/materials',
      element: <TeacherMaterialsPage />
    },
    {
      path: 'teacher/exams',
      element: <TeacherExamsPage />
    },

    // Legacy / direct aliases for teacher
    {
      path: 'classes',
      element: <TeacherClassesPage />
    },
    {
      path: 'attendance',
      element: <TeacherAttendancePage />
    },
    {
      path: 'assignments',
      element: <TeacherAssignmentsPage />
    },
    {
      path: 'assignments/:assignmentId',
      element: <TeacherAssignmentsPage />
    },
    {
      path: 'materials',
      element: <TeacherMaterialsPage />
    },
    {
      path: 'exams',
      element: <TeacherExamsPage />
    },

    // ==================== STUDENT ROUTES ==================== //
    {
      path: 'student/dashboard',
      element: <StudentDashboardPage />
    },
    {
      path: 'student/classes',
      element: <StudentClassesPage />
    },
    {
      path: 'student/assignments',
      element: <StudentAssignmentsPage />
    },
    {
      path: 'student/materials',
      element: <StudentMaterialsPage />
    },
    {
      path: 'student/exams',
      element: <StudentExamsPage />
    },
    {
      path: 'student/grades',
      element: <StudentGradesPage />
    },

    // ==================== PRINCIPAL ROUTES ==================== //
    {
      path: 'principal/dashboard',
      element: <PrincipalDashboardPage />
    },
    {
      path: 'principal/teachers',
      element: <PrincipalTeachersPage />
    },
    {
      path: 'principal/teachers/:id',
      element: <PrincipalTeacherDetailPage />
    },
    {
      path: 'principal/classes',
      element: <PrincipalClassesPage />
    },
    {
      path: 'principal/reports',
      element: <PrincipalReportsPage />
    },

    // ==================== ADMIN ROUTES ==================== //
    {
      path: 'admin/dashboard',
      element: <AdminDashboardPage />
    },
    {
      path: 'admin/academic-years',
      element: <AdminAcademicYearsPage />
    },
    {
      path: 'admin/users',
      element: <AdminUsersPage />
    },
    {
      path: 'admin/classes',
      element: <AdminClassesPage />
    },
    {
      path: 'admin/subjects',
      element: <AdminSubjectsPage />
    },
    {
      path: 'admin/academic',
      element: <AdminAcademicPage />
    },
    {
      path: 'admin/gradebook',
      element: <AdminGradebookPage />
    },
    {
      path: 'admin/promotion',
      element: <AdminPromotionPage />
    },
    {
      path: 'admin/settings',
      element: <AdminSettingsPage />
    },

    // ==================== SHARED ROUTES ==================== //
    {
      path: 'profile',
      element: <ProfilePage />
    },
    {
      path: 'my-profile',
      element: <ProfilePage />
    }
  ]
};

export default MainRoutes;

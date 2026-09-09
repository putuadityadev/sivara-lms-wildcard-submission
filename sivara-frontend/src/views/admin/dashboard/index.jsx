// ==============================|| SIVARA LMS — ADMIN DASHBOARD (Pusat Operasional TU) ||============================== //

import { useState } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

// sub-components
import AdminDashboardHeader from './AdminDashboardHeader';
import AdminQuickActionsCard from './AdminQuickActionsCard';
import SchoolReadinessCard from './SchoolReadinessCard';
import AdminAgendaCard from './AdminAgendaCard';

// user form modal for direct registration shortcut
import UserFormModal from '../users/UserFormModal';

import useAuth from 'hooks/useAuth';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState({
    admin: {
      name: user?.name || 'Administrator',
      role: 'Administrator Sekolah / Lembaga',
      school: 'SMP Negeri 6 Denpasar',
      npsn: '50103456',
      activePeriod: '2025/2026 • Semester Genap',
      curriculum: 'Kurikulum Merdeka (Fase D)'
    },
    readinessStats: {
      totalAllocations: 0,
      mappedAllocations: 0,
      percentAllocated: 0,
      totalClasses: 0,
      classesWithoutHomeroom: 0,
      totalStudents: 0,
      totalTeachers: 0,
      totalStaff: 0
    },
    adminTodos: []
  });

  // Quick Action User Modals
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [userModalType, setUserModalType] = useState('student');

  // Toast feedback
  const [toast, setToast] = useState({
    open: false,
    message: '',
    severity: 'success'
  });

  const showToast = (message, severity = 'success') => {
    setToast({ open: true, message, severity });
  };

  const handleOpenAddStudent = () => {
    setUserModalType('student');
    setIsUserModalOpen(true);
  };

  const handleOpenAddTeacher = () => {
    setUserModalType('teacher');
    setIsUserModalOpen(true);
  };

  const handleSaveUser = (savedUser) => {
    showToast(
      `Akun baru untuk ${savedUser.name} (${userModalType === 'student' ? 'Siswa' : 'Guru'}) berhasil didaftarkan!`
    );
  };

  return (
    <Box sx={{ pb: 4 }}>
      {/* 1. Header Greeting & Summary Banner */}
      <AdminDashboardHeader
        admin={dashboardData.admin}
        todoCount={dashboardData.adminTodos.filter((t) => !t.isCompleted).length}
      />

      {/* 2. Main Two-Column Layout (Matching Teacher Dashboard standard) */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', lg: 'row' },
          gap: 3,
          alignItems: 'flex-start'
        }}
      >
        {/* Left Column (Main): Quick Action Hub & Readiness Card */}
        <Box sx={{ flex: 1, width: '100%', minWidth: 0 }}>
          <AdminQuickActionsCard
            onOpenAddStudent={handleOpenAddStudent}
            onOpenAddTeacher={handleOpenAddTeacher}
          />

          <SchoolReadinessCard stats={dashboardData.readinessStats} />
        </Box>

        {/* Right Column (Sidebar, 360px): Minimalist TU Agenda & To-Do Card */}
        <Box sx={{ width: { xs: '100%', lg: '360px' }, flexShrink: 0 }}>
          <AdminAgendaCard todos={dashboardData.adminTodos} />
        </Box>
      </Box>

      {/* Quick Add User Modal (Student / Teacher shortcut) */}
      <UserFormModal
        open={isUserModalOpen}
        onClose={() => setIsUserModalOpen(false)}
        userType={userModalType}
        userToEdit={null}
        onSaveUser={handleSaveUser}
      />

      {/* Toast Feedback */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setToast((prev) => ({ ...prev, open: false }))}
          severity={toast.severity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

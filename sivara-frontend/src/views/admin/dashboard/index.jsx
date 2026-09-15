// ==============================|| SIVARA LMS — ADMIN DASHBOARD (Pusat Operasional TU) ||============================== //

import { useState, useEffect, useCallback } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import Button from '@mui/material/Button';

// sub-components
import AdminDashboardHeader from './AdminDashboardHeader';
import AdminQuickActionsCard from './AdminQuickActionsCard';
import SchoolReadinessCard from './SchoolReadinessCard';
import AdminAgendaCard from './AdminAgendaCard';

// user form modal for direct registration shortcut
import UserFormModal from '../users/UserFormModal';

import useAuth from 'hooks/useAuth';
import { getAdminDashboardApi } from 'api/adminDashboard';
import { createStudentApi, createTeacherApi } from 'api/adminUsers';
import { getClassesApi, getSubjectsApi } from 'api/adminAcademic';

export default function AdminDashboard() {
  const { user } = useAuth();

  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const [dashboardData, setDashboardData] = useState({
    admin: {
      name: user?.name || user?.fullName || 'Administrator',
      role: 'Administrator Sekolah / Lembaga',
      school: 'Sivara School',
      npsn: '-',
      activePeriod: 'Tahun Ajaran Aktif',
      curriculum: 'Kurikulum Merdeka (Fase D)',
      currentDate: new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }).format(new Date())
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

  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);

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

  const fetchDashboard = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const [res, classesRes, subjectsRes] = await Promise.allSettled([
        getAdminDashboardApi(),
        getClassesApi(),
        getSubjectsApi()
      ]);

      if (res.status === 'fulfilled' && res.value) {
        const raw = res.value?.data || res.value;
        const nowFormatted = new Intl.DateTimeFormat('id-ID', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        }).format(new Date());

        setDashboardData({
          admin: {
            name: raw.admin?.name || user?.name || user?.fullName || 'Administrator',
            role: raw.admin?.role || 'Administrator Sekolah / Lembaga',
            school: raw.admin?.school || 'Sivara School',
            npsn: raw.admin?.npsn || '-',
            activePeriod: raw.admin?.activePeriod || 'Tahun Ajaran Aktif',
            curriculum: raw.admin?.curriculum || 'Kurikulum Merdeka (Fase D)',
            currentDate: nowFormatted
          },
          readinessStats: {
            totalAllocations: raw.readinessStats?.totalAllocations ?? 0,
            mappedAllocations: raw.readinessStats?.mappedAllocations ?? 0,
            percentAllocated: raw.readinessStats?.percentAllocated ?? 0,
            totalClasses: raw.readinessStats?.totalClasses ?? 0,
            classesWithoutHomeroom: raw.readinessStats?.classesWithoutHomeroom ?? 0,
            totalStudents: raw.readinessStats?.totalStudents ?? 0,
            totalTeachers: raw.readinessStats?.totalTeachers ?? 0,
            totalStaff: raw.readinessStats?.totalStaff ?? 0,
            activePeriod: raw.admin?.activePeriod,
            curriculum: raw.admin?.curriculum
          },
          adminTodos: raw.adminTodos || []
        });
      }

      if (classesRes.status === 'fulfilled') {
        const cData = Array.isArray(classesRes.value)
          ? classesRes.value
          : classesRes.value?.data || [];
        setClasses(cData);
      }

      if (subjectsRes.status === 'fulfilled') {
        const sData = Array.isArray(subjectsRes.value)
          ? subjectsRes.value
          : subjectsRes.value?.data || [];
        setSubjects(sData);
      }
    } catch (err) {
      setErrorMessage(err?.message || 'Gagal memuat data dashboard administrator');
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleOpenAddStudent = () => {
    setUserModalType('student');
    setIsUserModalOpen(true);
  };

  const handleOpenAddTeacher = () => {
    setUserModalType('teacher');
    setIsUserModalOpen(true);
  };

  const handleSaveUser = async (formData) => {
    if (userModalType === 'student') {
      const payload = {
        fullName: formData.fullName || formData.name,
        email: formData.email,
        password: formData.password || 'Sivara2026!',
        IDNumber: formData.nis || undefined,
        grade: formData.rombelId ? formData.rombelId.split('-')[0] : '7',
        classId: formData.rombelId || undefined,
        gender: formData.gender || undefined,
        phoneNumber: formData.phone || undefined,
        parentName: formData.parentName || undefined,
        parentPhone: formData.parentPhone || undefined,
        address: formData.address || undefined
      };
      await createStudentApi(payload);
      showToast(`Akun siswa ${payload.fullName} berhasil didaftarkan!`);
    } else {
      const payload = {
        fullName: formData.fullName || formData.name,
        email: formData.email,
        password: formData.password || 'Sivara2026!',
        IDNumber: formData.nip || undefined,
        specialization: formData.subject || undefined,
        department: formData.department || undefined,
        phoneNumber: formData.phone || undefined,
        gender: formData.gender || undefined
      };
      await createTeacherApi(payload);
      showToast(`Akun guru ${payload.fullName} berhasil didaftarkan!`);
    }

    await fetchDashboard();
  };

  return (
    <Box sx={{ pb: 4 }}>
      {/* Error Message Alert */}
      {errorMessage && (
        <Alert
          severity="error"
          sx={{ mb: 3 }}
          action={
            <Button color="inherit" size="small" onClick={fetchDashboard}>
              Coba Lagi
            </Button>
          }
        >
          {errorMessage}
        </Alert>
      )}

      {/* Loading State */}
      {isLoading ? (
        <Box sx={{ py: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <CircularProgress size={40} color="secondary" />
          <Box sx={{ mt: 2, color: 'text.secondary', fontSize: '0.875rem' }}>
            Memuat ringkasan operasional TU...
          </Box>
        </Box>
      ) : (
        <>
          {/* 1. Header Greeting & Summary Banner */}
          <AdminDashboardHeader
            admin={dashboardData.admin}
            todoCount={dashboardData.adminTodos.filter((t) => !t.isCompleted).length}
          />

          {/* 2. Main Two-Column Layout */}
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
        </>
      )}

      {/* Quick Add User Modal (Student / Teacher shortcut) */}
      <UserFormModal
        open={isUserModalOpen}
        onClose={() => setIsUserModalOpen(false)}
        userType={userModalType}
        userToEdit={null}
        onSaveUser={handleSaveUser}
        classes={classes}
        subjects={subjects}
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


// ==============================|| SIVARA LMS — ADMIN USER MANAGEMENT VIEW ||============================== //

import { useState } from 'react';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Chip from '@mui/material/Chip';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

// assets & icons
import {
  IconUsers,
  IconUserPlus,
  IconSchool,
  IconBriefcase,
  IconShieldLock
} from '@tabler/icons-react';

// project imports
import AnimateButton from 'ui-component/extended/AnimateButton';
import useConfig from 'hooks/useConfig';

// sub-components
import UserListTable from './UserListTable';
import UserDetailView from './UserDetailView';
import UserFormModal from './UserFormModal';
import DeleteUserDialog from './DeleteUserDialog';
import ResetPasswordDialog from './ResetPasswordDialog';
import { INITIAL_STUDENTS, INITIAL_TEACHERS, INITIAL_STAFF } from './mockUsersData';

export default function AdminUsers() {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  // Active Tab: 0 = Siswa, 1 = Guru, 2 = Tendik
  const [activeTab, setActiveTab] = useState(0);

  // Core Data States
  const [students, setStudents] = useState(INITIAL_STUDENTS);
  const [teachers, setTeachers] = useState(INITIAL_TEACHERS);
  const [staff, setStaff] = useState(INITIAL_STAFF);

  // Active View State: null = List Table View, Object = Detail View
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedUserType, setSelectedUserType] = useState('student');

  // Modals & Dialogs State
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [userToEdit, setUserToEdit] = useState(null);
  const [formUserType, setFormUserType] = useState('student');

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [deleteUserType, setDeleteUserType] = useState('student');

  const [isResetPasswordOpen, setIsResetPasswordOpen] = useState(false);
  const [userToResetPassword, setUserToResetPassword] = useState(null);

  // Toast Notification
  const [toast, setToast] = useState({
    open: false,
    message: '',
    severity: 'success'
  });

  const showToast = (message, severity = 'success') => {
    setToast({ open: true, message, severity });
  };

  const handleCloseToast = () => {
    setToast((prev) => ({ ...prev, open: false }));
  };

  // Tab change handler
  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    setSelectedUser(null); // Reset detail view when switching tabs
  };

  // Helper: current user type based on active tab
  const currentUserType = activeTab === 0 ? 'student' : activeTab === 1 ? 'teacher' : 'staff';

  // Action Handlers
  const handleOpenCreateModal = () => {
    setUserToEdit(null);
    setFormUserType(currentUserType);
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (user, type = currentUserType) => {
    setUserToEdit(user);
    setFormUserType(type);
    setIsFormModalOpen(true);
  };

  const handleOpenDeleteDialog = (user, type = currentUserType) => {
    setUserToDelete(user);
    setDeleteUserType(type);
    setIsDeleteDialogOpen(true);
  };

  const handleOpenResetPassword = (user) => {
    setUserToResetPassword(user);
    setIsResetPasswordOpen(true);
  };

  const handleViewDetail = (user, type = currentUserType) => {
    setSelectedUser(user);
    setSelectedUserType(type);
  };

  // CRUD Implementations
  const handleSaveUser = (savedUser) => {
    if (formUserType === 'student') {
      setStudents((prev) => {
        const index = prev.findIndex((u) => u.id === savedUser.id);
        if (index >= 0) {
          const updated = [...prev];
          updated[index] = savedUser;
          return updated;
        }
        return [savedUser, ...prev];
      });
    } else if (formUserType === 'teacher') {
      setTeachers((prev) => {
        const index = prev.findIndex((u) => u.id === savedUser.id);
        if (index >= 0) {
          const updated = [...prev];
          updated[index] = savedUser;
          return updated;
        }
        return [savedUser, ...prev];
      });
    } else if (formUserType === 'staff') {
      setStaff((prev) => {
        const index = prev.findIndex((u) => u.id === savedUser.id);
        if (index >= 0) {
          const updated = [...prev];
          updated[index] = savedUser;
          return updated;
        }
        return [savedUser, ...prev];
      });
    }

    if (selectedUser && selectedUser.id === savedUser.id) {
      setSelectedUser(savedUser);
    }

    showToast(`Data ${savedUser.name} berhasil disimpan.`);
  };

  const handleConfirmDelete = (user) => {
    if (deleteUserType === 'student') {
      setStudents((prev) => prev.filter((u) => u.id !== user.id));
    } else if (deleteUserType === 'teacher') {
      setTeachers((prev) => prev.filter((u) => u.id !== user.id));
    } else if (deleteUserType === 'staff') {
      setStaff((prev) => prev.filter((u) => u.id !== user.id));
    }

    if (selectedUser && selectedUser.id === user.id) {
      setSelectedUser(null);
    }

    showToast(`Akun pengguna ${user.name} berhasil dihapus.`, 'info');
  };

  const handleConfirmResetPassword = (user, newPassword) => {
    showToast(`Kata sandi untuk ${user.name} berhasil diatur ulang menjadi: ${newPassword}`, 'success');
  };

  return (
    <Box>
      {/* ================= CONDITION 1: DETAIL VIEW ================= */}
      {selectedUser ? (
        <UserDetailView
          user={selectedUser}
          userType={selectedUserType}
          onBack={() => setSelectedUser(null)}
          onEditUser={(u) => handleOpenEditModal(u, selectedUserType)}
          onResetPassword={(u) => handleOpenResetPassword(u)}
          onDeleteUser={(u) => handleOpenDeleteDialog(u, selectedUserType)}
        />
      ) : (
        /* ================= CONDITION 2: LIST TABLE VIEW ================= */
        <>
          {/* Header Title & Top Actions */}
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            spacing={2}
            sx={{ mb: 3 }}
          >
            <Box>
              <Typography variant="h3" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
                Manajemen Pengguna
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                Kelola direktori civitas sekolah: akun Siswa, Guru, dan Tenaga Kependidikan beserta otentikasi login.
              </Typography>
            </Box>

            <AnimateButton>
              <Button
                variant="contained"
                color="secondary"
                startIcon={<IconUserPlus size="18px" />}
                onClick={handleOpenCreateModal}
                sx={{
                  borderRadius: '8px',
                  minHeight: '40px',
                  px: 2.5,
                  fontWeight: 600,
                  boxShadow: 'none'
                }}
              >
                {activeTab === 0
                  ? '+ Tambah Siswa'
                  : activeTab === 1
                    ? '+ Tambah Guru'
                    : '+ Tambah Tendik'}
              </Button>
            </AnimateButton>
          </Stack>

          {/* 3 Main Tabs: Siswa, Guru, Tenaga Kependidikan */}
          <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
            <Tabs
              value={activeTab}
              onChange={handleTabChange}
              textColor="secondary"
              indicatorColor="secondary"
              sx={{
                '& .MuiTab-root': {
                  fontWeight: 600,
                  fontSize: '0.875rem',
                  textTransform: 'none',
                  minHeight: '48px',
                  px: { xs: 1.5, sm: 2.5 }
                }
              }}
            >
              {/* Tab 1: Siswa */}
              <Tab
                icon={<IconSchool size="18px" />}
                iconPosition="start"
                label={
                  <Stack direction="row" spacing={1} alignItems="center">
                    <span>Siswa</span>
                    <Chip
                      label={students.length}
                      size="small"
                      sx={{
                        height: '20px',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        bgcolor: activeTab === 0 ? 'primary.light' : 'grey.100',
                        color: activeTab === 0 ? 'primary.dark' : 'text.secondary'
                      }}
                    />
                  </Stack>
                }
              />

              {/* Tab 2: Guru */}
              <Tab
                icon={<IconUsers size="18px" />}
                iconPosition="start"
                label={
                  <Stack direction="row" spacing={1} alignItems="center">
                    <span>Guru / Pendidik</span>
                    <Chip
                      label={teachers.length}
                      size="small"
                      sx={{
                        height: '20px',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        bgcolor: activeTab === 1 ? 'primary.light' : 'grey.100',
                        color: activeTab === 1 ? 'primary.dark' : 'text.secondary'
                      }}
                    />
                  </Stack>
                }
              />

              {/* Tab 3: Tendik */}
              <Tab
                icon={<IconBriefcase size="18px" />}
                iconPosition="start"
                label={
                  <Stack direction="row" spacing={1} alignItems="center">
                    <span>Tenaga Kependidikan</span>
                    <Chip
                      label={staff.length}
                      size="small"
                      sx={{
                        height: '20px',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        bgcolor: activeTab === 2 ? 'primary.light' : 'grey.100',
                        color: activeTab === 2 ? 'primary.dark' : 'text.secondary'
                      }}
                    />
                  </Stack>
                }
              />
            </Tabs>
          </Box>

          {/* Tab Content Panels */}
          {activeTab === 0 && (
            <UserListTable
              userType="student"
              data={students}
              onViewDetail={(u) => handleViewDetail(u, 'student')}
              onEditUser={(u) => handleOpenEditModal(u, 'student')}
              onResetPassword={(u) => handleOpenResetPassword(u)}
              onDeleteUser={(u) => handleOpenDeleteDialog(u, 'student')}
            />
          )}

          {activeTab === 1 && (
            <UserListTable
              userType="teacher"
              data={teachers}
              onViewDetail={(u) => handleViewDetail(u, 'teacher')}
              onEditUser={(u) => handleOpenEditModal(u, 'teacher')}
              onResetPassword={(u) => handleOpenResetPassword(u)}
              onDeleteUser={(u) => handleOpenDeleteDialog(u, 'teacher')}
            />
          )}

          {activeTab === 2 && (
            <UserListTable
              userType="staff"
              data={staff}
              onViewDetail={(u) => handleViewDetail(u, 'staff')}
              onEditUser={(u) => handleOpenEditModal(u, 'staff')}
              onResetPassword={(u) => handleOpenResetPassword(u)}
              onDeleteUser={(u) => handleOpenDeleteDialog(u, 'staff')}
            />
          )}
        </>
      )}

      {/* ================= MODALS & DIALOGS ================= */}
      <UserFormModal
        open={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        onSaveUser={handleSaveUser}
        userToEdit={userToEdit}
        userType={formUserType}
      />

      <DeleteUserDialog
        open={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        user={userToDelete}
        userType={deleteUserType}
        onConfirmDelete={handleConfirmDelete}
      />

      <ResetPasswordDialog
        open={isResetPasswordOpen}
        onClose={() => setIsResetPasswordOpen(false)}
        user={userToResetPassword}
        onConfirmReset={handleConfirmResetPassword}
      />

      {/* Snackbar Toast Feedback */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={handleCloseToast} severity={toast.severity} variant="filled" sx={{ width: '100%' }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

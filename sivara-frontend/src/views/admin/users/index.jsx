// ==============================|| SIVARA LMS — ADMIN USER MANAGEMENT VIEW ||============================== //

import { useState, useEffect, useCallback } from 'react';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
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
  IconAward,
  IconRefresh,
  IconFileUpload
} from '@tabler/icons-react';

// project imports
import AnimateButton from 'ui-component/extended/AnimateButton';
import useConfig from 'hooks/useConfig';
import { getErrorMessage } from 'utils/errorMessage';

// sub-components
import UserListTable from './UserListTable';
import UserDetailView from './UserDetailView';
import UserFormModal from './UserFormModal';
import DeleteUserDialog from './DeleteUserDialog';
import ResetPasswordDialog from './ResetPasswordDialog';
import ImportUsersModal from './ImportUsersModal';

// API services
import {
  getStudentsApi,
  createStudentApi,
  updateStudentApi,
  deleteStudentApi,
  getTeachersApi,
  createTeacherApi,
  updateTeacherApi,
  deleteTeacherApi,
  getStaffApi,
  createStaffApi,
  updateStaffApi,
  deleteStaffApi,
  getPrincipalsApi,
  createPrincipalApi,
  updatePrincipalApi,
  deletePrincipalApi,
  resetUserPasswordApi
} from 'api/adminUsers';

import {
  getClassesApi,
  getSubjectsApi,
  createClassEnrollmentApi,
  deleteClassEnrollmentApi,
  getClassEnrollmentsByStudentApi
} from 'api/adminAcademic';

export default function AdminUsers() {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  // Active Tab: 0 = Siswa, 1 = Guru, 2 = Tendik, 3 = Kepala Sekolah
  const [activeTab, setActiveTab] = useState(0);

  // Core Data States
  const [students, setStudents] = useState([]);
  const [studentTotal, setStudentTotal] = useState(0);
  const [studentPage, setStudentPage] = useState(0);
  const [studentRowsPerPage, setStudentRowsPerPage] = useState(10);
  const [studentSearch, setStudentSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [studentGrade, setStudentGrade] = useState('all');
  const [isStudentsLoading, setIsStudentsLoading] = useState(false);

  const [teachers, setTeachers] = useState([]);
  const [staff, setStaff] = useState([]);
  const [principals, setPrincipals] = useState([]);
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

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

  // Import Modal State
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importUserType, setImportUserType] = useState('student');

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

  // Normalization Helpers
  const normalizeStudent = (s) => ({
    ...s,
    id: s.id,
    name: s.fullName || s.name || 'Siswa',
    fullName: s.fullName || s.name || 'Siswa',
    gender: s.gender || 'L',
    nis: s.IDNumber || s.nis || s.studentNumber || '-',
    nisn: s.nisn || s.IDNumber || '-',
    className: s.className || (s.classId ? `Kelas ${s.classId}` : s.grade ? `Kelas ${s.grade}` : '-'),
    rombelId: s.classId || s.rombelId || '',
    grade: s.grade || '',
    email: s.email || '-',
    phone: s.phone || s.phoneNumber || '-',
    parentName: s.parentName || '-',
    parentPhone: s.parentPhone || '-',
    address: s.address || '-',
    attendanceRate: s.attendanceRate ?? 100,
    avgScore: s.avgScore ?? 85.0
  });

  const normalizeTeacher = (t) => {
    const profile = t.teacherProfile || t.profile || {};
    const subList = t.subjects || (t.subject ? [t.subject] : profile.specialization ? [profile.specialization] : []);
    return {
      ...t,
      id: t.id,
      name: t.fullName || t.name || 'Guru',
      fullName: t.fullName || t.name || 'Guru',
      nip: t.IDNumber || t.nip || profile.employeeNumber || '-',
      nuptk: t.nuptk || '-',
      email: t.email || '-',
      phone: t.phoneNumber || t.phone || profile.phoneNumber || '-',
      gender: t.gender || 'L',
      subject: t.subject || profile.specialization || subList[0] || 'Umum',
      subjects: subList.length > 0 ? subList : ['Umum'],
      employmentType: t.employmentType || 'PNS',
      teachingHours: t.teachingHours || 24,
      homeroomClass: t.homeroomClass || null,
      classesTaught: t.classesTaught || [],
      attendanceRate: t.attendanceRate ?? 98,
      avgScore: t.avgScore ?? 88.5
    };
  };

  const normalizeStaff = (s) => ({
    ...s,
    id: s.id,
    name: s.fullName || s.name || 'Staf',
    fullName: s.fullName || s.name || 'Staf',
    nip: s.IDNumber || s.nip || '-',
    email: s.email || '-',
    phone: s.phone || s.phoneNumber || '-',
    gender: s.gender || 'L',
    roleTitle: s.roleTitle || 'Staf Tata Usaha',
    department: s.department || 'Tata Usaha & Kepegawaian',
    accessLevel: s.role === 'ADMIN' ? 'Super Admin' : 'Staff Admin'
  });

  const normalizePrincipal = (p) => ({
    ...p,
    id: p.id,
    name: p.fullName || p.name || 'Kepala Sekolah',
    fullName: p.fullName || p.name || 'Kepala Sekolah',
    nip: p.IDNumber || p.nip || '-',
    email: p.email || '-',
    phone: p.phoneNumber || p.phone || '-',
    gender: p.gender || 'L',
    roleTitle: 'Kepala Satuan Pendidikan',
    department: 'Pimpinan & Manajemen Satuan Pendidikan',
    accessLevel: 'Kepala Sekolah (Eksekutif)',
    role: 'PRINCIPAL'
  });

  // Debounce Student Search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(studentSearch);
      setStudentPage(0);
    }, 350);
    return () => clearTimeout(timer);
  }, [studentSearch]);

  // 1. Fetch Students (Server-side paginated, search, and grade filter)
  const fetchStudents = useCallback(async () => {
    setIsStudentsLoading(true);
    try {
      const res = await getStudentsApi({
        page: studentPage + 1,
        limit: studentRowsPerPage,
        search: debouncedSearch || undefined,
        grade: studentGrade !== 'all' ? studentGrade : undefined
      });
      const raw = Array.isArray(res) ? res : res?.data || [];
      const total = res?.meta?.total ?? raw.length;
      const normalizedList = raw.map(normalizeStudent);
      setStudents(normalizedList);
      setSelectedUser((prev) => {
        if (!prev) return null;
        const found = normalizedList.find((s) => s.id === prev.id);
        return found ? { ...prev, ...found } : prev;
      });
      setStudentTotal(total);
    } catch (err) {
      showToast(err?.message || 'Gagal memuat data siswa', 'error');
    } finally {
      setIsStudentsLoading(false);
    }
  }, [studentPage, studentRowsPerPage, debouncedSearch, studentGrade]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  // 2. Fetch Static Data (Teachers, Staff, Principals, Classes, Subjects)
  const fetchStaticData = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const [teachersRes, staffRes, classesRes, subjectsRes, principalsRes] = await Promise.allSettled([
        getTeachersApi(),
        getStaffApi(),
        getClassesApi(),
        getSubjectsApi(),
        getPrincipalsApi()
      ]);

      if (teachersRes.status === 'fulfilled') {
        const raw = Array.isArray(teachersRes.value)
          ? teachersRes.value
          : teachersRes.value?.data || [];
        const normalizedList = raw.map(normalizeTeacher);
        setTeachers(normalizedList);
        setSelectedUser((prev) => {
          if (!prev) return null;
          const found = normalizedList.find((t) => t.id === prev.id);
          return found ? { ...prev, ...found } : prev;
        });
      }

      if (staffRes.status === 'fulfilled') {
        const raw = Array.isArray(staffRes.value)
          ? staffRes.value
          : staffRes.value?.data || [];
        const normalizedList = raw.map(normalizeStaff);
        setStaff(normalizedList);
        setSelectedUser((prev) => {
          if (!prev) return null;
          const found = normalizedList.find((s) => s.id === prev.id);
          return found ? { ...prev, ...found } : prev;
        });
      }

      if (principalsRes.status === 'fulfilled') {
        const raw = Array.isArray(principalsRes.value)
          ? principalsRes.value
          : principalsRes.value?.data || [];
        const normalizedList = raw.map(normalizePrincipal);
        setPrincipals(normalizedList);
        setSelectedUser((prev) => {
          if (!prev) return null;
          const found = normalizedList.find((p) => p.id === prev.id);
          return found ? { ...prev, ...found } : prev;
        });
      }

      if (classesRes.status === 'fulfilled') {
        const raw = Array.isArray(classesRes.value)
          ? classesRes.value
          : classesRes.value?.data || [];
        setClasses(raw);
      }

      if (subjectsRes.status === 'fulfilled') {
        const raw = Array.isArray(subjectsRes.value)
          ? subjectsRes.value
          : subjectsRes.value?.data || [];
        setSubjects(raw);
      }
    } catch (err) {
      setErrorMessage(err?.message || 'Gagal memuat data pengguna sekolah');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStaticData();
  }, [fetchStaticData]);

  // Full Refresh handler
  const handleRefreshAll = () => {
    fetchStudents();
    fetchStaticData();
  };

  // Tab change handler
  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    setSelectedUser(null);
  };

  const currentUserType =
    activeTab === 0
      ? 'student'
      : activeTab === 1
        ? 'teacher'
        : activeTab === 2
          ? 'staff'
          : 'principal';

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
  const handleSaveUser = async (formData, editId) => {
    if (formUserType === 'student') {
      const selectedClassObj = classes.find((c) => c.id === formData.rombelId);
      const gradeValue =
        selectedClassObj?.level ||
        (formData.rombelId && !formData.rombelId.includes('-') ? formData.rombelId : '7');

      const cleanField = (val) => (val && val !== '-' ? String(val).trim() : undefined);

      const payload = {
        fullName: formData.fullName || formData.name,
        email: formData.email,
        IDNumber: cleanField(formData.nis),
        grade: ['7', '8', '9'].includes(String(gradeValue)) ? String(gradeValue) : '7',
        classId: formData.rombelId || undefined,
        gender: formData.gender || undefined,
        phoneNumber: cleanField(formData.phone),
        parentName: cleanField(formData.parentName),
        parentPhone: cleanField(formData.parentPhone),
        address: cleanField(formData.address)
      };

      if (editId) {
        const updatedRes = await updateStudentApi(editId, payload);
        const updatedRaw = updatedRes?.data || updatedRes || {};
        setSelectedUser((prev) => (prev && prev.id === editId ? normalizeStudent({ ...prev, ...payload, ...updatedRaw }) : prev));

        // Sync enrollment if rombel was selected
        if (formData.rombelId) {
          try {
            const studentEnrollments = await getClassEnrollmentsByStudentApi(editId);
            const activeEnrollment = (studentEnrollments || []).find((e) => e.status === 'ACTIVE');
            if (!activeEnrollment) {
              await createClassEnrollmentApi({
                student_id: editId,
                class_id: formData.rombelId,
                student_number: formData.nis || '01',
                status: 'ACTIVE',
                enrollment_date: new Date().toISOString()
              });
            } else if (activeEnrollment.class_id !== formData.rombelId) {
              await deleteClassEnrollmentApi(activeEnrollment.id);
              await createClassEnrollmentApi({
                student_id: editId,
                class_id: formData.rombelId,
                student_number: formData.nis || activeEnrollment.student_number || '01',
                status: 'ACTIVE',
                enrollment_date: new Date().toISOString()
              });
            }
          } catch (enrollErr) {
            console.warn('Could not sync class enrollment on student update:', enrollErr);
          }
        }
        showToast(`Data siswa ${payload.fullName} berhasil diperbarui.`);
      } else {
        payload.password = formData.password || 'Sivara2026!';
        const createdRes = await createStudentApi(payload);
        const createdUser = createdRes?.data || createdRes;
        const studentUserId = createdUser?.id || createdUser?.userId;

        // If class was chosen (optional), enroll student
        if (formData.rombelId && studentUserId) {
          try {
            await createClassEnrollmentApi({
              student_id: studentUserId,
              class_id: formData.rombelId,
              student_number: formData.nis || '01',
              status: 'ACTIVE',
              enrollment_date: new Date().toISOString()
            });
          } catch (enrollErr) {
            console.warn('Could not enroll newly created student:', enrollErr);
          }
        }
        showToast(`Siswa baru ${payload.fullName} berhasil ditambahkan.`);
      }
      await fetchStudents();
    } else if (formUserType === 'teacher') {
      const cleanField = (val) => (val && val !== '-' ? String(val).trim() : undefined);
      const payload = {
        fullName: formData.fullName || formData.name,
        email: formData.email,
        IDNumber: cleanField(formData.nip),
        employeeNumber: cleanField(formData.nip),
        specialization: formData.subject || undefined,
        department: formData.department || undefined,
        phoneNumber: cleanField(formData.phone),
        gender: formData.gender || undefined
      };

      if (editId) {
        const updatedRes = await updateTeacherApi(editId, payload);
        const updatedRaw = updatedRes?.data || updatedRes || {};
        setSelectedUser((prev) => (prev && prev.id === editId ? normalizeTeacher({ ...prev, ...payload, ...updatedRaw }) : prev));
        showToast(`Data guru ${payload.fullName} berhasil diperbarui.`);
      } else {
        payload.password = formData.password || 'Sivara2026!';
        await createTeacherApi(payload);
        showToast(`Guru baru ${payload.fullName} berhasil ditambahkan.`);
      }
      await fetchStaticData();
    } else if (formUserType === 'principal') {
      const cleanField = (val) => (val && val !== '-' ? String(val).trim() : undefined);
      const payload = {
        fullName: formData.fullName || formData.name,
        email: formData.email,
        IDNumber: cleanField(formData.nip),
        gender: formData.gender || undefined,
        phoneNumber: cleanField(formData.phone),
        role: 'PRINCIPAL'
      };

      if (editId) {
        const updatedRes = await updatePrincipalApi(editId, payload);
        const updatedRaw = updatedRes?.data || updatedRes || {};
        setSelectedUser((prev) => (prev && prev.id === editId ? normalizePrincipal({ ...prev, ...payload, ...updatedRaw }) : prev));
        showToast(`Data kepala sekolah ${payload.fullName} berhasil diperbarui.`);
      } else {
        payload.password = formData.password || 'Sivara2026!';
        await createPrincipalApi(payload);
        showToast(`Kepala sekolah baru ${payload.fullName} berhasil ditambahkan.`);
      }
      await fetchStaticData();
    } else if (formUserType === 'staff') {
      const cleanField = (val) => (val && val !== '-' ? String(val).trim() : undefined);
      const payload = {
        fullName: formData.fullName || formData.name,
        email: formData.email,
        IDNumber: cleanField(formData.nip),
        role: 'ADMIN'
      };

      if (editId) {
        const updatedRes = await updateStaffApi(editId, payload);
        const updatedRaw = updatedRes?.data || updatedRes || {};
        setSelectedUser((prev) => (prev && prev.id === editId ? normalizeStaff({ ...prev, ...payload, ...updatedRaw }) : prev));
        showToast(`Data staf ${payload.fullName} berhasil diperbarui.`);
      } else {
        payload.password = formData.password || 'Sivara2026!';
        await createStaffApi(payload);
        showToast(`Staf baru ${payload.fullName} berhasil ditambahkan.`);
      }
      await fetchStaticData();
    }
  };

  const handleConfirmDelete = async (user) => {
    try {
      if (deleteUserType === 'student') {
        await deleteStudentApi(user.id);
        await fetchStudents();
      } else if (deleteUserType === 'teacher') {
        await deleteTeacherApi(user.id);
        await fetchStaticData();
      } else if (deleteUserType === 'principal') {
        await deletePrincipalApi(user.id);
        await fetchStaticData();
      } else if (deleteUserType === 'staff') {
        await deleteStaffApi(user.id);
        await fetchStaticData();
      }

      if (selectedUser && selectedUser.id === user.id) {
        setSelectedUser(null);
      }

      showToast(`Akun pengguna ${user.name || user.fullName} berhasil dihapus.`, 'info');
    } catch (err) {
      showToast(getErrorMessage(err, 'Gagal menghapus pengguna. Silakan coba beberapa saat lagi.'), 'error');
    }
  };

  const handleConfirmResetPassword = async (user, newPassword) => {
    try {
      await resetUserPasswordApi(user.id, newPassword);
      showToast(`Kata sandi untuk ${user.name || user.fullName} berhasil diatur ulang menjadi: ${newPassword}`, 'success');
    } catch (err) {
      showToast(getErrorMessage(err, 'Gagal mereset kata sandi. Silakan coba kembali.'), 'error');
    }
  };

  return (
    <Box>
      {/* Error Message Alert */}
      {errorMessage && (
        <Alert
          severity="error"
          sx={{ mb: 3 }}
          action={
            <Button color="inherit" size="small" onClick={handleRefreshAll}>
              Coba Lagi
            </Button>
          }
        >
          {errorMessage}
        </Alert>
      )}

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
          {/* Header Title, Actions & Navigation Tabs Card */}
          <Card
            elevation={0}
            sx={{
              p: { xs: 2.5, sm: 3 },
              pb: { xs: 1, sm: 1 },
              mb: 3,
              borderRadius: `${borderRadius}px`,
              border: `1px solid ${theme.palette.grey[200]}`,
              bgcolor: 'background.paper'
            }}
          >
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              spacing={{ xs: 2, md: 3 }}
              justifyContent="space-between"
              alignItems={{ xs: 'flex-start', md: 'center' }}
            >
              <Box sx={{ minWidth: 0, flex: 1, pr: { md: 2 } }}>
                <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 0.5, flexWrap: 'wrap', gap: 1 }}>
                  <Typography variant="h2" sx={{ fontWeight: 600, color: 'grey.900', fontSize: { xs: '1.25rem', sm: '1.4rem' } }}>
                    Manajemen Pengguna
                  </Typography>
                  <Chip
                    label={`${(studentTotal || students.length) + teachers.length + staff.length + principals.length} Pengguna Terdaftar`}
                    size="small"
                    sx={{
                      height: 24,
                      fontSize: '0.72rem',
                      fontWeight: 600,
                      bgcolor: 'secondary.light',
                      color: 'secondary.dark'
                    }}
                  />
                </Stack>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  Kelola direktori civitas sekolah: akun Siswa, Guru, Tenaga Kependidikan, dan Kepala Sekolah beserta otentikasi login.
                </Typography>
              </Box>

              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1.5}
                alignItems="center"
                sx={{
                  width: { xs: '100%', sm: 'auto' },
                  flexShrink: 0,
                  alignSelf: { xs: 'stretch', md: 'center' }
                }}
              >
                <Button
                  variant="outlined"
                  color="secondary"
                  startIcon={<IconRefresh size="18px" />}
                  onClick={handleRefreshAll}
                  disabled={isLoading || isStudentsLoading}
                  sx={{
                    borderRadius: `${borderRadius}px`,
                    height: 40,
                    px: 2,
                    fontWeight: 600,
                    whiteSpace: 'nowrap',
                    width: { xs: '100%', sm: 'auto' },
                    borderWidth: '1.5px',
                    borderColor: 'secondary.main',
                    '&:hover': {
                      borderWidth: '1.5px',
                      borderColor: 'secondary.dark',
                      bgcolor: 'secondary.light'
                    }
                  }}
                >
                  Segarkan
                </Button>

                <Button
                  variant="outlined"
                  color="secondary"
                  startIcon={<IconFileUpload size="18px" />}
                  onClick={() => {
                    setImportUserType(currentUserType);
                    setIsImportModalOpen(true);
                  }}
                  sx={{
                    borderRadius: `${borderRadius}px`,
                    height: 40,
                    px: 2,
                    fontWeight: 600,
                    whiteSpace: 'nowrap',
                    width: { xs: '100%', sm: 'auto' },
                    borderWidth: '1.5px',
                    borderColor: 'secondary.main',
                    '&:hover': {
                      borderWidth: '1.5px',
                      borderColor: 'secondary.dark',
                      bgcolor: 'secondary.light'
                    }
                  }}
                >
                  Import CSV
                </Button>

                <AnimateButton sx={{ width: { xs: '100%', sm: 'auto' } }}>
                  <Button
                    variant="contained"
                    color="secondary"
                    startIcon={<IconUserPlus size="18px" />}
                    onClick={handleOpenCreateModal}
                    sx={{
                      borderRadius: `${borderRadius}px`,
                      height: 40,
                      px: 2.5,
                      fontWeight: 600,
                      whiteSpace: 'nowrap',
                      width: { xs: '100%', sm: 'auto' },
                      boxShadow: 'none'
                    }}
                  >
                    {activeTab === 0
                      ? 'Tambah Siswa'
                      : activeTab === 1
                        ? 'Tambah Guru'
                        : activeTab === 2
                          ? 'Tambah Tendik'
                          : 'Tambah Kepala Sekolah'}
                  </Button>
                </AnimateButton>
              </Stack>
            </Stack>

            {/* 4 Main Tabs: Siswa, Guru, Tenaga Kependidikan, Kepala Sekolah */}
            <Box sx={{ mt: 2.5, pt: 1, borderTop: `1px solid ${theme.palette.grey[100]}` }}>
              <Tabs
                value={activeTab}
                onChange={handleTabChange}
                textColor="secondary"
                indicatorColor="secondary"
                variant="scrollable"
                scrollButtons="auto"
                sx={{
                  minHeight: 48,
                  '& .MuiTabs-indicator': {
                    height: 3,
                    borderRadius: '3px 3px 0 0'
                  },
                  '& .MuiTab-root': {
                    fontWeight: 600,
                    fontSize: '0.875rem',
                    textTransform: 'none',
                    minHeight: 48,
                    px: { xs: 1.5, sm: 2.5 },
                    color: 'text.secondary',
                    '&.Mui-selected': {
                      color: 'secondary.dark',
                      fontWeight: 700
                    }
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
                        label={studentTotal || students.length}
                        size="small"
                        sx={{
                          height: '20px',
                          fontSize: '0.72rem',
                          fontWeight: 600,
                          bgcolor: activeTab === 0 ? 'secondary.light' : 'grey.100',
                          color: activeTab === 0 ? 'secondary.dark' : 'text.secondary'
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
                          fontWeight: 600,
                          bgcolor: activeTab === 1 ? 'secondary.light' : 'grey.100',
                          color: activeTab === 1 ? 'secondary.dark' : 'text.secondary'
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
                          fontWeight: 600,
                          bgcolor: activeTab === 2 ? 'secondary.light' : 'grey.100',
                          color: activeTab === 2 ? 'secondary.dark' : 'text.secondary'
                        }}
                      />
                    </Stack>
                  }
                />

                {/* Tab 4: Kepala Sekolah */}
                <Tab
                  icon={<IconAward size="18px" />}
                  iconPosition="start"
                  label={
                    <Stack direction="row" spacing={1} alignItems="center">
                      <span>Kepala Sekolah</span>
                      <Chip
                        label={principals.length}
                        size="small"
                        sx={{
                          height: '20px',
                          fontSize: '0.72rem',
                          fontWeight: 600,
                          bgcolor: activeTab === 3 ? 'secondary.light' : 'grey.100',
                          color: activeTab === 3 ? 'secondary.dark' : 'text.secondary'
                        }}
                      />
                    </Stack>
                  }
                />
              </Tabs>
            </Box>
          </Card>

          {/* Tab Content Panels */}
          {activeTab === 0 && (
            <UserListTable
              userType="student"
              data={students}
              totalCount={studentTotal}
              page={studentPage}
              rowsPerPage={studentRowsPerPage}
              onPageChange={(e, newPage) => {
                setStudentPage(newPage);
              }}
              onRowsPerPageChange={(e) => {
                const newLimit = parseInt(e.target.value, 10);
                setStudentRowsPerPage(newLimit);
                setStudentPage(0);
              }}
              searchQuery={studentSearch}
              onSearchChange={(val) => {
                setStudentSearch(val);
              }}
              filterValue={studentGrade}
              onFilterChange={(val) => {
                setStudentGrade(val);
                setStudentPage(0);
              }}
              onResetFilters={() => {
                setStudentSearch('');
                setStudentGrade('all');
                setStudentPage(0);
              }}
              classes={classes}
              subjects={subjects}
              isLoading={isStudentsLoading}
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
              classes={classes}
              subjects={subjects}
              isLoading={isLoading}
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
              classes={classes}
              subjects={subjects}
              isLoading={isLoading}
              onViewDetail={(u) => handleViewDetail(u, 'staff')}
              onEditUser={(u) => handleOpenEditModal(u, 'staff')}
              onResetPassword={(u) => handleOpenResetPassword(u)}
              onDeleteUser={(u) => handleOpenDeleteDialog(u, 'staff')}
            />
          )}

          {activeTab === 3 && (
            <UserListTable
              userType="principal"
              data={principals}
              classes={classes}
              subjects={subjects}
              isLoading={isLoading}
              onViewDetail={(u) => handleViewDetail(u, 'principal')}
              onEditUser={(u) => handleOpenEditModal(u, 'principal')}
              onResetPassword={(u) => handleOpenResetPassword(u)}
              onDeleteUser={(u) => handleOpenDeleteDialog(u, 'principal')}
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
        classes={classes}
        subjects={subjects}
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

      {/* CSV Import Modal */}
      <ImportUsersModal
        open={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        userType={importUserType}
        classes={classes}
        onSuccess={(summary) => {
          showToast(
            summary.failed === 0
              ? `Berhasil mengimpor ${summary.success} data ${
                  importUserType === 'student'
                    ? 'siswa'
                    : importUserType === 'teacher'
                      ? 'guru'
                      : importUserType === 'principal'
                        ? 'kepala sekolah'
                        : 'staf'
                }!`
              : `Impor selesai: ${summary.success} berhasil, ${summary.failed} gagal.`,
            summary.failed === 0 ? 'success' : 'warning'
          );
          if (importUserType === 'student') {
            fetchStudents();
          } else {
            fetchStaticData();
          }
        }}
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

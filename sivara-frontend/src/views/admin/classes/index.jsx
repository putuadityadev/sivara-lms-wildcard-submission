// ==============================|| SIVARA LMS — MANAJEMEN ROMBEL & KELAS ||============================== //

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import InputAdornment from '@mui/material/InputAdornment';
import Paper from '@mui/material/Paper';
import TableContainer from '@mui/material/TableContainer';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import TableBody from '@mui/material/TableBody';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import CircularProgress from '@mui/material/CircularProgress';
import LinearProgress from '@mui/material/LinearProgress';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

// assets & icons
import {
  IconSearch,
  IconPlus,
  IconEye,
  IconEdit,
  IconTrash,
  IconSchool,
  IconUserCheck,
  IconAlertCircle,
  IconDoor,
  IconRefresh
} from '@tabler/icons-react';

import AnimateButton from 'ui-component/extended/AnimateButton';
import useConfig from 'hooks/useConfig';
import { useAcademicYear, ACADEMIC_YEAR_EVENTS } from 'contexts/AcademicYearContext';

// Modals & Views
import ClassFormModal from '../academic/ClassFormModal';
import DeleteAcademicDialog from '../academic/DeleteAcademicDialog';
import ClassDetailView from './ClassDetailView';

// API services
import {
  getClassesApi,
  createClassApi,
  updateClassApi,
  deleteClassApi,
  getActiveAcademicYearApi
} from 'api/adminAcademic';
import { getTeachersApi } from 'api/adminUsers';

export default function AdminClassesPage() {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();
  const { openOnboardingModal, activeAcademicYear: contextAcademicYear } = useAcademicYear();

  const { id: paramClassId } = useParams();
  const navigate = useNavigate();

  // State
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [activeAcademicYear, setActiveAcademicYear] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Selected class derived from URL parameter :id
  const selectedClass = useMemo(() => {
    if (!paramClassId) return null;
    return classes.find((c) => c.id === paramClassId) || null;
  }, [paramClassId, classes]);

  const effectiveAcademicYear = activeAcademicYear || contextAcademicYear || null;

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGrade, setSelectedGrade] = useState('all'); // 'all' | 7 | 8 | 9
  const [selectedHomeroomFilter, setSelectedHomeroomFilter] = useState('all'); // 'all' | 'assigned' | 'unassigned'

  // Modals
  const [isClassModalOpen, setIsClassModalOpen] = useState(false);
  const [classToEdit, setClassToEdit] = useState(null);

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [classToDelete, setClassToDelete] = useState(null);

  // Toast
  const [toast, setToast] = useState({
    open: false,
    message: '',
    severity: 'success'
  });

  const showToast = (message, severity = 'success') => {
    setToast({ open: true, message, severity });
  };

  // 1. Data Loader
  const loadData = useCallback(async (showSpinner = false) => {
    if (showSpinner) {
      setIsLoading(true);
    }
    try {
      const [classesRes, teachersRes, yearRes] = await Promise.allSettled([
        getClassesApi(),
        getTeachersApi(),
        getActiveAcademicYearApi()
      ]);

      const rawClasses = classesRes.status === 'fulfilled' ? classesRes.value : [];
      const normalizedClasses = (rawClasses || []).map((c) => {
        const nameParts = (c.name || '').split('-');
        const suffix = nameParts.length > 1 ? nameParts[1] : (c.name || '').replace(/[^A-Za-z]/g, '') || 'A';
        return {
          id: c.id,
          name: c.name,
          level: c.level || '7',
          grade: Number(c.level) || 7,
          suffix: suffix.toUpperCase(),
          room: c.room || 'Ruang Kelas',
          homeroomTeacher: c.homeroom_teacher?.fullName || null,
          homeroomTeacherId: c.homeroom_teacher_id || '',
          homeroomTeacherNip: c.homeroom_teacher?.IDNumber || c.homeroom_teacher?.id_number || '-',
          studentCount: c.current_students || 0,
          maxCapacity: c.max_students || 34
        };
      });

      const rawTeachers = teachersRes.status === 'fulfilled' ? teachersRes.value : [];
      const normalizedTeachers = (rawTeachers || []).map((t) => ({
        id: t.id,
        name: t.fullName || t.name,
        subject: t.teacherProfile?.specialization || t.specialization || '',
        nip: t.IDNumber || t.id_number || '-'
      }));

      let rawYear = yearRes.status === 'fulfilled' ? (yearRes.value?.data !== undefined ? yearRes.value.data : yearRes.value) : null;
      if (rawYear?.data && typeof rawYear.data === 'object' && rawYear.data.id) {
        rawYear = rawYear.data;
      }
      const resolvedYear = (rawYear && rawYear.id ? rawYear : null) || contextAcademicYear || null;

      setClasses(normalizedClasses);
      setTeachers(normalizedTeachers);
      setActiveAcademicYear(resolvedYear);

      if (classesRes.status === 'rejected') {
        console.error('Error loading classes data:', classesRes.reason);
        showToast(classesRes.reason?.message || 'Gagal memuat data rombel.', 'error');
      }
    } catch (err) {
      console.error('Error loading classes data:', err);
      showToast(err?.message || 'Gagal memuat data rombel.', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [contextAcademicYear]);

  useEffect(() => {
    loadData(true);

    const handleYearUpdate = () => {
      loadData(false);
    };

    window.addEventListener(ACADEMIC_YEAR_EVENTS.UPDATED, handleYearUpdate);
    return () => {
      window.removeEventListener(ACADEMIC_YEAR_EVENTS.UPDATED, handleYearUpdate);
    };
  }, [loadData]);

  // Filtered classes
  const filteredClasses = useMemo(() => {
    return classes.filter((cls) => {
      // Search
      const matchSearch =
        !searchQuery.trim() ||
        cls.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cls.room.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (cls.homeroomTeacher && cls.homeroomTeacher.toLowerCase().includes(searchQuery.toLowerCase()));

      // Grade
      const matchGrade = selectedGrade === 'all' || cls.grade === Number(selectedGrade);

      // Homeroom filter
      const matchHomeroom =
        selectedHomeroomFilter === 'all' ||
        (selectedHomeroomFilter === 'assigned' && Boolean(cls.homeroomTeacherId)) ||
        (selectedHomeroomFilter === 'unassigned' && !cls.homeroomTeacherId);

      return matchSearch && matchGrade && matchHomeroom;
    });
  }, [classes, searchQuery, selectedGrade, selectedHomeroomFilter]);

  // Statistics
  const stats = useMemo(() => {
    const total = classes.length;
    const withoutHomeroom = classes.filter((c) => !c.homeroomTeacherId).length;
    const withHomeroom = total - withoutHomeroom;
    const totalStudents = classes.reduce((sum, c) => sum + (c.studentCount || 0), 0);
    const totalCapacity = classes.reduce((sum, c) => sum + (c.maxCapacity || 34), 0);

    return { total, withoutHomeroom, withHomeroom, totalStudents, totalCapacity };
  }, [classes]);

  // Handlers
  const handleOpenAdd = () => {
    if (!effectiveAcademicYear?.id) {
      openOnboardingModal();
      return;
    }
    setClassToEdit(null);
    setIsClassModalOpen(true);
  };

  const handleOpenEdit = (cls) => {
    setClassToEdit(cls);
    setIsClassModalOpen(true);
  };

  const handleOpenDelete = (cls) => {
    setClassToDelete(cls);
    setIsDeleteDialogOpen(true);
  };

  const handleSaveClass = async (payload) => {
    if (!classToEdit?.id && !effectiveAcademicYear?.id) {
      openOnboardingModal();
      showToast('Tahun Ajaran aktif belum dikonfigurasi. Silakan atur tahun ajaran terlebih dahulu.', 'warning');
      return;
    }

    try {
      if (classToEdit?.id) {
        await updateClassApi(classToEdit.id, {
          name: payload.name,
          level: payload.level,
          room: payload.room,
          max_students: payload.max_students,
          homeroom_teacher_id: payload.homeroom_teacher_id || null
        });
        showToast(`Rombel ${payload.name} berhasil diperbarui.`);
      } else {
        await createClassApi({
          name: payload.name,
          level: payload.level,
          room: payload.room,
          academic_year_id: effectiveAcademicYear.id,
          max_students: payload.max_students,
          homeroom_teacher_id: payload.homeroom_teacher_id || null
        });
        showToast(`Rombel ${payload.name} berhasil ditambahkan.`);
      }
      await loadData();
    } catch (err) {
      console.error('Error saving class:', err);
      showToast(err?.message || 'Gagal menyimpan rombel.', 'error');
    }
  };

  const handleConfirmDelete = async (item) => {
    try {
      await deleteClassApi(item.id);
      showToast(`Rombel ${item.name} berhasil dihapus.`, 'info');
      await loadData();
    } catch (err) {
      console.error('Error deleting class:', err);
      showToast(err?.message || 'Gagal menghapus rombel.', 'error');
    }
  };

  const getInitials = (name = '') => {
    const parts = name.trim().split(' ');
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  // If a class ID is in the URL, show the ClassDetailView subview
  if (paramClassId) {
    // Only show full-page blocking loader if classes have not been loaded at all yet
    if (isLoading && classes.length === 0) {
      return (
        <Box sx={{ p: 6, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 350 }}>
          <CircularProgress size={36} color="secondary" />
          <Typography variant="body2" sx={{ mt: 2, color: 'text.secondary' }}>
            Memuat detail rombongan belajar...
          </Typography>
        </Box>
      );
    }

    if (!selectedClass) {
      return (
        <Box sx={{ p: 4, textAlign: 'center' }}>
          <Alert severity="warning" sx={{ mb: 2, maxWidth: 480, mx: 'auto', borderRadius: '8px' }}>
            Rombongan belajar tidak ditemukan atau telah dihapus.
          </Alert>
          <Button
            variant="contained"
            color="secondary"
            onClick={() => navigate('/admin/classes')}
            sx={{ borderRadius: '8px' }}
          >
            Kembali ke Manajemen Rombel
          </Button>
        </Box>
      );
    }

    return (
      <Box>
        <ClassDetailView
          classData={selectedClass}
          academicYear={effectiveAcademicYear}
          onBack={() => navigate('/admin/classes')}
          onEditClass={(cls) => handleOpenEdit(cls)}
          onDeleteClass={(cls) => handleOpenDelete(cls)}
          onClassUpdated={() => loadData(false)}
        />

        {/* Class Form Modal */}
        <ClassFormModal
          open={isClassModalOpen}
          onClose={() => setIsClassModalOpen(false)}
          classToEdit={classToEdit}
          teachers={teachers}
          onSaveClass={handleSaveClass}
        />

        {/* Delete Dialog */}
        <DeleteAcademicDialog
          open={isDeleteDialogOpen}
          onClose={() => setIsDeleteDialogOpen(false)}
          item={classToDelete}
          type="class"
          onConfirmDelete={async (item) => {
            await handleConfirmDelete(item);
            navigate('/admin/classes');
          }}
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

  return (
    <Box>
      {/* 1. Page Header & Stats Banner */}
      <Card
        elevation={0}
        sx={{
          p: { xs: 2.5, sm: 3 },
          mb: 3,
          borderRadius: `${borderRadius}px`,
          border: `1px solid ${theme.palette.grey[200]}`,
          bgcolor: 'background.paper'
        }}
      >
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={2}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', md: 'center' }}
        >
          <Box>
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 0.5 }}>
              <Typography variant="h2" sx={{ fontWeight: 600, color: 'grey.900', fontSize: { xs: '1.25rem', sm: '1.4rem' } }}>
                Manajemen Rombel & Kelas
              </Typography>
              <Chip
                label={`${stats.total} Rombel Terdaftar`}
                size="small"
                sx={{
                  height: 24,
                  fontSize: '0.72rem',
                  fontWeight: 500,
                  bgcolor: 'secondary.light',
                  color: 'secondary.dark'
                }}
              />
            </Stack>
            <Typography variant="body2" sx={{ color: 'grey.600' }}>
              Kelola data rombongan belajar, kapasitas ruang kelas, dan penetapan guru wali kelas definitif.
            </Typography>
          </Box>

          <AnimateButton>
            <Button
              variant="contained"
              color="secondary"
              startIcon={<IconPlus size="18px" />}
              onClick={handleOpenAdd}
              sx={{
                borderRadius: '8px',
                minHeight: '40px',
                px: 2.5,
                fontWeight: 500,
                boxShadow: 'none'
              }}
            >
              Tambah Rombel
            </Button>
          </AnimateButton>
        </Stack>

        {/* Quick Summary Chips */}
        <Stack direction="row" spacing={1} sx={{ mt: 2.5, flexWrap: 'wrap', gap: 1 }}>
          <Chip
            icon={<IconSchool size="15px" color={theme.palette.primary.main} />}
            label={`Tingkat 7: ${classes.filter((c) => c.grade === 7).length} Rombel`}
            size="small"
            sx={{ fontWeight: 500, fontSize: '0.75rem', bgcolor: 'primary.light', color: 'primary.dark' }}
          />
          <Chip
            icon={<IconSchool size="15px" color={theme.palette.secondary.main} />}
            label={`Tingkat 8: ${classes.filter((c) => c.grade === 8).length} Rombel`}
            size="small"
            sx={{ fontWeight: 500, fontSize: '0.75rem', bgcolor: 'secondary.light', color: 'secondary.dark' }}
          />
          <Chip
            icon={<IconSchool size="15px" color={theme.palette.success.dark} />}
            label={`Tingkat 9: ${classes.filter((c) => c.grade === 9).length} Rombel`}
            size="small"
            sx={{ fontWeight: 500, fontSize: '0.75rem', bgcolor: '#e8f5e9', color: '#2e7d32' }}
          />
          {stats.withoutHomeroom > 0 ? (
            <Chip
              icon={<IconAlertCircle size="15px" color={theme.palette.orange?.dark || '#d84315'} />}
              label={`${stats.withoutHomeroom} Rombel Belum Ada Wali Kelas`}
              size="small"
              sx={{ fontWeight: 500, fontSize: '0.75rem', bgcolor: 'orange.light', color: 'orange.dark' }}
            />
          ) : (
            <Chip
              icon={<IconUserCheck size="15px" color="#2e7d32" />}
              label="Semua Rombel Ber-Wali Kelas"
              size="small"
              sx={{ fontWeight: 500, fontSize: '0.75rem', bgcolor: '#e8f5e9', color: '#2e7d32' }}
            />
          )}
        </Stack>
      </Card>

      {/* Missing Academic Year Warning Banner */}
      {!effectiveAcademicYear && !isLoading && (
        <Alert
          severity="warning"
          icon={<IconAlertCircle size="20px" />}
          sx={{
            mb: 3,
            borderRadius: `${borderRadius}px`,
            border: '1px solid',
            borderColor: 'warning.light',
            alignItems: 'center',
            '& .MuiAlert-message': { width: '100%' }
          }}
          action={
            <Button
              color="warning"
              variant="contained"
              size="small"
              onClick={openOnboardingModal}
              sx={{
                borderRadius: `${borderRadius}px`,
                fontWeight: 600,
                textTransform: 'none',
                boxShadow: 'none',
                whiteSpace: 'nowrap'
              }}
            >
              + Atur Tahun Ajaran Sekarang
            </Button>
          }
        >
          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'warning.dark' }}>
            Tahun Ajaran Aktif Belum Dikonfigurasi
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            Seluruh data rombel kelas, jadwal KBM, dan absensi terikat dengan tahun ajaran aktif. Silakan lakukan konfigurasi awal terlebih dahulu.
          </Typography>
        </Alert>
      )}

      {/* 2. Search & Filter Bar */}
      <Paper
        elevation={0}
        sx={{
          p: 2,
          mb: 2.5,
          borderRadius: `${borderRadius}px`,
          border: `1px solid ${theme.palette.grey[200]}`,
          bgcolor: 'background.paper'
        }}
      >
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={1.5}
          alignItems={{ xs: 'stretch', md: 'center' }}
          justifyContent="space-between"
        >
          {/* Search Box */}
          <TextField
            size="small"
            placeholder="Cari rombel, ruangan, atau wali kelas..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <IconSearch size="18px" color={theme.palette.text.secondary} />
                  </InputAdornment>
                )
              }
            }}
            sx={{ width: { xs: '100%', sm: 320 } }}
          />

          {/* Filters */}
          <Stack direction="row" spacing={1.25} alignItems="center" sx={{ flexWrap: 'wrap', gap: 1 }}>
            {/* Filter Tingkat */}
            <TextField
              select
              size="small"
              value={selectedGrade}
              onChange={(e) => setSelectedGrade(e.target.value)}
              sx={{ minWidth: 160 }}
            >
              <MenuItem value="all">Semua Tingkat ({classes.length})</MenuItem>
              {[7, 8, 9].map((g) => (
                <MenuItem key={g} value={g}>
                  Tingkat {g} ({classes.filter((c) => c.grade === g).length} Rombel)
                </MenuItem>
              ))}
            </TextField>

            {/* Filter Status Wali Kelas */}
            <TextField
              select
              size="small"
              value={selectedHomeroomFilter}
              onChange={(e) => setSelectedHomeroomFilter(e.target.value)}
              sx={{ minWidth: 190 }}
            >
              <MenuItem value="all">Semua Status Wali</MenuItem>
              <MenuItem value="assigned">Sudah Ada Wali Kelas ({stats.withHomeroom})</MenuItem>
              <MenuItem value="unassigned">Belum Ada Wali Kelas ({stats.withoutHomeroom})</MenuItem>
            </TextField>

            {(searchQuery || selectedGrade !== 'all' || selectedHomeroomFilter !== 'all') && (
              <Button
                variant="text"
                size="small"
                color="secondary"
                startIcon={<IconRefresh size="15px" />}
                onClick={() => {
                  setSearchQuery('');
                  setSelectedGrade('all');
                  setSelectedHomeroomFilter('all');
                }}
                sx={{ borderRadius: '8px', fontWeight: 500 }}
              >
                Reset
              </Button>
            )}
          </Stack>
        </Stack>
      </Paper>

      {/* 3. Main Data Table with Column Partitions (ScheduleTable Pattern) */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: `${borderRadius}px`,
          border: `1px solid ${theme.palette.grey[200]}`,
          overflow: 'hidden',
          bgcolor: 'background.paper'
        }}
      >
        <TableContainer>
          <Table sx={{ minWidth: 720 }}>
            <TableHead sx={{ bgcolor: 'grey.50' }}>
              <TableRow
                sx={{
                  '& th': {
                    borderBottom: `1px solid ${theme.palette.grey[300]}`,
                    py: 1.5,
                    fontWeight: 500,
                    color: 'grey.700',
                    fontSize: '0.8125rem'
                  },
                  '& th:not(:last-of-type)': {
                    borderRight: `1px solid ${theme.palette.grey[200]}`
                  }
                }}
              >
                <TableCell sx={{ width: '25%' }}>Rombel & Ruang</TableCell>
                <TableCell sx={{ width: '18%' }}>Tingkat Pendidikan</TableCell>
                <TableCell sx={{ width: '27%' }}>Wali Kelas Definitif</TableCell>
                <TableCell sx={{ width: '18%' }}>Siswa / Kapasitas</TableCell>
                <TableCell align="center" sx={{ width: '12%' }}>Aksi</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} sx={{ py: 6, textAlign: 'center' }}>
                    <CircularProgress size={32} color="secondary" />
                    <Typography variant="body2" sx={{ mt: 1.5, color: 'text.secondary' }}>
                      Memuat daftar rombongan belajar...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : filteredClasses.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} sx={{ py: 6, textAlign: 'center' }}>
                    <Avatar
                      sx={{
                        width: 44,
                        height: 44,
                        mx: 'auto',
                        mb: 1.5,
                        bgcolor: 'grey.100',
                        color: 'text.secondary'
                      }}
                    >
                      <IconSchool size="22px" />
                    </Avatar>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                      Tidak Ada Rombel Ditemukan
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2, fontSize: '0.8125rem' }}>
                      {searchQuery || selectedGrade !== 'all' || selectedHomeroomFilter !== 'all'
                        ? 'Tidak ada rombel yang cocok dengan filter atau kata kunci pencarian.'
                        : 'Belum ada data rombel kelas terdaftar di sistem.'}
                    </Typography>
                    <Button
                      variant="outlined"
                      size="small"
                      color="secondary"
                      startIcon={<IconPlus size="15px" />}
                      onClick={handleOpenAdd}
                      sx={{ borderRadius: '8px', fontWeight: 500 }}
                    >
                      Tambah Rombel Sekarang
                    </Button>
                  </TableCell>
                </TableRow>
              ) : (
                filteredClasses.map((cls) => {
                  const capacityPercent = Math.min(100, Math.round(((cls.studentCount || 0) / (cls.maxCapacity || 34)) * 100));

                  return (
                    <TableRow
                      key={cls.id}
                      hover
                      sx={{
                        '&:hover': { bgcolor: 'grey.50' },
                        transition: 'background-color 0.15s ease',
                        '& td, & th': {
                          borderBottom: `1px solid ${theme.palette.grey[200]}`,
                          py: 1.5
                        },
                        '& td:not(:last-of-type), & th:not(:last-of-type)': {
                          borderRight: `1px solid ${theme.palette.grey[200]}`
                        },
                        '&:last-child td, &:last-child th': {
                          borderBottom: 0
                        }
                      }}
                    >
                      {/* 1. Rombel & Ruang */}
                      <TableCell>
                        <Stack
                          direction="row"
                          spacing={1.5}
                          alignItems="center"
                          onClick={() => navigate(`/admin/classes/${cls.id}`)}
                          sx={{
                            cursor: 'pointer',
                            width: 'fit-content',
                            '&:hover .class-title': {
                              color: 'secondary.main',
                              textDecoration: 'underline'
                            }
                          }}
                        >
                          <Avatar
                            sx={{
                              width: 36,
                              height: 36,
                              fontSize: '0.825rem',
                              fontWeight: 600,
                              bgcolor: 'secondary.light',
                              color: 'secondary.dark',
                              borderRadius: '8px',
                              transition: 'transform 0.15s ease',
                              '&:hover': { transform: 'scale(1.06)' }
                            }}
                          >
                            {cls.suffix || cls.name.slice(0, 2)}
                          </Avatar>
                          <Box>
                            <Typography
                              variant="subtitle2"
                              className="class-title"
                              sx={{ fontWeight: 600, color: 'grey.900', transition: 'color 0.15s ease' }}
                            >
                              {cls.name}
                            </Typography>
                            <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mt: 0.25 }}>
                              <IconDoor size="13px" color={theme.palette.grey[500]} />
                              <Typography variant="caption" sx={{ color: 'grey.500' }}>
                                {cls.room || 'Ruang Belajar'}
                              </Typography>
                            </Stack>
                          </Box>
                        </Stack>
                      </TableCell>

                      {/* 2. Tingkat */}
                      <TableCell>
                        <Chip
                          label={`Tingkat ${cls.grade} (Fase D)`}
                          size="small"
                          sx={{
                            fontWeight: 500,
                            fontSize: '0.725rem',
                            bgcolor: cls.grade === 7 ? 'primary.light' : cls.grade === 8 ? 'secondary.light' : '#e8f5e9',
                            color: cls.grade === 7 ? 'primary.dark' : cls.grade === 8 ? 'secondary.dark' : '#2e7d32'
                          }}
                        />
                      </TableCell>

                      {/* 3. Wali Kelas */}
                      <TableCell>
                        {cls.homeroomTeacher ? (
                          <Stack direction="row" spacing={1.25} alignItems="center">
                            <Avatar
                              sx={{
                                width: 30,
                                height: 30,
                                fontSize: '0.75rem',
                                fontWeight: 500,
                                bgcolor: 'primary.light',
                                color: 'primary.dark'
                              }}
                            >
                              {getInitials(cls.homeroomTeacher)}
                            </Avatar>
                            <Box>
                              <Typography variant="body2" sx={{ fontWeight: 500, color: 'grey.900', fontSize: '0.8125rem' }}>
                                {cls.homeroomTeacher}
                              </Typography>
                              <Typography variant="caption" sx={{ color: 'grey.500' }}>
                                NIP: {cls.homeroomTeacherNip}
                              </Typography>
                            </Box>
                          </Stack>
                        ) : (
                          <Chip
                            icon={<IconAlertCircle size="13px" color={theme.palette.orange?.dark || '#d84315'} />}
                            label="Belum Ditugaskan"
                            size="small"
                            sx={{
                              fontWeight: 500,
                              fontSize: '0.7rem',
                              bgcolor: 'orange.light',
                              color: 'orange.dark'
                            }}
                          />
                        )}
                      </TableCell>

                      {/* 4. Siswa / Kapasitas */}
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500, color: 'grey.800', fontSize: '0.8125rem' }}>
                          {cls.studentCount} / {cls.maxCapacity} Siswa
                        </Typography>
                        <LinearProgress
                          variant="determinate"
                          value={capacityPercent}
                          color={capacityPercent >= 90 ? 'warning' : 'secondary'}
                          sx={{ height: 4, borderRadius: 2, mt: 0.5, bgcolor: 'grey.100', width: 100 }}
                        />
                      </TableCell>

                      {/* 5. Aksi */}
                      <TableCell align="center">
                        <Stack direction="row" spacing={0.5} justifyContent="center" alignItems="center">
                          <Tooltip title="Lihat Detail Rombel">
                            <IconButton
                              size="small"
                              onClick={() => navigate(`/admin/classes/${cls.id}`)}
                              sx={{
                                p: 0.75,
                                color: 'grey.600',
                                '&:hover': {
                                  color: 'grey.900',
                                  bgcolor: 'grey.100'
                                }
                              }}
                            >
                              <IconEye size="16px" />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="Edit Rombel">
                            <IconButton
                              size="small"
                              color="secondary"
                              onClick={() => handleOpenEdit(cls)}
                              sx={{ p: 0.75 }}
                            >
                              <IconEdit size="16px" />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="Hapus Rombel">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleOpenDelete(cls)}
                              sx={{ p: 0.75 }}
                            >
                              <IconTrash size="16px" />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Class Form Modal */}
      <ClassFormModal
        open={isClassModalOpen}
        onClose={() => setIsClassModalOpen(false)}
        classToEdit={classToEdit}
        teachers={teachers}
        onSaveClass={handleSaveClass}
      />

      {/* Delete Dialog */}
      <DeleteAcademicDialog
        open={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        item={classToDelete}
        type="class"
        onConfirmDelete={handleConfirmDelete}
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


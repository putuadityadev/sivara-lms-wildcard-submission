// ==============================|| SIVARA LMS — CLASS DETAIL VIEW (ADMIN ROMBEL DETAIL) ||============================== //

import { useState, useEffect, useMemo, useCallback } from 'react';
import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import InputAdornment from '@mui/material/InputAdornment';
import TableContainer from '@mui/material/TableContainer';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import TableBody from '@mui/material/TableBody';
import TablePagination from '@mui/material/TablePagination';
import CircularProgress from '@mui/material/CircularProgress';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';

// assets & icons
import {
  IconEdit,
  IconUsers,
  IconSearch,
  IconRefresh,
  IconMail,
  IconUserPlus,
  IconUserMinus
} from '@tabler/icons-react';

// project components
import DetailBreadcrumb from 'ui-component/extended/DetailBreadcrumb';
import MetricSegmentBar from 'ui-component/cards/MetricSegmentBar';
import {
  StudentIllustration,
  AttendanceIllustration,
  BookIllustration,
  TaskIllustration
} from 'ui-component/illustrations/MetricIllustrations';
import AnimateButton from 'ui-component/extended/AnimateButton';
import useConfig from 'hooks/useConfig';
import { getClassEnrollmentsApi } from 'api/adminAcademic';
import EnrollStudentModal from './EnrollStudentModal';
import RemoveStudentDialog from './RemoveStudentDialog';

export default function ClassDetailView({
  classData,
  academicYear,
  onBack,
  onEditClass,
  onDeleteClass,
  onClassUpdated
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  // State
  const [enrollments, setEnrollments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Table Filters & Pagination
  const [searchQuery, setSearchQuery] = useState('');
  const [genderFilter, setGenderFilter] = useState('all'); // 'all' | 'L' | 'P'
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Modals
  const [isEnrollModalOpen, setIsEnrollModalOpen] = useState(false);
  const [studentToRemove, setStudentToRemove] = useState(null);

  // Toast with unique key to guarantee re-render even on rapid clicks
  const [toast, setToast] = useState({
    open: false,
    message: '',
    severity: 'success',
    key: 0
  });

  const showToast = useCallback((message, severity = 'success') => {
    setToast({
      open: true,
      message,
      severity,
      key: Date.now()
    });
  }, []);

  const handleCloseToast = (event, reason) => {
    if (reason === 'clickaway') return;
    setToast((prev) => ({ ...prev, open: false }));
  };

  const handleEnrollSuccess = (studentName) => {
    showToast(`Siswa ${studentName} berhasil didaftarkan ke rombel ${classData.name}.`, 'success');
    loadEnrollments(false);
    if (onClassUpdated) onClassUpdated();
  };

  const handleRemoveSuccess = (studentName) => {
    showToast(`Siswa ${studentName} berhasil dikeluarkan dari rombel ${classData.name}.`, 'info');
    loadEnrollments(false);
    if (onClassUpdated) onClassUpdated();
  };

  // 1. Fetch Class Enrollments (Real Data)
  const loadEnrollments = useCallback(async (showTableSpinner = false) => {
    if (!classData?.id) return;
    if (showTableSpinner) {
      setIsLoading(true);
    }
    try {
      const data = await getClassEnrollmentsApi(classData.id);
      const normalized = (data || []).map((item, index) => {
        const studentObj = item.student || {};
        const profileObj = studentObj.profile || studentObj.studentProfile || {};

        const rawGender =
          profileObj.gender ||
          studentObj.gender ||
          studentObj.profile?.gender ||
          studentObj.studentProfile?.gender;
        let normalizedGender = '-';
        if (rawGender) {
          const gUpper = String(rawGender).trim().toUpperCase();
          if (gUpper.startsWith('P') || gUpper.startsWith('W') || gUpper.startsWith('F')) {
            normalizedGender = 'P';
          } else if (gUpper.startsWith('L') || gUpper.startsWith('M')) {
            normalizedGender = 'L';
          } else {
            normalizedGender = gUpper;
          }
        }

        return {
          id: item.id,
          studentId: item.student_id,
          studentNumber: item.student_number || String(index + 1).padStart(2, '0'),
          name: studentObj.fullName || studentObj.full_name || studentObj.name || '-',
          email: studentObj.email || '-',
          nis: studentObj.IDNumber || studentObj.id_number || studentObj.nis || '-',
          gender: normalizedGender,
          enrollmentDate: item.enrollment_date,
          status: item.status || 'ACTIVE'
        };
      });
      setEnrollments(normalized);
    } catch (err) {
      console.error('Error fetching class enrollments:', err);
      showToast(err?.message || 'Gagal memuat daftar siswa rombel.', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [classData?.id, showToast]);

  useEffect(() => {
    loadEnrollments(true);
  }, [loadEnrollments]);

  // Initial helpers
  const getInitials = (name = '') => {
    const parts = name.trim().split(' ');
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  // 2. Computed Metrics (100% Real Data)
  const enrolledCount = enrollments.length > 0 ? enrollments.length : classData.studentCount || 0;
  const maxCap = classData.maxCapacity || 32;

  // 3. Filtered Students
  const filteredStudents = useMemo(() => {
    return enrollments.filter((s) => {
      const matchSearch =
        !searchQuery.trim() ||
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.nis.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.studentNumber.includes(searchQuery);

      const matchGender = genderFilter === 'all' || s.gender === genderFilter;

      return matchSearch && matchGender;
    });
  }, [enrollments, searchQuery, genderFilter]);

  // 4. Paginated Slice
  const paginatedStudents = useMemo(() => {
    const start = page * rowsPerPage;
    return filteredStudents.slice(start, start + rowsPerPage);
  }, [filteredStudents, page, rowsPerPage]);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // 5. Standardized KPI Metrics using MetricSegmentBar (Consistent with Teacher/Admin Dashboard)
  const primaryColor = { main: theme.palette.primary.main, light: theme.palette.primary.light };
  const secondaryColor = { main: theme.palette.secondary.main, light: theme.palette.secondary.light };
  const orangeColor = theme.palette.orange?.main || '#ff6b35';

  const kpiMetrics = [
    {
      title: 'Jumlah Siswa',
      val: isLoading ? 'Memuat...' : `${enrolledCount} Siswa`,
      illustration: <StudentIllustration color={secondaryColor} orangeColor={orangeColor} />
    },
    {
      title: 'Kapasitas Maksimal',
      val: `${maxCap} Siswa`,
      illustration: <AttendanceIllustration color={primaryColor} orangeColor={orangeColor} />
    },
    {
      title: 'Wali Kelas',
      val: classData.homeroomTeacher || 'Belum Ditugaskan',
      illustration: <BookIllustration color={secondaryColor} orangeColor={orangeColor} />
    },
    {
      title: 'Ruang Kelas',
      val: classData.room || 'Ruang Belajar',
      illustration: <TaskIllustration color={primaryColor} orangeColor={orangeColor} />
    }
  ];

  return (
    <Box>
      {/* 1. SINGLE CLEAN HEADER (Standard Slim Breadcrumb & Back Action) */}
      <DetailBreadcrumb
        backText="Kembali ke Manajemen Rombel"
        title={classData.name}
        onBack={onBack}
        rightContent={
          <AnimateButton>
            <Button
              variant="contained"
              color="secondary"
              size="small"
              startIcon={<IconEdit size="16px" />}
              onClick={() => onEditClass && onEditClass(classData)}
              sx={{
                borderRadius: '8px',
                minHeight: '36px',
                px: 2,
                fontSize: '0.8125rem',
                fontWeight: 600,
                textTransform: 'none',
                boxShadow: 'none'
              }}
            >
              Edit Rombel
            </Button>
          </AnimateButton>
        }
      />

      {/* 2. STANDARDIZED METRIC SEGMENT BAR (Consistent Illustration Style) */}
      <MetricSegmentBar metrics={kpiMetrics} sx={{ mb: 2.5 }} />

      {/* 3. ENROLLED STUDENTS TABLE (Clean Partitioned Table with Consistent Typography) */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: `${borderRadius}px`,
          border: `1px solid ${theme.palette.grey[200]}`,
          overflow: 'hidden',
          bgcolor: 'background.paper'
        }}
      >
        {/* Table Section Header & Search */}
        <Box sx={{ p: { xs: 2, sm: 2.5 }, borderBottom: `1px solid ${theme.palette.grey[200]}` }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', sm: 'center' }}
          >
            <Box>
              <Typography variant="h3" sx={{ fontWeight: 600, color: 'grey.900' }}>
                Daftar Siswa Terdaftar
              </Typography>
              <Typography variant="caption" sx={{ color: 'grey.600', mt: 0.25, display: 'block' }}>
                Menampilkan seluruh peserta didik aktif di rombel {classData.name}.
              </Typography>
            </Box>

            {/* Filter Tools */}
            <Stack direction="row" spacing={1.25} alignItems="center" sx={{ flexWrap: 'wrap', gap: 1 }}>
              <TextField
                size="small"
                placeholder="Cari nama atau NIS siswa..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(0);
                }}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <IconSearch size="16px" color={theme.palette.text.secondary} />
                      </InputAdornment>
                    )
                  }
                }}
                sx={{ width: { xs: '100%', sm: 220 } }}
              />

              <TextField
                select
                size="small"
                value={genderFilter}
                onChange={(e) => {
                  setGenderFilter(e.target.value);
                  setPage(0);
                }}
                sx={{ minWidth: 130 }}
              >
                <MenuItem value="all">Semua Gender</MenuItem>
                <MenuItem value="L">Laki-laki (L)</MenuItem>
                <MenuItem value="P">Perempuan (P)</MenuItem>
              </TextField>

              {(searchQuery || genderFilter !== 'all') && (
                <Button
                  variant="text"
                  size="small"
                  color="secondary"
                  startIcon={<IconRefresh size="15px" />}
                  onClick={() => {
                    setSearchQuery('');
                    setGenderFilter('all');
                    setPage(0);
                  }}
                  sx={{ borderRadius: '8px', fontWeight: 500 }}
                >
                  Reset
                </Button>
              )}

              <AnimateButton>
                <Button
                  variant="contained"
                  color="secondary"
                  startIcon={<IconUserPlus size="18px" />}
                  onClick={() => setIsEnrollModalOpen(true)}
                  sx={{
                    borderRadius: '8px',
                    minHeight: '38px',
                    px: 2,
                    fontWeight: 500,
                    boxShadow: 'none',
                    whiteSpace: 'nowrap'
                  }}
                >
                  Tambah Siswa
                </Button>
              </AnimateButton>
            </Stack>
          </Stack>
        </Box>

        {/* Partitioned Table */}
        <TableContainer>
          <Table sx={{ minWidth: 700 }}>
            <TableHead sx={{ bgcolor: 'grey.50' }}>
              <TableRow
                sx={{
                  '& th': {
                    borderBottom: `1px solid ${theme.palette.grey[300]}`,
                    py: 1.5,
                    fontWeight: 600,
                    color: 'grey.700',
                    fontSize: '0.8125rem'
                  },
                  '& th:not(:last-of-type)': {
                    borderRight: `1px solid ${theme.palette.grey[200]}`
                  }
                }}
              >
                <TableCell align="center" sx={{ width: '7%' }}>
                  No.
                </TableCell>
                <TableCell sx={{ width: '38%' }}>Nama Siswa & Akun</TableCell>
                <TableCell sx={{ width: '18%' }}>Nomor Induk (NIS)</TableCell>
                <TableCell align="center" sx={{ width: '14%' }}>
                  Jenis Kelamin
                </TableCell>
                <TableCell align="center" sx={{ width: '13%' }}>
                  Status
                </TableCell>
                <TableCell align="center" sx={{ width: '10%' }}>
                  Aksi
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} sx={{ py: 6, textAlign: 'center' }}>
                    <CircularProgress size={30} color="secondary" />
                    <Typography variant="body2" sx={{ mt: 1.5, color: 'text.secondary' }}>
                      Memuat daftar siswa rombel {classData.name}...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : paginatedStudents.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} sx={{ py: 6, textAlign: 'center' }}>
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
                      <IconUsers size="22px" />
                    </Avatar>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                      Tidak Ada Data Siswa
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.8125rem' }}>
                      {searchQuery || genderFilter !== 'all'
                        ? 'Tidak ada siswa yang cocok dengan filter pencarian.'
                        : 'Belum ada siswa yang terdaftar dalam rombel ini.'}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                paginatedStudents.map((student, index) => {
                  const rowNumber = page * rowsPerPage + index + 1;
                  return (
                    <TableRow
                      key={student.id || student.studentId || index}
                      hover
                      sx={{
                        '&:hover': { bgcolor: 'grey.50' },
                        transition: 'background-color 0.15s ease',
                        '& td, & th': {
                          borderBottom: `1px solid ${theme.palette.grey[200]}`,
                          py: 1.25
                        },
                        '& td:not(:last-of-type), & th:not(:last-of-type)': {
                          borderRight: `1px solid ${theme.palette.grey[200]}`
                        },
                        '&:last-child td, &:last-child th': {
                          borderBottom: 0
                        }
                      }}
                    >
                      {/* 1. No. Absen */}
                      <TableCell align="center">
                        <Typography variant="body2" sx={{ fontWeight: 500, color: 'grey.700', fontSize: '0.8125rem' }}>
                          {student.studentNumber || String(rowNumber).padStart(2, '0')}
                        </Typography>
                      </TableCell>

                      {/* 2. Nama Siswa & Akun */}
                      <TableCell>
                        <Stack direction="row" spacing={1.5} alignItems="center">
                          <Avatar
                            sx={{
                              width: 32,
                              height: 32,
                              fontSize: '0.75rem',
                              fontWeight: 600,
                              bgcolor: student.gender === 'P' ? '#fce4ec' : 'primary.light',
                              color: student.gender === 'P' ? '#c2185b' : 'primary.dark'
                            }}
                          >
                            {getInitials(student.name)}
                          </Avatar>
                          <Box sx={{ minWidth: 0 }}>
                            <Typography variant="body2" sx={{ fontWeight: 600, color: 'grey.900' }}>
                              {student.name}
                            </Typography>
                            <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mt: 0.2 }}>
                              <IconMail size="12px" color={theme.palette.grey[500]} />
                              <Typography variant="caption" sx={{ color: 'grey.500', fontSize: '0.75rem' }}>
                                {student.email}
                              </Typography>
                            </Stack>
                          </Box>
                        </Stack>
                      </TableCell>

                      {/* 3. NIS */}
                      <TableCell>
                        <Chip
                          label={student.nis}
                          size="small"
                          sx={{
                            fontFamily: 'monospace',
                            fontWeight: 500,
                            fontSize: '0.75rem',
                            bgcolor: 'grey.100',
                            color: 'grey.800',
                            height: 22
                          }}
                        />
                      </TableCell>

                      {/* 4. Jenis Kelamin */}
                      <TableCell align="center">
                        {student.gender === '-' ? (
                          <Typography variant="caption" sx={{ color: 'grey.400' }}>
                            -
                          </Typography>
                        ) : (
                          <Chip
                            label={student.gender === 'P' ? 'Perempuan (P)' : 'Laki-laki (L)'}
                            size="small"
                            sx={{
                              height: 22,
                              fontSize: '0.72rem',
                              fontWeight: 500,
                              bgcolor: student.gender === 'P' ? '#fce4ec' : 'primary.light',
                              color: student.gender === 'P' ? '#c2185b' : 'primary.dark'
                            }}
                          />
                        )}
                      </TableCell>

                      {/* 5. Status Keaktifan */}
                      <TableCell align="center">
                        <Chip
                          label={student.status === 'ACTIVE' ? 'Aktif' : student.status}
                          size="small"
                          sx={{
                            height: 22,
                            fontSize: '0.72rem',
                            fontWeight: 500,
                            bgcolor: student.status === 'ACTIVE' ? '#e8f5e9' : 'grey.100',
                            color: student.status === 'ACTIVE' ? '#2e7d32' : 'grey.700'
                          }}
                        />
                      </TableCell>

                      {/* 6. Aksi */}
                      <TableCell align="center">
                        <Tooltip title={`Keluarkan ${student.name} dari rombel`}>
                          <IconButton
                            size="small"
                            onClick={() => setStudentToRemove(student)}
                            sx={{
                              p: 0.75,
                              color: 'grey.500',
                              transition: 'all 0.15s ease',
                              '&:hover': {
                                color: 'error.main',
                                bgcolor: 'error.lighter'
                              }
                            }}
                          >
                            <IconUserMinus size="17px" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Table Pagination */}
        <TablePagination
          rowsPerPageOptions={[10, 25, 50]}
          component="div"
          count={filteredStudents.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          labelRowsPerPage="Baris per halaman:"
          labelDisplayedRows={({ from, to, count }) => `${from}–${to} dari ${count !== -1 ? count : `lebih dari ${to}`}`}
          sx={{
            borderTop: `1px solid ${theme.palette.grey[200]}`,
            '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': {
              fontSize: '0.8125rem',
              color: 'grey.700'
            }
          }}
        />
      </Paper>

      {/* Enroll Student Modal */}
      <EnrollStudentModal
        open={isEnrollModalOpen}
        onClose={() => setIsEnrollModalOpen(false)}
        classData={classData}
        existingEnrollments={enrollments}
        onSuccess={handleEnrollSuccess}
      />

      {/* Remove Student Dialog */}
      <RemoveStudentDialog
        open={Boolean(studentToRemove)}
        onClose={() => setStudentToRemove(null)}
        student={studentToRemove}
        className={classData.name}
        onSuccess={handleRemoveSuccess}
      />

      {/* Toast Feedback */}
      <Snackbar
        key={toast.key}
        open={toast.open}
        autoHideDuration={4000}
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={handleCloseToast}
          severity={toast.severity}
          variant="filled"
          sx={{ width: '100%', boxShadow: '0 4px 14px rgba(0,0,0,0.12)' }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

ClassDetailView.propTypes = {
  classData: PropTypes.object.isRequired,
  academicYear: PropTypes.object,
  onBack: PropTypes.func.isRequired,
  onEditClass: PropTypes.func,
  onDeleteClass: PropTypes.func,
  onClassUpdated: PropTypes.func
};

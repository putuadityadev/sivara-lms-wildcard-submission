// ==============================|| SIVARA LMS — ADMIN ATTENDANCE RECAPITULATION ||============================== //

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import InputAdornment from '@mui/material/InputAdornment';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Avatar from '@mui/material/Avatar';
import TableContainer from '@mui/material/TableContainer';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import TableBody from '@mui/material/TableBody';
import TablePagination from '@mui/material/TablePagination';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Divider from '@mui/material/Divider';

// assets
import {
  IconSearch,
  IconDownload,
  IconUsers,
  IconRefresh,
  IconCalendarTime,
  IconBook,
  IconFileSpreadsheet
} from '@tabler/icons-react';

// project components
import MetricSegmentBar from 'ui-component/cards/MetricSegmentBar';
import {
  StudentIllustration,
  AttendanceIllustration,
  BookIllustration,
  TaskIllustration
} from 'ui-component/illustrations/MetricIllustrations';
import AnimateButton from 'ui-component/extended/AnimateButton';
import useConfig from 'hooks/useConfig';

import { getClassesApi, getClassEnrollmentsApi } from 'api/adminAcademic';
import {
  getMonitoringCoursesApi,
  getCourseAttendanceSummaryApi,
  getStudentAttendanceHistoryApi
} from 'api/adminMonitoring';

export default function AdminAttendance() {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  // Filters state
  const [classes, setClasses] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');

  // Roster & Attendance state
  const [students, setStudents] = useState([]);
  const [attendanceSummary, setAttendanceSummary] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Student Session Detail Modal state
  const [selectedStudentDetail, setSelectedStudentDetail] = useState(null);
  const [studentHistory, setStudentHistory] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [historyError, setHistoryError] = useState(null);

  // Toast
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success', key: 0 });
  const showToast = useCallback((message, severity = 'success') => {
    setToast({ open: true, message, severity, key: Date.now() });
  }, []);

  // 1. Initial Load Classes & All Courses
  useEffect(() => {
    async function loadInitialData() {
      setIsLoading(true);
      setLoadError(null);
      try {
        const [classesRes, coursesRes] = await Promise.all([
          getClassesApi(),
          getMonitoringCoursesApi({ include_relations: true })
        ]);

        const rawClasses = classesRes?.data || classesRes || [];
        const classList = Array.isArray(rawClasses) ? rawClasses : [];
        setClasses(classList);

        const rawCourses = coursesRes?.data || coursesRes || [];
        const courseList = Array.isArray(rawCourses) ? rawCourses : [];
        setCourses(courseList);

        if (classList.length > 0) {
          const firstClassId = classList[0].id;
          setSelectedClassId(firstClassId);

          // Find first course of this class
          const matchingCourses = courseList.filter(
            (c) => c.class_id === firstClassId || c.class?.id === firstClassId
          );
          if (matchingCourses.length > 0) {
            setSelectedCourseId(matchingCourses[0].id);
          }
        }
      } catch (err) {
        console.error('Error fetching initial attendance data:', err);
        setLoadError(err?.message || 'Gagal memuat data master presensi.');
        showToast('Gagal memuat data master presensi.', 'error');
      } finally {
        setIsLoading(false);
      }
    }
    loadInitialData();
  }, [showToast]);

  // Available courses for currently selected class
  const classCourses = useMemo(() => {
    if (!selectedClassId) return [];
    return courses.filter(
      (c) => c.class_id === selectedClassId || c.class?.id === selectedClassId
    );
  }, [courses, selectedClassId]);

  // When class changes, update course selection
  const handleClassChange = (newClassId) => {
    setSelectedClassId(newClassId);
    setPage(0);
    const matchingCourses = courses.filter(
      (c) => c.class_id === newClassId || c.class?.id === newClassId
    );
    if (matchingCourses.length > 0) {
      setSelectedCourseId(matchingCourses[0].id);
    } else {
      setSelectedCourseId('');
    }
  };

  // 2. Load Class Roster + Course Attendance Summary
  useEffect(() => {
    async function loadAttendanceData() {
      if (!selectedClassId) return;
      setIsLoading(true);
      setLoadError(null);
      try {
        // Fetch class enrollment roster
        const enrollmentsRes = await getClassEnrollmentsApi(selectedClassId);
        const enrollmentsData = Array.isArray(enrollmentsRes)
          ? enrollmentsRes
          : enrollmentsRes?.data || [];

        // If course is selected, fetch aggregate attendance summary
        let summaryData = null;
        if (selectedCourseId) {
          try {
            const summaryRes = await getCourseAttendanceSummaryApi(selectedCourseId);
            summaryData = summaryRes?.data || summaryRes || null;
            setAttendanceSummary(summaryData);
          } catch (e) {
            console.warn('Attendance summary not available for course:', e);
            setAttendanceSummary(null);
          }
        } else {
          setAttendanceSummary(null);
        }

        const summaryStudentMap = new Map();
        if (summaryData?.students && Array.isArray(summaryData.students)) {
          for (const s of summaryData.students) {
            summaryStudentMap.set(s.studentId, s);
          }
        }

        // Merge enrollment with attendance metrics
        const list = enrollmentsData.map((enr, idx) => {
          const student = enr.student || enr;
          const profile = student.profile || student.studentProfile || {};
          const studentId = student.id || enr.student_id || enr.id;

          // Normalize gender
          const rawGender = profile.gender || student.gender;
          let genderLabel = '-';
          if (rawGender) {
            const g = String(rawGender).trim().toUpperCase();
            if (g.startsWith('P') || g.startsWith('W') || g.startsWith('F') || g === 'FEMALE') {
              genderLabel = 'Perempuan';
            } else if (g.startsWith('L') || g.startsWith('M') || g === 'MALE') {
              genderLabel = 'Laki-laki';
            } else {
              genderLabel = g;
            }
          }

          const attStats = summaryStudentMap.get(studentId) || {};

          return {
            id: studentId,
            studentId,
            rollNumber: enr.student_number || String(idx + 1).padStart(2, '0'),
            nis: student.IDNumber || student.id_number || student.nis || '-',
            name: student.fullName || student.full_name || student.name || '-',
            gender: genderLabel,
            status: enr.status || 'ACTIVE',
            presentCount: attStats.presentCount != null ? attStats.presentCount : 0,
            sickCount: attStats.sickCount != null ? attStats.sickCount : 0,
            excusedCount: attStats.excusedCount != null ? attStats.excusedCount : 0,
            absentCount: attStats.absentCount != null ? attStats.absentCount : 0,
            lateCount: attStats.lateCount != null ? attStats.lateCount : 0,
            attendancePercentage:
              attStats.attendancePercentage != null
                ? attStats.attendancePercentage
                : 0
          };
        });

        setStudents(list);
      } catch (err) {
        console.error('Error loading attendance roster:', err);
        setLoadError(err?.message || 'Gagal memuat daftar siswa.');
        showToast('Gagal memuat daftar siswa rombel.', 'error');
        setStudents([]);
      } finally {
        setIsLoading(false);
      }
    }
    loadAttendanceData();
  }, [selectedClassId, selectedCourseId, showToast]);

  // Selected Objects
  const currentClass = classes.find((c) => c.id === selectedClassId);
  const currentCourse = courses.find((c) => c.id === selectedCourseId);

  // Filtered Students
  const filteredStudents = useMemo(() => {
    if (!searchQuery.trim()) return students;
    const lower = searchQuery.toLowerCase();
    return students.filter(
      (s) =>
        s.name.toLowerCase().includes(lower) ||
        s.nis.toLowerCase().includes(lower)
    );
  }, [students, searchQuery]);

  // Paginated Slice
  const paginatedStudents = useMemo(() => {
    const start = page * rowsPerPage;
    return filteredStudents.slice(start, start + rowsPerPage);
  }, [filteredStudents, page, rowsPerPage]);

  // KPI Calculations
  const primaryColor = { main: theme.palette.primary.main, light: theme.palette.primary.light };
  const secondaryColor = { main: theme.palette.secondary.main, light: theme.palette.secondary.light };
  const orangeColor = theme.palette.orange?.main || '#ff6b35';

  const totalStudents = students.length;
  const avgAttendance = useMemo(() => {
    if (students.length === 0) return 0;
    const sum = students.reduce((acc, s) => acc + (s.attendancePercentage || 0), 0);
    return Math.round((sum / students.length) * 10) / 10;
  }, [students]);

  const totalSick = useMemo(() => students.reduce((acc, s) => acc + (s.sickCount || 0), 0), [students]);
  const totalExcused = useMemo(() => students.reduce((acc, s) => acc + (s.excusedCount || 0), 0), [students]);
  const totalAbsent = useMemo(() => students.reduce((acc, s) => acc + (s.absentCount || 0), 0), [students]);

  const kpiMetrics = [
    {
      title: 'Total Siswa Terdaftar',
      val: isLoading ? 'Memuat...' : `${totalStudents} Siswa`,
      illustration: <StudentIllustration color={secondaryColor} orangeColor={orangeColor} />
    },
    {
      title: 'Rata-rata Kehadiran',
      val: isLoading ? 'Memuat...' : attendanceSummary ? `${avgAttendance}%` : `${totalStudents} Aktif`,
      illustration: <AttendanceIllustration color={primaryColor} orangeColor={orangeColor} />
    },
    {
      title: 'Total Izin & Sakit',
      val: isLoading ? 'Memuat...' : `${totalExcused} Izin / ${totalSick} Sakit`,
      illustration: <BookIllustration color={secondaryColor} orangeColor={orangeColor} />
    },
    {
      title: 'Progres Sesi KBM',
      val: isLoading
        ? 'Memuat...'
        : attendanceSummary
        ? `${attendanceSummary.completedSessionsCount || 0} dari ${attendanceSummary.totalPlannedSessions || 14} Sesi`
        : 'Pilih Mapel',
      illustration: <TaskIllustration color={primaryColor} orangeColor={orangeColor} />
    }
  ];

  // Open Student Detail Modal
  const handleOpenStudentDetail = async (student) => {
    setSelectedStudentDetail(student);
    setIsLoadingHistory(true);
    setHistoryError(null);
    setStudentHistory([]);
    try {
      const res = await getStudentAttendanceHistoryApi(student.studentId, selectedCourseId || undefined);
      const data = res?.data || res || [];
      setStudentHistory(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error fetching student attendance history:', err);
      setHistoryError(err?.message || 'Gagal memuat riwayat presensi sesi siswa.');
      setStudentHistory([]);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  // Export CSV (real data only)
  const handleExportCsv = () => {
    if (students.length === 0) {
      showToast('Tidak ada data siswa untuk diekspor.', 'warning');
      return;
    }

    const headers = ['No Absen', 'NIS', 'Nama Siswa', 'Jenis Kelamin', 'Hadir (H)', 'Sakit (S)', 'Izin (I)', 'Alpa (A)', '% Kehadiran'];
    const rows = students.map((s) => [
      s.rollNumber,
      `"${s.nis}"`,
      `"${s.name}"`,
      s.gender,
      s.presentCount,
      s.sickCount,
      s.excusedCount,
      s.absentCount,
      `${s.attendancePercentage}%`
    ]);

    const csvHeader = [
      'REKAPITULASI PRESENSI SISWA',
      `ROMBONGAN BELAJAR: ${currentClass?.name || '-'}`,
      `MATA PELAJARAN: ${currentCourse?.name || 'Semua Mata Pelajaran'}`,
      `WAKTU CETAK: ${new Date().toLocaleString('id-ID')}`,
      ''
    ].join('\n');

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      encodeURIComponent(csvHeader + '\n' + headers.join(',') + '\n' + rows.map((r) => r.join(',')).join('\n'));

    const link = document.createElement('a');
    link.setAttribute('href', csvContent);
    link.setAttribute('download', `Rekap_Presensi_${currentClass?.name || 'Rombel'}_${currentCourse?.name || 'Mapel'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast(`Laporan presensi ${currentClass?.name || 'Rombel'} berhasil diunduh.`, 'success');
  };

  // Helpers
  const getInitials = (name = '') => {
    const parts = name.trim().split(' ');
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  const getAttendanceChipColor = (pct) => {
    if (pct >= 90) return 'success';
    if (pct >= 75) return 'warning';
    return 'error';
  };

  const getStatusChip = (status) => {
    switch (status) {
      case 'PRESENT':
        return <Chip label="Hadir" color="success" size="small" sx={{ height: 22, fontSize: '0.72rem', fontWeight: 600 }} />;
      case 'SICK':
        return <Chip label="Sakit" color="info" size="small" sx={{ height: 22, fontSize: '0.72rem', fontWeight: 600 }} />;
      case 'EXCUSED':
        return <Chip label="Izin" color="warning" size="small" sx={{ height: 22, fontSize: '0.72rem', fontWeight: 600 }} />;
      case 'LATE':
        return <Chip label="Terlambat" color="secondary" size="small" sx={{ height: 22, fontSize: '0.72rem', fontWeight: 600 }} />;
      case 'ABSENT':
        return <Chip label="Alpa" color="error" size="small" sx={{ height: 22, fontSize: '0.72rem', fontWeight: 600 }} />;
      default:
        return <Chip label={status || 'Belum Terlaksana'} size="small" sx={{ height: 22, fontSize: '0.72rem', fontWeight: 500 }} />;
    }
  };

  return (
    <Box>
      {/* ─── Header ─── */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={1.5}
        sx={{ mb: 2.5 }}
      >
        <Box>
          <Typography variant="h3" sx={{ fontWeight: 700, color: 'grey.900' }}>
            Rekapitulasi Presensi Sekolah
          </Typography>
          <Typography variant="caption" sx={{ color: 'grey.600', mt: 0.25, display: 'block' }}>
            Audit kehadiran siswa per rombel dan mata pelajaran untuk laporan berkala dinas.
          </Typography>
        </Box>
        <AnimateButton>
          <Button
            variant="contained"
            color="secondary"
            size="small"
            startIcon={<IconDownload size="16px" />}
            onClick={handleExportCsv}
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
            Ekspor Data
          </Button>
        </AnimateButton>
      </Stack>

      {/* ─── KPI Segment Bar ─── */}
      <MetricSegmentBar metrics={kpiMetrics} sx={{ mb: 2.5 }} />

      {/* ─── Table ─── */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: `${borderRadius}px`,
          border: `1px solid ${theme.palette.grey[200]}`,
          overflow: 'hidden',
          bgcolor: 'background.paper'
        }}
      >
        {/* Table Section Header & Controls */}
        <Box sx={{ p: { xs: 2, sm: 2.5 }, borderBottom: `1px solid ${theme.palette.grey[200]}` }}>
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={2}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', md: 'center' }}
          >
            <Box>
              <Typography variant="h3" sx={{ fontWeight: 600, color: 'grey.900' }}>
                Buku Induk Presensi Siswa
              </Typography>
              <Typography variant="caption" sx={{ color: 'grey.600', mt: 0.25, display: 'block' }}>
                {currentClass?.name ? `Rombel: ${currentClass.name}` : 'Pilih Rombel'}
                {currentCourse?.name ? ` • Mapel: ${currentCourse.name}` : ''}
              </Typography>
            </Box>

            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1.25}
              alignItems="center"
              sx={{ width: { xs: '100%', md: 'auto' }, flexWrap: 'wrap', gap: 1 }}
            >
              {/* Class Filter */}
              <TextField
                select
                size="small"
                label="Rombel"
                value={selectedClassId}
                onChange={(e) => handleClassChange(e.target.value)}
                sx={{ minWidth: 140 }}
              >
                {classes.map((cls) => (
                  <MenuItem key={cls.id} value={cls.id}>
                    {cls.name}
                  </MenuItem>
                ))}
              </TextField>

              {/* Course Filter */}
              <TextField
                select
                size="small"
                label="Mata Pelajaran"
                value={selectedCourseId}
                onChange={(e) => {
                  setSelectedCourseId(e.target.value);
                  setPage(0);
                }}
                disabled={classCourses.length === 0}
                sx={{ minWidth: 180 }}
              >
                {classCourses.map((crs) => (
                  <MenuItem key={crs.id} value={crs.id}>
                    {crs.name}
                  </MenuItem>
                ))}
              </TextField>

              {/* Search */}
              <TextField
                size="small"
                placeholder="Cari siswa..."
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
                sx={{ width: { xs: '100%', sm: 180 } }}
              />

              {searchQuery && (
                <Button
                  variant="text"
                  size="small"
                  color="secondary"
                  startIcon={<IconRefresh size="15px" />}
                  onClick={() => {
                    setSearchQuery('');
                    setPage(0);
                  }}
                  sx={{ borderRadius: '8px', fontWeight: 500 }}
                >
                  Reset
                </Button>
              )}
            </Stack>
          </Stack>
        </Box>

        {/* Partitioned Table */}
        <TableContainer>
          <Table sx={{ minWidth: 850 }}>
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
                <TableCell align="center" sx={{ width: '5%' }}>No</TableCell>
                <TableCell sx={{ width: '12%' }}>NIS</TableCell>
                <TableCell sx={{ width: '25%' }}>Nama Siswa</TableCell>
                <TableCell align="center" sx={{ width: '8%' }}>Hadir (H)</TableCell>
                <TableCell align="center" sx={{ width: '8%' }}>Sakit (S)</TableCell>
                <TableCell align="center" sx={{ width: '8%' }}>Izin (I)</TableCell>
                <TableCell align="center" sx={{ width: '8%' }}>Alpa (A)</TableCell>
                <TableCell align="center" sx={{ width: '12%' }}>% Kehadiran</TableCell>
                <TableCell align="center" sx={{ width: '14%' }}>Aksi</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={9} sx={{ py: 6, textAlign: 'center' }}>
                    <CircularProgress size={30} color="secondary" />
                    <Typography variant="body2" sx={{ mt: 1.5, color: 'text.secondary' }}>
                      Memuat data presensi...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : loadError ? (
                <TableRow>
                  <TableCell colSpan={9} sx={{ py: 6, textAlign: 'center' }}>
                    <Avatar
                      sx={{ width: 44, height: 44, mx: 'auto', mb: 1.5, bgcolor: 'error.lighter', color: 'error.main' }}
                    >
                      <IconFileSpreadsheet size="22px" />
                    </Avatar>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                      Gagal Memuat Data
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.8125rem' }}>
                      {loadError}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : paginatedStudents.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} sx={{ py: 6, textAlign: 'center' }}>
                    <Avatar
                      sx={{ width: 44, height: 44, mx: 'auto', mb: 1.5, bgcolor: 'grey.100', color: 'text.secondary' }}
                    >
                      <IconUsers size="22px" />
                    </Avatar>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                      Tidak Ada Data Siswa
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.8125rem' }}>
                      {searchQuery
                        ? 'Tidak ada siswa yang cocok dengan pencarian.'
                        : 'Belum ada siswa yang terdaftar dalam rombel ini.'}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                paginatedStudents.map((s, idx) => (
                  <TableRow
                    key={s.id || idx}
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
                    <TableCell align="center">
                      <Typography variant="body2" sx={{ fontWeight: 500, color: 'grey.700', fontSize: '0.8125rem' }}>
                        {page * rowsPerPage + idx + 1}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={s.nis}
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
                    <TableCell>
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <Avatar
                          sx={{
                            width: 32,
                            height: 32,
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            bgcolor: theme.palette.secondary.light,
                            color: theme.palette.secondary.dark
                          }}
                        >
                          {getInitials(s.name)}
                        </Avatar>
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 600, color: 'grey.900' }}>
                            {s.name}
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'grey.500', fontSize: '0.72rem' }}>
                            {s.gender} • No. Absen: {s.rollNumber}
                          </Typography>
                        </Box>
                      </Stack>
                    </TableCell>
                    <TableCell align="center">
                      <Typography variant="body2" sx={{ fontWeight: 600, color: 'success.main' }}>
                        {s.presentCount}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Typography variant="body2" sx={{ fontWeight: 600, color: 'info.main' }}>
                        {s.sickCount}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Typography variant="body2" sx={{ fontWeight: 600, color: 'warning.main' }}>
                        {s.excusedCount}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Typography variant="body2" sx={{ fontWeight: 600, color: s.absentCount > 0 ? 'error.main' : 'grey.500' }}>
                        {s.absentCount}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={`${s.attendancePercentage}%`}
                        color={getAttendanceChipColor(s.attendancePercentage)}
                        size="small"
                        sx={{ height: 22, fontSize: '0.75rem', fontWeight: 700 }}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Button
                        size="small"
                        variant="outlined"
                        color="primary"
                        startIcon={<IconCalendarTime size={14} />}
                        onClick={() => handleOpenStudentDetail(s)}
                        sx={{
                          borderRadius: '8px',
                          fontWeight: 500,
                          fontSize: '0.72rem',
                          textTransform: 'none',
                          boxShadow: 'none',
                          px: 1.5
                        }}
                      >
                        Detail Sesi
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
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
          onPageChange={(_, newPage) => setPage(newPage)}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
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

      {/* ─── Student Session Attendance Modal ─── */}
      <Dialog
        open={Boolean(selectedStudentDetail)}
        onClose={() => setSelectedStudentDetail(null)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Box>
              <Typography variant="h3" fontWeight={700}>
                Buku Kendali Presensi Siswa
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Riwayat kehadiran per sesi pertemuan tatap muka / KBM
              </Typography>
            </Box>
            {selectedStudentDetail && (
              <Chip
                label={`Tingkat Kehadiran: ${selectedStudentDetail.attendancePercentage}%`}
                color={getAttendanceChipColor(selectedStudentDetail.attendancePercentage)}
                sx={{ fontWeight: 700 }}
              />
            )}
          </Stack>
        </DialogTitle>
        <Divider />
        <DialogContent sx={{ pt: 2.5 }}>
          {selectedStudentDetail && (
            <Stack spacing={2.5}>
              {/* Student Identity Box */}
              <Box
                sx={{
                  p: 2,
                  bgcolor: 'grey.50',
                  borderRadius: `${borderRadius}px`,
                  border: `1px solid ${theme.palette.grey[200]}`
                }}
              >
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="caption" color="text.secondary">NAMA SISWA</Typography>
                    <Typography variant="subtitle1" fontWeight={700}>{selectedStudentDetail.name}</Typography>
                    <Typography variant="caption" color="text.secondary">NIS: {selectedStudentDetail.nis} • No. Absen: {selectedStudentDetail.rollNumber}</Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="caption" color="text.secondary">ROMBEL & MATA PELAJARAN</Typography>
                    <Typography variant="subtitle1" fontWeight={700}>
                      {currentClass?.name || '-'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {currentCourse?.name || 'Mata Pelajaran Umum'}
                    </Typography>
                  </Grid>
                </Grid>
              </Box>

              {/* Sessions Table */}
              <Typography variant="h4" fontWeight={700}>
                Daftar Presensi 14 Sesi Semester
              </Typography>

              {isLoadingHistory ? (
                <Box sx={{ py: 4, textAlign: 'center' }}>
                  <CircularProgress size={28} color="secondary" />
                  <Typography variant="body2" sx={{ mt: 1, color: 'text.secondary' }}>
                    Memuat riwayat sesi presensi...
                  </Typography>
                </Box>
              ) : historyError ? (
                <Alert severity="error">{historyError}</Alert>
              ) : studentHistory.length === 0 ? (
                <Box sx={{ py: 3, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    Belum ada data presensi sesi yang tercatat untuk mata pelajaran ini.
                  </Typography>
                </Box>
              ) : (
                <TableContainer
                  component={Paper}
                  variant="outlined"
                  sx={{ borderRadius: `${borderRadius}px`, overflow: 'hidden' }}
                >
                  <Table size="small">
                    <TableHead sx={{ bgcolor: 'grey.100' }}>
                      <TableRow>
                        <TableCell align="center" sx={{ width: '12%', fontWeight: 700 }}>Sesi Ke</TableCell>
                        <TableCell sx={{ width: '18%', fontWeight: 700 }}>Tanggal</TableCell>
                        <TableCell sx={{ width: '34%', fontWeight: 700 }}>Materi / Topik KBM</TableCell>
                        <TableCell align="center" sx={{ width: '16%', fontWeight: 700 }}>Status</TableCell>
                        <TableCell sx={{ width: '20%', fontWeight: 700 }}>Keterangan</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {studentHistory.map((item, idx) => (
                        <TableRow key={item.id || idx} hover>
                          <TableCell align="center">
                            <Chip
                              label={`Sesi ${item.sessionNumber || idx + 1}`}
                              size="small"
                              variant="outlined"
                              sx={{ fontWeight: 600, height: 22 }}
                            />
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" fontSize="0.8rem">
                              {item.sessionDate || '-'}
                            </Typography>
                            {item.sessionStart && item.sessionEnd && (
                              <Typography variant="caption" color="text.secondary" display="block">
                                {item.sessionStart.slice(0, 5)} - {item.sessionEnd.slice(0, 5)}
                              </Typography>
                            )}
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" fontWeight={500} fontSize="0.8rem">
                              {item.sessionTopic || `Materi Pertemuan ke-${item.sessionNumber || idx + 1}`}
                            </Typography>
                          </TableCell>
                          <TableCell align="center">
                            {getStatusChip(item.status)}
                          </TableCell>
                          <TableCell>
                            <Typography variant="caption" color={item.notes ? 'text.primary' : 'text.secondary'} fontSize="0.75rem">
                              {item.notes || '-'}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2.5, pt: 1 }}>
          <Button onClick={() => setSelectedStudentDetail(null)} variant="outlined">
            Tutup
          </Button>
        </DialogActions>
      </Dialog>

      {/* Toast Feedback */}
      <Snackbar
        key={toast.key}
        open={toast.open}
        autoHideDuration={4000}
        onClose={(_, reason) => {
          if (reason === 'clickaway') return;
          setToast((prev) => ({ ...prev, open: false }));
        }}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setToast((prev) => ({ ...prev, open: false }))}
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

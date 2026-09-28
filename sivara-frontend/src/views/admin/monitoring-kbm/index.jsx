// ==============================|| SIVARA LMS — ADMIN MONITORING KBM (14 SESI) ||============================== //

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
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
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import LinearProgress from '@mui/material/LinearProgress';
import Divider from '@mui/material/Divider';
import Avatar from '@mui/material/Avatar';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import TableContainer from '@mui/material/TableContainer';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import TableBody from '@mui/material/TableBody';

// assets & icons
import {
  IconCheck,
  IconSearch,
  IconEye,
  IconCalendarTime,
  IconBook,
  IconUsers,
  IconSparkles
} from '@tabler/icons-react';

// project components
import MetricSegmentBar from 'ui-component/cards/MetricSegmentBar';
import {
  AttendanceIllustration,
  BookIllustration,
  StudentIllustration,
  TaskIllustration
} from 'ui-component/illustrations/MetricIllustrations';
import useConfig from 'hooks/useConfig';

import {
  getMonitoringCoursesApi,
  getCourseSessionsApi,
  generateCourseSessionsApi
} from 'api/adminMonitoring';
import { getClassesApi, getSubjectsApi } from 'api/adminAcademic';

export default function AdminMonitoringKbm() {
  const theme = useTheme();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const {
    state: { borderRadius }
  } = useConfig();

  // Core Data States
  const [courses, setCourses] = useState([]);
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  // Filters
  const [selectedGrade, setSelectedGrade] = useState('7');
  const [selectedClassId, setSelectedClassId] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Active Sessions Data
  const [sessions, setSessions] = useState([]);
  const [isLoadingSessions, setIsLoadingSessions] = useState(false);
  const [sessionsError, setSessionsError] = useState(null);
  const [selectedSessionDetail, setSelectedSessionDetail] = useState(null);

  // Toast
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success', key: 0 });
  const [isGeneratingAdmin, setIsGeneratingAdmin] = useState(false);
  const showToast = useCallback((message, severity = 'success') => {
    setToast({ open: true, message, severity, key: Date.now() });
  }, []);

  const handleGenerateSessionsForAdmin = async () => {
    if (!activeCourse) return;
    setIsGeneratingAdmin(true);
    try {
      await generateCourseSessionsApi(activeCourse.id);
      showToast('14 Sesi KBM berhasil digenerate otomatis untuk kelas ini!', 'success');
      const res = await getCourseSessionsApi(activeCourse.id);
      const data = res?.data || res || [];
      setSessions(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to generate sessions:', err);
      showToast(err?.message || 'Gagal generate sesi KBM', 'error');
    } finally {
      setIsGeneratingAdmin(false);
    }
  };

  // 1. Initial Load: Classes, Subjects, Courses
  useEffect(() => {
    async function initData() {
      setIsLoading(true);
      setLoadError(null);
      try {
        const [classesRes, subjectsRes, coursesRes] = await Promise.all([
          getClassesApi(),
          getSubjectsApi(),
          getMonitoringCoursesApi({ include_relations: true })
        ]);

        const rawClasses = classesRes?.data || classesRes || [];
        const rawSubjects = subjectsRes?.data || subjectsRes || [];
        const rawCourses = coursesRes?.data || coursesRes || [];

        setClasses(Array.isArray(rawClasses) ? rawClasses : []);
        setSubjects(Array.isArray(rawSubjects) ? rawSubjects : []);
        setCourses(Array.isArray(rawCourses) ? rawCourses : []);

        // Check if query params specify courseId
        const paramCourseId = searchParams.get('courseId');
        if (paramCourseId) {
          const matched = (Array.isArray(rawCourses) ? rawCourses : []).find(
            (c) => c.id === paramCourseId
          );
          if (matched) {
            const cId = matched.class_id || matched.classId || matched.class?.id;
            const sId = matched.subject_id || matched.subjectId || matched.subject?.id;
            if (cId) setSelectedClassId(cId);
            if (sId) setSelectedSubjectId(sId);
            return;
          }
        }

        // Select first available class
        const firstClass = rawClasses[0];
        if (firstClass) setSelectedClassId(firstClass.id);

        // Select first available subject
        const firstSubject = rawSubjects[0];
        if (firstSubject) setSelectedSubjectId(firstSubject.id);
      } catch (err) {
        console.error('Failed to load monitoring options:', err);
        setLoadError(err?.message || 'Gagal memuat data filter KBM.');
        showToast('Gagal memuat data monitoring KBM.', 'error');
      } finally {
        setIsLoading(false);
      }
    }
    initData();
  }, [showToast, searchParams]);

  // Filtered Classes based on Grade
  const filteredClasses = useMemo(() => {
    if (!selectedGrade || selectedGrade === 'all') return classes;
    return classes.filter((c) => String(c.grade) === String(selectedGrade) || String(c.level) === String(selectedGrade));
  }, [classes, selectedGrade]);

  // Find the selected Course (Rombel x Mapel)
  const activeCourse = useMemo(() => {
    if (!selectedClassId || !selectedSubjectId) return null;
    return courses.find(
      (c) =>
        (c.class_id === selectedClassId || c.classId === selectedClassId || c.class?.id === selectedClassId) &&
        (c.subject_id === selectedSubjectId || c.subjectId === selectedSubjectId || c.subject?.id === selectedSubjectId)
    );
  }, [courses, selectedClassId, selectedSubjectId]);

  // Navigate to Detail Page (Not Dialog/Popup)
  const handleOpenSessionDetail = useCallback((sessionItem) => {
    const cId = activeCourse?.id || sessionItem.courseId || '';
    navigate(`/admin/monitoring-kbm/sessions/${sessionItem.id}?courseId=${cId}`);
  }, [activeCourse, navigate]);

  // 2. Fetch Sessions when active course changes
  useEffect(() => {
    async function fetchSessions() {
      if (!activeCourse) {
        setSessions([]);
        return;
      }
      setIsLoadingSessions(true);
      setSessionsError(null);
      try {
        const res = await getCourseSessionsApi(activeCourse.id);
        const data = res?.data || res || [];
        setSessions(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Error fetching course sessions:', err);
        setSessionsError(err?.message || 'Gagal memuat data sesi KBM.');
        setSessions([]);
        showToast('Gagal memuat data sesi KBM.', 'error');
      } finally {
        setIsLoadingSessions(false);
      }
    }
    fetchSessions();
  }, [activeCourse, showToast]);

  // Selected class & subject object for display
  const currentClassObj = classes.find((c) => c.id === selectedClassId);
  const currentSubjectObj = subjects.find((s) => s.id === selectedSubjectId);

  // Statistics (computed from real data)
  const totalSessions = sessions.length || 0;
  const completedCount = sessions.filter(
    (s) => s.status?.toLowerCase() === 'completed' || s.status?.toLowerCase() === 'selesai' || s.status?.toLowerCase() === 'terlaksana'
  ).length;
  const progressPercentage = totalSessions > 0 ? Math.round((completedCount / totalSessions) * 100) : 0;

  // Teacher name from course data
  const teacherName = activeCourse?.teacher?.fullName || activeCourse?.teacher?.name || 'Belum Ditugaskan';

  // KPI Metrics (consistent with MetricSegmentBar)
  const primaryColor = { main: theme.palette.primary.main, light: theme.palette.primary.light };
  const secondaryColor = { main: theme.palette.secondary.main, light: theme.palette.secondary.light };
  const orangeColor = theme.palette.orange?.main || '#ff6b35';

  const kpiMetrics = [
    {
      title: 'Total Sesi',
      val: isLoading ? 'Memuat...' : `${totalSessions} Sesi`,
      illustration: <AttendanceIllustration color={primaryColor} orangeColor={orangeColor} />
    },
    {
      title: 'Keterlaksanaan KBM',
      val: isLoading ? 'Memuat...' : `${completedCount} Selesai (${progressPercentage}%)`,
      illustration: <TaskIllustration color={secondaryColor} orangeColor={orangeColor} />
    },
    {
      title: 'Guru Pengampu',
      val: teacherName,
      illustration: <StudentIllustration color={primaryColor} orangeColor={orangeColor} />
    },
    {
      title: 'Rombel & Mapel',
      val: currentClassObj && currentSubjectObj
        ? `${currentClassObj.name} — ${currentSubjectObj.name}`
        : 'Pilih filter di atas',
      illustration: <BookIllustration color={secondaryColor} orangeColor={orangeColor} />
    }
  ];

  // Filtered sessions by search
  const filteredSessions = useMemo(() => {
    if (!searchQuery.trim()) return sessions;
    const lower = searchQuery.toLowerCase();
    return sessions.filter(
      (s) =>
        s.title?.toLowerCase().includes(lower) ||
        s.topic?.toLowerCase().includes(lower) ||
        String(s.session_number || s.sessionNumber).includes(lower)
    );
  }, [sessions, searchQuery]);

  return (
    <Box>
      {/* ─── Header ─── */}
      <Box sx={{ mb: 2.5 }}>
        <Typography variant="h3" sx={{ fontWeight: 700, color: 'grey.900' }}>
          Monitoring Keterlaksanaan KBM
        </Typography>
        <Typography variant="caption" sx={{ color: 'grey.600', mt: 0.25, display: 'block' }}>
          Pantau progres dan jurnal sesi pertemuan tatap muka semester yang diisi oleh guru pengampu.
        </Typography>
      </Box>

      {/* ─── KPI Segment Bar (Consistent with ClassDetailView) ─── */}
      <MetricSegmentBar metrics={kpiMetrics} sx={{ mb: 2.5 }} />

      {/* ─── Filter Card ─── */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2, sm: 2.5 },
          mb: 2.5,
          borderRadius: `${borderRadius}px`,
          border: `1px solid ${theme.palette.grey[200]}`,
          bgcolor: 'background.paper'
        }}
      >
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={3}>
            <TextField
              select
              fullWidth
              size="small"
              label="Tingkat Kelas"
              value={selectedGrade}
              onChange={(e) => {
                setSelectedGrade(e.target.value);
                const firstInGrade = classes.find((c) => String(c.grade || c.level) === String(e.target.value));
                if (firstInGrade) setSelectedClassId(firstInGrade.id);
              }}
            >
              <MenuItem value="all">Semua Tingkat</MenuItem>
              <MenuItem value="7">Kelas 7</MenuItem>
              <MenuItem value="8">Kelas 8</MenuItem>
              <MenuItem value="9">Kelas 9</MenuItem>
            </TextField>
          </Grid>

          <Grid item xs={12} sm={4}>
            <TextField
              select
              fullWidth
              size="small"
              label="Pilih Rombel"
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
            >
              {filteredClasses.length === 0 ? (
                <MenuItem value="" disabled>Tidak ada rombel</MenuItem>
              ) : (
                filteredClasses.map((c) => (
                  <MenuItem key={c.id} value={c.id}>
                    {c.name} {c.homeroomTeacher?.name ? `(${c.homeroomTeacher.name})` : ''}
                  </MenuItem>
                ))
              )}
            </TextField>
          </Grid>

          <Grid item xs={12} sm={5}>
            <TextField
              select
              fullWidth
              size="small"
              label="Pilih Mata Pelajaran"
              value={selectedSubjectId}
              onChange={(e) => setSelectedSubjectId(e.target.value)}
            >
              {subjects.length === 0 ? (
                <MenuItem value="" disabled>Tidak ada mapel</MenuItem>
              ) : (
                subjects.map((s) => (
                  <MenuItem key={s.id} value={s.id}>
                    {s.name} ({s.code || '-'})
                  </MenuItem>
                ))
              )}
            </TextField>
          </Grid>
        </Grid>
      </Paper>

      {/* ─── Sessions Table (Partitioned style matching ClassDetailView) ─── */}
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
                Timeline Sesi KBM
              </Typography>
              <Typography variant="caption" sx={{ color: 'grey.600', mt: 0.25, display: 'block' }}>
                {currentSubjectObj && currentClassObj
                  ? `Daftar sesi pertemuan ${currentSubjectObj.name} — ${currentClassObj.name}`
                  : 'Pilih rombel dan mata pelajaran untuk melihat sesi.'}
              </Typography>
            </Box>

            <TextField
              size="small"
              placeholder="Cari topik pembelajaran..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <IconSearch size="16px" color={theme.palette.text.secondary} />
                    </InputAdornment>
                  )
                }
              }}
              sx={{ width: { xs: '100%', sm: 240 } }}
            />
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
                <TableCell align="center" sx={{ width: '7%' }}>Sesi</TableCell>
                <TableCell sx={{ width: '35%' }}>Topik / Materi</TableCell>
                <TableCell sx={{ width: '15%' }}>Tanggal</TableCell>
                <TableCell align="center" sx={{ width: '13%' }}>Status</TableCell>
                <TableCell align="center" sx={{ width: '15%' }}>Presensi</TableCell>
                <TableCell align="center" sx={{ width: '15%' }}>Aksi</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {isLoadingSessions ? (
                <TableRow>
                  <TableCell colSpan={6} sx={{ py: 6, textAlign: 'center' }}>
                    <CircularProgress size={30} color="secondary" />
                    <Typography variant="body2" sx={{ mt: 1.5, color: 'text.secondary' }}>
                      Memuat data sesi KBM...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : loadError || sessionsError ? (
                <TableRow>
                  <TableCell colSpan={6} sx={{ py: 6, textAlign: 'center' }}>
                    <Avatar
                      sx={{ width: 44, height: 44, mx: 'auto', mb: 1.5, bgcolor: 'error.lighter', color: 'error.main' }}
                    >
                      <IconBook size="22px" />
                    </Avatar>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                      Gagal Memuat Data
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.8125rem' }}>
                      {sessionsError || loadError}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : !activeCourse ? (
                <TableRow>
                  <TableCell colSpan={6} sx={{ py: 6, textAlign: 'center' }}>
                    <Avatar
                      sx={{ width: 44, height: 44, mx: 'auto', mb: 1.5, bgcolor: 'grey.100', color: 'text.secondary' }}
                    >
                      <IconBook size="22px" />
                    </Avatar>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                      Belum Ada Data KBM
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.8125rem' }}>
                      Kombinasi rombel dan mata pelajaran ini belum memiliki course terdaftar.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : filteredSessions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} sx={{ py: 6, textAlign: 'center' }}>
                    <Avatar
                      sx={{ width: 48, height: 48, mx: 'auto', mb: 1.5, bgcolor: 'secondary.lighter', color: 'secondary.main' }}
                    >
                      <IconSparkles size="24px" />
                    </Avatar>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                      Belum Ada Sesi Pertemuan
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.8125rem', mb: 2 }}>
                      {searchQuery
                        ? 'Tidak ada sesi yang cocok dengan pencarian.'
                        : 'Belum ada sesi KBM yang tercatat untuk course ini. Anda dapat menyusun 14 sesi pertemuan otomatis.'}
                    </Typography>
                    {!searchQuery && activeCourse && (
                      <Button
                        variant="contained"
                        color="secondary"
                        size="small"
                        disabled={isGeneratingAdmin}
                        startIcon={isGeneratingAdmin ? <CircularProgress size={16} color="inherit" /> : <IconSparkles size="16px" />}
                        onClick={handleGenerateSessionsForAdmin}
                        sx={{ fontWeight: 700, borderRadius: `${borderRadius}px` }}
                      >
                        {isGeneratingAdmin ? 'Menyusun Sesi...' : 'Generate 14 Sesi KBM'}
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ) : (
                filteredSessions.map((sessionItem, index) => {
                  const sessionNum = sessionItem.session_number || sessionItem.sessionNumber || index + 1;
                  const isCompleted = sessionItem.status?.toLowerCase() === 'completed' || sessionItem.status?.toLowerCase() === 'selesai';

                  return (
                    <TableRow
                      key={sessionItem.id || index}
                      hover
                      sx={{
                        cursor: 'pointer',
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
                      onClick={() => handleOpenSessionDetail(sessionItem)}
                    >
                      {/* Sesi Number */}
                      <TableCell align="center">
                        <Avatar
                          sx={{
                            mx: 'auto',
                            bgcolor: isCompleted ? theme.palette.success.main : theme.palette.grey[300],
                            color: isCompleted ? '#fff' : theme.palette.text.secondary,
                            fontWeight: 700,
                            width: 32,
                            height: 32,
                            fontSize: '0.75rem'
                          }}
                        >
                          {isCompleted ? <IconCheck size={16} /> : sessionNum}
                        </Avatar>
                      </TableCell>

                      {/* Topik */}
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: 'grey.900' }}>
                          {sessionItem.title || '-'}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'grey.500', fontSize: '0.75rem' }}>
                          {sessionItem.topic || '-'}
                        </Typography>
                      </TableCell>

                      {/* Tanggal */}
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500, color: 'grey.700', fontSize: '0.8125rem' }}>
                          {sessionItem.date || sessionItem.session_date || '-'}
                        </Typography>
                      </TableCell>

                      {/* Status */}
                      <TableCell align="center">
                        <Chip
                          label={
                            isCompleted
                              ? 'Selesai'
                              : sessionItem.status === 'IN_PROGRESS'
                              ? 'Sedang Berlangsung'
                              : 'Terjadwal'
                          }
                          size="small"
                          sx={{
                            height: 22,
                            fontSize: '0.72rem',
                            fontWeight: 600,
                            bgcolor: isCompleted
                              ? '#e8f5e9'
                              : sessionItem.status === 'IN_PROGRESS'
                              ? '#fff8e1'
                              : 'grey.100',
                            color: isCompleted
                              ? '#2e7d32'
                              : sessionItem.status === 'IN_PROGRESS'
                              ? '#b78103'
                              : 'grey.700',
                            border: `1px solid ${
                              isCompleted
                                ? '#a5d6a7'
                                : sessionItem.status === 'IN_PROGRESS'
                                ? '#ffe082'
                                : theme.palette.grey[300]
                            }`
                          }}
                        />
                      </TableCell>

                      {/* Presensi */}
                      <TableCell align="center">
                        <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.8125rem' }}>
                          {sessionItem.attendanceCount != null && sessionItem.attendanceCount > 0
                            ? `${sessionItem.attendanceCount} Siswa`
                            : '-'}
                        </Typography>
                        {sessionItem.attendanceSummary && (
                          <Typography variant="caption" sx={{ color: 'success.main', fontSize: '0.7rem', display: 'block' }}>
                            {sessionItem.attendanceSummary.Hadir} Hadir
                          </Typography>
                        )}
                      </TableCell>

                      {/* Aksi */}
                      <TableCell align="center">
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<IconEye size={16} />}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenSessionDetail(sessionItem);
                          }}
                          sx={{
                            borderRadius: '8px',
                            fontWeight: 500,
                            fontSize: '0.75rem',
                            textTransform: 'none',
                            boxShadow: 'none'
                          }}
                        >
                          Detail
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* ─── Detail Audit Modal ─── */}
      <Dialog
        open={Boolean(selectedSessionDetail)}
        onClose={() => setSelectedSessionDetail(null)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Typography variant="h4" fontWeight={700}>
            Detail Sesi {selectedSessionDetail?.session_number || selectedSessionDetail?.sessionNumber}: {selectedSessionDetail?.title || '-'}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Rincian keterlaksanaan sesi KBM & Jurnal Guru
          </Typography>
        </DialogTitle>
        <Divider />
        <DialogContent sx={{ pt: 2.5 }}>
          {selectedSessionDetail && (
            <Stack spacing={2.5}>
              <Box>
                <Typography variant="caption" color="text.secondary" fontWeight={600}>
                  TOPIK PEMBELAJARAN
                </Typography>
                <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5, color: 'text.primary' }}>
                  {selectedSessionDetail.topic || selectedSessionDetail.title || '-'}
                </Typography>
              </Box>

              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary" fontWeight={600}>
                    TANGGAL PELAKSANAAN
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 0.5, fontWeight: 500 }}>
                    {selectedSessionDetail.date || selectedSessionDetail.session_date || '-'}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary" fontWeight={600}>
                    STATUS SESI
                  </Typography>
                  <Box sx={{ mt: 0.5 }}>
                    <Chip
                      label={
                        selectedSessionDetail.status?.toLowerCase() === 'completed' || selectedSessionDetail.status?.toLowerCase() === 'selesai'
                          ? 'Selesai'
                          : selectedSessionDetail.status === 'IN_PROGRESS'
                          ? 'Sedang Berlangsung'
                          : 'Terjadwal'
                      }
                      color={
                        selectedSessionDetail.status?.toLowerCase() === 'completed' || selectedSessionDetail.status?.toLowerCase() === 'selesai'
                          ? 'success'
                          : selectedSessionDetail.status === 'IN_PROGRESS'
                          ? 'warning'
                          : 'default'
                      }
                      size="small"
                      sx={{ fontWeight: 600 }}
                    />
                  </Box>
                </Grid>
              </Grid>

              {/* Jurnal Pelaksanaan KBM (Catatan Guru) */}
              {selectedSessionDetail.journalNotes && (
                <Box>
                  <Typography variant="caption" color="text.secondary" fontWeight={600}>
                    JURNAL PELAKSANAAN KBM (CATATAN GURU)
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      mt: 0.5,
                      p: 1.75,
                      bgcolor: '#f1f8e9',
                      borderRadius: `${borderRadius}px`,
                      border: '1px solid #c8e6c9',
                      color: 'grey.900',
                      lineHeight: 1.6
                    }}
                  >
                    {selectedSessionDetail.journalNotes}
                  </Typography>
                </Box>
              )}

              {/* Capaian Pembelajaran */}
              {selectedSessionDetail.description && (
                <Box>
                  <Typography variant="caption" color="text.secondary" fontWeight={600}>
                    CAPAIAN PEMBELAJARAN (CP)
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      mt: 0.5,
                      p: 1.5,
                      bgcolor: 'grey.50',
                      borderRadius: `${borderRadius}px`,
                      border: `1px solid ${theme.palette.divider}`
                    }}
                  >
                    {selectedSessionDetail.description}
                  </Typography>
                </Box>
              )}

              {/* Rekapitulasi Presensi Siswa */}
              <Box
                sx={{
                  p: 2,
                  bgcolor: 'grey.50',
                  borderRadius: `${borderRadius}px`,
                  border: `1px solid ${theme.palette.divider}`
                }}
              >
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                  <Typography variant="caption" color="text.secondary" fontWeight={600}>
                    JUMLAH PRESENSI SISWA
                  </Typography>
                  <Chip
                    size="small"
                    label={`${selectedSessionDetail.attendanceCount || 0} Siswa Terdaftar`}
                    sx={{ fontWeight: 600, height: 22, fontSize: '0.72rem' }}
                  />
                </Stack>

                <Grid container spacing={1}>
                  <Grid item xs={3}>
                    <Box sx={{ p: 1, textAlign: 'center', bgcolor: '#e8f5e9', borderRadius: '6px' }}>
                      <Typography variant="caption" sx={{ color: '#2e7d32', fontWeight: 600, display: 'block' }}>
                        Hadir
                      </Typography>
                      <Typography variant="h5" sx={{ color: '#1b5e20', fontWeight: 700 }}>
                        {selectedSessionDetail.attendanceSummary?.Hadir ?? (selectedSessionDetail.attendanceCount || 0)}
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={3}>
                    <Box sx={{ p: 1, textAlign: 'center', bgcolor: '#e3f2fd', borderRadius: '6px' }}>
                      <Typography variant="caption" sx={{ color: '#1565c0', fontWeight: 600, display: 'block' }}>
                        Izin
                      </Typography>
                      <Typography variant="h5" sx={{ color: '#0d47a1', fontWeight: 700 }}>
                        {selectedSessionDetail.attendanceSummary?.Izin ?? 0}
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={3}>
                    <Box sx={{ p: 1, textAlign: 'center', bgcolor: '#fff8e1', borderRadius: '6px' }}>
                      <Typography variant="caption" sx={{ color: '#f57f17', fontWeight: 600, display: 'block' }}>
                        Sakit
                      </Typography>
                      <Typography variant="h5" sx={{ color: '#e65100', fontWeight: 700 }}>
                        {selectedSessionDetail.attendanceSummary?.Sakit ?? 0}
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={3}>
                    <Box sx={{ p: 1, textAlign: 'center', bgcolor: '#ffebee', borderRadius: '6px' }}>
                      <Typography variant="caption" sx={{ color: '#c62828', fontWeight: 600, display: 'block' }}>
                        Alpa
                      </Typography>
                      <Typography variant="h5" sx={{ color: '#b71c1c', fontWeight: 700 }}>
                        {selectedSessionDetail.attendanceSummary?.Alpa ?? 0}
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>
              </Box>

              {/* Ruang & Fasilitas */}
              <Box>
                <Typography variant="caption" color="text.secondary" fontWeight={600}>
                  RUANG / TEMPAT PELAKSANAAN
                </Typography>
                <Typography variant="body2" sx={{ mt: 0.5, fontWeight: 500 }}>
                  {selectedSessionDetail.room || selectedSessionDetail.location || '-'}
                </Typography>
              </Box>
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2.5, pt: 1 }}>
          <Button onClick={() => setSelectedSessionDetail(null)} variant="outlined">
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

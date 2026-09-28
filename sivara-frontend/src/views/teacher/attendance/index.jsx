import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Snackbar from '@mui/material/Snackbar';
import Paper from '@mui/material/Paper';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Skeleton from '@mui/material/Skeleton';
import CircularProgress from '@mui/material/CircularProgress';

// icons
import SaveIcon from '@mui/icons-material/Save';
import GroupAddIcon from '@mui/icons-material/GroupAdd';
import {
  IconHistory,
  IconEdit,
  IconSwitchHorizontal,
  IconCalendarPlus,
  IconSparkles
} from '@tabler/icons-react';

// project imports
import MainCard from 'ui-component/cards/MainCard';
import Alert from 'ui-component/extended/Alert';
import Modal from 'ui-component/extended/Modal';
import ClassGrid from 'ui-component/cards/ClassGrid';
import ActiveClassBanner from 'ui-component/cards/ActiveClassBanner';
import AttendanceHistory from './AttendanceHistory';
import useConfig from 'hooks/useConfig';
import NoScheduleIllustration from 'ui-component/illustrations/NoScheduleIllustration';
import AttendanceCompletedIllustration from 'ui-component/illustrations/AttendanceCompletedIllustration';
import {
  formatCourseScheduleTime,
  isCourseScheduledToday,
  isDateToday,
  formatIndoDate,
  getTodayDayNameIndo,
  getTodayFormattedIndo
} from 'utils/courseScheduleUtils';

// API Services
import { getMyCoursesApi, getCourseSessionsApi, generateCourseSessionsApi } from 'api/courses';
import {
  getSessionAttendanceApi,
  recordBulkAttendanceApi,
  STATUS_MAP_BACKEND_TO_UI
} from 'api/attendance';

// ==============================|| ATTENDANCE PAGE ||============================== //

export default function AttendancePage() {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  const [searchParams, setSearchParams] = useSearchParams();
  const classParam = searchParams.get('class');
  const sessionParam = searchParams.get('session');

  // Master Courses State
  const [courses, setCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);

  // Selected Course
  const [selectedClassId, setSelectedClassId] = useState(classParam || '');
  const [isClassModalOpen, setIsClassModalOpen] = useState(false);

  // Sessions State
  const [sessions, setSessions] = useState([]);
  const [selectedSessionId, setSelectedSessionId] = useState('');
  const [loadingSessions, setLoadingSessions] = useState(false);

  // Students & Attendance Roster State
  const [students, setStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [savingAttendance, setSavingAttendance] = useState(false);

  const [showAttendanceForm, setShowAttendanceForm] = useState(false);
  const [isManualEditMode, setIsManualEditMode] = useState(false);

  // Reset manual edit mode when selected class or session changes
  useEffect(() => {
    setIsManualEditMode(false);
  }, [selectedClassId, selectedSessionId]);

  // Toast State
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastSeverity, setToastSeverity] = useState('success');

  // Validation & Modal State
  const [validationErrors, setValidationErrors] = useState([]);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isGeneratingSessions, setIsGeneratingSessions] = useState(false);

  // Tab State: 0 = Isi Presensi, 1 = Riwayat Pertemuan
  const [activeTab, setActiveTab] = useState(0);

  // ---------------------------------------------------------------------------
  // 1. Fetch Teacher Courses
  // ---------------------------------------------------------------------------
  useEffect(() => {
    let isMounted = true;
    async function loadCourses() {
      setLoadingCourses(true);
      try {
        const response = await getMyCoursesApi();
        if (!isMounted) return;
        if (Array.isArray(response) && response.length > 0) {
          const transformed = response.map((c) => ({
            id: c.id,
            name: c.name,
            subject: c.subject?.name || 'PJOK',
            time: formatCourseScheduleTime(c.schedules, c.schedule),
            hasScheduleToday: isCourseScheduledToday(c.schedules, c.schedule),
            class_id: c.class_id,
            academic_year_id: c.academic_year_id
          }));
          setCourses(transformed);

          // If classParam matches, select it; else pick course with schedule today; fallback to first
          const scheduledTodayCourse = transformed.find((cls) => cls.hasScheduleToday);
          const target = transformed.find((cls) => cls.id === classParam) || scheduledTodayCourse || transformed[0];
          setSelectedClassId(target.id);
        }
      } catch (err) {
        console.warn('Using fallback courses in Attendance:', err);
      } finally {
        if (isMounted) setLoadingCourses(false);
      }
    }

    loadCourses();
    return () => {
      isMounted = false;
    };
  }, [classParam]);

  // Current selected class object
  const currentClass = useMemo(() => {
    return courses.find((c) => c.id === selectedClassId) || courses[0] || null;
  }, [courses, selectedClassId]);

  // Sync form visibility based on schedule today or explicit session navigation
  useEffect(() => {
    if (currentClass) {
      if (sessionParam) {
        setShowAttendanceForm(true);
      } else {
        setShowAttendanceForm(Boolean(currentClass.hasScheduleToday));
      }
    }
  }, [currentClass?.id, currentClass?.hasScheduleToday, sessionParam]);

  // ---------------------------------------------------------------------------
  // 2. Fetch Sessions for Selected Course (Race-Condition Immune)
  // ---------------------------------------------------------------------------
  useEffect(() => {
    let isCancelled = false;
    async function loadSessions() {
      if (!selectedClassId) {
        setSessions([]);
        setSelectedSessionId('');
        return;
      }

      setLoadingSessions(true);
      try {
        const response = await getCourseSessionsApi(selectedClassId);
        if (isCancelled) return;
        if (Array.isArray(response) && response.length > 0) {
          const transformedSessions = response.map((s, idx) => {
            const sNum = s.sessionNumber ?? s.number ?? s.session_number ?? (idx + 1);
            return {
              id: s.id,
              number: sNum,
              sessionNumber: sNum,
              title: s.title || `Pertemuan Ke-${sNum}`,
              topic: s.topic,
              date: s.date,
              status: (s.status || 'pending').toLowerCase(),
              summary: s.attendanceSummary || (s.status?.toLowerCase() === 'completed' ? { Hadir: s.attendanceCount || 0, Izin: 0, Sakit: 0, Alpa: 0 } : null)
            };
          });
          setSessions(transformedSessions);

          // Auto-select session:
          // 1. Explicit sessionParam if matches
          // 2. Session whose date is today
          // 3. Active (in_progress) session
          // 4. Pending session or first session
          const active =
            (sessionParam && transformedSessions.find((s) => s.id === sessionParam)) ||
            transformedSessions.find((s) => isDateToday(s.date)) ||
            transformedSessions.find((s) => s.status === 'in_progress') ||
            transformedSessions.find((s) => s.status === 'pending') ||
            transformedSessions[0];
          setSelectedSessionId(active?.id || '');
        } else {
          setSessions([]);
          setSelectedSessionId('');
        }
      } catch (err) {
        console.warn('Error loading course sessions:', err);
      } finally {
        if (!isCancelled) {
          setLoadingSessions(false);
        }
      }
    }

    loadSessions();
    return () => {
      isCancelled = true;
    };
  }, [selectedClassId, sessionParam]);

  // ---------------------------------------------------------------------------
  // 3. Fetch Student Attendance Roster for Selected Session (Race-Condition Immune)
  // ---------------------------------------------------------------------------
  useEffect(() => {
    let isCurrent = true;
    if (selectedClassId && selectedSessionId) {
      setLoadingStudents(true);
      setValidationErrors([]);
      getSessionAttendanceApi(selectedClassId, selectedSessionId)
        .then((roster) => {
          if (!isCurrent) return;
          if (Array.isArray(roster) && roster.length > 0) {
            const transformedStudents = roster.map((item) => ({
              id: item.studentId,
              nis: item.idNumber || '-',
              name: item.studentName || 'Siswa',
              status: item.isMarked && item.status ? STATUS_MAP_BACKEND_TO_UI[item.status] || 'Hadir' : null,
              notes: item.notes || '',
              isMarked: item.isMarked
            }));
            setStudents(transformedStudents);
          } else {
            setStudents([]);
          }
        })
        .catch((err) => {
          if (!isCurrent) return;
          console.warn('Error fetching session attendance roster:', err);
          setStudents([]);
        })
        .finally(() => {
          if (isCurrent) setLoadingStudents(false);
        });
    } else {
      setStudents([]);
      setLoadingStudents(false);
    }

    return () => {
      isCurrent = false;
    };
  }, [selectedClassId, selectedSessionId]);

  // Selected session object
  const currentSession = useMemo(() => {
    return sessions.find((s) => s.id === selectedSessionId) || sessions[0];
  }, [sessions, selectedSessionId]);

  // Handle individual attendance status change
  const handleStatusChange = (studentId, newStatus) => {
    if (!newStatus) return; // Disallow unchecking without selecting an option
    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, status: newStatus } : s))
    );
    setValidationErrors((prev) => prev.filter((id) => id !== studentId));
  };

  // Bulk Action: Hadirkan Semua
  const handleMarkAllPresent = () => {
    setStudents((prev) => prev.map((s) => ({ ...s, status: 'Hadir' })));
    setValidationErrors([]);
    setToastMessage('Semua siswa berhasil ditandai Hadir');
    setToastSeverity('info');
    setToastOpen(true);
  };

  const handleAutoGenerateSessionsFromAttendance = async () => {
    if (!selectedClassId) return;
    setIsGeneratingSessions(true);
    try {
      await generateCourseSessionsApi(selectedClassId);
      setToastMessage('14 Sesi KBM berhasil disusun otomatis!');
      setToastSeverity('success');
      setToastOpen(true);
      const response = await getCourseSessionsApi(selectedClassId);
      if (Array.isArray(response) && response.length > 0) {
        const transformedSessions = response.map((s, idx) => {
          const sNum = s.sessionNumber ?? s.number ?? s.session_number ?? (idx + 1);
          return {
            id: s.id,
            number: sNum,
            sessionNumber: sNum,
            title: s.title || `Pertemuan Ke-${sNum}`,
            topic: s.topic,
            date: s.date,
            status: (s.status || 'pending').toLowerCase(),
            summary: s.attendanceSummary || null
          };
        });
        setSessions(transformedSessions);
        setSelectedSessionId(transformedSessions[0]?.id || '');
      }
    } catch (err) {
      console.error('Failed to auto-generate sessions in attendance:', err);
      setToastMessage(err?.message || 'Gagal menyusun sesi pertemuan');
      setToastSeverity('error');
      setToastOpen(true);
    } finally {
      setIsGeneratingSessions(false);
    }
  };

  // Save Attendance Trigger (Validates completeness)
  const handleSaveAttendance = () => {
    if (students.length === 0) {
      setToastMessage('Tidak ada data siswa terdaftar di rombel ini untuk diabsen.');
      setToastSeverity('warning');
      setToastOpen(true);
      return;
    }

    const unassigned = students.filter((s) => !s.status).map((s) => s.id);
    if (unassigned.length > 0) {
      setValidationErrors(unassigned);
      setToastMessage('Terdapat siswa yang belum diabsen. Mohon isi baris yang ditandai merah!');
      setToastSeverity('warning');
      setToastOpen(true);
      return;
    }

    setValidationErrors([]);
    setIsConfirmModalOpen(true);
  };


  // Confirmed Save Attendance: Submits to backend API
  const confirmSaveAttendance = async () => {
    setIsConfirmModalOpen(false);
    setSavingAttendance(true);

    try {
      const records = students.map((s) => ({
        studentId: s.id,
        status: s.status,
        notes: s.notes || undefined
      }));

      await recordBulkAttendanceApi(selectedClassId, selectedSessionId, records);

      // Calculate final summary counts
      const finalSummary = {
        Hadir: students.filter((s) => s.status === 'Hadir').length,
        Izin: students.filter((s) => s.status === 'Izin').length,
        Sakit: students.filter((s) => s.status === 'Sakit').length,
        Alpa: students.filter((s) => s.status === 'Alpa').length
      };

      // Update session state locally
      setSessions((prev) =>
        prev.map((s) =>
          s.id === selectedSessionId
            ? { ...s, status: 'completed', summary: finalSummary }
            : s
        )
      );

      // Switch to Tab 1 (Riwayat Pertemuan)
      setActiveTab(1);
      setIsManualEditMode(false);

      setToastMessage(
        `Presensi ${currentClass.name} (Pertemuan Ke-${currentSession?.number || ''}) berhasil disimpan secara permanen!`
      );
      setToastSeverity('success');
      setToastOpen(true);
    } catch (err) {
      console.error('Failed to save attendance:', err);
      setToastMessage(err.message || 'Gagal menyimpan absensi ke server');
      setToastSeverity('error');
      setToastOpen(true);
    } finally {
      setSavingAttendance(false);
    }
  };

  // Quick summary calculation
  const summary = useMemo(() => {
    const counts = { Hadir: 0, Izin: 0, Sakit: 0, Alpa: 0, Belum: 0 };
    students.forEach((s) => {
      if (s.status) {
        counts[s.status] = (counts[s.status] || 0) + 1;
      } else {
        counts.Belum++;
      }
    });
    return counts;
  }, [students]);

  // Check if current session attendance is already completed (all students recorded or session marked completed)
  const isSessionAlreadyCompleted = useMemo(() => {
    if (!currentSession) return false;
    if (currentSession.status === 'completed') return true;
    if (students.length > 0 && summary.Belum === 0 && students.some((s) => s.isMarked)) {
      return true;
    }
    return false;
  }, [currentSession, students, summary.Belum]);

  // Check if today's scheduled class/session has already been fully attended
  const isTodayClassCompleted = useMemo(() => {
    const isToday = Boolean(
      (currentSession && isDateToday(currentSession.date)) ||
      currentClass?.hasScheduleToday
    );
    return isToday && isSessionAlreadyCompleted;
  }, [currentClass?.hasScheduleToday, currentSession, isSessionAlreadyCompleted]);

  if (loadingCourses) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <CircularProgress size={36} />
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* 1. Active Class Header Banner */}
      <ActiveClassBanner
        currentClass={currentClass}
        onChangeClass={() => setIsClassModalOpen(true)}
        extraActions={
          activeTab === 0 && showAttendanceForm && (
            isTodayClassCompleted && !isManualEditMode ? (
              <Button
                variant="outlined"
                color="primary"
                startIcon={<IconEdit size={18} stroke={2} />}
                onClick={() => setIsManualEditMode(true)}
                sx={{
                  fontWeight: 600,
                  bgcolor: 'background.paper',
                  borderWidth: '1.5px',
                  height: 40,
                  borderRadius: `${borderRadius}px`,
                  px: 2.25,
                  textTransform: 'none',
                  '&:hover': { borderWidth: '1.5px', bgcolor: 'rgba(103, 58, 183, 0.04)' }
                }}
              >
                Koreksi Presensi
              </Button>
            ) : (
              <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                {isManualEditMode && (
                  <Button
                    variant="outlined"
                    color="secondary"
                    onClick={() => setIsManualEditMode(false)}
                    sx={{ fontWeight: 600 }}
                  >
                    Batal
                  </Button>
                )}
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={savingAttendance ? <CircularProgress size={18} color="inherit" /> : <SaveIcon />}
                  onClick={handleSaveAttendance}
                  disabled={savingAttendance || loadingStudents}
                >
                  {savingAttendance ? 'Menyimpan...' : isManualEditMode ? 'Simpan Perubahan' : 'Simpan Absensi'}
                </Button>
              </Box>
            )
          )
        }
      />

      {/* 2. Main Attendance Management Card */}
      <MainCard content={false}>
        {/* Navigation Tabs */}
        <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 3, pt: 1 }}>
          <Tabs
            value={activeTab}
            onChange={(e, newValue) => setActiveTab(newValue)}
            aria-label="Attendance tabs"
            textColor="primary"
            indicatorColor="primary"
            sx={{
              '& .MuiTab-root': {
                fontWeight: 600,
                textTransform: 'none',
                fontSize: '0.9rem',
                minHeight: '48px'
              }
            }}
          >
            <Tab label="Isi Presensi" id="attendance-tab-0" aria-controls="attendance-tabpanel-0" />
            <Tab label="Riwayat Pertemuan" id="attendance-tab-1" aria-controls="attendance-tabpanel-1" />
          </Tabs>
        </Box>

        {/* Tab Panel 0: Isi Presensi */}
        {activeTab === 0 && (
          <Box role="tabpanel" id="attendance-tabpanel-0" aria-labelledby="attendance-tab-0" sx={{ p: 3 }}>
            {!showAttendanceForm ? (
              /* Empty / No Schedule Protected State */
              <Box
                sx={{
                  py: { xs: 4, sm: 6 },
                  px: { xs: 2, sm: 4 },
                  textAlign: 'center',
                  maxWidth: 680,
                  mx: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center'
                }}
              >
                <Box sx={{ mb: 2, display: 'flex', justifyContent: 'center' }}>
                  <NoScheduleIllustration />
                </Box>
                <Typography variant="h3" sx={{ fontWeight: 800, mb: 1.25, color: 'text.primary', fontSize: { xs: '1.25rem', sm: '1.5rem' } }}>
                  Tidak Ada Jadwal Kelas Hari Ini
                </Typography>
                <Typography variant="body1" sx={{ color: 'text.secondary', mb: 1, maxWidth: 580, mx: 'auto', lineHeight: 1.6, fontSize: '0.9375rem' }}>
                  Kelas <strong>{currentClass?.name}</strong> ({currentClass?.subject}) tidak memiliki jadwal KBM tatap muka reguler pada hari ini (<strong>{formatIndoDate(new Date())}</strong>).
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.disabled', display: 'block', mb: 3.5, maxWidth: 540, mx: 'auto', lineHeight: 1.5 }}>
                  Jadwal rutin kelas: <strong>{currentClass?.time}</strong>. Pengisian presensi dikunci secara otomatis oleh sistem untuk menghilangkan potensi kesalahan input kehadiran siswa.
                </Typography>
                <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'center', flexWrap: 'wrap', alignItems: 'center' }}>
                  <Button
                    variant="contained"
                    color="primary"
                    startIcon={<IconHistory size={18} stroke={2} />}
                    onClick={() => setActiveTab(1)}
                    sx={{
                      height: 42,
                      px: 2.5,
                      borderRadius: `${borderRadius}px`,
                      fontWeight: 600,
                      fontSize: '0.875rem',
                      textTransform: 'none',
                      boxShadow: '0 2px 8px rgba(103, 58, 183, 0.25)',
                      '&:hover': {
                        boxShadow: '0 4px 12px rgba(103, 58, 183, 0.35)'
                      }
                    }}
                  >
                    Lihat Riwayat
                  </Button>
                  <Button
                    variant="outlined"
                    color="primary"
                    startIcon={<IconSwitchHorizontal size={18} stroke={2} />}
                    onClick={() => setIsClassModalOpen(true)}
                    sx={{
                      height: 42,
                      px: 2.5,
                      borderRadius: `${borderRadius}px`,
                      fontWeight: 600,
                      fontSize: '0.875rem',
                      textTransform: 'none',
                      borderWidth: '1.5px',
                      bgcolor: 'background.paper',
                      '&:hover': {
                        borderWidth: '1.5px',
                        bgcolor: 'rgba(103, 58, 183, 0.04)'
                      }
                    }}
                  >
                    Pilih Kelas Lain
                  </Button>
                  <Button
                    variant="outlined"
                    color="warning"
                    startIcon={<IconCalendarPlus size={18} stroke={2} />}
                    onClick={() => setShowAttendanceForm(true)}
                    sx={{
                      height: 42,
                      px: 2.5,
                      borderRadius: `${borderRadius}px`,
                      fontWeight: 600,
                      fontSize: '0.875rem',
                      textTransform: 'none',
                      borderWidth: '1.5px',
                      bgcolor: 'background.paper',
                      '&:hover': {
                        borderWidth: '1.5px'
                      }
                    }}
                  >
                    Buka Presensi Manual
                  </Button>
                </Box>
              </Box>
            ) : isTodayClassCompleted && !isManualEditMode ? (
              /* State: Presensi Kelas Hari Ini Sudah Selesai Dicatat */
              <Box
                sx={{
                  py: { xs: 4, sm: 6 },
                  px: { xs: 2, sm: 4 },
                  textAlign: 'center',
                  maxWidth: 680,
                  mx: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center'
                }}
              >
                <Box sx={{ mb: 2, display: 'flex', justifyContent: 'center' }}>
                  <AttendanceCompletedIllustration />
                </Box>

                <Typography variant="h3" sx={{ fontWeight: 600, mb: 1.25, color: 'text.primary', fontSize: { xs: '1.25rem', sm: '1.5rem' } }}>
                  Presensi Kelas Hari Ini Sudah Selesai Dicatat
                </Typography>

                <Typography variant="body1" sx={{ color: 'text.secondary', mb: 1, maxWidth: 580, mx: 'auto', lineHeight: 1.65, fontSize: '0.7375rem' }}>
                  Kehadiran seluruh siswa kelas <strong>{currentClass?.name}</strong> pada{' '}
                  <strong>
                    {currentSession?.title || `Pertemuan Ke-${currentSession?.number || ''}`} ({formatIndoDate(currentSession?.date || new Date())})
                  </strong>{' '}
                  telah berhasil direkap dan tersimpan aman di sistem.
                </Typography>

                {/* Clean Metrics Summary Row */}
                <Box
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexWrap: 'wrap',
                    gap: { xs: 2, sm: 3 },
                    px: { xs: 2.5, sm: 4 },
                    py: 1.75,
                    my: 3,
                    bgcolor: theme.palette.mode === 'dark' ? 'dark.800' : 'grey.50',
                    borderRadius: '16px',
                    border: `1px solid ${theme.palette.grey[200]}`
                  }}
                >
                  <Box sx={{ textAlign: 'center', minWidth: 65 }}>
                    <Typography variant="h4" sx={{ fontWeight: 800, color: 'text.primary', lineHeight: 1.2 }}>
                      {students.length}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, fontSize: '0.75rem' }}>
                      Total Siswa
                    </Typography>
                  </Box>

                  <Divider orientation="vertical" flexItem sx={{ height: 26, my: 'auto', borderColor: 'grey.300' }} />

                  <Box sx={{ textAlign: 'center', minWidth: 60 }}>
                    <Typography variant="h4" sx={{ fontWeight: 800, color: '#2e7d32', lineHeight: 1.2 }}>
                      {summary.Hadir}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#2e7d32', fontWeight: 600, fontSize: '0.75rem' }}>
                      Hadir
                    </Typography>
                  </Box>

                  {summary.Izin > 0 && (
                    <>
                      <Divider orientation="vertical" flexItem sx={{ height: 26, my: 'auto', borderColor: 'grey.300' }} />
                      <Box sx={{ textAlign: 'center', minWidth: 50 }}>
                        <Typography variant="h4" sx={{ fontWeight: 800, color: '#e65100', lineHeight: 1.2 }}>
                          {summary.Izin}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#e65100', fontWeight: 600, fontSize: '0.75rem' }}>
                          Izin
                        </Typography>
                      </Box>
                    </>
                  )}

                  {summary.Sakit > 0 && (
                    <>
                      <Divider orientation="vertical" flexItem sx={{ height: 26, my: 'auto', borderColor: 'grey.300' }} />
                      <Box sx={{ textAlign: 'center', minWidth: 50 }}>
                        <Typography variant="h4" sx={{ fontWeight: 800, color: '#5e35b1', lineHeight: 1.2 }}>
                          {summary.Sakit}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#5e35b1', fontWeight: 600, fontSize: '0.75rem' }}>
                          Sakit
                        </Typography>
                      </Box>
                    </>
                  )}

                  {summary.Alpa > 0 && (
                    <>
                      <Divider orientation="vertical" flexItem sx={{ height: 26, my: 'auto', borderColor: 'grey.300' }} />
                      <Box sx={{ textAlign: 'center', minWidth: 50 }}>
                        <Typography variant="h4" sx={{ fontWeight: 800, color: '#c62828', lineHeight: 1.2 }}>
                          {summary.Alpa}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#c62828', fontWeight: 600, fontSize: '0.75rem' }}>
                          Alpa
                        </Typography>
                      </Box>
                    </>
                  )}

                  <Divider orientation="vertical" flexItem sx={{ height: 26, my: 'auto', borderColor: 'grey.300' }} />

                  <Box sx={{ textAlign: 'center', minWidth: 75 }}>
                    <Typography variant="h4" sx={{ fontWeight: 800, color: '#1565c0', lineHeight: 1.2 }}>
                      {((summary.Hadir / (students.length || 1)) * 100).toFixed(0)}%
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#1565c0', fontWeight: 600, fontSize: '0.75rem' }}>
                      Kehadiran
                    </Typography>
                  </Box>
                </Box>

                {/* Uniform Action Buttons */}
                <Box
                  sx={{
                    display: 'flex',
                    gap: 1.5,
                    justifyContent: 'center',
                    flexWrap: 'wrap',
                    alignItems: 'center'
                  }}
                >
                  <Button
                    variant="contained"
                    color="primary"
                    startIcon={<IconHistory size={18} stroke={2} />}
                    onClick={() => setActiveTab(1)}
                    sx={{
                      height: 42,
                      px: 2.5,
                      borderRadius: `${borderRadius}px`,
                      fontWeight: 600,
                      fontSize: '0.875rem',
                      textTransform: 'none',
                      boxShadow: '0 2px 8px rgba(103, 58, 183, 0.25)',
                      '&:hover': {
                        boxShadow: '0 4px 12px rgba(103, 58, 183, 0.35)'
                      }
                    }}
                  >
                    Lihat Riwayat
                  </Button>

                  <Button
                    variant="outlined"
                    color="primary"
                    startIcon={<IconEdit size={18} stroke={2} />}
                    onClick={() => setIsManualEditMode(true)}
                    sx={{
                      height: 42,
                      px: 2.5,
                      borderRadius: `${borderRadius}px`,
                      fontWeight: 600,
                      fontSize: '0.875rem',
                      textTransform: 'none',
                      borderWidth: '1.5px',
                      bgcolor: 'background.paper',
                      '&:hover': {
                        borderWidth: '1.5px',
                        bgcolor: 'rgba(103, 58, 183, 0.04)'
                      }
                    }}
                  >
                    Koreksi Presensi
                  </Button>

                  <Button
                    variant="outlined"
                    color="inherit"
                    startIcon={<IconSwitchHorizontal size={18} stroke={2} />}
                    onClick={() => setIsClassModalOpen(true)}
                    sx={{
                      height: 42,
                      px: 2.5,
                      borderRadius: `${borderRadius}px`,
                      fontWeight: 600,
                      fontSize: '0.875rem',
                      textTransform: 'none',
                      borderColor: 'grey.300',
                      color: 'grey.800',
                      borderWidth: '1.5px',
                      bgcolor: 'background.paper',
                      '&:hover': {
                        borderColor: 'grey.400',
                        borderWidth: '1.5px',
                        bgcolor: 'grey.50'
                      }
                    }}
                  >
                    Pilih Kelas Lain
                  </Button>
                </Box>
              </Box>
            ) : (
              /* Interactive Student List Table & Form */
              <Box>
                {/* Manual Correction Mode Alert */}
                {isManualEditMode && (
                  <Alert
                    severity="info"
                    sx={{ mb: 3, borderRadius: '8px', border: '1px solid #b3e5fc' }}
                    action={
                      <Button
                        color="inherit"
                        size="small"
                        onClick={() => setIsManualEditMode(false)}
                        sx={{ fontWeight: 700 }}
                      >
                        Batal Koreksi
                      </Button>
                    }
                  >
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#0277bd' }}>
                        Mode Koreksi Presensi Aktif
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'grey.800', fontSize: '0.85rem' }}>
                        Data presensi untuk pertemuan ini sudah tersimpan. Anda dapat mengubah status kehadiran siswa di bawah ini jika terdapat koreksi, kemudian klik <strong>Simpan Perubahan</strong>.
                      </Typography>
                    </Box>
                  </Alert>
                )}
                {/* Out-of-Schedule Warning Banner */}
                {currentSession && !isDateToday(currentSession.date) && (
                  <Alert
                    severity="warning"
                    sx={{ mb: 3, borderRadius: '8px', border: '1px solid #ffe0b2' }}
                  >
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#e65100' }}>
                        Perhatian: Pengisian Presensi di Luar Tanggal Jadwal
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'grey.800', fontSize: '0.85rem' }}>
                        Pertemuan yang dipilih adalah <strong>Pertemuan Ke-{currentSession.number} ({formatIndoDate(currentSession.date)})</strong>, sedangkan hari ini adalah <strong>{getTodayDayNameIndo()}, {getTodayFormattedIndo()}</strong>. Pastikan data kehadiran siswa yang dimasukkan sudah benar sebelum disimpan.
                      </Typography>
                    </Box>
                  </Alert>
                )}

                {/* Empty Sessions Banner with 1-click CTA */}
                {sessions.length === 0 && !loadingSessions && (
                  <Alert
                    severity="warning"
                    sx={{ mb: 3, borderRadius: '8px', border: '1px solid #ffe0b2' }}
                    action={
                      <Button
                        color="secondary"
                        variant="contained"
                        size="small"
                        disabled={isGeneratingSessions}
                        startIcon={isGeneratingSessions ? <CircularProgress size={14} color="inherit" /> : <IconSparkles size={16} />}
                        onClick={handleAutoGenerateSessionsFromAttendance}
                        sx={{ fontWeight: 700 }}
                      >
                        {isGeneratingSessions ? 'Menyusun...' : 'Susun 14 Sesi KBM'}
                      </Button>
                    }
                  >
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#e65100' }}>
                        Belum Ada Sesi Pertemuan
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'grey.800', fontSize: '0.85rem' }}>
                        Kelas <strong>{currentClass?.name}</strong> belum memiliki sesi pertemuan KBM yang tercatat. Klik tombol di samping untuk menyusun 14 sesi otomatis sesuai jadwal semester.
                      </Typography>
                    </Box>
                  </Alert>
                )}

                {/* Session Selector & Bulk Action Bar */}
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    mb: 3,
                    flexWrap: 'wrap',
                    gap: 2,
                    p: 2,
                    bgcolor: 'grey.50',
                    borderRadius: '8px',
                    border: `1px solid ${theme.palette.grey[200]}`
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                    <FormControl size="small" sx={{ minWidth: 280 }}>
                      <InputLabel id="session-select-label">Pilih Pertemuan KBM</InputLabel>
                      <Select
                        labelId="session-select-label"
                        id="session-select"
                        value={selectedSessionId}
                        label="Pilih Pertemuan KBM"
                        onChange={(e) => setSelectedSessionId(e.target.value)}
                        disabled={loadingSessions}
                      >
                        {sessions.map((s) => {
                          const isSessionDayToday = isDateToday(s.date);
                          const isDone = s.status === 'completed';
                          const isInProg = s.status === 'in_progress';
                          let badgeLabel = 'Terjadwal';
                          let badgeBg = '#f5f5f5';
                          let badgeColor = '#616161';

                          if (isDone) {
                            badgeLabel = 'Selesai';
                            badgeBg = '#e8f5e9';
                            badgeColor = '#2e7d32';
                          } else if (isSessionDayToday && isInProg) {
                            badgeLabel = 'Hari Ini • Berlangsung';
                            badgeBg = '#fff3e0';
                            badgeColor = '#e65100';
                          } else if (isSessionDayToday) {
                            badgeLabel = 'Hari Ini';
                            badgeBg = '#ede7f6';
                            badgeColor = '#5e35b1';
                          } else if (isInProg) {
                            badgeLabel = 'Sesi Berjalan';
                            badgeBg = '#fff3e0';
                            badgeColor = '#e65100';
                          }

                          return (
                            <MenuItem key={s.id} value={s.id}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, width: '100%', justifyContent: 'space-between' }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                    Pertemuan Ke-{s.number}
                                  </Typography>
                                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                                    ({formatIndoDate(s.date)})
                                  </Typography>
                                </Box>
                                <Chip
                                  label={badgeLabel}
                                  size="small"
                                  sx={{
                                    height: 20,
                                    fontSize: '0.675rem',
                                    fontWeight: 700,
                                    bgcolor: badgeBg,
                                    color: badgeColor
                                  }}
                                />
                              </Box>
                            </MenuItem>
                          );
                        })}
                      </Select>
                    </FormControl>

                    <Box>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'flex', gap: 2 }}>
                        <span>Total: <strong>{students.length} Siswa</strong></span>
                        <span>Belum diisi: <strong style={{ color: summary.Belum > 0 ? '#ff6b35' : 'inherit' }}>{summary.Belum} Siswa</strong></span>
                      </Typography>
                    </Box>
                  </Box>

                  <Button
                    variant="outlined"
                    color="primary"
                    startIcon={<GroupAddIcon />}
                    onClick={handleMarkAllPresent}
                    disabled={loadingStudents}
                  >
                    Hadirkan Semua Siswa
                  </Button>
                </Box>

                {/* Table Roster */}
                <TableContainer
                  component={Paper}
                  sx={{
                    borderRadius: '8px',
                    boxShadow: 'none',
                    border: `1px solid ${theme.vars?.palette?.grey[200] || theme.palette.grey[200]}`,
                    overflow: 'hidden'
                  }}
                >
                  <Table>
                    <TableHead sx={{ bgcolor: 'grey.50' }}>
                      <TableRow>
                        <TableCell width="60" sx={{ fontWeight: 600 }}>No</TableCell>
                        <TableCell width="120" sx={{ fontWeight: 600 }}>NIS</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Nama Siswa</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 600, pr: 3 }}>Status Kehadiran</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {loadingStudents ? (
                        Array.from(new Array(6)).map((_, i) => (
                          <TableRow key={i}>
                            <TableCell><Skeleton width={20} /></TableCell>
                            <TableCell><Skeleton width={60} /></TableCell>
                            <TableCell><Skeleton width={180} /></TableCell>
                            <TableCell align="right"><Skeleton width={240} sx={{ ml: 'auto' }} /></TableCell>
                          </TableRow>
                        ))
                      ) : students.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={4} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                            Belum ada data siswa terdaftar di rombel ini.
                          </TableCell>
                        </TableRow>
                      ) : (
                        students.map((student, index) => {
                          const isError = validationErrors.includes(student.id);
                          return (
                            <TableRow
                              key={student.id}
                              hover
                              sx={{
                                '&:last-child td, &:last-child th': { border: 0 },
                                bgcolor: isError ? 'rgba(211, 47, 47, 0.04)' : 'inherit',
                                transition: 'background-color 0.2s ease',
                                '&:hover': {
                                  bgcolor: isError ? 'rgba(211, 47, 47, 0.08) !important' : undefined
                                }
                              }}
                            >
                              <TableCell>{index + 1}</TableCell>
                              <TableCell sx={{ fontWeight: 500, color: 'text.secondary' }}>{student.nis}</TableCell>
                              <TableCell sx={{ fontWeight: 600, color: 'grey.900' }}>{student.name}</TableCell>
                              <TableCell align="right" sx={{ pr: 3 }}>
                                <ToggleButtonGroup
                                  value={student.status}
                                  exclusive
                                  onChange={(e, newStatus) => handleStatusChange(student.id, newStatus)}
                                  aria-label="status kehadiran"
                                  size="small"
                                  sx={{
                                    border: isError ? '1px solid #d32f2f' : 'none',
                                    borderRadius: '8px',
                                    boxShadow: isError ? '0 0 8px rgba(211, 47, 47, 0.2)' : 'none',
                                    transition: 'all 0.2s'
                                  }}
                                >
                                  <ToggleButton
                                    value="Hadir"
                                    sx={{
                                      px: 2,
                                      fontWeight: 600,
                                      borderRadius: '8px 0 0 8px',
                                      textTransform: 'none',
                                      color: 'success.main',
                                      borderColor: 'grey.300',
                                      '&.Mui-selected': {
                                        bgcolor: 'success.light',
                                        color: 'success.dark',
                                        borderColor: 'success.main',
                                        '&:hover': { bgcolor: 'success.light' }
                                      }
                                    }}
                                  >
                                    Hadir
                                  </ToggleButton>
                                  <ToggleButton
                                    value="Izin"
                                    sx={{
                                      px: 2,
                                      fontWeight: 600,
                                      textTransform: 'none',
                                      color: 'orange.main',
                                      borderColor: 'grey.300',
                                      '&.Mui-selected': {
                                        bgcolor: 'orange.light',
                                        color: 'orange.dark',
                                        borderColor: 'orange.main',
                                        '&:hover': { bgcolor: 'orange.light' }
                                      }
                                    }}
                                  >
                                    Izin
                                  </ToggleButton>
                                  <ToggleButton
                                    value="Sakit"
                                    sx={{
                                      px: 2,
                                      fontWeight: 600,
                                      textTransform: 'none',
                                      color: 'primary.main',
                                      borderColor: 'grey.300',
                                      '&.Mui-selected': {
                                        bgcolor: 'primary.light',
                                        color: 'primary.dark',
                                        borderColor: 'primary.main',
                                        '&:hover': { bgcolor: 'primary.light' }
                                      }
                                    }}
                                  >
                                    Sakit
                                  </ToggleButton>
                                  <ToggleButton
                                    value="Alpa"
                                    sx={{
                                      px: 2,
                                      fontWeight: 600,
                                      borderRadius: '0 8px 8px 0',
                                      textTransform: 'none',
                                      color: 'error.main',
                                      borderColor: 'grey.300',
                                      '&.Mui-selected': {
                                        bgcolor: 'error.light',
                                        color: 'error.dark',
                                        borderColor: 'error.main',
                                        '&:hover': { bgcolor: 'error.light' }
                                      }
                                    }}
                                  >
                                    Alpa
                                  </ToggleButton>
                                </ToggleButtonGroup>
                              </TableCell>
                            </TableRow>
                          );
                        })
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            )}
          </Box>
        )}

        {/* Tab Panel 1: Riwayat Pertemuan */}
        {activeTab === 1 && (
          <Box role="tabpanel" id="attendance-tabpanel-1" aria-labelledby="attendance-tab-1" sx={{ p: 3 }}>
            <AttendanceHistory
              activeClass={currentClass}
              sessions={sessions}
              onStartAttendance={(session, isEdit) => {
                setSelectedSessionId(session.id);
                setActiveTab(0);
                setShowAttendanceForm(true);
                setToastMessage(
                  isEdit
                    ? `Mengedit data presensi untuk Pertemuan Ke-${session.number}`
                    : `Memulai presensi baru untuk Pertemuan Ke-${session.number}`
                );
                setToastSeverity('info');
                setToastOpen(true);
              }}
            />
          </Box>
        )}

        {/* Toast Notification */}
        <Snackbar
          open={toastOpen}
          autoHideDuration={4000}
          onClose={() => setToastOpen(false)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Alert
            onClose={() => setToastOpen(false)}
            severity={toastSeverity}
            message={toastMessage}
            sx={{ width: '100%', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
          />
        </Snackbar>

        {/* Modal: Ubah Kelas */}
        <Modal
          open={isClassModalOpen}
          onClose={() => setIsClassModalOpen(false)}
          title="Pilih Kelas"
          subtitle="Silakan pilih salah satu kelas di bawah ini untuk memulai presensi harian."
          maxWidth="md"
          sx={{ borderRadius: `${borderRadius}px` }}
        >
          <Box sx={{ pt: 1, pb: 1 }}>
            <ClassGrid
              classes={courses}
              selectedId={selectedClassId}
              onSelect={(cls) => {
                setSelectedClassId(cls.id);
                setSearchParams({ class: cls.id });
                setIsClassModalOpen(false);
              }}
              actionText="Pilih Kelas"
              actionActiveText="Kelas Aktif"
              showActiveState={true}
              showCoverImage={true}
            />
          </Box>
        </Modal>

        {/* Modal: Konfirmasi Simpan Absensi */}
        <Modal
          open={isConfirmModalOpen}
          onClose={() => setIsConfirmModalOpen(false)}
          title="Simpan Absensi"
          subtitle={`Tinjau kembali data kehadiran Pertemuan Ke-${currentSession?.number || ''} sebelum disimpan.`}
          maxWidth="sm"
          sx={{ borderRadius: `${borderRadius}px` }}
        >
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, pt: 4, pb: 1, alignItems: 'center' }}>
            <Typography variant="body1" sx={{ color: 'grey.700', fontWeight: 500, textAlign: 'center', px: 2 }}>
              Berikut adalah ringkasan presensi untuk sesi ini. Seluruh data akan dicatat ke pangkalan data KBM sekolah.
            </Typography>

            <Grid container spacing={2} sx={{ justifyContent: 'center', maxWidth: 400 }}>
              {[
                { label: 'Hadir', count: summary.Hadir, color: 'success.main' },
                { label: 'Izin', count: summary.Izin, color: 'orange.dark' },
                { label: 'Sakit', count: summary.Sakit, color: 'primary.main' },
                { label: 'Alpa', count: summary.Alpa, color: 'error.main' }
              ].map((item) => (
                <Grid item xs={6} sm={3} key={item.label}>
                  <Box
                    sx={{
                      p: 1.5,
                      borderRadius: '12px',
                      textAlign: 'center',
                      border: `1px solid ${theme.palette.grey[200]}`,
                      bgcolor: 'grey.50',
                      transition: 'all 0.2s',
                      '&:hover': {
                        bgcolor: 'background.paper',
                        borderColor: 'primary.light',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.03)'
                      }
                    }}
                  >
                    <Typography variant="h2" sx={{ color: item.color, fontWeight: 800, mb: 0.5 }}>
                      {item.count}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'grey.600', fontWeight: 700, textTransform: 'uppercase', fontSize: '0.7rem' }}>
                      {item.label}
                    </Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>

            <Typography variant="body2" sx={{ color: 'grey.500', fontWeight: 500, textAlign: 'center', mt: -1 }}>
              Total Siswa di Kelas: <strong>{students.length} Orang</strong>
            </Typography>

            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', width: '100%', mt: 1 }}>
              <Button
                variant="outlined"
                color="primary"
                onClick={() => setIsConfirmModalOpen(false)}
                disabled={savingAttendance}
              >
                Batal
              </Button>
              <Button
                variant="contained"
                color="primary"
                onClick={confirmSaveAttendance}
                disabled={savingAttendance}
                startIcon={savingAttendance ? <CircularProgress size={16} color="inherit" /> : null}
              >
                {savingAttendance ? 'Menyimpan...' : 'Simpan Absensi'}
              </Button>
            </Box>
          </Box>
        </Modal>
      </MainCard>
    </Box>
  );
}

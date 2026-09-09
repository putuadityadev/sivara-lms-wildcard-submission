import { useState, useEffect, useMemo, useCallback } from 'react';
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
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Card from '@mui/material/Card';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Skeleton from '@mui/material/Skeleton';
import CircularProgress from '@mui/material/CircularProgress';

// icons
import SaveIcon from '@mui/icons-material/Save';
import GroupAddIcon from '@mui/icons-material/GroupAdd';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';

// project imports
import MainCard from 'ui-component/cards/MainCard';
import Alert from 'ui-component/extended/Alert';
import Modal from 'ui-component/extended/Modal';
import ClassGrid from 'ui-component/cards/ClassGrid';
import ActiveClassBanner from 'ui-component/cards/ActiveClassBanner';
import { mockClassesData } from 'views/teacher/classes/mockClassesData';
import AttendanceHistory from './AttendanceHistory';
import useConfig from 'hooks/useConfig';
import NoScheduleIllustration from 'ui-component/illustrations/NoScheduleIllustration';

// API Services
import { getMyCoursesApi, getCourseSessionsApi } from 'api/courses';
import {
  getSessionAttendanceApi,
  recordBulkAttendanceApi,
  STATUS_MAP_BACKEND_TO_UI
} from 'api/attendance';

// Helper: Format Date in Indonesian Locale
function formatIndoDate(dateStr) {
  if (!dateStr) return '-';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  } catch {
    return dateStr;
  }
}

// ==============================|| ATTENDANCE PAGE ||============================== //

export default function AttendancePage() {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  const [searchParams, setSearchParams] = useSearchParams();
  const classParam = searchParams.get('class');

  // Master Courses State
  const [courses, setCourses] = useState(mockClassesData);
  const [loadingCourses, setLoadingCourses] = useState(true);

  // Selected Course
  const [selectedClassId, setSelectedClassId] = useState(classParam || mockClassesData[0].id);
  const [isClassModalOpen, setIsClassModalOpen] = useState(false);

  // Sessions State
  const [sessions, setSessions] = useState([]);
  const [selectedSessionId, setSelectedSessionId] = useState('');
  const [loadingSessions, setLoadingSessions] = useState(false);

  // Students & Attendance Roster State
  const [students, setStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [savingAttendance, setSavingAttendance] = useState(false);

  const [showAttendanceForm, setShowAttendanceForm] = useState(true);

  // Toast State
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastSeverity, setToastSeverity] = useState('success');

  // Validation & Modal State
  const [validationErrors, setValidationErrors] = useState([]);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);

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
          const transformed = response.map((c, idx) => ({
            id: c.id,
            name: c.name,
            subject: c.subject?.name || 'PJOK',
            time: c.schedules?.[0]
              ? `${c.schedules[0].startTime?.substring(0, 5)} - ${c.schedules[0].endTime?.substring(0, 5)} WITA`
              : '07:30 - 09:00 WITA',
            hasScheduleToday: idx === 0,
            class_id: c.class_id,
            academic_year_id: c.academic_year_id
          }));
          setCourses(transformed);

          // If classParam matches one of the courses, select it; otherwise default to first
          const target = transformed.find((cls) => cls.id === classParam) || transformed[0];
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
    return courses.find((c) => c.id === selectedClassId) || courses[0] || mockClassesData[0];
  }, [courses, selectedClassId]);

  // ---------------------------------------------------------------------------
  // 2. Fetch Sessions for Selected Course
  // ---------------------------------------------------------------------------
  const loadCourseSessions = useCallback(async (courseId) => {
    setLoadingSessions(true);
    try {
      const response = await getCourseSessionsApi(courseId);
      if (Array.isArray(response) && response.length > 0) {
        const transformedSessions = response.map((s) => ({
          id: s.id,
          number: s.sessionNumber,
          title: s.title || `Pertemuan Ke-${s.sessionNumber}`,
          topic: s.topic,
          date: s.date,
          status: (s.status || 'pending').toLowerCase(),
          summary: s.status?.toLowerCase() === 'completed' ? { Hadir: 30, Izin: 1, Sakit: 1, Alpa: 0 } : null
        }));
        setSessions(transformedSessions);

        // Auto-select session: first in_progress/pending session, or session 1
        const active =
          transformedSessions.find((s) => s.status === 'in_progress') ||
          transformedSessions.find((s) => s.status === 'pending') ||
          transformedSessions[0];
        setSelectedSessionId(active.id);
      } else {
        // Fallback default 6 mock sessions if backend returns empty
        const defaultMockSessions = [
          { id: 'mock-1', number: 1, title: 'Pertemuan 1', date: '2026-08-03', status: 'completed', summary: { Hadir: 31, Izin: 1, Sakit: 0, Alpa: 0 } },
          { id: 'mock-2', number: 2, title: 'Pertemuan 2', date: '2026-08-10', status: 'pending', summary: null },
          { id: 'mock-3', number: 3, title: 'Pertemuan 3', date: '2026-08-17', status: 'locked', summary: null }
        ];
        setSessions(defaultMockSessions);
        setSelectedSessionId(defaultMockSessions[0].id);
      }
    } catch (err) {
      console.warn('Error loading course sessions:', err);
    } finally {
      setLoadingSessions(false);
    }
  }, []);

  useEffect(() => {
    if (selectedClassId) {
      loadCourseSessions(selectedClassId);
    }
  }, [selectedClassId, loadCourseSessions]);

  // ---------------------------------------------------------------------------
  // 3. Fetch Student Attendance Roster for Selected Session
  // ---------------------------------------------------------------------------
  const loadSessionRoster = useCallback(async (courseId, sessionId) => {
    if (!courseId || !sessionId) return;
    setLoadingStudents(true);
    setValidationErrors([]);
    try {
      const roster = await getSessionAttendanceApi(courseId, sessionId);
      if (Array.isArray(roster) && roster.length > 0) {
        const transformedStudents = roster.map((item) => ({
          id: item.studentId,
          nis: item.idNumber || '4000',
          name: item.studentName || 'Siswa',
          status: item.status ? STATUS_MAP_BACKEND_TO_UI[item.status] || 'Hadir' : null,
          notes: item.notes || '',
          isMarked: item.isMarked
        }));
        setStudents(transformedStudents);
      } else {
        // Fallback students
        setStudents(mockClassesData[0].students || []);
      }
    } catch (err) {
      console.warn('Error fetching session attendance roster, using fallback:', err);
      setStudents(mockClassesData[0].students || []);
    } finally {
      setLoadingStudents(false);
    }
  }, []);

  useEffect(() => {
    if (selectedClassId && selectedSessionId) {
      loadSessionRoster(selectedClassId, selectedSessionId);
    }
  }, [selectedClassId, selectedSessionId, loadSessionRoster]);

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

  // Save Attendance Trigger (Validates completeness)
  const handleSaveAttendance = () => {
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

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* 1. Active Class Header Banner */}
      <ActiveClassBanner
        currentClass={currentClass}
        onChangeClass={() => setIsClassModalOpen(true)}
        extraActions={
          activeTab === 0 && showAttendanceForm && (
            <Button
              variant="contained"
              color="primary"
              startIcon={savingAttendance ? <CircularProgress size={18} color="inherit" /> : <SaveIcon />}
              onClick={handleSaveAttendance}
              disabled={savingAttendance || loadingStudents}
            >
              {savingAttendance ? 'Menyimpan...' : 'Simpan Absensi'}
            </Button>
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
              /* Empty / No Schedule State */
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <Card
                  sx={{
                    p: 4,
                    textAlign: 'center',
                    borderRadius: `${borderRadius}px`,
                    border: `1px solid ${theme.vars?.palette?.grey[200] || theme.palette.grey[200]}`
                  }}
                >
                  <NoScheduleIllustration />
                  <Typography variant="h3" sx={{ fontWeight: 700, mb: 1.5, color: 'grey.900' }}>
                    Tidak Ada Jadwal Kelas Hari Ini
                  </Typography>
                  <Typography variant="body1" sx={{ color: 'grey.600', mb: 3, maxWidth: 500, mx: 'auto' }}>
                    Klik tombol di bawah jika Anda ingin memulai pengisian absensi secara manual untuk kelas ini.
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
                    <Button
                      variant="outlined"
                      color="primary"
                      onClick={() => setIsClassModalOpen(true)}
                    >
                      Ubah Kelas
                    </Button>
                    <Button
                      variant="contained"
                      color="primary"
                      onClick={() => setShowAttendanceForm(true)}
                    >
                      Mulai Absensi Manual
                    </Button>
                  </Box>
                </Card>
              </Box>
            ) : (
              /* Interactive Student List Table & Form */
              <Box>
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
                    <FormControl size="small" sx={{ minWidth: 260 }}>
                      <InputLabel id="session-select-label">Pilih Pertemuan KBM</InputLabel>
                      <Select
                        labelId="session-select-label"
                        id="session-select"
                        value={selectedSessionId}
                        label="Pilih Pertemuan KBM"
                        onChange={(e) => setSelectedSessionId(e.target.value)}
                        disabled={loadingSessions}
                      >
                        {sessions.map((s) => (
                          <MenuItem key={s.id} value={s.id}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                Pertemuan Ke-{s.number}
                              </Typography>
                              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                                ({formatIndoDate(s.date)})
                              </Typography>
                              <Chip
                                label={s.status === 'completed' ? 'Selesai' : 'Aktif'}
                                size="small"
                                color={s.status === 'completed' ? 'success' : 'primary'}
                                sx={{ height: 18, fontSize: '0.65rem' }}
                              />
                            </Box>
                          </MenuItem>
                        ))}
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

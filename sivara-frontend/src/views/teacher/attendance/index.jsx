import { useState, useEffect } from 'react';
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
import Card from '@mui/material/Card'

// icons
import SaveIcon from '@mui/icons-material/Save';
import GroupAddIcon from '@mui/icons-material/GroupAdd';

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

// ==============================|| ATTENDANCE PAGE ||============================== //

export default function AttendancePage() {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  const [searchParams] = useSearchParams();
  const classParam = searchParams.get('class');
  
  // Find initial class index based on class parameter
  const foundClass = mockClassesData.find((c) => c.id === classParam) || mockClassesData[0];

  // State Management
  const [selectedClassId, setSelectedClassId] = useState(foundClass.id);
  const [currentClass, setCurrentClass] = useState(foundClass);
  const [students, setStudents] = useState(foundClass.students || []);
  const [showAttendanceForm, setShowAttendanceForm] = useState(foundClass.hasScheduleToday);
  const [isClassModalOpen, setIsClassModalOpen] = useState(!classParam);

  // Sessions History State
  const [sessions, setSessions] = useState([
    { id: 1, number: 1, date: 'Rabu, 1 Juli 2026', status: 'completed', summary: { Hadir: 9, Izin: 1, Sakit: 0, Alpa: 0 } },
    { id: 2, number: 2, date: 'Rabu, 8 Juli 2026', status: 'completed', summary: { Hadir: 8, Izin: 1, Sakit: 1, Alpa: 0 } },
    { id: 3, number: 3, date: 'Rabu, 15 Juli 2026', status: 'completed', summary: { Hadir: 6, Izin: 2, Sakit: 1, Alpa: 1 } },
    { id: 4, number: 4, date: 'Rabu, 22 Juli 2026', status: 'pending', summary: null },
    { id: 5, number: 5, date: 'Rabu, 29 Juli 2026', status: 'locked', summary: null },
    { id: 6, number: 6, date: 'Rabu, 5 Agustus 2026', status: 'locked', summary: null }
  ]);

  // Toast State
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastSeverity, setToastSeverity] = useState('success');

  // Validation & Modal State
  const [validationErrors, setValidationErrors] = useState([]);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);

  // Tab State
  const [activeTab, setActiveTab] = useState(0);

  // Sync state when selected class changes
  useEffect(() => {
    const cls = mockClassesData.find((c) => c.id === selectedClassId);
    if (cls) {
      setCurrentClass(cls);
      setStudents(cls.students || []);
      setShowAttendanceForm(cls.hasScheduleToday);
      setValidationErrors([]);
      setActiveTab(0);
      setSessions(
        cls.sessions && cls.sessions.length > 0
          ? cls.sessions.slice(0, 6).map((s, idx) => ({
              id: s.id,
              number: s.number,
              date: s.date,
              status: s.status,
              summary: s.summary || (s.status === 'completed' ? { Hadir: (cls.students?.length || 10) - 1, Izin: 1, Sakit: 0, Alpa: 0 } : null)
            }))
          : [
              { id: 1, number: 1, date: 'Rabu, 1 Juli 2026', status: 'completed', summary: { Hadir: 9, Izin: 1, Sakit: 0, Alpa: 0 } },
              { id: 2, number: 2, date: 'Rabu, 8 Juli 2026', status: 'completed', summary: { Hadir: 8, Izin: 1, Sakit: 1, Alpa: 0 } },
              { id: 3, number: 3, date: 'Rabu, 15 Juli 2026', status: 'completed', summary: { Hadir: 6, Izin: 2, Sakit: 1, Alpa: 1 } },
              { id: 4, number: 4, date: 'Rabu, 22 Juli 2026', status: 'pending', summary: null },
              { id: 5, number: 5, date: 'Rabu, 29 Juli 2026', status: 'locked', summary: null },
              { id: 6, number: 6, date: 'Rabu, 5 Agustus 2026', status: 'locked', summary: null }
            ]
      );
    }
  }, [selectedClassId]);

  // Handle individual attendance toggle
  const handleStatusChange = (studentId, newStatus) => {
    if (!newStatus) return; // Disallow deselecting without status
    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, status: newStatus } : s))
    );
    // Clear validation error for this student dynamically
    setValidationErrors((prev) => prev.filter((id) => id !== studentId));
  };

  // Bulk Action: Hadirkan Semua
  const handleMarkAllPresent = () => {
    setStudents((prev) => prev.map((s) => ({ ...s, status: 'Hadir' })));
    setValidationErrors([]);
    setToastMessage('Semua siswa ditandai Hadir');
    setToastSeverity('info');
    setToastOpen(true);
  };

  // Save Attendance (Triggers Validation & Opens Modal)
  const handleSaveAttendance = () => {
    // Check for any students with empty status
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

  // Confirmed Save Attendance
  const confirmSaveAttendance = () => {
    setIsConfirmModalOpen(false);

    // Calculate final counts from students state
    const finalSummary = {
      Hadir: students.filter((s) => s.status === 'Hadir').length,
      Izin: students.filter((s) => s.status === 'Izin').length,
      Sakit: students.filter((s) => s.status === 'Sakit').length,
      Alpa: students.filter((s) => s.status === 'Alpa').length
    };

    // Update sessions state: change the pending session to completed with final counts
    setSessions((prev) =>
      prev.map((s) =>
        s.status === 'pending'
          ? { ...s, status: 'completed', summary: finalSummary }
          : s
      )
    );

    // Redirect straight to Tab 1 (Riwayat Pertemuan)
    setActiveTab(1);

    setToastMessage(`Absensi ${currentClass.name} berhasil disimpan! Sesi kelas telah selesai.`);
    setToastSeverity('success');
    setToastOpen(true);
  };

  // Quick summary calculation
  const getSummary = () => {
    const summary = { Hadir: 0, Izin: 0, Sakit: 0, Alpa: 0, Belum: 0 };
    students.forEach((s) => {
      if (s.status) {
        summary[s.status]++;
      } else {
        summary.Belum++;
      }
    });
    return summary;
  };

  const summary = getSummary();

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <ActiveClassBanner
        currentClass={currentClass}
        onChangeClass={() => setIsClassModalOpen(true)}
        extraActions={
          activeTab === 0 && showAttendanceForm && (
            <Button
              variant="contained"
              color="primary"
              startIcon={<SaveIcon />}
              onClick={handleSaveAttendance}
            >
              Simpan Absensi
            </Button>
          )
        }
      />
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
            {/* Main Content Areas */}
            {!showAttendanceForm ? (
              /* Empty/No Schedule State */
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
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
                  <Box>
                    <Typography variant="h3" sx={{ fontWeight: 700, color: 'grey.900', mb: 0.5 }}>
                      Daftar Kehadiran Siswa
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary', display: 'flex', gap: 2 }}>
                      <span>Total: <strong>{students.length} Siswa</strong></span>
                      <span>Belum diisi: <strong style={{ color: summary.Belum > 0 ? '#ff6b35' : 'inherit' }}>{summary.Belum} Siswa</strong></span>
                    </Typography>
                  </Box>

                  <Button
                    variant="outlined"
                    color="primary"
                    startIcon={<GroupAddIcon />}
                    onClick={handleMarkAllPresent}
                  >
                    Hadirkan Semua Siswa
                  </Button>
                </Box>

                <TableContainer component={Paper} sx={{ borderRadius: '8px', boxShadow: 'none', border: `1px solid ${theme.vars?.palette?.grey[200] || theme.palette.grey[200]}`, overflow: 'hidden' }}>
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
                      {students.map((student, index) => {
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
                      })}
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
                setActiveTab(0);
                setShowAttendanceForm(true);
                if (isEdit) {
                  setToastMessage(`Mengedit data absensi untuk Pertemuan Ke-${session.number}`);
                  setToastSeverity('info');
                  setToastOpen(true);
                } else {
                  setToastMessage(`Memulai presensi baru untuk Pertemuan Ke-${session.number}`);
                  setToastSeverity('info');
                  setToastOpen(true);
                }
              }}
            />
          </Box>
        )}

        {/* SWR/Mock Success Toast */}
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
              classes={mockClassesData}
              selectedId={selectedClassId}
              onSelect={(cls) => {
                setSelectedClassId(cls.id);
                setIsClassModalOpen(false);
              }}
              actionText="Pilih Kelas"
              actionActiveText="Kelas Aktif"
              showActiveState={true}
              showCoverImage={true}
            />
          </Box>
        </Modal>

        {/* Modal Konfirmasi Simpan Absensi */}
        <Modal
          open={isConfirmModalOpen}
          onClose={() => setIsConfirmModalOpen(false)}
          title="Simpan Absensi"
          subtitle="Mohon tinjau kembali data absensi siswa sebelum menyelesaikannya."
          maxWidth="sm"
          sx={{ borderRadius: `${borderRadius}px` }}
        >
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, pt: 4, pb: 1, alignItems: 'center' }}>
            <Typography variant="body1" sx={{ color: 'grey.700', fontWeight: 500, textAlign: 'center', px: 2 }}>
              Berikut adalah ringkasan kehadiran untuk hari ini. Pastikan seluruh data telah sesuai.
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
              >
                Batal
              </Button>
              <Button
                variant="contained"
                color="primary"
                onClick={confirmSaveAttendance}
              >
                Simpan Absensi
              </Button>
            </Box>
          </Box>
        </Modal>
      </MainCard>
    </Box>
  );
}

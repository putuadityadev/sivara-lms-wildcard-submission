// ==============================|| SIVARA LMS — STUDENT DASHBOARD (MOBILE FIRST HOME) ||============================== //

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// material-ui
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Card from '@mui/material/Card';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';

// assets
import {
  IconClock,
  IconMapPin,
  IconChevronRight
} from '@tabler/icons-react';

// Sivara bespoke SVG illustrations
import {
  AttendanceIllustration,
  TaskIllustration,
  BookIllustration,
  GradeIllustration,
  StudentIllustration
} from 'ui-component/illustrations/MetricIllustrations';

import useAuth from 'hooks/useAuth';
import { useSchoolProfile } from 'contexts/SchoolContext';
import { getStudentDashboardApi } from 'api/dashboard';
import ClassScheduleCard from '../components/ClassScheduleCard';
import ClassDetailModal from '../components/ClassDetailModal';

export default function StudentDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { schoolProfile } = useSchoolProfile();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [detailItem, setDetailItem] = useState(null);

  const [dashboardData, setDashboardData] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchStudentDashboard() {
      try {
        setLoading(true);
        setError(null);
        const res = await getStudentDashboardApi();

        if (!isMounted) return;

        setDashboardData(res);
      } catch (err) {
        console.error('Error fetching student dashboard:', err);
        if (isMounted) {
          setError(err.message || 'Gagal memuat data dashboard siswa.');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchStudentDashboard();

    return () => {
      isMounted = false;
    };
  }, [user]);

  // Transform today's schedule from API
  let todaySchedules = [];
  if (dashboardData?.todaySchedule && dashboardData.todaySchedule.length > 0) {
    const now = new Date();
    const currentHours = String(now.getHours()).padStart(2, '0');
    const currentMinutes = String(now.getMinutes()).padStart(2, '0');
    const currentTime = `${currentHours}:${currentMinutes}`;

    todaySchedules = dashboardData.todaySchedule.map((s, idx) => {
      const startTime = s.schedule?.startTime?.substring(0, 5) || '07:30';
      const endTime = s.schedule?.endTime?.substring(0, 5) || '09:00';
      const isCompleted = s.currentSession?.status?.toUpperCase() === 'COMPLETED';

      let status = 'upcoming';
      if (s.isLive) {
        status = 'active';
      } else if (isCompleted) {
        status = 'attended';
      } else if (currentTime >= startTime && currentTime <= endTime) {
        status = 'active';
      } else if (currentTime > endTime) {
        status = 'attended';
      }

      return {
        id: s.courseId || `sched-${idx}`,
        courseId: s.courseId,
        subject: s.subjectName || s.courseName || 'Mata Pelajaran',
        topic: s.topic || 'KBM Tatap Muka Kurikulum Merdeka',
        teacher: s.teacherName || 'Guru Pengampu',
        teacherAvatar: s.teacherName ? s.teacherName.charAt(0).toUpperCase() : 'G',
        className: dashboardData?.student?.className || user?.className || 'Kelas Siswa',
        room: s.schedule?.room || 'R. Kelas',
        timeSlot: `${startTime} - ${endTime} WITA`,
        startTime,
        endTime,
        status,
        currentSession: s.currentSession
      };
    });
  } else {
    todaySchedules = [];
  }

  // Find currently active live session
  const activeClass = todaySchedules.find((s) => s.status === 'active');

  const pendingCount = Number(dashboardData?.stats?.pendingAssignments || 0);
  const rawAvg = dashboardData?.stats?.averageScore;
  const avgScore = rawAvg !== null && rawAvg !== undefined ? rawAvg : '-';

  const quickMenus = [
    {
      label: 'Jadwal KBM',
      desc: `${todaySchedules.length} Sesi Hari Ini`,
      illustration: <AttendanceIllustration color={{ main: '#673ab7', light: '#ede7f6' }} orangeColor="#ff6b35" />,
      path: '/student/classes'
    },
    {
      label: 'Tugas Saya',
      desc: `${pendingCount} Perlu Dikerjakan`,
      illustration: <TaskIllustration color={{ main: '#673ab7', light: '#ede7f6' }} orangeColor="#ff6b35" />,
      path: '/student/assignments',
      badge: pendingCount > 0 ? `${pendingCount} Tugas` : null
    },
    {
      label: 'Materi Belajar',
      desc: 'Bahan Ajar & Video',
      illustration: <BookIllustration color={{ main: '#673ab7', light: '#ede7f6' }} orangeColor="#ff6b35" />,
      path: '/student/materials'
    },
    {
      label: 'Nilai & Rapor',
      desc: avgScore !== '-' ? `Rata-rata: ${avgScore}` : 'Belum Ada Nilai',
      illustration: <GradeIllustration color={{ main: '#673ab7', light: '#ede7f6' }} orangeColor="#ff6b35" />,
      path: '/student/grades'
    }
  ];

  const currentDayName = new Intl.DateTimeFormat('id-ID', { weekday: 'long' }).format(new Date());

  const studentName = dashboardData?.student?.fullName || user?.name || 'Siswa';
  const studentClass = dashboardData?.student?.className || user?.className || 'Siswa Sivara';
  const studentNis = dashboardData?.student?.studentNumber && dashboardData.student.studentNumber !== '-' 
    ? dashboardData.student.studentNumber 
    : user?.identifierValue || null;
  const schoolName = dashboardData?.schoolName || schoolProfile?.schoolName || '';

  return (
    <Stack spacing={2.5}>
      {error && (
        <Alert severity="warning" sx={{ mb: 1 }}>
          {error}
        </Alert>
      )}

      {/* 1. Greeting Banner */}
      <Box sx={{ px: 0.5 }}>
        <Typography variant="h2" sx={{ fontWeight: 700, fontSize: '1.35rem', color: 'grey.900' }}>
          Hai, {studentName.split(' ')[0]}! 👋
        </Typography>
        <Typography variant="body2" sx={{ color: 'grey.600', mt: 0.25, fontSize: '0.82rem' }}>
          {studentClass}{studentNis ? ` • NIS: ${studentNis}` : ''}{schoolName ? ` • ${schoolName}` : ''}
        </Typography>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress color="primary" />
        </Box>
      ) : (
        <>
          {/* 2. Live Active KBM Hero Card or Friendly Empty State */}
          {activeClass ? (
            <Card
              elevation={0}
              sx={{
                p: 2.25,
                borderRadius: '20px',
                bgcolor: 'primary.main',
                color: '#ffffff',
                boxShadow: '0 8px 24px rgba(103, 58, 183, 0.22)',
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              {/* Subtle background decoration */}
              <Box
                sx={{
                  position: 'absolute',
                  right: -15,
                  bottom: -15,
                  width: 110,
                  height: 110,
                  borderRadius: '50%',
                  bgcolor: 'rgba(255, 255, 255, 0.08)',
                  pointerEvents: 'none'
                }}
              />

              {/* Top Row: Sedang Berlangsung Pill */}
              <Box sx={{ mb: 1.5 }}>
                <Chip
                  label="● Sedang Berlangsung"
                  size="small"
                  sx={{
                    bgcolor: 'rgba(255, 255, 255, 0.2)',
                    color: '#ffffff',
                    fontWeight: 600,
                    fontSize: '0.68rem',
                    height: '22px',
                    borderRadius: '6px'
                  }}
                />
              </Box>

              {/* Subject & Topic */}
              <Typography variant="h3" sx={{ fontWeight: 700, fontSize: '1.2rem', color: '#ffffff', mb: 0.5, lineHeight: 1.3 }}>
                {activeClass.subject}
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: 'rgba(255, 255, 255, 0.88)',
                  fontSize: '0.82rem',
                  mb: 1.75,
                  lineHeight: 1.4
                }}
              >
                Materi: {activeClass.topic}
              </Typography>

              {/* Time & Room */}
              <Stack spacing={0.6} sx={{ mb: 2 }}>
                <Stack direction="row" spacing={0.75} alignItems="center">
                  <IconClock size="14px" color="rgba(255,255,255,0.85)" />
                  <Typography variant="caption" sx={{ color: '#ffffff', fontWeight: 600, fontSize: '0.78rem' }}>
                    {activeClass.timeSlot}
                  </Typography>
                </Stack>

                <Stack direction="row" spacing={0.75} alignItems="center">
                  <IconMapPin size="14px" color="rgba(255,255,255,0.75)" />
                  <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.9)', fontSize: '0.76rem' }}>
                    {activeClass.room} • {activeClass.teacher}
                  </Typography>
                </Stack>
              </Stack>

              {/* Action Button */}
              <Box>
                <Button
                  variant="contained"
                  size="small"
                  endIcon={<IconChevronRight size="14px" />}
                  onClick={() => navigate('/student/classes')}
                  sx={{
                    bgcolor: '#ffffff',
                    color: 'primary.main',
                    fontWeight: 700,
                    fontSize: '0.76rem',
                    borderRadius: '8px',
                    px: 2,
                    py: 0.65,
                    textTransform: 'none',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
                    '&:hover': {
                      bgcolor: 'grey.100'
                    },
                    '&:active': {
                      transform: 'scale(0.97)'
                    }
                  }}
                >
                  Lihat Kelas
                </Button>
              </Box>
            </Card>
          ) : (
            <Card
              elevation={0}
              sx={{
                p: 2.25,
                borderRadius: '20px',
                bgcolor: 'grey.50',
                border: '1.5px dashed',
                borderColor: 'grey.300',
                textAlign: 'center'
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mx: 'auto',
                  mb: 1
                }}
              >
                <StudentIllustration color={{ main: '#673ab7', light: '#ede7f6' }} orangeColor="#ff6b35" />
              </Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.900', fontSize: '0.88rem' }}>
                Tidak Ada Sesi KBM Sedang Berlangsung
              </Typography>
              <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', mt: 0.25 }}>
                Semua kelas aktif saat ini sedang jeda atau telah selesai.
              </Typography>
            </Card>
          )}

          {/* 3. Quick Action Menu Grid (2x2) */}
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, fontSize: '0.92rem', color: 'grey.900', px: 0.5, mb: 1.25 }}>
              Menu Pembelajaran Siswa
            </Typography>

            <Grid container spacing={1.5}>
              {quickMenus.map((menu, idx) => (
                <Grid key={idx} size={{ xs: 6 }}>
                  <Card
                    elevation={0}
                    onClick={() => navigate(menu.path)}
                    sx={{
                      p: 1.75,
                      height: '100%',
                      borderRadius: '16px',
                      border: '1px solid',
                      borderColor: 'grey.200',
                      cursor: 'pointer',
                      bgcolor: 'background.paper',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      minHeight: 135,
                      position: 'relative',
                      transition: 'all 0.18s ease',
                      '&:hover': {
                        borderColor: 'primary.main',
                        boxShadow: '0 4px 16px rgba(103, 58, 183, 0.08)',
                        transform: 'translateY(-2px)'
                      },
                      '&:active': {
                        transform: 'scale(0.97)'
                      }
                    }}
                  >
                    {/* Top: Illustration & Badge */}
                    <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 1 }}>
                      <Box sx={{ width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {menu.illustration}
                      </Box>
                      {menu.badge && (
                        <Chip
                          label={menu.badge}
                          size="small"
                          sx={{
                            height: 20,
                            fontSize: '0.62rem',
                            fontWeight: 700,
                            bgcolor: 'orange.light',
                            color: 'orange.dark',
                            borderRadius: '6px'
                          }}
                        />
                      )}
                    </Stack>

                    {/* Bottom: Label & Muted Desc */}
                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.900', fontSize: '0.86rem', lineHeight: 1.3 }}>
                        {menu.label}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'grey.500', fontSize: '0.72rem', display: 'block', mt: 0.25 }}>
                        {menu.desc}
                      </Typography>
                    </Box>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>

          {/* 4. Today's Class Schedule Preview */}
          <Box>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ px: 0.5, mb: 1.25 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, fontSize: '0.92rem', color: 'grey.900' }}>
                Jadwal Hari Ini ({currentDayName})
              </Typography>
              <Button
                size="small"
                variant="text"
                endIcon={<IconChevronRight size="14px" />}
                onClick={() => navigate('/student/classes')}
                sx={{ fontWeight: 700, fontSize: '0.75rem', p: 0 }}
              >
                Lihat Semua
              </Button>
            </Stack>

            <Stack spacing={1.5}>
              {todaySchedules.length > 0 ? (
                todaySchedules.map((item) => (
                  <ClassScheduleCard
                    key={item.id}
                    schedule={item}
                    onClick={(sched) => setDetailItem(sched)}
                  />
                ))
              ) : (
                <Card
                  elevation={0}
                  sx={{
                    p: 2.5,
                    borderRadius: '16px',
                    bgcolor: 'grey.50',
                    border: '1px dashed',
                    borderColor: 'grey.300',
                    textAlign: 'center'
                  }}
                >
                  <Typography variant="body2" sx={{ color: 'grey.600', fontWeight: 500, fontSize: '0.84rem' }}>
                    Tidak ada jadwal KBM untuk hari {currentDayName}.
                  </Typography>
                </Card>
              )}
            </Stack>
          </Box>
        </>
      )}

      {/* Class Detail Modal */}
      <ClassDetailModal
        open={Boolean(detailItem)}
        schedule={detailItem}
        onClose={() => setDetailItem(null)}
        onOpenMaterials={() => navigate('/student/materials')}
        onOpenAssignments={() => navigate('/student/assignments')}
      />
    </Stack>
  );
}

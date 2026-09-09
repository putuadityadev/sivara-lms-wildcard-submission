// ==============================|| SIVARA LMS — TEACHER DASHBOARD (BERANDA) ||============================== //

import { useState, useEffect } from 'react';

// material-ui
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';

// project imports
import DashboardHeader from './DashboardHeader';
import ScheduleTableCard from './ScheduleTableCard';
import TeacherAgendaCard from './TeacherAgendaCard';
import { getTeacherDashboardApi } from 'api/dashboard';
import useAuth from 'hooks/useAuth';

export default function DashboardPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dashboardData, setDashboardData] = useState({
    teacher: null,
    schedules: [],
    teacherTodos: []
  });

  useEffect(() => {
    let isMounted = true;

    async function fetchDashboard() {
      try {
        setLoading(true);
        setError(null);
        const res = await getTeacherDashboardApi();

        if (!isMounted) return;

        // Transform backend response into component structure
        const currentDateStr = new Intl.DateTimeFormat('id-ID', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        }).format(new Date());

        const transformedTeacher = {
          name: res.teacher?.fullName || user?.name || 'Pendidik Sivara',
          role: `Guru Mata Pelajaran ${res.teacher?.department || 'PJOK'}`,
          school: 'SMP Negeri 6 Denpasar',
          activeSemester: 'Semester Genap 2025/2026',
          currentDate: currentDateStr
        };

        // Format schedules: combining todaySchedule and recent courses
        let transformedSchedules = [];

        if (Array.isArray(res.todaySchedule) && res.todaySchedule.length > 0) {
          transformedSchedules = res.todaySchedule.map((s, idx) => ({
            id: s.courseId || `today-${idx}`,
            classId: s.courseId,
            className: s.className || 'Kelas 7A',
            subject: s.subjectName || 'PJOK',
            date: currentDateStr,
            isToday: true,
            time: `${s.schedule?.startTime || '07:30'} - ${s.schedule?.endTime || '09:00'} WITA`,
            room: s.schedule?.room || 'Lapangan',
            totalStudents: res.stats?.totalStudents || 32,
            status: s.isLive ? 'active' : 'upcoming'
          }));
        }

        // Add additional routine courses if today's schedule is sparse
        if (Array.isArray(res.recentCourses) && res.recentCourses.length > 0) {
          const extraCourses = res.recentCourses
            .filter((c) => !transformedSchedules.some((ts) => ts.classId === c.id))
            .slice(0, 4)
            .map((c, idx) => ({
              id: c.id || `rec-${idx}`,
              classId: c.id,
              className: c.class || 'Kelas',
              subject: c.subject || 'PJOK',
              date: `Sesi ${c.sessionsCompleted}/${c.totalSessions} Terlaksana`,
              isToday: false,
              time: '08:00 - 09:30 WITA',
              room: 'Lapangan',
              totalStudents: res.stats?.totalStudents || 32,
              status: c.sessionsCompleted > 0 ? 'completed' : 'upcoming'
            }));
          transformedSchedules = [...transformedSchedules, ...extraCourses];
        }

        // Generate dynamic todos based on real backend metrics
        const dynamicTodos = [];
        if (res.stats?.pendingAssignments > 0) {
          dynamicTodos.push({
            id: 'td-assign-1',
            category: 'grade',
            categoryLabel: 'Penilaian',
            title: `Koreksi Tugas KBM: Terdapat ${res.stats.pendingAssignments} Penugasan Aktif`,
            className: 'Kelas 7A (PJOK)',
            classId: res.recentCourses?.[0]?.id || 'pjok-7a',
            info: 'Periksa pengumpulan siswa dan masukkan nilai.',
            badge: `${res.stats.pendingAssignments} Tugas`,
            link: '/teacher/assignments',
            actionText: 'Nilai'
          });
        }

        if (res.stats?.totalSessions?.completed < res.stats?.totalSessions?.planned) {
          dynamicTodos.push({
            id: 'td-kbm-1',
            category: 'material',
            categoryLabel: 'KBM Digital',
            title: `Keterlaksanaan KBM: ${res.stats.totalSessions.completed}/${res.stats.totalSessions.planned} Sesi`,
            className: 'Semua Rombel',
            classId: 'all-courses',
            info: `Tingkat kehadiran rata-rata saat ini ${res.stats.averageAttendanceRate}%`,
            badge: 'KBM Aktif',
            link: '/teacher/attendance',
            actionText: 'Presensi'
          });
        }

        dynamicTodos.push({
          id: 'td-rpp-1',
          category: 'supervision',
          categoryLabel: 'Supervisi',
          title: 'Monitoring Supervisi Pembelajaran Semester Genap',
          className: 'Kurikulum Merdeka',
          classId: 'rpp-modul',
          info: 'Periksa kesiapan Modul Ajar dan Rubrik Asesmen.',
          badge: 'Supervisi',
          link: '/teacher/classes',
          actionText: 'Lihat'
        });

        setDashboardData({
          teacher: transformedTeacher,
          schedules: transformedSchedules,
          teacherTodos: dynamicTodos
        });
      } catch (err) {
        console.error('Error loading real teacher dashboard:', err);
        if (isMounted) {
          setError(err.message || 'Gagal memuat data dashboard guru dari server.');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchDashboard();

    return () => {
      isMounted = false;
    };
  }, [user]);

  const todaySchedule = dashboardData.schedules.find((s) => s.isToday);

  return (
    <Box sx={{ pb: 4 }}>
      {error && (
        <Alert severity="error" sx={{ mb: 2.5 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress color="primary" />
        </Box>
      ) : (
        <>
          {/* 1. Header Greeting & Summary Banner */}
          <DashboardHeader
            teacher={dashboardData.teacher}
            todaySchedule={todaySchedule}
            todoCount={dashboardData.teacherTodos.length}
          />

          {/* 2. Main Two-Column Layout (SKILL.md Flexbox Standard) */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', lg: 'row' },
              gap: 3,
              alignItems: 'flex-start'
            }}
          >
            {/* Left Column (Main): Clean Schedule Table with Distinct Columns */}
            <Box sx={{ flex: 1, width: '100%', minWidth: 0 }}>
              <ScheduleTableCard schedules={dashboardData.schedules} />
            </Box>

            {/* Right Column (Sidebar, 360px): Minimalist Teacher Agenda */}
            <Box sx={{ width: { xs: '100%', lg: '360px' }, flexShrink: 0 }}>
              <TeacherAgendaCard todos={dashboardData.teacherTodos} />
            </Box>
          </Box>
        </>
      )}
    </Box>
  );
}

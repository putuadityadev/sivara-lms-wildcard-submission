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
          name: res.teacher?.fullName || user?.name || 'Pendidik',
          role: res.teacher?.department ? `Guru Mata Pelajaran ${res.teacher.department}` : (user?.roleTitle || 'Pendidik'),
          school: res.schoolName || user?.schoolName || '',
          activeSemester: res.academicYear || 'Tahun Ajaran Aktif',
          currentDate: currentDateStr
        };


        // Format schedules: combining todaySchedule and weekly routine courses
        let transformedSchedules = [];

        if (Array.isArray(res.todaySchedule) && res.todaySchedule.length > 0) {
          transformedSchedules = res.todaySchedule.map((s, idx) => ({
            id: s.courseId || `today-${idx}`,
            classId: s.courseId,
            className: s.className || 'Kelas 7A',
            subject: s.subjectName || 'PJOK',
            day: 'Hari Ini',
            date: currentDateStr,
            isToday: true,
            time: `${s.schedule?.startTime || '07:30'} - ${s.schedule?.endTime || '09:00'} WITA`,
            room: s.schedule?.room || 'Lapangan',
            totalStudents: res.stats?.totalStudents || 0,
            sessionProgress: s.currentSession ? `Pertemuan ${s.currentSession.sessionNumber}` : '',
            status: s.isLive ? 'active' : 'upcoming'
          }));
        }

        // Add weekly courses with real day, time, and room from backend
        if (Array.isArray(res.recentCourses) && res.recentCourses.length > 0) {
          const extraCourses = res.recentCourses
            .filter((c) => !transformedSchedules.some((ts) => ts.classId === c.id))
            .map((c, idx) => ({
              id: c.id || `rec-${idx}`,
              classId: c.id,
              className: c.class || 'Kelas',
              subject: c.subject || 'PJOK',
              day: c.day || 'Senin',
              date: c.day || 'Senin',
              sessionProgress: `Sesi ${c.sessionsCompleted}/${c.totalSessions} Terlaksana`,
              isToday: false,
              time: c.time || '07:30 - 09:00 WITA',
              room: c.room || 'Lapangan',
              totalStudents: res.stats?.totalStudents || 0,
              status: c.sessionsCompleted > 0 ? 'completed' : 'upcoming'
            }));
          transformedSchedules = [...transformedSchedules, ...extraCourses];
        }

        // Use real actionable agendas from backend response (zero dummy / zero hanging logic)
        const realAgendas = Array.isArray(res.agendas) ? res.agendas : [];

        setDashboardData({
          teacher: transformedTeacher,
          schedules: transformedSchedules,
          teacherTodos: realAgendas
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

  const todaySchedules = dashboardData.schedules.filter((s) => s.isToday);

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
            todaySchedule={todaySchedules}
            todayCount={todaySchedules.length}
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

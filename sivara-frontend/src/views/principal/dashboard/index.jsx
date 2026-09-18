// ==============================|| SIVARA LMS — PRINCIPAL EXECUTIVE DASHBOARD VIEW ||============================== //

import { useState, useEffect } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';

// project imports
import useAuth from 'hooks/useAuth';
import { getPrincipalDashboardApi } from 'api/dashboard';
import { getSupervisionsApi } from 'api/supervision';

// sub-components
import PrincipalDashboardHeader from './PrincipalDashboardHeader';
import PrincipalStatCards from './PrincipalStatCards';
import TeacherMonitoringTable from './TeacherMonitoringTable';
import PrincipalQuickActions from './PrincipalQuickActions';
import { defaultPrincipalStats, normalizePrincipalStats } from './principalDashboardStats';

// modal imports from teacher supervision
import ScheduleSupervisionModal from '../teachers/ScheduleSupervisionModal';
import SupervisionPrintDocumentModal from '../teachers/SupervisionPrintDocumentModal';

export default function PrincipalDashboard() {
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [stats, setStats] = useState(defaultPrincipalStats);
  const [monitoringList, setMonitoringList] = useState([]);
  const [agendas, setAgendas] = useState([]);
  const [supervisions, setSupervisions] = useState([]);

  // Modal States
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [isPrintOpen, setIsPrintOpen] = useState(false);

  // Toast State
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });
  const showToast = (message, severity = 'success') => setToast({ open: true, message, severity });
  const handleCloseToast = () => setToast((prev) => ({ ...prev, open: false }));

  useEffect(() => {
    let isMounted = true;

    async function fetchPrincipalDashboard() {
      try {
        setLoading(true);
        setError(null);
        const [dashRes, supRes] = await Promise.allSettled([
          getPrincipalDashboardApi(),
          getSupervisionsApi({ limit: 15 })
        ]);

        if (!isMounted) return;

        if (dashRes.status === 'fulfilled' && dashRes.value) {
          const res = dashRes.value;

          // Transform backend metrics into frontend stat cards format
          const transformedStats = normalizePrincipalStats({
            presentTeachers: res?.overview?.presentTeachers ?? res?.overview?.totalTeachers,
            totalTeachers: res?.overview?.totalTeachers,
            permitTeachers: res?.overview?.permitTeachers,
            todaySessions: res?.kbmProgress?.totalPlannedSessions,
            activeSessions: res?.kbmProgress?.activeSessions ?? res?.kbmProgress?.completedSessions,
            completedSupervision: res?.supervision?.completedThisWeek,
            supervisionTarget: res?.supervision?.target ?? res?.overview?.totalTeachers,
            inProgressSupervision: res?.supervision?.pendingReview,
            rppComplianceRate: res?.rpp?.complianceRate ?? res?.overview?.rppComplianceRate,
            rppVerifiedCount: res?.rpp?.verifiedCount ?? res?.overview?.rppVerifiedCount,
            activeAcademicYear: res?.overview?.activeAcademicYear
          });
          setStats(transformedStats);

          // Transform teacher performance into monitoring table
          if (Array.isArray(res.teacherPerformance) && res.teacherPerformance.length > 0) {
            const transformedTeachers = res.teacherPerformance.map((t) => ({
              id: t.teacherId,
              teacherId: t.teacherId,
              teacherName: t.teacherName,
              nip: t.nip || t.IDNumber || t.employeeNumber || '-',
              coursesCount: t.coursesCount || 0,
              sessionsCompleted: t.sessionsCompleted || 0,
              rppStatus: t.rppStatus === 'VERIFIED' ? 'verified' : 'pending',
              rppLabel: t.rppStatus === 'VERIFIED' ? 'Modul Terverifikasi' : 'Menunggu Modul',
              supervisionScore: t.supervisionScore,
              supervisionStatus:
                t.supervisionScore != null
                  ? t.supervisionScore >= 85
                    ? 'good'
                    : 'warning'
                  : 'none',
              supervisionLabel:
                t.supervisionScore != null
                  ? `${t.supervisionScore >= 85 ? 'Amat Baik' : 'Cukup'} (${t.supervisionScore})`
                  : 'Belum Disupervisi'
            }));
            setMonitoringList(transformedTeachers);
          } else {
            setMonitoringList([]);
          }
        }

        // Real agendas derived from backend supervisions
        if (supRes.status === 'fulfilled' && supRes.value) {
          const rawList = Array.isArray(supRes.value) ? supRes.value : (supRes.value?.data || supRes.value?.items || []);
          setSupervisions(rawList);
          const pendingAgendas = rawList
            .filter((s) => s.status !== 'COMPLETED' && s.status !== 'completed')
            .slice(0, 5)
            .map((s, idx) => ({
              id: s.id || `agenda-${idx}`,
              title: `Supervisi KBM: ${s.teacher?.fullName || s.teacher?.name || 'Guru'}`,
              detail: `${s.course?.subjectName || s.course?.name || s.title || 'Mata Pelajaran'} • ${s.course?.className || 'Rombel'}`,
              time: s.scheduledDate ? new Date(s.scheduledDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) : 'Terjadwal',
              status: s.status === 'IN_PROGRESS' ? 'today' : 'upcoming'
            }));
          setAgendas(pendingAgendas);
        }
      } catch (err) {
        console.error('Error fetching principal dashboard:', err);
        if (isMounted) {
          setError(err.message || 'Gagal memuat dashboard kepala sekolah dari server.');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchPrincipalDashboard();

    return () => {
      isMounted = false;
    };
  }, [user]);

  const handleSaveSchedule = (newSchedule) => {
    setSupervisions((prev) => [newSchedule, ...prev]);
    setStats((prev) =>
      normalizePrincipalStats({
        ...prev,
        supervisionTarget: (prev?.supervisionTarget || 0) + 1,
        inProgressSupervision: (prev?.inProgressSupervision || 0) + 1
      })
    );
    showToast(`Jadwal supervisi untuk ${newSchedule.teacherName || 'Guru'} berhasil disimpan!`);
  };

  return (
    <Box sx={{ pb: 4 }}>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* 1. Header Greeting & Status Chips */}
      <PrincipalDashboardHeader
        principal={{
          name: user?.name || user?.fullName || 'Kepala Sekolah',
          schoolName: user?.schoolName || 'SMP Negeri 6 Denpasar',
          academicPeriod: stats?.activeAcademicYear || 'Tahun Ajaran 2026/2027 • Semester Ganjil'
        }}
        stats={stats}
      />

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress color="primary" />
        </Box>
      ) : (
        <>
          {/* 2. Compact Metric Stat Cards */}
          <PrincipalStatCards stats={stats} />

          {/* 3. Main Two-Column Layout */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', lg: 'row' },
              gap: 3,
              alignItems: 'flex-start'
            }}
          >
            {/* Left Column: Teacher KBM & Supervision Monitoring Table */}
            <Box sx={{ flex: 1, width: '100%', minWidth: 0 }}>
              <TeacherMonitoringTable monitoringList={monitoringList} />
            </Box>

            {/* Right Column: Quick Actions & Priority Agenda Checklist (350px) */}
            <Box sx={{ width: { xs: '100%', lg: '350px' }, flexShrink: 0 }}>
              <PrincipalQuickActions
                agendas={agendas}
                onOpenSchedule={() => setIsScheduleOpen(true)}
                onOpenPrint={() => setIsPrintOpen(true)}
              />
            </Box>
          </Box>
        </>
      )}

      {/* 4. Interactive Quick Action Modals */}
      <ScheduleSupervisionModal open={isScheduleOpen} onClose={() => setIsScheduleOpen(false)} onSaveSchedule={handleSaveSchedule} />

      <SupervisionPrintDocumentModal open={isPrintOpen} onClose={() => setIsPrintOpen(false)} supervisions={supervisions} />

      {/* Global Toast Notification */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseToast} severity={toast.severity} variant="filled" sx={{ width: '100%', borderRadius: '10px' }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

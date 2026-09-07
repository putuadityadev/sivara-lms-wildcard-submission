// ==============================|| SIVARA LMS — PRINCIPAL EXECUTIVE DASHBOARD VIEW ||============================== //

import { useState } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

// project imports
import useAuth from 'hooks/useAuth';

// sub-components
import PrincipalDashboardHeader from './PrincipalDashboardHeader';
import PrincipalStatCards from './PrincipalStatCards';
import TeacherMonitoringTable from './TeacherMonitoringTable';
import PrincipalQuickActions from './PrincipalQuickActions';

// modal imports from teacher supervision
import ScheduleSupervisionModal from '../teachers/ScheduleSupervisionModal';
import SupervisionPrintDocumentModal from '../teachers/SupervisionPrintDocumentModal';

// mock data
import {
  mockPrincipalStats,
  mockTodayKbmMonitoring,
  mockPrincipalAgendas
} from './mockPrincipalDashboardData';
import { INITIAL_SUPERVISIONS } from '../teachers/mockSupervisionData';

export default function PrincipalDashboard() {
  const { user } = useAuth();

  const [stats, setStats] = useState(mockPrincipalStats);
  const [monitoringList, setMonitoringList] = useState(mockTodayKbmMonitoring);
  const [agendas, setAgendas] = useState(mockPrincipalAgendas);
  const [supervisions, setSupervisions] = useState(INITIAL_SUPERVISIONS);

  // Modal States
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [isPrintOpen, setIsPrintOpen] = useState(false);

  // Toast State
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });
  const showToast = (message, severity = 'success') => setToast({ open: true, message, severity });
  const handleCloseToast = () => setToast((prev) => ({ ...prev, open: false }));

  const handleSaveSchedule = (newSchedule) => {
    setSupervisions((prev) => [newSchedule, ...prev]);
    setStats((prev) => ({
      ...prev,
      supervisionTarget: prev.supervisionTarget + 1,
      inProgressSupervision: prev.inProgressSupervision + 1
    }));
    showToast(`Jadwal supervisi untuk ${newSchedule.teacherName} berhasil disimpan!`);
  };

  return (
    <Box sx={{ pb: 4 }}>
      {/* 1. Header Greeting & Status Chips */}
      <PrincipalDashboardHeader
        principal={user || { name: 'Dr. H. Mulyadi, M.Pd.', schoolName: 'SMP Negeri 1 Nusantara' }}
        stats={stats}
      />

      {/* 2. Compact Metric Stat Cards (No heavy charts, clean essential stats) */}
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
        {/* Left Column: Teacher KBM & Supervision Monitoring Table with Sekat-Sekat */}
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

      {/* 4. Interactive Quick Action Modals */}
      <ScheduleSupervisionModal
        open={isScheduleOpen}
        onClose={() => setIsScheduleOpen(false)}
        onSaveSchedule={handleSaveSchedule}
      />

      <SupervisionPrintDocumentModal
        open={isPrintOpen}
        onClose={() => setIsPrintOpen(false)}
        supervisionItem={null}
        allSupervisions={supervisions}
      />

      {/* 5. Notification Toast */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={handleCloseToast} severity={toast.severity} variant="filled" sx={{ width: '100%', borderRadius: '8px' }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

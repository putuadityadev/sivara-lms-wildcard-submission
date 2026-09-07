// ==============================|| SIVARA LMS — TEACHER DASHBOARD (BERANDA) ||============================== //

import { useState } from 'react';

// material-ui
import Box from '@mui/material/Box';

// project imports
import DashboardHeader from './DashboardHeader';
import ScheduleTableCard from './ScheduleTableCard';
import TeacherAgendaCard from './TeacherAgendaCard';
import { mockDashboardData } from './mockDashboardData';

export default function DashboardPage() {
  const [dashboardData] = useState(mockDashboardData);

  const todaySchedule = dashboardData.schedules.find((s) => s.isToday);

  return (
    <Box sx={{ pb: 4 }}>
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
    </Box>
  );
}

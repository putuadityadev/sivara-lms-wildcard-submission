import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';

// assets
import { IconCalendarEvent, IconClipboardList } from '@tabler/icons-react';
import useConfig from 'hooks/useConfig';

// ==============================|| DASHBOARD HEADER GREETING ||============================== //

export default function DashboardHeader({ teacher, todaySchedule, todayCount, todoCount }) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  const safeTeacher = teacher || {
    name: 'Pendidik Sivara',
    currentDate: new Intl.DateTimeFormat('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(new Date()),
    school: 'SMP Negeri 6 Denpasar',
    activeSemester: 'Tahun Ajaran 2025/2026'
  };

  const activeTodayCount =
    typeof todayCount === 'number'
      ? todayCount
      : Array.isArray(todaySchedule)
      ? todaySchedule.length
      : todaySchedule
      ? 1
      : 0;

  const scheduleChipLabel =
    activeTodayCount > 0
      ? `${activeTodayCount} Kelas Aktif Hari Ini`
      : 'Tidak Ada Jadwal Hari Ini';

  return (
    <Card
      elevation={0}
      sx={{
        p: { xs: 2.5, sm: 3 },
        mb: 3,
        borderRadius: `${borderRadius}px`,
        border: '1px solid',
        borderColor: 'grey.200',
        bgcolor: 'background.paper'
      }}
    >
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={2}
        alignItems={{ xs: 'flex-start', md: 'center' }}
        justifyContent="space-between"
      >
        <Box>
          <Typography
            variant="h2"
            sx={{
              fontWeight: 700,
              color: 'grey.900',
              fontSize: { xs: '1.25rem', sm: '1.5rem' },
              mb: 0.5
            }}
          >
            Selamat Datang, {safeTeacher.name || 'Pendidik'}!
          </Typography>
          <Typography variant="body2" sx={{ color: 'grey.600', fontWeight: 500 }}>
            {safeTeacher.currentDate}   {safeTeacher.school}   {safeTeacher.activeSemester}
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.25} sx={{ flexWrap: 'wrap', gap: 1 }}>
          <Chip
            icon={<IconCalendarEvent size="16px" color={theme.palette.orange?.dark || '#d84315'} />}
            label={scheduleChipLabel}
            size="small"
            sx={{
              fontWeight: 600,
              fontSize: '0.75rem',
              height: '28px',
              bgcolor: 'orange.light',
              color: 'orange.dark'
            }}
          />
          <Chip
            icon={<IconClipboardList size="16px" color={theme.palette.primary.main} />}
            label={`${todoCount} Agenda Tindakan`}
            size="small"
            sx={{
              fontWeight: 600,
              fontSize: '0.75rem',
              height: '28px',
              bgcolor: 'primary.light',
              color: 'primary.main'
            }}
          />
        </Stack>
      </Stack>
    </Card>
  );
}

DashboardHeader.propTypes = {
  teacher: PropTypes.object.isRequired,
  todaySchedule: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
  todayCount: PropTypes.number,
  todoCount: PropTypes.number
};

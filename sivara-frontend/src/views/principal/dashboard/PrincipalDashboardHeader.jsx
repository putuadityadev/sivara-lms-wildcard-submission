import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';

// assets
import { IconClipboardCheck, IconUsers, IconCalendarEvent } from '@tabler/icons-react';
import useConfig from 'hooks/useConfig';

// ==============================|| SIVARA LMS — PRINCIPAL DASHBOARD HEADER ||============================== //

export default function PrincipalDashboardHeader({ principal, stats }) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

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
              fontWeight: 600,
              color: 'grey.900',
              fontSize: { xs: '1.25rem', sm: '1.45rem' },
              mb: 0.5
            }}
          >
            Selamat Datang, {principal.name || 'Kepala Sekolah'}!
          </Typography>
          <Typography variant="body2" sx={{ color: 'grey.600', fontWeight: 500 }}>
            {principal.schoolName || 'SMP Negeri 1 Nusantara'} • Tahun Ajaran 2026/2027 • Semester Ganjil
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.25} sx={{ flexWrap: 'wrap', gap: 1 }}>
          <Chip
            icon={<IconUsers size="15px" color={theme.palette.primary.main} />}
            label={`${stats.presentTeachers}/${stats.totalTeachers} Guru Mengajar Hari Ini`}
            size="small"
            sx={{
              fontWeight: 600,
              fontSize: '0.75rem',
              height: '28px',
              bgcolor: 'primary.light',
              color: 'primary.main',
              borderRadius: '8px'
            }}
          />
          <Chip
            icon={<IconClipboardCheck size="15px" color={theme.palette.orange?.dark || '#d84315'} />}
            label={`${stats.supervisionTarget} Guru Sasaran Supervisi`}
            size="small"
            sx={{
              fontWeight: 600,
              fontSize: '0.75rem',
              height: '28px',
              bgcolor: 'orange.light',
              color: 'orange.dark',
              borderRadius: '8px'
            }}
          />
        </Stack>
      </Stack>
    </Card>
  );
}

PrincipalDashboardHeader.propTypes = {
  principal: PropTypes.object.isRequired,
  stats: PropTypes.object.isRequired
};

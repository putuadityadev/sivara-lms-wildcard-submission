import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';

// assets
import { IconClipboardCheck, IconUsers } from '@tabler/icons-react';
import useConfig from 'hooks/useConfig';
import { normalizePrincipalStats } from './principalDashboardStats';

// ==============================|| SIVARA LMS — PRINCIPAL DASHBOARD HEADER ||============================== //

export default function PrincipalDashboardHeader({ principal, stats }) {
  const theme = useTheme();
  const safeStats = normalizePrincipalStats(stats);
  const {
    state: { borderRadius }
  } = useConfig();

  const currentDateStr = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(new Date());

  const schoolName = principal?.schoolName || principal?.school || '';
  const academicPeriod =
    safeStats?.activeAcademicYear?.name ||
    principal?.academicPeriod ||
    principal?.academicYear ||
    'Tahun Ajaran Aktif';

  return (
    <Card
      elevation={0}
      sx={{
        p: { xs: 2, sm: 2.5 },
        mb: 2.5,
        borderRadius: `${borderRadius}px`,
        border: `1px solid ${theme.palette.grey[200]}`,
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
            variant="h3"
            sx={{
              fontWeight: 600,
              color: 'text.primary',
              fontSize: { xs: '1.2rem', sm: '1.35rem' },
              mb: 0.5
            }}
          >
            Selamat Datang, {principal?.name || principal?.fullName || 'Kepala Sekolah'}!
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.8125rem' }}>
            {currentDateStr}{schoolName ? ` • ${schoolName}` : ''} • {academicPeriod}
          </Typography>
        </Box>

        <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
          <Chip
            icon={<IconUsers size="15px" color={theme.palette.primary.main} />}
            label={`${safeStats.presentTeachers}/${safeStats.totalTeachers} Guru Terdaftar`}
            size="small"
            sx={{
              fontWeight: 600,
              fontSize: '0.72rem',
              height: '26px',
              bgcolor: 'primary.light',
              color: 'primary.main',
              borderRadius: '6px'
            }}
          />
          <Chip
            icon={<IconClipboardCheck size="15px" color={theme.palette.orange?.dark || '#d84315'} />}
            label={`${safeStats.completedSupervision}/${safeStats.supervisionTarget} Supervisi Selesai`}
            size="small"
            sx={{
              fontWeight: 600,
              fontSize: '0.72rem',
              height: '26px',
              bgcolor: 'orange.light',
              color: 'orange.dark',
              borderRadius: '6px'
            }}
          />
        </Stack>
      </Stack>
    </Card>
  );
}

PrincipalDashboardHeader.propTypes = {
  principal: PropTypes.object.isRequired,
  stats: PropTypes.object
};

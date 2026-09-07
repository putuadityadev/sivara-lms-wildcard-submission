import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';

// assets
import { IconCalendarEvent, IconClipboardList, IconSchool } from '@tabler/icons-react';
import useConfig from 'hooks/useConfig';

// ==============================|| ADMIN DASHBOARD HEADER GREETING ||============================== //

export default function AdminDashboardHeader({ admin, todoCount }) {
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
          <Stack direction="row" spacing={1.25} alignItems="center" sx={{ mb: 0.5 }}>
            <Typography
              variant="h2"
              sx={{
                fontWeight: 700,
                color: 'grey.900',
                fontSize: { xs: '1.25rem', sm: '1.5rem' }
              }}
            >
              Selamat Datang, {admin.name}!
            </Typography>
            <Chip
              label="Admin Sekolah"
              size="small"
              sx={{
                height: 22,
                fontSize: '0.68rem',
                fontWeight: 700,
                bgcolor: 'secondary.light',
                color: 'secondary.dark'
              }}
            />
          </Stack>
          <Typography variant="body2" sx={{ color: 'grey.600', fontWeight: 500 }}>
            {admin.currentDate} • {admin.school} (NPSN: {admin.npsn})
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.25} sx={{ flexWrap: 'wrap', gap: 1 }}>
          <Chip
            icon={<IconCalendarEvent size="16px" color={theme.palette.secondary.dark} />}
            label={admin.activePeriod}
            size="small"
            sx={{
              fontWeight: 600,
              fontSize: '0.78rem',
              bgcolor: 'secondary.light',
              color: 'secondary.dark',
              height: '32px',
              px: 0.5,
              '& .MuiChip-icon': { color: 'inherit' }
            }}
          />

          <Chip
            icon={<IconClipboardList size="16px" color={theme.palette.orange?.dark || '#d84315'} />}
            label={`${todoCount} Agenda Penting`}
            size="small"
            sx={{
              fontWeight: 600,
              fontSize: '0.78rem',
              bgcolor: 'orange.light',
              color: 'orange.dark',
              height: '32px',
              px: 0.5,
              '& .MuiChip-icon': { color: 'inherit' }
            }}
          />
        </Stack>
      </Stack>
    </Card>
  );
}

AdminDashboardHeader.propTypes = {
  admin: PropTypes.object.isRequired,
  todoCount: PropTypes.number.isRequired
};

// ==============================|| ACADEMIC PERIOD SLEEK HEADER ||============================== //

import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';

// material-ui
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';

// assets & icons
import {
  IconCalendarTime,
  IconCircleCheck,
  IconCertificate,
  IconAward,
} from '@tabler/icons-react';

export default function AcademicPeriodBanner({
  period,
  onOpenPeriodModal
}) {
  const navigate = useNavigate();

  if (!period) return null;

  return (
    <Stack
      direction={{ xs: 'column', md: 'row' }}
      justifyContent="space-between"
      alignItems={{ xs: 'flex-start', md: 'center' }}
      spacing={1.5}
      sx={{ mb: 2.5 }}
    >
      {/* Title & Active Period Info */}
      <Box>
        <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap">
          <Typography variant="h3" sx={{ fontWeight: 600, color: 'text.primary' }}>
            Penetapan Tugas Guru (KBM)
          </Typography>
          <Chip
            icon={<IconCircleCheck size="13px" />}
            label={`T.A. ${period.year} • Semester ${period.semester}`}
            size="small"
            sx={{
              height: 24,
              fontSize: '0.75rem',
              fontWeight: 500,
              bgcolor: 'secondary.light',
              color: 'secondary.dark',
              '& .MuiChip-icon': { color: 'inherit' },
            }}
          />
        </Stack>
      </Box>

      {/* Action Buttons: Quick Navigation to Dedicated Sidebar Pages */}
      <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ gap: { xs: 1, sm: 0 } }}>
        <Button
          variant="outlined"
          color="primary"
          size="small"
          startIcon={<IconCertificate size={16} />}
          onClick={() => navigate('/admin/gradebook')}
          sx={{
            borderRadius: '8px',
            minHeight: 36,
            px: 1.8,
            fontWeight: 600,
            fontSize: '0.8125rem',
            whiteSpace: 'nowrap',
          }}
        >
          Buku Nilai & Rapor
        </Button>

        <Button
          variant="outlined"
          color="success"
          size="small"
          startIcon={<IconAward size={16} />}
          onClick={() => navigate('/admin/promotion')}
          sx={{
            borderRadius: '8px',
            minHeight: 36,
            px: 1.8,
            fontWeight: 600,
            fontSize: '0.8125rem',
            whiteSpace: 'nowrap',
          }}
        >
          Kenaikan Kelas
        </Button>

        <Button
          variant="outlined"
          color="secondary"
          size="small"
          startIcon={<IconCalendarTime size={16} />}
          onClick={() => {
            if (onOpenPeriodModal) {
              onOpenPeriodModal();
            } else {
              navigate('/admin/academic-years');
            }
          }}
          sx={{
            borderRadius: '8px',
            minHeight: 36,
            px: 1.8,
            fontWeight: 500,
            fontSize: '0.8125rem',
            whiteSpace: 'nowrap',
          }}
        >
          Periode Akademik
        </Button>
      </Stack>
    </Stack>
  );
}

AcademicPeriodBanner.propTypes = {
  period: PropTypes.object.isRequired,
  onOpenPeriodModal: PropTypes.func,
};

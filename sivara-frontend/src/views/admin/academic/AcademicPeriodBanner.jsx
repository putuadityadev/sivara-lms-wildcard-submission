// ==============================|| ACADEMIC PERIOD SLEEK HEADER ||============================== //

import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';

// assets & icons
import { IconCalendarTime, IconCircleCheck } from '@tabler/icons-react';

export default function AcademicPeriodBanner({ period, onOpenPeriodModal }) {
  const theme = useTheme();

  if (!period) return null;

  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      justifyContent="space-between"
      alignItems={{ xs: 'flex-start', sm: 'center' }}
      spacing={1.5}
      sx={{ mb: 2.5 }}
    >
      {/* Title & Active Period Info */}
      <Box>
        <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap">
          <Typography variant="h3" sx={{ fontWeight: 700, color: 'text.primary' }}>
            Matriks Penugasan Guru
          </Typography>
          <Chip
            icon={<IconCircleCheck size="13px" />}
            label={`T.A. ${period.year} • Semester ${period.semester}`}
            size="small"
            sx={{
              height: 24,
              fontSize: '0.75rem',
              fontWeight: 600,
              bgcolor: 'secondary.light',
              color: 'secondary.dark',
              '& .MuiChip-icon': { color: 'inherit' }
            }}
          />
        </Stack>
        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.5 }}>
          Kurikulum: <strong>{period.curriculumName}</strong> • Kalender: {period.startDate} s/d {period.endDate}
        </Typography>
      </Box>

      {/* Action: Edit Period Modal */}
      <Button
        variant="outlined"
        color="secondary"
        size="small"
        startIcon={<IconCalendarTime size="16px" />}
        onClick={onOpenPeriodModal}
        sx={{
          borderRadius: '8px',
          minHeight: 36,
          px: 2,
          fontWeight: 600,
          fontSize: '0.8125rem',
          whiteSpace: 'nowrap'
        }}
      >
        Atur Periode KBM
      </Button>
    </Stack>
  );
}

AcademicPeriodBanner.propTypes = {
  period: PropTypes.object.isRequired,
  onOpenPeriodModal: PropTypes.func.isRequired
};


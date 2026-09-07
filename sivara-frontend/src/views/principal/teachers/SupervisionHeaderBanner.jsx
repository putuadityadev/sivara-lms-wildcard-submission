// ==============================|| SIVARA LMS — SUPERVISION HEADER BANNER (CLEAN & SLIM) ||============================== //

import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';

// assets & icons
import {
  IconCalendarPlus,
  IconPrinter
} from '@tabler/icons-react';

export default function SupervisionHeaderBanner({
  period,
  onOpenScheduleModal,
  onOpenPrintModal
}) {
  const theme = useTheme();

  const steps = [
    { num: '1', title: 'Penjadwalan' },
    { num: '2', title: 'Telaah Modul RPP' },
    { num: '3', title: 'Observasi KBM' },
    { num: '4', title: 'Coaching RTL' }
  ];

  return (
    <Box
      sx={{
        p: { xs: 2, sm: 2.5 },
        mb: 2.5,
        borderRadius: '8px',
        bgcolor: 'background.paper',
        border: `1px solid ${theme.palette.grey[200]}`,
        boxShadow: 'none'
      }}
    >
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', md: 'center' }}
        spacing={2}
      >
        {/* Left: Clean Title & Subtitle */}
        <Box>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
            <Typography variant="h3" sx={{ fontWeight: 700, color: 'grey.900', fontSize: '1.25rem' }}>
              Supervisi Akademik Guru
            </Typography>
            <Chip
              label={`${period.year} • ${period.semester}`}
              size="small"
              sx={{
                bgcolor: 'grey.100',
                color: 'grey.700',
                fontWeight: 600,
                fontSize: '0.72rem',
                height: 22
              }}
            />
          </Stack>
          <Typography variant="body2" sx={{ color: 'grey.500', fontSize: '0.84rem' }}>
            Pemantauan berkala mutu KBM dan pendampingan guru berbasis Kurikulum Merdeka.
          </Typography>
        </Box>

        {/* Right: Actions */}
        <Stack direction="row" spacing={1.25} sx={{ width: { xs: '100%', sm: 'auto' } }}>
          <Button
            variant="outlined"
            onClick={onOpenPrintModal}
            startIcon={<IconPrinter size="16px" />}
            sx={{
              borderRadius: '8px',
              minHeight: 38,
              px: 2,
              fontWeight: 600,
              fontSize: '0.8125rem',
              borderColor: 'grey.300',
              color: 'grey.700',
              '&:hover': {
                bgcolor: 'grey.50',
                borderColor: 'grey.400'
              }
            }}
          >
            Cetak Rekap
          </Button>

          <Button
            variant="contained"
            color="primary"
            onClick={onOpenScheduleModal}
            startIcon={<IconCalendarPlus size="16px" />}
            sx={{
              borderRadius: '8px',
              minHeight: 38,
              px: 2.25,
              fontWeight: 600,
              fontSize: '0.8125rem',
              boxShadow: 'none'
            }}
          >
            Jadwalkan Supervisi
          </Button>
        </Stack>
      </Stack>

      {/* Subtle, Slim Workflow Stepper Bar */}
      <Box
        sx={{
          mt: 2,
          pt: 1.75,
          borderTop: `1px solid ${theme.palette.grey[200]}`
        }}
      >
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{
            maxWidth: 680,
            flexWrap: { xs: 'wrap', sm: 'nowrap' },
            gap: 1
          }}
        >
          {steps.map((st, idx) => (
            <Stack direction="row" alignItems="center" spacing={1} key={st.num}>
              <Box
                sx={{
                  width: 22,
                  height: 22,
                  borderRadius: '50%',
                  bgcolor: 'primary.light',
                  color: 'primary.main',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.7rem',
                  fontWeight: 700
                }}
              >
                {st.num}
              </Box>
              <Typography variant="caption" sx={{ fontWeight: 600, color: 'grey.700', fontSize: '0.78rem' }}>
                {st.title}
              </Typography>
              {idx < steps.length - 1 && (
                <Typography variant="caption" sx={{ color: 'grey.300', mx: 0.5, display: { xs: 'none', sm: 'inline' } }}>
                  →
                </Typography>
              )}
            </Stack>
          ))}
        </Stack>
      </Box>
    </Box>
  );
}

SupervisionHeaderBanner.propTypes = {
  period: PropTypes.object.isRequired,
  onOpenScheduleModal: PropTypes.func.isRequired,
  onOpenPrintModal: PropTypes.func.isRequired
};

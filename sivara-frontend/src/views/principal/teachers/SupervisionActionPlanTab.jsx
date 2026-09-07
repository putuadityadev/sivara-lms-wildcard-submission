// ==============================|| SIVARA LMS — SUPERVISION ACTION PLAN TAB ||============================== //

import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Card from '@mui/material/Card';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Avatar from '@mui/material/Avatar';
import Divider from '@mui/material/Divider';

// assets & icons
import {
  IconTargetArrow,
  IconCertificate,
  IconUsers,
  IconClock,
  IconArrowRight
} from '@tabler/icons-react';

import { DEVELOPMENT_ACTION_PLANS } from './mockSupervisionData';

export default function SupervisionActionPlanTab({ supervisions = [] }) {
  const theme = useTheme();

  return (
    <Card
      sx={{
        p: { xs: 2.5, sm: 3 },
        borderRadius: '8px',
        bgcolor: 'background.paper',
        border: `1px solid ${theme.palette.grey[200]}`,
        boxShadow: '0 2px 10px rgba(0,0,0,0.02)'
      }}
    >
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary', fontSize: '1.1rem' }}>
          Rencana Tindak Lanjut (RTL) & Pengembangan Keprofesian Guru
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.25 }}>
          Pemetaan kebutuhan pembinaan, pelatihan mandiri PMM, dan workshop internal sekolah berdasarkan temuan supervisi.
        </Typography>
      </Box>

      <Grid container spacing={2.5}>
        {DEVELOPMENT_ACTION_PLANS.map((plan) => (
          <Grid size={{ xs: 12 }} key={plan.id}>
            <Box
              sx={{
                p: 2.5,
                borderRadius: '8px',
                bgcolor: 'grey.50',
                border: `1px solid ${theme.palette.grey[200]}`,
                transition: 'all 0.2s ease',
                '&:hover': {
                  bgcolor: 'background.paper',
                  borderColor: 'primary.main',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
                }
              }}
            >
              <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" spacing={2}>
                <Box sx={{ flex: 1 }}>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1, flexWrap: 'wrap', gap: 0.5 }}>
                    <Chip
                      label={plan.urgency}
                      size="small"
                      sx={{
                        bgcolor: plan.urgency === 'Prioritas Tinggi' ? 'error.light' : 'warning.light',
                        color: plan.urgency === 'Prioritas Tinggi' ? 'error.dark' : 'warning.dark',
                        fontWeight: 700,
                        fontSize: '0.6875rem',
                        height: 20
                      }}
                    />
                    <Chip
                      label={plan.status}
                      size="small"
                      sx={{
                        bgcolor: plan.status === 'Sedang Berjalan' ? 'primary.light' : 'grey.200',
                        color: plan.status === 'Sedang Berjalan' ? 'primary.dark' : 'text.secondary',
                        fontWeight: 600,
                        fontSize: '0.6875rem',
                        height: 20
                      }}
                    />
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      Periode Target: <strong>{plan.period}</strong>
                    </Typography>
                  </Stack>

                  <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'text.primary', fontSize: '0.95rem', mb: 0.75 }}>
                    {plan.topic}
                  </Typography>

                  <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.84rem', mb: 1.5 }}>
                    Bentuk Tindak Lanjut: <strong>{plan.actionType}</strong>
                  </Typography>

                  {/* Teachers In Scope */}
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ flexWrap: 'wrap', gap: 0.5 }}>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                      Guru Sasaran Pembinaan ({plan.teachersCount}):
                    </Typography>
                    {plan.teachers.map((tName, i) => (
                      <Chip
                        key={i}
                        label={tName}
                        size="small"
                        sx={{
                          bgcolor: 'background.paper',
                          border: `1px solid ${theme.palette.grey[300]}`,
                          fontSize: '0.72rem',
                          fontWeight: 600
                        }}
                      />
                    ))}
                  </Stack>
                </Box>
              </Stack>
            </Box>
          </Grid>
        ))}
      </Grid>
    </Card>
  );
}

SupervisionActionPlanTab.propTypes = {
  supervisions: PropTypes.array
};

// ==============================|| SIVARA LMS — SUPERVISION SCHEDULE TIMELINE (WITH CLARIFIED STAGES) ||============================== //

import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';

// material-ui
import { useTheme } from '@mui/material/styles';
import Card from '@mui/material/Card';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import Avatar from '@mui/material/Avatar';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';

// assets & icons
import {
  IconCalendar,
  IconClock,
  IconCheck,
  IconArrowRight,
  IconCircleCheck
} from '@tabler/icons-react';

export default function SupervisionScheduleTimeline({
  supervisions = [],
  onOpenAssessment
}) {
  const theme = useTheme();
  const navigate = useNavigate();

  // Sort by scheduledDate ascending
  const sorted = [...supervisions].sort((a, b) => new Date(a.scheduledDate) - new Date(b.scheduledDate));

  // Determine stage progress helper
  const getStageStatus = (item) => {
    if (item.status === 'completed') {
      return {
        stageNum: 4,
        stageLabel: 'Tahap 4: Tuntas Disupervisi & RTL Disepakati',
        color: 'success'
      };
    }
    if (item.status === 'waiting_feedback') {
      return {
        stageNum: 3,
        stageLabel: 'Tahap 3: Menunggu Sesi Coaching RTL',
        color: 'warning'
      };
    }
    if (item.status === 'scheduled') {
      return {
        stageNum: 2,
        stageLabel: 'Tahap 2: Menunggu Hari Kunjungan Kelas',
        color: 'primary'
      };
    }
    return {
      stageNum: 1,
      stageLabel: 'Tahap 1: Pra-Observasi / Penjadwalan',
      color: 'default'
    };
  };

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
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary', fontSize: '1.1rem' }}>
            Agenda & Status Tahapan Kunjungan Kelas
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.25 }}>
            Pantau sampai tahap mana proses supervisi setiap guru saat ini (Pra-Observasi ➔ Kunjungan ➔ Coaching RTL).
          </Typography>
        </Box>
      </Stack>

      <Grid container spacing={2.5}>
        {sorted.map((item) => {
          const isCompleted = item.status === 'completed';
          const stageInfo = getStageStatus(item);

          return (
            <Grid size={{ xs: 12, md: 6 }} key={item.id}>
              <Paper
                elevation={0}
                sx={{
                  p: 2.5,
                  borderRadius: '8px',
                  bgcolor: isCompleted ? 'grey.50' : 'background.paper',
                  border: '1.5px solid',
                  borderColor: isCompleted ? theme.palette.grey[200] : 'primary.light',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    borderColor: 'primary.main',
                    boxShadow: '0 4px 12px rgba(103, 58, 183, 0.08)'
                  }
                }}
              >
                {/* Header info */}
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1} sx={{ mb: 2 }}>
                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <Avatar
                      sx={{
                        width: 44,
                        height: 44,
                        fontSize: '0.95rem',
                        fontWeight: 700,
                        bgcolor: isCompleted ? 'success.light' : 'primary.light',
                        color: isCompleted ? 'success.dark' : 'primary.dark'
                      }}
                    >
                      {item.avatar}
                    </Avatar>
                    <Box>
                      <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'text.primary', fontSize: '0.95rem' }}>
                        {item.teacherName}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                        Guru {item.subject} • Sasaran: <strong>{item.className}</strong>
                      </Typography>
                    </Box>
                  </Stack>

                  <Chip
                    label={stageInfo.stageLabel.split(':')[0]}
                    size="small"
                    color={stageInfo.color}
                    sx={{ fontWeight: 700, height: 22, fontSize: '0.7rem' }}
                  />
                </Stack>

                {/* Clarified 4-Stage Progress Stepper */}
                <Box sx={{ mb: 2, p: 1.5, bgcolor: 'background.paper', borderRadius: '6px', border: `1px solid ${theme.palette.grey[200]}` }}>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.primary', display: 'block', mb: 1, fontSize: '0.72rem' }}>
                    Status Progres Siklus:
                  </Typography>

                  <Grid container spacing={0.5}>
                    {[
                      { step: 1, label: 'RPP Guru' },
                      { step: 2, label: 'Observasi' },
                      { step: 3, label: 'Coaching' },
                      { step: 4, label: 'Tuntas' }
                    ].map((st) => {
                      const isStepDone = stageInfo.stageNum >= st.step;
                      const isCurrent = stageInfo.stageNum === st.step && !isCompleted;

                      return (
                        <Grid size={{ xs: 3 }} key={st.step}>
                          <Box
                            sx={{
                              textAlign: 'center',
                              p: 0.5,
                              borderRadius: '4px',
                              bgcolor: isStepDone ? (isCompleted ? '#e8f5e9' : 'primary.light') : 'grey.100',
                              color: isStepDone ? (isCompleted ? '#2e7d32' : 'primary.dark') : 'text.disabled',
                              border: isCurrent ? `1.5px solid ${theme.palette.primary.main}` : 'none'
                            }}
                          >
                            <Typography variant="caption" sx={{ fontWeight: 700, fontSize: '0.65rem', display: 'block' }}>
                              {isStepDone ? '✓ ' : ''}{st.label}
                            </Typography>
                          </Box>
                        </Grid>
                      );
                    })}
                  </Grid>

                  <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 1, fontSize: '0.72rem' }}>
                    {stageInfo.stageLabel}
                  </Typography>
                </Box>

                {/* Details Footer & Action */}
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Stack direction="row" spacing={1} alignItems="center">
                    <IconCalendar size="15px" color={theme.palette.text.secondary} />
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                      {item.scheduledDate} ({item.scheduledTime?.split('(')[0]?.trim()})
                    </Typography>
                  </Stack>

                  <Button
                    size="small"
                    variant="outlined"
                    endIcon={<IconArrowRight size="14px" />}
                    onClick={() => navigate(`/principal/teachers/${item.id}`)}
                    sx={{ borderRadius: '6px', fontSize: '0.78rem', fontWeight: 700 }}
                  >
                    Buka Detail Page
                  </Button>
                </Stack>
              </Paper>
            </Grid>
          );
        })}
      </Grid>
    </Card>
  );
}

SupervisionScheduleTimeline.propTypes = {
  supervisions: PropTypes.array.isRequired,
  onOpenAssessment: PropTypes.func.isRequired
};

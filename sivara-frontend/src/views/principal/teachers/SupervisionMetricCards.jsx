// ==============================|| SIVARA LMS — SUPERVISION METRIC CARDS ||============================== //

import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';

// bespoke SVG illustrations
import {
  StudentIllustration,
  TaskIllustration,
  BookIllustration,
  AttendanceIllustration
} from 'ui-component/illustrations/MetricIllustrations';

export default function SupervisionMetricCards({ supervisions = [] }) {
  const theme = useTheme();

  const totalTeachers = supervisions.length;
  const completedCount = supervisions.filter((s) => s.status === 'completed').length;
  const inProgressCount = supervisions.filter(
    (s) => s.status === 'waiting_feedback' || s.status === 'scheduled'
  ).length;

  const evaluatedItems = supervisions.filter((s) => s.finalScore != null);
  const avgScore = evaluatedItems.length
    ? (evaluatedItems.reduce((acc, curr) => acc + curr.finalScore, 0) / evaluatedItems.length).toFixed(1)
    : '0';

  const completionPercent = totalTeachers ? Math.round((completedCount / totalTeachers) * 100) : 0;

  const metrics = [
    {
      title: 'Total Guru Sasaran',
      value: `${totalTeachers} Guru`,
      subtitle: 'Semua rombel & mapel terpetakan',
      badge: 'Fase D (SMP)',
      badgeColor: 'primary',
      illustration: <StudentIllustration color={theme.palette.primary} orangeColor="#ff6b35" />
    },
    {
      title: 'Supervisi Selesai',
      value: `${completedCount} Guru`,
      subtitle: `${completionPercent}% progres siklus semester ini`,
      badge: `${completedCount}/${totalTeachers} Selesai`,
      badgeColor: 'success',
      illustration: <TaskIllustration color={theme.palette.primary} orangeColor="#ff6b35" />
    },
    {
      title: 'Observasi & Tindak Lanjut',
      value: `${inProgressCount} Sesi`,
      subtitle: 'Terjadwal & menunggu coaching',
      badge: 'Dalam Siklus',
      badgeColor: 'warning',
      illustration: <AttendanceIllustration color={theme.palette.primary} orangeColor="#ff6b35" />
    },
    {
      title: 'Rata-rata Skor Sekolah',
      value: `${avgScore}`,
      subtitle: 'Kategori Mutu KBM: Baik',
      badge: 'Predikat Baik',
      badgeColor: 'primary',
      illustration: <BookIllustration color={theme.palette.primary} orangeColor="#ff6b35" />
    }
  ];

  return (
    <Grid container spacing={2.5} sx={{ mb: 3 }}>
      {metrics.map((m, idx) => (
        <Grid size={{ xs: 12, sm: 6, md: 3 }} key={idx}>
          <Card
            sx={{
              p: 2.25,
              borderRadius: '8px',
              bgcolor: 'background.paper',
              border: `1px solid ${theme.palette.grey[200]}`,
              boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              transition: 'all 0.2s ease-in-out',
              '&:hover': {
                boxShadow: '0 6px 16px rgba(103, 58, 183, 0.08)',
                borderColor: `${theme.palette.primary.main}40`
              }
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 600,
                    color: 'text.secondary',
                    fontSize: '0.75rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                    display: 'block',
                    mb: 0.5
                  }}
                >
                  {m.title}
                </Typography>
                <Typography
                  variant="h3"
                  sx={{
                    fontWeight: 800,
                    color: 'text.primary',
                    fontSize: '1.45rem',
                    lineHeight: 1.2,
                    mb: 0.5
                  }}
                >
                  {m.value}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    color: 'text.secondary',
                    fontSize: '0.75rem',
                    display: 'block'
                  }}
                >
                  {m.subtitle}
                </Typography>
              </Box>

              {/* Bespoke Illustration Container */}
              <Box sx={{ flexShrink: 0 }}>
                {m.illustration}
              </Box>
            </Stack>

            <Box sx={{ mt: 2, pt: 1.5, borderTop: `1px dashed ${theme.palette.grey[200]}` }}>
              <Chip
                label={m.badge}
                size="small"
                color={m.badgeColor}
                sx={{
                  fontWeight: 600,
                  fontSize: '0.6875rem',
                  height: 20
                }}
              />
            </Box>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
}

SupervisionMetricCards.propTypes = {
  supervisions: PropTypes.array.isRequired
};

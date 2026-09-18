import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';

// material-ui
import { useTheme } from '@mui/material/styles';
import Card from '@mui/material/Card';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';

// assets & icons
import {
  IconTargetArrow,
  IconClock,
  IconArrowRight,
  IconCheck
} from '@tabler/icons-react';
import useConfig from 'hooks/useConfig';

// ==============================|| SIVARA LMS — SUPERVISION ACTION PLAN TAB (CLEAN & DYNAMIC) ||============================== //

export default function SupervisionActionPlanTab({ supervisions = [] }) {
  const theme = useTheme();
  const navigate = useNavigate();
  const {
    state: { borderRadius }
  } = useConfig();

  // Derive actionable development plans dynamically from real supervisions
  const rtlItems = supervisions
    .filter((s) => {
      const fb = s.aspects?.feedback;
      return (
        (fb && fb.rencanaTindakLanjut && fb.rencanaTindakLanjut !== '-') ||
        s.status === 'waiting_feedback' ||
        s.status === 'completed'
      );
    })
    .map((s) => {
      const fb = s.aspects?.feedback || {};
      const needsCoaching = s.status === 'waiting_feedback';
      const isUrgent = s.predicate === 'Perlu Bimbingan' || s.predicate === 'Cukup' || (s.finalScore != null && s.finalScore < 80);

      return {
        id: s.id,
        teacherName: s.teacherName,
        nip: s.nip,
        subject: s.subject,
        className: s.className,
        avatar: s.avatar,
        predicate: s.predicate || (needsCoaching ? 'Perlu Coaching' : 'Selesai Observasi'),
        finalScore: s.finalScore,
        urgency: isUrgent ? 'Prioritas Evaluasi' : 'Pengembangan Rutin',
        urgencyColor: isUrgent ? 'error' : 'primary',
        status: needsCoaching ? 'Menunggu Refleksi RTL' : 'Tindak Lanjut Disepakati',
        statusColor: needsCoaching ? 'warning' : 'success',
        topic: s.topic || 'Peningkatan Kualitas Pembelajaran',
        areaPengembangan: fb.areaPengembangan && fb.areaPengembangan !== '-'
          ? fb.areaPengembangan
          : 'Penguatan diferensiasi proses belajar dan integrasi media digital pembelajaran.',
        actionPlan: fb.rencanaTindakLanjut && fb.rencanaTindakLanjut !== '-'
          ? fb.rencanaTindakLanjut
          : 'Refleksi pasca-observasi dan diskusi praktik baik pada Komunitas Belajar (Kombel) Guru.',
        targetDate: fb.targetPenyelesaian && fb.targetPenyelesaian !== '-' ? fb.targetPenyelesaian : s.scheduledDate
      };
    });

  return (
    <Card
      elevation={0}
      sx={{
        p: { xs: 2.5, sm: 3 },
        borderRadius: `${borderRadius}px`,
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: 'grey.200'
      }}
    >
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Box>
          <Typography variant="h3" sx={{ fontWeight: 700, color: 'grey.900', fontSize: '1.1rem' }}>
            Rencana Tindak Lanjut (RTL) & Pengembangan Keprofesian Guru
          </Typography>
          <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', mt: 0.25 }}>
            Pemetaan pembinaan, pelatihan Komunitas Belajar (Kombel), dan rencana tindak lanjut pasca-observasi.
          </Typography>
        </Box>

        <Chip
          label={`${rtlItems.length} Program Tindak Lanjut`}
          size="small"
          sx={{
            fontWeight: 600,
            fontSize: '0.75rem',
            bgcolor: 'primary.light',
            color: 'primary.main',
            height: '26px',
            borderRadius: '8px'
          }}
        />
      </Stack>

      {rtlItems.length === 0 ? (
        <Paper
          elevation={0}
          sx={{
            p: 5,
            textAlign: 'center',
            maxWidth: 440,
            mx: 'auto',
            my: 2,
            bgcolor: 'grey.50',
            borderRadius: `${borderRadius}px`,
            border: `1px dashed ${theme.palette.grey[300]}`
          }}
        >
          <Avatar
            sx={{
              width: 48,
              height: 48,
              mx: 'auto',
              mb: 1.5,
              bgcolor: 'primary.light',
              color: 'primary.main'
            }}
          >
            <IconTargetArrow size="24px" />
          </Avatar>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'grey.900', mb: 0.5 }}>
            Belum Ada Program Tindak Lanjut (RTL)
          </Typography>
          <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', lineHeight: 1.5 }}>
            Rencana Tindak Lanjut akan muncul secara otomatis setelah observasi kelas dilaksanakan dan rekomendasi coaching guru disimpan.
          </Typography>
        </Paper>
      ) : (
        <Grid container spacing={2}>
          {rtlItems.map((plan) => (
            <Grid size={{ xs: 12 }} key={plan.id}>
              <Paper
                elevation={0}
                sx={{
                  p: 2.5,
                  borderRadius: `${borderRadius}px`,
                  bgcolor: 'background.paper',
                  border: '1px solid',
                  borderColor: 'grey.200',
                  transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
                  '&:hover': {
                    borderColor: 'primary.main',
                    boxShadow: '0 2px 10px rgba(103, 58, 183, 0.06)'
                  }
                }}
              >
                <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" spacing={2}>
                  <Box sx={{ flex: 1 }}>
                    {/* Header Chips & Guru */}
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5, flexWrap: 'wrap', gap: 0.75 }}>
                      <Chip
                        label={plan.urgency}
                        size="small"
                        sx={{
                          bgcolor: plan.urgencyColor === 'error' ? 'error.light' : 'primary.light',
                          color: plan.urgencyColor === 'error' ? 'error.dark' : 'primary.main',
                          fontWeight: 700,
                          fontSize: '0.7rem',
                          height: 22,
                          borderRadius: '6px'
                        }}
                      />
                      <Chip
                        icon={plan.statusColor === 'success' ? <IconCheck size="13px" /> : <IconClock size="13px" />}
                        label={plan.status}
                        size="small"
                        sx={{
                          bgcolor: plan.statusColor === 'success' ? 'success.light' : 'orange.light',
                          color: plan.statusColor === 'success' ? 'success.dark' : 'orange.dark',
                          fontWeight: 600,
                          fontSize: '0.7rem',
                          height: 22,
                          borderRadius: '6px'
                        }}
                      />
                      <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 500 }}>
                        Target: <strong>{plan.targetDate}</strong>
                      </Typography>
                    </Stack>

                    {/* Teacher & Topic Info */}
                    <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1.5 }}>
                      <Avatar
                        sx={{
                          width: 36,
                          height: 36,
                          fontSize: '0.8rem',
                          fontWeight: 700,
                          bgcolor: 'primary.light',
                          color: 'primary.main'
                        }}
                      >
                        {plan.avatar || 'GR'}
                      </Avatar>
                      <Box>
                        <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'grey.900', fontSize: '0.92rem' }}>
                          {plan.teacherName}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'grey.500', display: 'block' }}>
                          Guru {plan.subject} • Rombel {plan.className} • Predikat: <strong>{plan.predicate}</strong>
                        </Typography>
                      </Box>
                    </Stack>

                    {/* Area Pengembangan & Rencana Tindak Lanjut */}
                    <Box sx={{ p: 1.75, bgcolor: 'grey.50', borderRadius: '8px', border: '1px solid', borderColor: 'grey.100' }}>
                      <Typography variant="caption" sx={{ fontWeight: 700, color: 'grey.700', display: 'block', mb: 0.5, fontSize: '0.75rem' }}>
                        Fokus Temuan & Area Pengembangan:
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'grey.800', fontSize: '0.82rem', mb: 1.25, lineHeight: 1.4 }}>
                        {plan.areaPengembangan}
                      </Typography>

                      <Typography variant="caption" sx={{ fontWeight: 700, color: 'primary.main', display: 'block', mb: 0.5, fontSize: '0.75rem' }}>
                        Kesepakatan Rencana Tindak Lanjut (RTL):
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'grey.900', fontWeight: 600, fontSize: '0.82rem', lineHeight: 1.4 }}>
                        {plan.actionPlan}
                      </Typography>
                    </Box>
                  </Box>

                  {/* Action Column */}
                  <Stack justifyContent="flex-start" alignItems={{ xs: 'flex-start', md: 'flex-end' }}>
                    <Button
                      size="small"
                      variant="outlined"
                      endIcon={<IconArrowRight size="14px" />}
                      onClick={() => navigate(`/principal/teachers/${plan.id}`)}
                      sx={{
                        borderRadius: '8px',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        py: 0.5,
                        px: 1.5,
                        borderColor: 'grey.300',
                        color: 'grey.800',
                        whiteSpace: 'nowrap',
                        '&:hover': {
                          borderColor: 'primary.main',
                          bgcolor: 'primary.light',
                          color: 'primary.main'
                        }
                      }}
                    >
                      Buka Supervisi
                    </Button>
                  </Stack>
                </Stack>
              </Paper>
            </Grid>
          ))}
        </Grid>
      )}
    </Card>
  );
}

SupervisionActionPlanTab.propTypes = {
  supervisions: PropTypes.array
};


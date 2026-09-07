import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';

// assets
import {
  IconUsers,
  IconSchool,
  IconClipboardCheck,
  IconFileCheck
} from '@tabler/icons-react';
import useConfig from 'hooks/useConfig';

// ==============================|| SIVARA LMS — COMPACT PRINCIPAL STAT CARDS ||============================== //

export default function PrincipalStatCards({ stats }) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  const cards = [
    {
      title: 'Presensi Guru Hari Ini',
      value: `${stats.presentTeachers} / ${stats.totalTeachers}`,
      unit: 'Guru',
      detail: `${stats.presentTeachers} Hadir • ${stats.permitTeachers} Izin Dinas`,
      icon: IconUsers,
      color: theme.palette.primary.main,
      bgcolor: theme.palette.primary.light
    },
    {
      title: 'Pelaksanaan KBM Hari Ini',
      value: `${stats.todaySessions}`,
      unit: 'Sesi',
      detail: `${stats.activeSessions} Berjalan • 2 Guru Pengganti`,
      icon: IconSchool,
      color: '#0288d1',
      bgcolor: '#e1f5fe'
    },
    {
      title: 'Progres Supervisi Akademik',
      value: `${stats.completedSupervision} / ${stats.supervisionTarget}`,
      unit: 'Guru',
      detail: `${stats.inProgressSupervision} Sedang Berjalan / Terjadwal`,
      icon: IconClipboardCheck,
      color: theme.palette.orange?.dark || '#d84315',
      bgcolor: theme.palette.orange?.light || '#fbe9e7'
    },
    {
      title: 'Kepatuhan Modul Ajar (RPP)',
      value: `${stats.rppComplianceRate}%`,
      unit: 'Terverifikasi',
      detail: `${stats.rppVerifiedCount} Modul Kurikulum Merdeka`,
      icon: IconFileCheck,
      color: '#2e7d32',
      bgcolor: '#e8f5e9'
    }
  ];

  return (
    <Grid container spacing={2.5} sx={{ mb: 3 }}>
      {cards.map((card, idx) => {
        const IconComponent = card.icon;
        return (
          <Grid key={idx} size={{ xs: 12, sm: 6, lg: 3 }}>
            <Card
              elevation={0}
              sx={{
                p: 2,
                borderRadius: `${borderRadius}px`,
                border: '1px solid',
                borderColor: 'grey.200',
                bgcolor: 'background.paper',
                transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                '&:hover': {
                  borderColor: 'grey.300',
                  boxShadow: '0 2px 10px rgba(0,0,0,0.03)'
                }
              }}
            >
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Avatar
                  variant="rounded"
                  sx={{
                    width: 44,
                    height: 44,
                    borderRadius: '8px',
                    bgcolor: card.bgcolor,
                    color: card.color
                  }}
                >
                  <IconComponent size="22px" />
                </Avatar>
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography
                    variant="caption"
                    sx={{
                      color: 'grey.500',
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      display: 'block',
                      fontSize: '0.68rem',
                      lineHeight: 1.2
                    }}
                  >
                    {card.title}
                  </Typography>
                  <Stack direction="row" spacing={0.75} alignItems="baseline" sx={{ mt: 0.25 }}>
                    <Typography
                      variant="h3"
                      sx={{
                        fontWeight: 700,
                        color: 'grey.900',
                        fontSize: '1.25rem',
                        lineHeight: 1.2
                      }}
                    >
                      {card.value}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'grey.600', fontWeight: 500, fontSize: '0.72rem' }}>
                      {card.unit}
                    </Typography>
                  </Stack>
                  <Typography
                    variant="caption"
                    sx={{
                      color: 'grey.500',
                      display: 'block',
                      mt: 0.25,
                      fontSize: '0.72rem',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}
                  >
                    {card.detail}
                  </Typography>
                </Box>
              </Stack>
            </Card>
          </Grid>
        );
      })}
    </Grid>
  );
}

PrincipalStatCards.propTypes = {
  stats: PropTypes.object.isRequired
};

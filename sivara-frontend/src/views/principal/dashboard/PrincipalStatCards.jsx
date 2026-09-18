import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';

// assets
import { IconUsers, IconSchool, IconClipboardCheck, IconFileCheck } from '@tabler/icons-react';
import useConfig from 'hooks/useConfig';
import { normalizePrincipalStats } from './principalDashboardStats';

// ==============================|| SIVARA LMS — COMPACT PRINCIPAL STAT CARDS ||============================== //

export default function PrincipalStatCards({ stats }) {
  const theme = useTheme();
  const safeStats = normalizePrincipalStats(stats);
  const {
    state: { borderRadius }
  } = useConfig();

  const cards = [
    {
      title: 'Guru Terdaftar',
      value: `${safeStats.presentTeachers} / ${safeStats.totalTeachers}`,
      badge: `${safeStats.totalTeachers} Pendidik`,
      badgeColor: 'primary',
      icon: IconUsers,
      color: theme.palette.primary.main,
      bgcolor: theme.palette.primary.light
    },
    {
      title: 'Pelaksanaan KBM',
      value: `${safeStats.activeSessions} / ${safeStats.todaySessions}`,
      badge: safeStats.todaySessions > 0 ? `${Math.round((safeStats.activeSessions / safeStats.todaySessions) * 100)}% Terlaksana` : '0% Terlaksana',
      badgeColor: 'secondary',
      icon: IconSchool,
      color: theme.palette.secondary?.main || '#673ab7',
      bgcolor: theme.palette.secondary?.light || '#ede7f6'
    },
    {
      title: 'Supervisi Akademik',
      value: `${safeStats.completedSupervision} / ${safeStats.supervisionTarget}`,
      badge: safeStats.completedSupervision > 0 ? `${safeStats.completedSupervision} Tuntas` : `${safeStats.supervisionTarget} Menunggu`,
      badgeColor: safeStats.completedSupervision > 0 ? 'success' : 'default',
      icon: IconClipboardCheck,
      color: theme.palette.orange?.dark || '#d84315',
      bgcolor: theme.palette.orange?.light || '#fbe9e7'
    },
    {
      title: 'Kepatuhan Modul Ajar',
      value: `${safeStats.rppComplianceRate}%`,
      badge: `${safeStats.rppVerifiedCount} Terverifikasi`,
      badgeColor: safeStats.rppComplianceRate >= 80 ? 'success' : 'default',
      icon: IconFileCheck,
      color: theme.palette.success?.dark || '#2e7d32',
      bgcolor: theme.palette.success?.light || '#e8f5e9'
    }
  ];

  return (
    <Grid container spacing={2} sx={{ mb: 2.5 }}>
      {cards.map((card, idx) => {
        const IconComponent = card.icon;
        return (
          <Grid key={idx} size={{ xs: 12, sm: 6, lg: 3 }}>
            <Card
              elevation={0}
              sx={{
                p: 2,
                borderRadius: `${borderRadius}px`,
                border: `1px solid ${theme.palette.grey[200]}`,
                bgcolor: 'background.paper',
                transition: 'all 0.15s ease',
                '&:hover': {
                  borderColor: 'primary.light',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
                }
              }}
            >
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Avatar
                  variant="rounded"
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: '8px',
                    bgcolor: card.bgcolor,
                    color: card.color
                  }}
                >
                  <IconComponent size="20px" />
                </Avatar>
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography
                    variant="caption"
                    sx={{
                      color: 'text.secondary',
                      fontWeight: 500,
                      fontSize: '0.75rem',
                      display: 'block'
                    }}
                  >
                    {card.title}
                  </Typography>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.25 }}>
                    <Typography
                      variant="h4"
                      sx={{
                        fontWeight: 700,
                        color: 'text.primary',
                        fontSize: '1.15rem'
                      }}
                    >
                      {card.value}
                    </Typography>
                    <Chip
                      label={card.badge}
                      size="small"
                      color={card.badgeColor !== 'default' ? card.badgeColor : undefined}
                      variant={card.badgeColor === 'default' ? 'outlined' : 'filled'}
                      sx={{
                        height: 20,
                        fontSize: '0.6875rem',
                        fontWeight: 600,
                        ...(card.badgeColor === 'default' && {
                          borderColor: theme.palette.grey[300],
                          color: 'text.secondary'
                        })
                      }}
                    />
                  </Stack>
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
  stats: PropTypes.object
};

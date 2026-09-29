import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import Avatar from '@mui/material/Avatar';

// assets & icons
import { IconSparkles, IconLayersLinked, IconArrowRight } from '@tabler/icons-react';
import useConfig from 'hooks/useConfig';

// ==============================|| SIVARA LMS — ROLE PREVIEW COMPONENT ||============================== //

export default function RolePlaceholderCard({
  userRole = 'student',
  roleLabel = 'Siswa',
  title = 'Modul Pembelajaran',
  subtitle = 'Ruang kerja digital untuk mengelola aktivitas belajar.',
  icon: IconComponent = IconSparkles,
  badgeColor = 'primary',
  features = [],
  actionLabel,
  onAction
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  return (
    <Box sx={{ width: '100%' }}>
      {/* 1. Header Banner Card */}
      <Card
        elevation={0}
        sx={{
          p: { xs: 2.5, sm: 3.5 },
          mb: 3,
          bgcolor: 'background.paper',
          border: `1px solid ${theme.palette.grey[200]}`,
          borderRadius: `${borderRadius}px`,
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2.5}
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          justifyContent="space-between"
        >
          <Stack direction="row" spacing={2.25} alignItems="center">
            <Avatar
              variant="rounded"
              sx={{
                width: 54,
                height: 54,
                borderRadius: '14px',
                bgcolor: badgeColor ? `${badgeColor}.light` : 'primary.light',
                color: badgeColor ? `${badgeColor}.main` : 'primary.main',
                boxShadow: '0 4px 12px rgba(103, 58, 183, 0.12)'
              }}
            >
              <IconComponent size="28px" />
            </Avatar>

            <Box>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
                <Typography variant="h2" sx={{ fontWeight: 800, color: 'grey.900' }}>
                  {title}
                </Typography>
                <Chip
                  label={roleLabel}
                  size="small"
                  color={badgeColor === 'orange' ? 'warning' : badgeColor}
                  sx={{ fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}
                />
              </Stack>
              <Typography variant="body1" sx={{ color: 'text.secondary' }}>
                {subtitle}
              </Typography>
            </Box>
          </Stack>

          {actionLabel && (
            <Button
              variant="outlined"
              color={badgeColor === 'orange' ? 'warning' : 'primary'}
              onClick={onAction}
              endIcon={<IconArrowRight size="16px" />}
              sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}
            >
              {actionLabel}
            </Button>
          )}
        </Stack>
      </Card>

      {/* 2. Feature Roadmap & Architecture Preview Cards */}
      <Grid container spacing={2.5}>
        {features.map((item, idx) => (
          <Grid item xs={12} sm={6} md={4} key={idx}>
            <Card
              elevation={0}
              sx={{
                p: 3,
                height: '100%',
                bgcolor: 'background.paper',
                border: `1px solid ${theme.palette.grey[200]}`,
                borderRadius: `${borderRadius}px`,
                transition: 'all 0.2s ease-in-out',
                '&:hover': {
                  borderColor: theme.palette.primary.main,
                  transform: 'translateY(-2px)',
                  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.04)'
                }
              }}
            >
              <Stack spacing={1.75}>
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: '10px',
                    bgcolor: 'grey.50',
                    color: 'primary.main',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: `1px solid ${theme.palette.grey[200]}`
                  }}
                >
                  {item.icon ? <item.icon size="20px" /> : <IconLayersLinked size="20px" />}
                </Box>

                <Typography variant="h4" sx={{ fontWeight: 700, color: 'grey.900' }}>
                  {item.title}
                </Typography>

                <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
                  {item.description}
                </Typography>

                <Chip
                  label={item.status || 'Tahap Desain UI/UX'}
                  size="small"
                  sx={{
                    alignSelf: 'flex-start',
                    fontWeight: 600,
                    bgcolor: 'grey.100',
                    color: 'grey.700',
                    fontSize: '0.725rem'
                  }}
                />
              </Stack>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

RolePlaceholderCard.propTypes = {
  userRole: PropTypes.string,
  roleLabel: PropTypes.string,
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
  icon: PropTypes.any,
  badgeColor: PropTypes.string,
  features: PropTypes.arrayOf(
    PropTypes.shape({
      title: PropTypes.string.isRequired,
      description: PropTypes.string.isRequired,
      icon: PropTypes.any,
      status: PropTypes.string
    })
  ),
  actionLabel: PropTypes.string,
  onAction: PropTypes.func
};

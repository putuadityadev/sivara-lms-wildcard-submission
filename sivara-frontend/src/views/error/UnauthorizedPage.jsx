import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Avatar from '@mui/material/Avatar';

// assets & icons
import { IconShieldLock, IconArrowLeft, IconLogout, IconAlertCircle } from '@tabler/icons-react';
import useAuth from 'hooks/useAuth';
import useConfig from 'hooks/useConfig';
import Logo from 'ui-component/Logo';

// ==============================|| SIVARA LMS — 403 UNAUTHORIZED / ACCESS DENIED ||============================== //

export default function UnauthorizedPage({ allowedRoles = [] }) {
  const theme = useTheme();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const {
    state: { borderRadius }
  } = useConfig();

  const roleLabels = {
    admin: 'Administrator Sistem',
    principal: 'Kepala Sekolah',
    teacher: 'Guru / Pendidik',
    student: 'Siswa / Murid'
  };

  const allowedText = allowedRoles
    .map((r) => roleLabels[r.toLowerCase()] || r)
    .join(', ');

  const currentRoleLabel = user?.roleLabel || roleLabels[user?.role] || 'Pengguna';
  const targetHome = user?.homePath || (user?.role ? `/${user.role}/dashboard` : '/login');

  const handleReturnHome = () => {
    navigate(targetHome, { replace: true });
  };

  const handleLogout = async () => {
    if (logout) {
      await logout();
    } else {
      navigate('/login');
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        width: '100%',
        bgcolor: '#f8fafc',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        p: { xs: 2, sm: 3, md: 4 }
      }}
    >
      {/* Brand Header */}
      <Box sx={{ mb: 3 }}>
        <Logo />
      </Box>

      {/* Main 403 Card */}
      <Card
        elevation={0}
        sx={{
          maxWidth: 540,
          width: '100%',
          p: { xs: 3, sm: 4.5 },
          borderRadius: `${borderRadius * 1.5}px`,
          border: `1px solid ${theme.palette.grey[200]}`,
          bgcolor: 'background.paper',
          boxShadow: '0 12px 36px rgba(0, 0, 0, 0.06)',
          textAlign: 'center'
        }}
      >
        <Stack spacing={3} alignItems="center">
          {/* Lock / Security Shield Icon */}
          <Avatar
            sx={{
              width: 80,
              height: 80,
              bgcolor: '#fee2e2',
              color: '#ef4444',
              borderRadius: '24px',
              boxShadow: '0 8px 24px rgba(239, 68, 68, 0.18)'
            }}
          >
            <IconShieldLock size="44px" stroke={1.75} />
          </Avatar>

          {/* Error Tag & HTTP Code */}
          <Stack direction="row" spacing={1} alignItems="center">
            <Chip
              label="HTTP 403 FORBIDDEN"
              size="small"
              sx={{
                bgcolor: '#fee2e2',
                color: '#dc2626',
                fontWeight: 700,
                fontSize: '0.72rem',
                letterSpacing: '0.05em'
              }}
            />
            <Chip
              icon={<IconAlertCircle size="14px" />}
              label="Akses Dibatasi"
              size="small"
              color="error"
              variant="outlined"
              sx={{ fontWeight: 600, fontSize: '0.72rem' }}
            />
          </Stack>

          {/* Heading */}
          <Box>
            <Typography
              variant="h2"
              sx={{
                fontWeight: 800,
                fontSize: { xs: '1.5rem', sm: '1.85rem' },
                color: 'grey.900',
                mb: 1
              }}
            >
              Akses Ditolak
            </Typography>
            <Typography
              variant="body1"
              sx={{
                color: 'text.secondary',
                fontSize: '0.95rem',
                lineHeight: 1.6
              }}
            >
              Anda tidak memiliki izin (otorisasi) untuk mengakses halaman atau fitur ini.
            </Typography>
          </Box>

          {/* Permission Context Box */}
          <Box
            sx={{
              width: '100%',
              p: 2,
              borderRadius: `${borderRadius}px`,
              bgcolor: 'grey.50',
              border: `1px solid ${theme.palette.grey[200]}`,
              textAlign: 'left'
            }}
          >
            <Stack spacing={1}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="caption" sx={{ color: 'grey.600', fontWeight: 500 }}>
                  Peran Akun Anda:
                </Typography>
                <Chip
                  label={currentRoleLabel}
                  size="small"
                  color="primary"
                  sx={{ fontWeight: 600, fontSize: '0.75rem' }}
                />
              </Stack>
              {allowedText && (
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="caption" sx={{ color: 'grey.600', fontWeight: 500 }}>
                    Hanya Dapat Diakses Oleh:
                  </Typography>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: 'error.main' }}>
                    {allowedText}
                  </Typography>
                </Stack>
              )}
            </Stack>
          </Box>

          {/* Action CTAs */}
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ width: '100%' }}>
            <Button
              fullWidth
              variant="contained"
              color="primary"
              size="large"
              onClick={handleReturnHome}
              startIcon={<IconArrowLeft size="18px" />}
              sx={{
                py: 1.25,
                fontWeight: 600,
                borderRadius: `${borderRadius}px`,
                boxShadow: '0 4px 14px rgba(103, 58, 183, 0.25)'
              }}
            >
              Kembali ke Beranda Saya
            </Button>
            <Button
              fullWidth
              variant="outlined"
              color="inherit"
              size="large"
              onClick={handleLogout}
              startIcon={<IconLogout size="18px" />}
              sx={{
                py: 1.25,
                fontWeight: 600,
                borderRadius: `${borderRadius}px`,
                borderColor: theme.palette.grey[300],
                color: 'grey.700',
                '&:hover': {
                  borderColor: theme.palette.grey[400],
                  bgcolor: 'grey.100'
                }
              }}
            >
              Ganti Akun
            </Button>
          </Stack>
        </Stack>
      </Card>

      {/* Footer Info */}
      <Typography variant="caption" sx={{ mt: 3, color: 'grey.500', fontSize: '0.75rem' }}>
        Sistem Manajemen Pembelajaran Sivara LMS • Keamanan Akses Terpadu (RBAC)
      </Typography>
    </Box>
  );
}

UnauthorizedPage.propTypes = {
  allowedRoles: PropTypes.arrayOf(PropTypes.string)
};

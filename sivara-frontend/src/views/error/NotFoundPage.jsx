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
import { IconCompassOff, IconArrowLeft } from '@tabler/icons-react';
import useAuth from 'hooks/useAuth';
import useConfig from 'hooks/useConfig';
import Logo from 'ui-component/Logo';

// ==============================|| SIVARA LMS — 404 NOT FOUND ||============================== //

export default function NotFoundPage() {
  const theme = useTheme();
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    state: { borderRadius }
  } = useConfig();

  const targetHome = user?.homePath || (user?.role ? `/${user.role}/dashboard` : '/login');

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

      {/* Main 404 Card */}
      <Card
        elevation={0}
        sx={{
          maxWidth: 520,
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
          <Avatar
            sx={{
              width: 80,
              height: 80,
              bgcolor: '#e0e7ff',
              color: '#4f46e5',
              borderRadius: '24px',
              boxShadow: '0 8px 24px rgba(79, 70, 229, 0.18)'
            }}
          >
            <IconCompassOff size="44px" stroke={1.75} />
          </Avatar>

          <Chip
            label="HTTP 404 NOT FOUND"
            size="small"
            sx={{
              bgcolor: '#e0e7ff',
              color: '#4338ca',
              fontWeight: 700,
              fontSize: '0.72rem',
              letterSpacing: '0.05em'
            }}
          />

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
              Halaman Tidak Ditemukan
            </Typography>
            <Typography
              variant="body1"
              sx={{
                color: 'text.secondary',
                fontSize: '0.95rem',
                lineHeight: 1.6
              }}
            >
              Halaman atau tautan yang Anda cari tidak tersedia, telah dipindahkan, atau alamat URL salah.
            </Typography>
          </Box>

          <Button
            variant="contained"
            color="primary"
            size="large"
            onClick={() => navigate(targetHome, { replace: true })}
            startIcon={<IconArrowLeft size="18px" />}
            sx={{
              px: 4,
              py: 1.25,
              fontWeight: 600,
              borderRadius: `${borderRadius}px`,
              boxShadow: '0 4px 14px rgba(103, 58, 183, 0.25)'
            }}
          >
            Kembali ke Beranda
          </Button>
        </Stack>
      </Card>
    </Box>
  );
}

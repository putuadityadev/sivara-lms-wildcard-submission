import { Link, Navigate } from 'react-router-dom';

// material-ui
import useMediaQuery from '@mui/material/useMediaQuery';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Avatar from '@mui/material/Avatar';

// project imports
import AuthWrapper1 from './AuthWrapper1';
import AuthCardWrapper from './AuthCardWrapper';
import Logo from 'ui-component/Logo';
import AuthFooter from 'ui-component/cards/AuthFooter';
import AuthLogin from './AuthLogin';
import useAuth from 'hooks/useAuth';
import Loader from 'ui-component/Loader';

// assets
import { IconSchool } from '@tabler/icons-react';

// ================================|| SIVARA LMS — LOGIN PAGE ||================================ //

export default function Login() {
  const downMD = useMediaQuery((theme) => theme.breakpoints.down('md'));
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return <Loader />;
  }

  if (isAuthenticated && user) {
    return <Navigate to={user.homePath || `/${user.role}/dashboard`} replace />;
  }

  return (
    <AuthWrapper1>
      <Stack sx={{ justifyContent: 'space-between', minHeight: '100vh', width: '100%' }}>
        {/* Main Centered Login Box */}
        <Stack sx={{ justifyContent: 'center', alignItems: 'center', flex: 1, py: { xs: 3, sm: 5 } }}>
          <Box sx={{ width: '100%', maxWidth: { xs: '92%', sm: '460px' } }}>
            <AuthCardWrapper>
              <Stack sx={{ alignItems: 'center', gap: 2.5 }}>
                {/* 1. Dual Logo Section: Sivara Logo on Left & School Logo on Right */}
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="center"
                  sx={{
                    p: 0.75,
                    px: 1.5,
                    borderRadius: '12px',
                    bgcolor: 'grey.50',
                    border: '1px solid',
                    borderColor: 'grey.200',
                    width: 'fit-content'
                  }}
                >
                  {/* Left: Sivara LMS Logo */}
                  <Link to="/" aria-label="logo" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center' }}>
                    <Logo />
                  </Link>

                  {/* Divider */}
                  <Divider
                    orientation="vertical"
                    flexItem
                    sx={{ height: 26, mx: 1.5, borderColor: 'grey.300', alignSelf: 'center' }}
                  />

                  {/* Right: School Partner Logo Placeholder */}
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Avatar
                      variant="rounded"
                      sx={{
                        width: 30,
                        height: 30,
                        bgcolor: '#ffefe8',
                        color: '#ff6b35',
                        border: '1px solid #ffd8c7',
                        borderRadius: '7px'
                      }}
                    >
                      <IconSchool size="18px" />
                    </Avatar>
                    <Box sx={{ textAlign: 'left' }}>
                      <Typography
                        variant="subtitle2"
                        sx={{ fontWeight: 700, color: 'grey.900', lineHeight: 1.1, fontSize: '0.75rem' }}
                      >
                        SMP Negeri 1
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'grey.500', fontSize: '0.675rem', display: 'block' }}>
                        Nusantara
                      </Typography>
                    </Box>
                  </Stack>
                </Stack>

                {/* 2. Greeting & Subtitle */}
                <Stack sx={{ alignItems: 'center', textAlign: 'center', gap: 0.5, mb: 0.5 }}>
                  <Typography variant={downMD ? 'h3' : 'h2'} sx={{ fontWeight: 700, color: 'grey.900' }}>
                    Selamat Datang Kembali
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'grey.500', fontSize: '0.875rem' }}>
                    Masuk ke akun Anda untuk mengelola pembelajaran dan evaluasi siswa.
                  </Typography>
                </Stack>

                {/* 3. Form Body */}
                <Box sx={{ width: '100%' }}>
                  <AuthLogin />
                </Box>

                <Divider sx={{ width: '100%', my: 0.5 }} />

                {/* 4. Simple Footer Note */}
                <Typography variant="caption" sx={{ color: 'grey.500', textAlign: 'center', fontWeight: 500 }}>
                  Sivara LMS
                </Typography>
              </Stack>
            </AuthCardWrapper>
          </Box>
        </Stack>

        {/* Outer Page Footer */}
        <Box sx={{ px: 3, pb: 3 }}>
          <AuthFooter />
        </Box>
      </Stack>
    </AuthWrapper1>
  );
}

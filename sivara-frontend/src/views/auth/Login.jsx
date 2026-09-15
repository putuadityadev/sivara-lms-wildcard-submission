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
import { useSchoolProfile } from 'contexts/SchoolContext';
import Loader from 'ui-component/Loader';

// assets
import { IconSchool } from '@tabler/icons-react';

// ================================|| SIVARA LMS — LOGIN PAGE ||================================ //

export default function Login() {
  const downMD = useMediaQuery((theme) => theme.breakpoints.down('md'));
  const { isAuthenticated, isLoading, user } = useAuth();
  const { schoolProfile } = useSchoolProfile();

  if (isLoading) {
    return <Loader />;
  }

  if (isAuthenticated && user) {
    return <Navigate to={user.homePath || `/${user.role}/dashboard`} replace />;
  }

  const schoolName = schoolProfile?.schoolName || 'SMP Negeri 6 Denpasar';

  return (
    <AuthWrapper1>
      <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', justifyContent: 'space-between' }}>
        {/* Main Centered Login Box */}
        <Stack sx={{ justifyContent: 'center', alignItems: 'center', flex: 1, py: { xs: 3, sm: 5 } }}>
          <Box sx={{ width: '100%', maxWidth: { xs: '92%', sm: '460px' } }}>
            <AuthCardWrapper>
              <Stack sx={{ alignItems: 'center', gap: 2.5 }}>
                {/* 1. Prominent School Emblem & Branding */}
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                  {schoolProfile?.logoUrl ? (
                    <Avatar
                      src={schoolProfile.logoUrl}
                      alt={schoolName}
                      variant="rounded"
                      sx={{
                        width: 64,
                        height: 64,
                        p: 0.5,
                        bgcolor: 'background.paper',
                        border: '2px solid',
                        borderColor: 'primary.light',
                        borderRadius: '16px',
                        boxShadow: '0 8px 24px rgba(103, 58, 183, 0.16)',
                        '& img': {
                          objectFit: 'contain'
                        }
                      }}
                    />
                  ) : (
                    <Avatar
                      variant="rounded"
                      sx={{
                        width: 64,
                        height: 64,
                        bgcolor: 'primary.main',
                        color: 'white',
                        borderRadius: '16px',
                        boxShadow: '0 8px 24px rgba(103, 58, 183, 0.25)'
                      }}
                    >
                      <IconSchool size="34px" />
                    </Avatar>
                  )}

                  <Typography
                    variant="h3"
                    sx={{
                      fontWeight: 800,
                      color: 'grey.900',
                      fontSize: { xs: '1.2rem', sm: '1.35rem' },
                      textAlign: 'center',
                      mt: 2,
                      mb: 0.75,
                      letterSpacing: '-0.01em',
                      lineHeight: 1.25
                    }}
                  >
                    {schoolName}
                  </Typography>

                  <Typography
                    variant="caption"
                    sx={{
                      color: 'primary.main',
                      fontWeight: 700,
                      fontSize: '0.7rem',
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                      bgcolor: 'primary.light',
                      px: 1.75,
                      py: 0.4,
                      borderRadius: '20px',
                      display: 'inline-block'
                    }}
                  >
                    Portal Sivara LMS
                  </Typography>
                </Box>

                {/* 2. Greeting & Subtitle */}
                <Stack sx={{ alignItems: 'center', textAlign: 'center', gap: 0.5, mb: 0.5 }}>
                  <Typography variant={downMD ? 'h4' : 'h3'} sx={{ fontWeight: 700, color: 'grey.900' }}>
                    Selamat Datang Kembali
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'grey.500', fontSize: '0.85rem' }}>
                    Masuk ke akun Anda untuk mengakses kegiatan KBM dan administrasi sekolah.
                  </Typography>
                </Stack>

                {/* 3. Form Body */}
                <Box sx={{ width: '100%' }}>
                  <AuthLogin />
                </Box>

                <Divider sx={{ width: '100%', my: 0.5 }} />

                {/* 4. Simple Footer Note */}
                <Typography variant="caption" sx={{ color: 'grey.500', textAlign: 'center', fontWeight: 500 }}>
                  Platform Sivara LMS • Terintegrasi Pembelajaran Digital
                </Typography>
              </Stack>
            </AuthCardWrapper>
          </Box>
        </Stack>

        {/* Outer Page Footer */}
        <Box sx={{ px: 3, pb: 3 }}>
          <AuthFooter />
        </Box>
      </Box>
    </AuthWrapper1>
  );
}

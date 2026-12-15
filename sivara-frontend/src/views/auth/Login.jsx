import { Navigate } from 'react-router-dom';

// material-ui
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Avatar from '@mui/material/Avatar';
import Tooltip from '@mui/material/Tooltip';

// project imports
import AuthLogin from './AuthLogin';
import useAuth from 'hooks/useAuth';
import { useSchoolProfile } from 'contexts/SchoolContext';
import Loader from 'ui-component/Loader';

// assets
import schoolBg from '../../assets/images/school_bg.jpg';
import sivaraLogo from '../../assets/images/sivara_logo.png';
import { IconSchool } from '@tabler/icons-react';

// ================================|| SIVARA LMS — MINIMALIST SPLIT LOGIN PAGE ||================================ //

export default function Login() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const { schoolProfile } = useSchoolProfile();

  if (isLoading) {
    return <Loader />;
  }

  if (isAuthenticated && user) {
    return <Navigate to={user.homePath || `/${user.role}/dashboard`} replace />;
  }

  const schoolName = schoolProfile?.schoolName || 'SIVARA LMS';
  const activeBg = schoolProfile?.backgroundUrl || schoolBg;

  return (
    <Box
      sx={{
        minHeight: '100vh',
        width: '100vw',
        display: 'flex',
        bgcolor: '#FFFFFF',
        overflow: 'hidden'
      }}
    >
      {/* ================= LEFT COLUMN: MINIMALIST LOGIN FORM ================= */}
      <Box
        sx={{
          width: { xs: '100%', md: '50%', lg: '44%', xl: '40%' },
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          p: { xs: 3, sm: 5, md: 6, lg: 7 },
          flexShrink: 0,
          bgcolor: '#FFFFFF'
        }}
      >
        <Box
          sx={{
            width: '100%',
            maxWidth: '380px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minHeight: { xs: 'auto', md: 'calc(100vh - 96px)' },
            py: { xs: 2, md: 0 }
          }}
        >
          {/* 1. Co-Branded Header: School Logo | Sivara Logo & Brand */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: { xs: 4, md: 0 } }}>
            {/* School Logo */}
            <Tooltip title={schoolName} arrow placement="bottom-start">
              {schoolProfile?.logoUrl ? (
                <Avatar
                  src={schoolProfile.logoUrl}
                  alt={schoolName}
                  sx={{
                    width: 38,
                    height: 38,
                    p: 0.25,
                    bgcolor: '#FFFFFF',
                    border: '1px solid',
                    borderColor: 'grey.200',
                    borderRadius: '10px',
                    boxShadow: 'none',
                    cursor: 'default',
                    '& img': { objectFit: 'contain' }
                  }}
                />
              ) : (
                <Avatar
                  sx={{
                    width: 38,
                    height: 38,
                    bgcolor: 'primary.main',
                    color: '#FFFFFF',
                    borderRadius: '10px',
                    boxShadow: 'none',
                    cursor: 'default'
                  }}
                >
                  <IconSchool size="22px" />
                </Avatar>
              )}
            </Tooltip>

            {/* Thin Elegant Vertical Separator Line */}
            <Box
              sx={{
                width: '1px',
                height: 26,
                bgcolor: 'grey.300',
                mx: 0.25
              }}
            />

            {/* Sivara Brand: Logo + Name */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
              <Box
                component="img"
                src={sivaraLogo}
                alt="Sivara LMS"
                sx={{
                  width: 38,
                  height: 38,
                  borderRadius: '10px',
                  objectFit: 'contain',
                  boxShadow: '0 2px 8px rgba(103, 58, 183, 0.15)'
                }}
              />
              <Box>
                <Typography
                  variant="subtitle1"
                  sx={{
                    fontWeight: 700,
                    color: 'grey.900',
                    fontSize: '1rem',
                    lineHeight: 1.2,
                    letterSpacing: '-0.01em'
                  }}
                >
                  Sivara LMS
                </Typography>
                {schoolName && (
                  <Typography
                    variant="caption"
                    sx={{
                      color: 'grey.500',
                      fontSize: '0.75rem',
                      fontWeight: 400,
                      display: 'block',
                      lineHeight: 1.1
                    }}
                  >
                    {schoolName}
                  </Typography>
                )}
              </Box>
            </Box>
          </Box>

          {/* 2. Form Area (Aligns seamlessly with Header & Footer) */}
          <Box sx={{ my: { xs: 2, md: 'auto' }, py: { xs: 2, md: 4 } }}>
            <Typography
              variant="h1"
              sx={{
                fontSize: { xs: '1.5rem', sm: '1.75rem' },
                fontWeight: 600,
                color: 'grey.900',
                letterSpacing: '-0.02em',
                lineHeight: 1.25,
                mb: 0.75
              }}
            >
              Masuk ke Akun
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: 'grey.500',
                fontSize: '0.875rem',
                fontWeight: 400,
                mb: 3.5,
                lineHeight: 1.5
              }}
            >
              Silakan masukkan kredensial akun Anda untuk melanjutkan.
            </Typography>

            <AuthLogin />
          </Box>

          {/* 3. Subtle Footer Note (Aligns seamlessly with Header & Form) */}
          <Box sx={{ mt: { xs: 4, md: 0 } }}>
            <Typography
              variant="caption"
              sx={{
                color: 'grey.400',
                fontSize: '0.75rem',
                fontWeight: 400,
                display: 'block'
              }}
            >
              © {new Date().getFullYear()} Sivara LMS • Satuan Pendidikan Terpadu
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* ================= RIGHT COLUMN: SCENIC SCHOOL PHOTO ================= */}
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          flex: 1,
          p: { md: 2, lg: 2.5 },
          height: '100vh',
          overflow: 'hidden'
        }}
      >
        <Box
          sx={{
            width: '100%',
            height: '100%',
            borderRadius: '20px',
            overflow: 'hidden',
            position: 'relative',
            bgcolor: 'grey.100'
          }}
        >
          <Box
            component="img"
            src={activeBg}
            alt={schoolName}
            sx={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block'
            }}
          />

          {/* Minimal Photograph Caption Badge */}
          <Box
            sx={{
              position: 'absolute',
              bottom: 24,
              left: 24,
              px: 2,
              py: 1,
              bgcolor: 'rgba(15, 23, 42, 0.6)',
              backdropFilter: 'blur(10px)',
              borderRadius: '10px',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              color: '#FFFFFF'
            }}
          >
            <Typography
              variant="caption"
              sx={{
                color: 'rgba(255, 255, 255, 0.95)',
                fontWeight: 500,
                fontSize: '0.75rem',
                display: 'flex',
                alignItems: 'center',
                gap: 0.75
              }}
            >
              <IconSchool size="14px" />
              {schoolName}
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

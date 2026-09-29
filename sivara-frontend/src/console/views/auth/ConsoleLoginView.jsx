import { useState } from "react";
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  TextField,
  Button,
  Alert,
  InputAdornment,
  IconButton,
  CircularProgress,
  Avatar,
  Chip,
  useTheme,
} from '@mui/material';
import {
  IconLock,
  IconMail,
  IconEye,
  IconEyeOff,
  IconShieldCheck,
  IconServer,
} from '@tabler/icons-react';
import { useConsoleAuth } from '../../contexts/ConsoleAuthContext';
import schoolBg from '../../../assets/images/school_bg.jpg';

export default function ConsoleLoginView() {
  const { login } = useConsoleAuth();
  const navigate = useNavigate();
  const theme = useTheme();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setErrorMessage('Email dan password wajib diisi.');
      return;
    }

    setErrorMessage('');
    setIsSubmitting(true);

    try {
      await login(email.trim(), password);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setErrorMessage(
        err?.message || 'Login gagal. Periksa kembali email dan kata sandi Super Admin Anda.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        width: '100vw',
        display: 'flex',
        bgcolor: '#FFFFFF',
        overflow: 'hidden',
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
          bgcolor: '#FFFFFF',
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
            py: { xs: 2, md: 0 },
          }}
        >
          {/* 1. Brand Header */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: { xs: 4, md: 0 } }}>
            <Avatar
              variant="rounded"
              sx={{
                width: 40,
                height: 40,
                bgcolor: 'primary.light',
                color: 'primary.main',
                borderRadius: '10px',
                border: '1px solid',
                borderColor: 'grey.200',
              }}
            >
              <IconServer size={22} />
            </Avatar>
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                <Typography
                  variant="subtitle1"
                  sx={{
                    fontWeight: 600,
                    color: 'grey.900',
                    fontSize: '0.95rem',
                    lineHeight: 1.2,
                  }}
                >
                  Sivara Console
                </Typography>
                <Chip
                  label="Control Plane"
                  size="small"
                  sx={{
                    bgcolor: 'secondary.light',
                    color: 'secondary.dark',
                    fontWeight: 600,
                    fontSize: '0.675rem',
                    height: 20,
                    px: 0.5,
                  }}
                />
              </Box>
              <Typography
                variant="caption"
                sx={{
                  color: 'grey.500',
                  fontSize: '0.75rem',
                  fontWeight: 400,
                }}
              >
                Platform Super Admin & Multi-Tenant
              </Typography>
            </Box>
          </Box>

          {/* 2. Form Area */}
          <Box sx={{ my: { xs: 2, md: 'auto' }, py: { xs: 2, md: 4 } }}>
            <Typography
              variant="h1"
              sx={{
                fontSize: { xs: '1.5rem', sm: '1.75rem' },
                fontWeight: 600,
                color: 'grey.900',
                letterSpacing: '-0.02em',
                lineHeight: 1.25,
                mb: 0.75,
              }}
            >
              Masuk ke Console
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: 'grey.500',
                fontSize: '0.875rem',
                fontWeight: 400,
                mb: 3.5,
                lineHeight: 1.5,
              }}
            >
              Masukkan kredensial pemilik sistem untuk mengelola seluruh tenant.
            </Typography>

            {errorMessage && (
              <Alert severity="error" sx={{ mb: 2.5, borderRadius: '8px' }}>
                {errorMessage}
              </Alert>
            )}

            <Box component="form" onSubmit={handleSubmit} noValidate>
              <Box sx={{ mb: 2.5 }}>
                <TextField
                  fullWidth
                  id="console-email"
                  label="Email Super Admin"
                  type="email"
                  placeholder="admin@sivara.id"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isSubmitting}
                  autoComplete="email"
                  autoFocus
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <IconMail size={18} color={theme.palette.grey[500]} />
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '8px',
                    },
                  }}
                />
              </Box>

              <Box sx={{ mb: 3 }}>
                <TextField
                  fullWidth
                  id="console-password"
                  label="Kata Sandi"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isSubmitting}
                  autoComplete="current-password"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <IconLock size={18} color={theme.palette.grey[500]} />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          size="small"
                          onClick={() => setShowPassword(!showPassword)}
                          edge="end"
                          sx={{ color: 'grey.500' }}
                        >
                          {showPassword ? <IconEyeOff size={18} /> : <IconEye size={18} />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '8px',
                    },
                  }}
                />
              </Box>

              <Button
                type="submit"
                fullWidth
                variant="contained"
                color="secondary"
                disabled={isSubmitting}
                startIcon={
                  isSubmitting ? (
                    <CircularProgress size={16} color="inherit" />
                  ) : (
                    <IconShieldCheck size={18} />
                  )
                }
                sx={{
                  py: 1.25,
                  minHeight: '44px',
                  borderRadius: '8px',
                  fontWeight: 600,
                  fontSize: '0.875rem',
                  textTransform: 'none',
                  boxShadow: 'none',
                }}
              >
                {isSubmitting ? 'Memverifikasi...' : 'Masuk ke Console'}
              </Button>
            </Box>
          </Box>

          {/* 3. Footer Note */}
          <Box sx={{ mt: { xs: 4, md: 0 } }}>
            <Typography
              variant="caption"
              sx={{
                color: 'grey.400',
                fontSize: '0.75rem',
                fontWeight: 400,
                display: 'block',
              }}
            >
              © {new Date().getFullYear()} Sivara LMS • Platform Control Plane
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* ================= RIGHT COLUMN: SCENIC VISUAL ================= */}
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          flex: 1,
          p: { md: 2, lg: 2.5 },
          height: '100vh',
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            width: '100%',
            height: '100%',
            borderRadius: '20px',
            overflow: 'hidden',
            position: 'relative',
            bgcolor: 'grey.100',
          }}
        >
          <Box
            component="img"
            src={schoolBg}
            alt="Sivara Infrastructure"
            sx={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
            }}
          />

          {/* Caption Badge */}
          <Box
            sx={{
              position: 'absolute',
              bottom: 24,
              left: 24,
              px: 2,
              py: 1,
              bgcolor: 'rgba(15, 23, 42, 0.65)',
              backdropFilter: 'blur(10px)',
              borderRadius: '10px',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              color: '#FFFFFF',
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
                gap: 0.75,
              }}
            >
              <IconServer size="14px" />
              Sivara Multi-Tenant Engine • Platform Control Plane
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

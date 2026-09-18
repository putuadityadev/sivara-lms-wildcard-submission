import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';

// material-ui
import { useTheme } from '@mui/material/styles';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';

// project imports
import AnimateButton from 'ui-component/extended/AnimateButton';
import useAuth from 'hooks/useAuth';

// assets
import {
  IconMail,
  IconLock,
  IconEye,
  IconEyeOff,
  IconLogin
} from '@tabler/icons-react';

// ===============================|| SIVARA LMS — LOGIN FORM ||=============================== //

export default function AuthLogin() {
  const theme = useTheme();
  const navigate = useNavigate();
  const { login, isAuthenticated, user, isLoading, sessionExpiredMessage, clearSessionExpiredMessage } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [alertMsg, setAlertMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Show session expired message if redirected from expired session
  useEffect(() => {
    if (sessionExpiredMessage) {
      setAlertMsg(sessionExpiredMessage);
      clearSessionExpiredMessage();
    }
  }, [sessionExpiredMessage, clearSessionExpiredMessage]);

  // Guest Guard: If already authenticated, redirect to role home
  useEffect(() => {
    if (!isLoading && isAuthenticated && user) {
      navigate(user.homePath || `/${user.role}/dashboard`, { replace: true });
    }
  }, [isAuthenticated, user, isLoading, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!email.trim()) {
      newErrors.email = 'Email atau NIP/NIS akun wajib diisi.';
    }
    if (!password) {
      newErrors.password = 'Kata sandi wajib diisi.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSubmitting(true);
    setAlertMsg('');
    try {
      const loggedUser = await login(email.trim(), password);
      navigate(loggedUser.homePath || `/${loggedUser.role}/dashboard`, { replace: true });
    } catch (err) {
      setAlertMsg(err.message || 'Login gagal. Periksa kembali email dan kata sandi Anda.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit}>
      {alertMsg && (
        <Alert
          severity="error"
          onClose={() => setAlertMsg('')}
          sx={{
            mb: 2.5,
            fontSize: '0.8125rem',
            borderRadius: '8px',
            boxShadow: 'none',
            '& .MuiAlert-icon': { fontSize: '18px' }
          }}
        >
          {alertMsg}
        </Alert>
      )}

      {/* Input: Email / Identifier */}
      <Box sx={{ mb: 2 }}>
        <Typography
          component="label"
          htmlFor="auth-login-identifier"
          sx={{
            display: 'block',
            fontSize: '0.8125rem',
            fontWeight: 500,
            color: 'grey.800',
            mb: 0.75
          }}
        >
          Email atau ID Akun
        </Typography>
        <TextField
          id="auth-login-identifier"
          placeholder="nama@sekolah.sch.id / NIP / NIS"
          fullWidth
          size="small"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errors.email) setErrors({ ...errors, email: '' });
          }}
          error={Boolean(errors.email)}
          helperText={errors.email}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start" sx={{ mr: 1 }}>
                <IconMail size="17px" color={theme.palette.grey[400]} />
              </InputAdornment>
            )
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: '10px',
              bgcolor: '#FFFFFF',
              border: `1px solid ${theme.palette.grey[200]}`,
              transition: 'border-color 0.15s ease',
              boxShadow: 'none !important',
              '& fieldset': {
                border: 'none'
              },
              '&:hover': {
                borderColor: theme.palette.grey[400]
              },
              '&.Mui-focused': {
                borderColor: theme.palette.primary.main,
                borderWidth: '1.5px'
              },
              '& input': {
                py: 1.25,
                fontSize: '0.875rem'
              },
              '& input:-webkit-autofill': {
                WebkitBoxShadow: '0 0 0 1000px #ffffff inset !important',
                WebkitTextFillColor: '#121926 !important',
                caretColor: '#121926 !important'
              }
            }
          }}
        />
      </Box>

      {/* Input: Password */}
      <Box sx={{ mb: 2 }}>
        <Typography
          component="label"
          htmlFor="auth-login-password"
          sx={{
            display: 'block',
            fontSize: '0.8125rem',
            fontWeight: 500,
            color: 'grey.800',
            mb: 0.75
          }}
        >
          Kata Sandi
        </Typography>
        <TextField
          id="auth-login-password"
          type={showPassword ? 'text' : 'password'}
          placeholder="Masukkan kata sandi"
          fullWidth
          size="small"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (errors.password) setErrors({ ...errors, password: '' });
          }}
          error={Boolean(errors.password)}
          helperText={errors.password}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start" sx={{ mr: 1 }}>
                <IconLock size="17px" color={theme.palette.grey[400]} />
              </InputAdornment>
            ),
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  size="small"
                  onClick={() => setShowPassword(!showPassword)}
                  edge="end"
                  aria-label="toggle password visibility"
                  sx={{ color: 'grey.400' }}
                >
                  {showPassword ? <IconEyeOff size="17px" /> : <IconEye size="17px" />}
                </IconButton>
              </InputAdornment>
            )
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: '10px',
              bgcolor: '#FFFFFF',
              border: `1px solid ${theme.palette.grey[200]}`,
              transition: 'border-color 0.15s ease',
              boxShadow: 'none !important',
              '& fieldset': {
                border: 'none'
              },
              '&:hover': {
                borderColor: theme.palette.grey[400]
              },
              '&.Mui-focused': {
                borderColor: theme.palette.primary.main,
                borderWidth: '1.5px'
              },
              '& input': {
                py: 1.25,
                fontSize: '0.875rem'
              },
              '& input:-webkit-autofill': {
                WebkitBoxShadow: '0 0 0 1000px #ffffff inset !important',
                WebkitTextFillColor: '#121926 !important',
                caretColor: '#121926 !important'
              }
            }
          }}
        />
      </Box>

      {/* Remember me & Forgot Password */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <FormControlLabel
          sx={{ ml: -0.5 }}
          control={
            <Checkbox
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              name="rememberMe"
              size="small"
              sx={{
                p: 0.5,
                mr: 0.75,
                color: 'grey.300',
                '&.Mui-checked': { color: 'primary.main' }
              }}
            />
          }
          label={
            <Typography variant="body2" sx={{ color: 'grey.600', fontSize: '0.8125rem', fontWeight: 400 }}>
              Ingat saya
            </Typography>
          }
        />
        <Typography
          component="button"
          type="button"
          onClick={(e) => {
            e.preventDefault();
            setAlertMsg('Silakan hubungi administrator sekolah untuk mengatur ulang kata sandi.');
          }}
          sx={{
            border: 'none',
            bgcolor: 'transparent',
            p: 0,
            cursor: 'pointer',
            color: 'primary.main',
            fontWeight: 500,
            fontSize: '0.8125rem',
            textDecoration: 'none',
            '&:hover': { textDecoration: 'underline' }
          }}
        >
          Lupa kata sandi?
        </Typography>
      </Stack>

      {/* Submit Button */}
      <Button
        fullWidth
        type="submit"
        variant="contained"
        color="primary"
        disabled={submitting}
        startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : <IconLogin size="18px" />}
        sx={{
          borderRadius: '10px',
          minHeight: '44px',
          py: 1.25,
          fontSize: '0.875rem',
          fontWeight: 500,
          textTransform: 'none',
          boxShadow: 'none !important',
          '&:hover': {
            boxShadow: 'none !important',
            bgcolor: 'primary.dark'
          }
        }}
      >
        {submitting ? 'Memproses Masuk...' : 'Masuk ke Akun'}
      </Button>
    </Box>
  );
}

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
        <Alert severity="error" sx={{ mb: 2, fontSize: '0.85rem' }} onClose={() => setAlertMsg('')}>
          {alertMsg}
        </Alert>
      )}

      {/* Input: Email / Identifier */}
      <Box sx={{ mb: 2 }}>
        <TextField
          label="Email / NIP / NIS Akun"
          placeholder="nama@sekolah.sch.id / NIP / NIS"
          fullWidth
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errors.email) setErrors({ ...errors, email: '' });
          }}
          error={Boolean(errors.email)}
          helperText={errors.email}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <IconMail size="18px" color={theme.palette.grey[500]} />
              </InputAdornment>
            )
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              bgcolor: 'background.paper',
              '& input:-webkit-autofill': {
                WebkitBoxShadow: '0 0 0 1000px #ffffff inset !important',
                WebkitTextFillColor: '#121926 !important',
                caretColor: '#121926 !important',
                borderRadius: 'inherit'
              }
            }
          }}
        />
      </Box>

      {/* Input: Password */}
      <Box sx={{ mb: 2 }}>
        <TextField
          label="Kata Sandi"
          type={showPassword ? 'text' : 'password'}
          placeholder="Masukkan kata sandi akun"
          fullWidth
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (errors.password) setErrors({ ...errors, password: '' });
          }}
          error={Boolean(errors.password)}
          helperText={errors.password}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <IconLock size="18px" color={theme.palette.grey[500]} />
              </InputAdornment>
            ),
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  size="small"
                  onClick={() => setShowPassword(!showPassword)}
                  edge="end"
                  aria-label="toggle password visibility"
                >
                  {showPassword ? <IconEyeOff size="18px" /> : <IconEye size="18px" />}
                </IconButton>
              </InputAdornment>
            )
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              bgcolor: 'background.paper',
              '& input:-webkit-autofill': {
                WebkitBoxShadow: '0 0 0 1000px #ffffff inset !important',
                WebkitTextFillColor: '#121926 !important',
                caretColor: '#121926 !important',
                borderRadius: 'inherit'
              }
            }
          }}
        />
      </Box>

      {/* Remember me & Forgot Password */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2.5 }}>
        <FormControlLabel
          control={
            <Checkbox
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              name="rememberMe"
              color="primary"
              size="small"
            />
          }
          label={
            <Typography variant="body2" sx={{ color: 'grey.700', fontSize: '0.85rem' }}>
              Ingat saya
            </Typography>
          }
        />
        <Typography
          component={Link}
          to="#!"
          onClick={(e) => {
            e.preventDefault();
            setAlertMsg('Silakan hubungi staf kurikulum/admin sekolah untuk mereset kata sandi.');
          }}
          variant="subtitle2"
          sx={{
            textDecoration: 'none',
            color: 'primary.main',
            fontWeight: 600,
            fontSize: '0.85rem',
            '&:hover': { textDecoration: 'underline' }
          }}
        >
          Lupa Kata Sandi?
        </Typography>
      </Stack>

      {/* Submit Button */}
      <AnimateButton>
        <Button
          color="primary"
          fullWidth
          size="large"
          type="submit"
          variant="contained"
          disabled={submitting}
          startIcon={submitting ? <CircularProgress size={18} color="inherit" /> : <IconLogin size="19px" />}
          sx={{
            fontWeight: 700,
            py: 1.25,
            fontSize: '0.95rem',
            boxShadow: '0 6px 16px rgba(103, 58, 183, 0.25)'
          }}
        >
          {submitting ? 'Memproses Masuk...' : 'Masuk ke Akun'}
        </Button>
      </AnimateButton>
    </Box>
  );
}

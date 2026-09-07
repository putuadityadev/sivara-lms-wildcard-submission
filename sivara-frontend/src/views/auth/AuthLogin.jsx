import { useState } from 'react';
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
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';

// project imports
import AnimateButton from 'ui-component/extended/AnimateButton';
import useAuth from 'hooks/useAuth';
import { MOCK_ROLES } from 'contexts/mockUsers';

// assets
import {
  IconMail,
  IconLock,
  IconEye,
  IconEyeOff,
  IconLogin,
  IconSchool,
  IconUserCheck,
  IconUser,
  IconSettings,
  IconSparkles
} from '@tabler/icons-react';

// ===============================|| SIVARA LMS — MULTI-ROLE LOGIN FORM ||=============================== //

export default function AuthLogin() {
  const theme = useTheme();
  const navigate = useNavigate();
  const { loginWithRole, login, allMockUsers } = useAuth();

  const isDevMode = import.meta.env.DEV || window.location.hostname === 'localhost';

  const [selectedRole, setSelectedRole] = useState(MOCK_ROLES.TEACHER);
  const [email, setEmail] = useState(allMockUsers[MOCK_ROLES.TEACHER].email);
  const [password, setPassword] = useState('123456');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [alertMsg, setAlertMsg] = useState('');

  // Handle 1-Click Fast Dev Login
  const handleFastDevLogin = (roleKey) => {
    setSelectedRole(roleKey);
    const mockUser = allMockUsers[roleKey];
    if (mockUser) {
      setEmail(mockUser.email);
      setPassword('123456');
      const loggedInUser = loginWithRole(roleKey);
      navigate(loggedInUser.homePath);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!email.trim()) {
      newErrors.email = 'Email atau NIP/NIS wajib diisi.';
    }
    if (!password) {
      newErrors.password = 'Kata sandi wajib diisi.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const user = login(email, password, selectedRole);
    navigate(user.homePath);
  };

  const roleConfigs = [
    {
      key: MOCK_ROLES.TEACHER,
      label: 'Guru / Pendidik',
      icon: IconSchool,
      color: 'primary',
      desc: 'Aditya Pratama, S.Pd.'
    },
    {
      key: MOCK_ROLES.STUDENT,
      label: 'Siswa / Murid',
      icon: IconUser,
      color: 'success',
      desc: 'Budi Santoso (7A)'
    },
    {
      key: MOCK_ROLES.PRINCIPAL,
      label: 'Kepala Sekolah',
      icon: IconUserCheck,
      color: 'warning',
      desc: 'Dr. H. Mulyadi, M.Pd.'
    },
    {
      key: MOCK_ROLES.ADMIN,
      label: 'Administrator',
      icon: IconSettings,
      color: 'secondary',
      desc: 'Super Admin Lembaga'
    }
  ];

  return (
    <Box component="form" onSubmit={handleSubmit}>
      {alertMsg && (
        <Alert severity="info" sx={{ mb: 2, fontSize: '0.8rem', py: 0.5 }} onClose={() => setAlertMsg('')}>
          {alertMsg}
        </Alert>
      )}

      {/* FAST DEV ROLE SELECTOR (FOR LOCALHOST / DEV MODE) */}
      {isDevMode && (
        <Box sx={{ mb: 2.5, p: 1.75, bgcolor: 'grey.50', border: '1px solid', borderColor: 'grey.200', borderRadius: '12px' }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.25 }}>
            <Stack direction="row" spacing={0.75} alignItems="center">
              <IconSparkles size="16px" color={theme.palette.primary.main} />
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'grey.900', fontSize: '0.8rem' }}>
                Mode Dev: 1-Click Fast Login
              </Typography>
            </Stack>
            <Chip
              label="Localhost Active"
              size="small"
              sx={{ bgcolor: 'success.light', color: 'success.dark', fontWeight: 700, fontSize: '0.675rem', height: 20 }}
            />
          </Stack>

          <Stack spacing={1}>
            {roleConfigs.map((r) => {
              const IconComp = r.icon;
              const isSelected = selectedRole === r.key;

              return (
                <Card
                  key={r.key}
                  elevation={0}
                  onClick={() => handleFastDevLogin(r.key)}
                  sx={{
                    p: 1,
                    px: 1.25,
                    cursor: 'pointer',
                    borderRadius: '8px',
                    border: '1.5px solid',
                    borderColor: isSelected ? theme.palette.primary.main : theme.palette.grey[200],
                    bgcolor: isSelected ? 'rgba(103, 58, 183, 0.05)' : 'background.paper',
                    transition: 'all 0.15s ease-in-out',
                    '&:hover': {
                      borderColor: theme.palette.primary.main,
                      bgcolor: 'rgba(103, 58, 183, 0.03)'
                    }
                  }}
                >
                  <Stack direction="row" alignItems="center" justifyContent="space-between">
                    <Stack direction="row" spacing={1.25} alignItems="center">
                      <Box
                        sx={{
                          width: 28,
                          height: 28,
                          borderRadius: '6px',
                          bgcolor: `${r.color}.light`,
                          color: `${r.color}.main`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <IconComp size="16px" />
                      </Box>
                      <Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'grey.900', fontSize: '0.8rem', lineHeight: 1.2 }}>
                          {r.label}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.72rem' }}>
                          {r.desc}
                        </Typography>
                      </Box>
                    </Stack>

                    <Button
                      size="small"
                      variant={isSelected ? 'contained' : 'outlined'}
                      color={r.color === 'warning' ? 'warning' : 'primary'}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleFastDevLogin(r.key);
                      }}
                      sx={{
                        minHeight: 26,
                        py: 0.25,
                        px: 1.25,
                        fontSize: '0.725rem',
                        fontWeight: 700,
                        borderRadius: '6px'
                      }}
                    >
                      Masuk
                    </Button>
                  </Stack>
                </Card>
              );
            })}
          </Stack>
        </Box>
      )}

      {isDevMode && <Divider sx={{ my: 2 }}>atau masuk manual</Divider>}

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
          startIcon={<IconLogin size="19px" />}
          sx={{
            fontWeight: 700,
            py: 1.25,
            fontSize: '0.95rem',
            boxShadow: '0 6px 16px rgba(103, 58, 183, 0.25)'
          }}
        >
          Masuk ke Akun
        </Button>
      </AnimateButton>
    </Box>
  );
}

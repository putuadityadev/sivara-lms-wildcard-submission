// ==============================|| MY PROFILE PAGE (MULTI-ROLE) ||============================== //

import { useState, useEffect } from 'react';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';

// assets & icons
import {
  IconUser,
  IconMail,
  IconId,
  IconLock,
  IconDeviceFloppy,
  IconCamera,
  IconEye,
  IconEyeOff
} from '@tabler/icons-react';

// project imports
import AnimateButton from 'ui-component/extended/AnimateButton';
import useConfig from 'hooks/useConfig';
import useAuth from 'hooks/useAuth';

export default function ProfilePage() {
  const theme = useTheme();
  const { user } = useAuth();
  const {
    state: { borderRadius }
  } = useConfig();

  // Toast State
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });
  const showToast = (message, severity = 'success') => {
    setToast({ open: true, message, severity });
  };

  // Profile Form State synced with active user
  const [formData, setFormData] = useState({
    name: user?.name || 'Pengguna Sivara',
    identifier: user?.identifierValue || '-',
    email: user?.email || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        name: user.name,
        identifier: user.identifierValue || '-',
        email: user.email
      }));
    }
  }, [user]);

  // Password Visibility States
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Errors State
  const [errors, setErrors] = useState({});

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleReset = () => {
    if (user) {
      setFormData({
        name: user.name,
        identifier: user.identifierValue || '-',
        email: user.email,
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    }
    setErrors({});
    showToast('Perubahan dibatalkan.', 'info');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!formData.name.trim()) newErrors.name = 'Nama lengkap wajib diisi.';
    if (!formData.email.trim()) {
      newErrors.email = 'Email wajib diisi.';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Format email tidak valid.';
    }

    if (formData.newPassword || formData.confirmPassword || formData.currentPassword) {
      if (!formData.currentPassword) {
        newErrors.currentPassword = 'Masukkan kata sandi saat ini.';
      }
      if (!formData.newPassword) {
        newErrors.newPassword = 'Kata sandi baru wajib diisi.';
      } else if (formData.newPassword.length < 6) {
        newErrors.newPassword = 'Kata sandi minimal 6 karakter.';
      }
      if (formData.newPassword !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Konfirmasi kata sandi tidak sesuai.';
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setFormData((prev) => ({
      ...prev,
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    }));

    showToast('Profil dan pengaturan akun berhasil disimpan!');
  };

  const initials = user?.name
    ? user.name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((n) => n[0])
        .join('')
        .toUpperCase()
    : 'AP';

  return (
    <Box sx={{ pb: 4 }}>
      {/* 1. Page Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h3" sx={{ fontWeight: 700, color: 'grey.900', fontSize: '1.35rem', mb: 0.5 }}>
          Profil Akun
        </Typography>
        <Typography variant="body2" sx={{ color: 'grey.500' }}>
          Kelola data diri, nomor identitas {user?.identifierLabel || 'NIP/NIS'}, dan keamanan kata sandi akun Anda.
        </Typography>
      </Box>

      {/* 2. Main Two-Column Layout */}
      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          gap: 3,
          alignItems: 'flex-start'
        }}
      >
        {/* Left: Profile Identity Card */}
        <Card
          elevation={0}
          sx={{
            width: { xs: '100%', md: '300px' },
            flexShrink: 0,
            p: 3,
            borderRadius: `${borderRadius}px`,
            border: `1px solid ${theme.palette.grey[200]}`,
            bgcolor: 'background.paper',
            textAlign: 'center'
          }}
        >
          {/* Avatar with Camera Overlay */}
          <Box sx={{ position: 'relative', width: 88, height: 88, mx: 'auto', mb: 2 }}>
            <Avatar
              sx={{
                width: 88,
                height: 88,
                bgcolor: 'primary.main',
                color: 'white',
                fontSize: '2rem',
                fontWeight: 700,
                boxShadow: '0 4px 14px rgba(103, 58, 183, 0.2)'
              }}
            >
              {initials}
            </Avatar>
            <IconButton
              size="small"
              onClick={() => showToast('Fitur upload foto profil segera hadir.', 'info')}
              sx={{
                position: 'absolute',
                bottom: 0,
                right: 0,
                bgcolor: 'background.paper',
                border: `1px solid ${theme.palette.grey[300]}`,
                p: 0.6,
                boxShadow: 1,
                '&:hover': { bgcolor: 'grey.100' }
              }}
            >
              <IconCamera size="15px" color={theme.palette.grey[700]} />
            </IconButton>
          </Box>

          <Typography variant="h4" sx={{ fontWeight: 700, color: 'grey.900', mb: 0.5 }}>
            {formData.name || 'Pengguna'}
          </Typography>
          <Typography variant="body2" sx={{ color: 'grey.500', mb: 1.5 }}>
            {user?.roleTitle || user?.roleLabel}
          </Typography>

          <Chip
            icon={<IconId size="14px" />}
            label={`${user?.identifierLabel || 'ID'}. ${formData.identifier || '-'}`}
            size="small"
            sx={{
              fontWeight: 600,
              fontSize: '0.75rem',
              bgcolor: 'primary.light',
              color: 'primary.main',
              py: 0.5,
              mb: 2
            }}
          />

          <Divider sx={{ my: 2 }} />

          <Stack spacing={1.5} sx={{ textAlign: 'left' }}>
            <Box>
              <Typography variant="caption" sx={{ color: 'grey.500', display: 'block' }}>
                Email Akun
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 600, color: 'grey.800', wordBreak: 'break-all' }}>
                {formData.email}
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" sx={{ color: 'grey.500', display: 'block' }}>
                Peran Pengguna
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 600, color: 'grey.800' }}>
                {user?.roleLabel || 'Civitas Sekolah'}
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" sx={{ color: 'grey.500', display: 'block' }}>
                Institusi / Sekolah
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 600, color: 'grey.800' }}>
                {user?.schoolName || 'SMP Negeri 1 Nusantara'}
              </Typography>
            </Box>
          </Stack>
        </Card>

        {/* Right: Clean Settings Form Card */}
        <Card
          elevation={0}
          sx={{
            flex: 1,
            width: '100%',
            p: { xs: 2.5, sm: 3.5 },
            borderRadius: `${borderRadius}px`,
            border: `1px solid ${theme.palette.grey[200]}`,
            bgcolor: 'background.paper'
          }}
        >
          {/* Section 1: Informasi Dasar */}
          <Box sx={{ mb: 4 }}>
            <Typography variant="h4" sx={{ fontWeight: 700, color: 'grey.900', mb: 0.5 }}>
              Informasi Akun
            </Typography>
            <Typography variant="body2" sx={{ color: 'grey.500', mb: 3 }}>
              Perbarui identitas nama, {user?.identifierLabel || 'nomor induk'}, dan alamat email Anda.
            </Typography>

            <Grid container spacing={2.5}>
              <Grid item xs={12}>
                <TextField
                  label="Nama Lengkap"
                  placeholder="Nama Lengkap"
                  fullWidth
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  error={Boolean(errors.name)}
                  helperText={errors.name}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <IconUser size="18px" color={theme.palette.grey[500]} />
                      </InputAdornment>
                    )
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  label={user?.identifierLabel || 'Nomor Induk'}
                  placeholder="Nomor Induk"
                  fullWidth
                  value={formData.identifier}
                  onChange={(e) => handleChange('identifier', e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <IconId size="18px" color={theme.palette.grey[500]} />
                      </InputAdornment>
                    )
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  label="Alamat Email"
                  placeholder="nama@sekolah.sch.id"
                  fullWidth
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  error={Boolean(errors.email)}
                  helperText={errors.email}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <IconMail size="18px" color={theme.palette.grey[500]} />
                      </InputAdornment>
                    )
                  }}
                />
              </Grid>
            </Grid>
          </Box>

          <Divider sx={{ my: 3 }} />

          {/* Section 2: Keamanan Kata Sandi */}
          <Box sx={{ mb: 4 }}>
            <Typography variant="h4" sx={{ fontWeight: 700, color: 'grey.900', mb: 0.5 }}>
              Ubah Kata Sandi
            </Typography>
            <Typography variant="body2" sx={{ color: 'grey.500', mb: 3 }}>
              Biarkan kosong jika Anda tidak ingin mengubah kata sandi akun.
            </Typography>

            <Grid container spacing={2.5}>
              <Grid item xs={12}>
                <TextField
                  label="Kata Sandi Saat Ini"
                  type={showCurrentPassword ? 'text' : 'password'}
                  placeholder="Masukkan kata sandi lama Anda"
                  fullWidth
                  value={formData.currentPassword}
                  onChange={(e) => handleChange('currentPassword', e.target.value)}
                  error={Boolean(errors.currentPassword)}
                  helperText={errors.currentPassword}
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
                          onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                          edge="end"
                        >
                          {showCurrentPassword ? <IconEyeOff size="18px" /> : <IconEye size="18px" />}
                        </IconButton>
                      </InputAdornment>
                    )
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  label="Kata Sandi Baru"
                  type={showNewPassword ? 'text' : 'password'}
                  placeholder="Minimal 6 karakter"
                  fullWidth
                  value={formData.newPassword}
                  onChange={(e) => handleChange('newPassword', e.target.value)}
                  error={Boolean(errors.newPassword)}
                  helperText={errors.newPassword}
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
                          onClick={() => setShowNewPassword(!showNewPassword)}
                          edge="end"
                        >
                          {showNewPassword ? <IconEyeOff size="18px" /> : <IconEye size="18px" />}
                        </IconButton>
                      </InputAdornment>
                    )
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  label="Konfirmasi Kata Sandi Baru"
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="Ulangi kata sandi baru"
                  fullWidth
                  value={formData.confirmPassword}
                  onChange={(e) => handleChange('confirmPassword', e.target.value)}
                  error={Boolean(errors.confirmPassword)}
                  helperText={errors.confirmPassword}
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
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          edge="end"
                        >
                          {showConfirmPassword ? <IconEyeOff size="18px" /> : <IconEye size="18px" />}
                        </IconButton>
                      </InputAdornment>
                    )
                  }}
                />
              </Grid>
            </Grid>
          </Box>

          <Divider sx={{ my: 3 }} />

          {/* Form Submit Actions */}
          <Stack direction="row" spacing={2} justifyContent="flex-end" alignItems="center">
            <Button
              variant="outlined"
              color="inherit"
              onClick={handleReset}
              sx={{ fontWeight: 600, color: 'grey.700', borderColor: 'grey.300' }}
            >
              Batal
            </Button>
            <AnimateButton>
              <Button
                type="submit"
                variant="contained"
                color="primary"
                startIcon={<IconDeviceFloppy size="18px" />}
                sx={{ fontWeight: 600, px: 3 }}
              >
                Simpan Perubahan
              </Button>
            </AnimateButton>
          </Stack>
        </Card>
      </Box>

      {/* Snackbar Feedback Toast */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setToast((prev) => ({ ...prev, open: false }))}
          severity={toast.severity}
          variant="filled"
          sx={{ width: '100%', fontWeight: 600 }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

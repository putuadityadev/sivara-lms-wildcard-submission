import React, { useState } from 'react';
import { useTheme } from '@mui/material/styles';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  TextField,
  Button,
  Alert,
  IconButton,
  CircularProgress,
  Divider,
} from '@mui/material';
import {
  IconX,
  IconCheck,
  IconCopy,
  IconExternalLink,
  IconSchool,
  IconDatabase,
} from '@tabler/icons-react';
import useConfig from 'hooks/useConfig';
import consoleApiClient from '../../api/consoleApiClient';

const slugify = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-') // Replace spaces with -
    .replace(/[^\w-]+/g, '') // Remove non-word chars
    .replace(/--+/g, '-') // Replace multiple - with single -
    .replace(/^-+/, '') // Trim - from start
    .replace(/-+$/, ''); // Trim - from end
};

export default function ProvisionModal({ open, onClose, onSuccess }) {
  const theme = useTheme();
  const {
    state: { borderRadius },
  } = useConfig();

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  const [isProvisioning, setIsProvisioning] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');
  const [provisionResult, setProvisionResult] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleNameChange = (e) => {
    const newName = e.target.value;
    setName(newName);
    // Auto-update slug if not manually customized
    if (!provisionResult) {
      setSlug(slugify(newName));
    }
  };

  const handleClose = () => {
    if (isProvisioning) return;
    setName('');
    setSlug('');
    setAdminName('');
    setAdminEmail('');
    setAdminPassword('');
    setErrorMessage('');
    setProvisionResult(null);
    setActiveStep(0);
    setCopied(false);
    onClose();
  };

  const handleProvision = async (e) => {
    e.preventDefault();

    if (!name.trim() || !slug.trim() || !adminName.trim() || !adminEmail.trim()) {
      setErrorMessage('Seluruh kolom bertanda wajib harus diisi.');
      return;
    }

    setErrorMessage('');
    setIsProvisioning(true);
    setActiveStep(1); // Creating DB

    try {
      // Simulate step increments while waiting for backend provisioning
      const stepTimer = setTimeout(() => {
        setActiveStep(2); // Running migrations
      }, 2500);

      const payload = {
        name: name.trim(),
        slug: slug.trim(),
        adminName: adminName.trim(),
        adminEmail: adminEmail.trim(),
      };
      if (adminPassword.trim()) {
        payload.adminPassword = adminPassword.trim();
      }

      const response = await consoleApiClient.post('/tenants', payload);
      clearTimeout(stepTimer);

      setActiveStep(3); // Creating default admin
      setTimeout(() => {
        setIsProvisioning(false);
        setProvisionResult(response);
        if (onSuccess) onSuccess(response?.tenant);
      }, 800);
    } catch (err) {
      setIsProvisioning(false);
      setActiveStep(0);
      setErrorMessage(
        err?.message ||
          (typeof err === 'string' ? err : 'Gagal melakukan provisioning database sekolah. Periksa keunikan slug.'),
      );
    }
  };

  const handleCopyCredentials = () => {
    if (!provisionResult?.adminCredentials) return;
    const text = `SIVARA LMS — Kredensial Sekolah Baru\nSekolah: ${name}\nURL: http://${slug}.localhost:3000\nEmail Admin: ${provisionResult.adminCredentials.email}\nPassword: ${provisionResult.adminCredentials.temporaryPassword}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        elevation: 0,
        sx: {
          bgcolor: 'background.paper',
          border: `1px solid ${theme.palette.grey[200]}`,
          borderRadius: `${borderRadius}px`,
        },
      }}
    >
      <DialogTitle
        sx={{
          p: 2.5,
          borderBottom: `1px solid ${theme.palette.grey[200]}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 38,
              height: 38,
              borderRadius: '8px',
              bgcolor: 'secondary.light',
              color: 'secondary.dark',
            }}
          >
            <IconSchool size={20} />
          </Box>
          <Box>
            <Typography variant="h4" sx={{ color: 'grey.900', fontWeight: 600 }}>
              {provisionResult ? 'Sekolah Siap Digunakan!' : 'Provisioning Sekolah Baru'}
            </Typography>
            <Typography variant="caption" sx={{ color: 'grey.600', fontSize: '0.78rem' }}>
              {provisionResult
                ? 'Database dan akun admin telah berhasil diinisiasi'
                : 'Membuat database PostgreSQL terisolasi & menjalankan migrasi'}
            </Typography>
          </Box>
        </Box>
        {!isProvisioning && (
          <IconButton size="small" onClick={handleClose} sx={{ color: 'grey.500', '&:hover': { color: 'grey.800' } }}>
            <IconX size={18} />
          </IconButton>
        )}
      </DialogTitle>

      <DialogContent sx={{ p: 3 }}>
        {errorMessage && (
          <Alert
            severity="error"
            sx={{
              mb: 2.5,
              borderRadius: `${borderRadius}px`,
              fontSize: '0.8125rem',
            }}
          >
            {errorMessage}
          </Alert>
        )}

        {/* PROVISIONING PROGRESS ANIMATION */}
        {isProvisioning && (
          <Box sx={{ py: 3, textAlign: 'center' }}>
            <CircularProgress size={44} color="secondary" sx={{ mb: 3 }} />
            <Typography variant="h4" sx={{ color: 'grey.900', fontWeight: 600, mb: 1 }}>
              Sedang Mengorkestrasi Database Sekolah...
            </Typography>
            <Typography sx={{ color: 'grey.600', fontSize: '0.8125rem', mb: 3.5 }}>
              Harap jangan menutup browser. Proses ini menyiapkan skema lengkap PostgreSQL.
            </Typography>

            <Box sx={{ maxWidth: 440, mx: 'auto', textAlign: 'left' }}>
              <Box
                sx={{
                  p: 2,
                  bgcolor: 'grey.50',
                  borderRadius: '10px',
                  border: `1px solid ${theme.palette.grey[200]}`,
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.25 }}>
                  <Box
                    sx={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      bgcolor: activeStep >= 1 ? 'success.main' : 'grey.400',
                    }}
                  />
                  <Typography
                    sx={{
                      color: activeStep >= 1 ? 'grey.900' : 'grey.500',
                      fontSize: '0.8125rem',
                      fontWeight: activeStep === 1 ? 600 : 400,
                    }}
                  >
                    1. Membuat Database PostgreSQL ({`sivara_tenant_${slug}`})
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.25 }}>
                  <Box
                    sx={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      bgcolor: activeStep >= 2 ? 'success.main' : 'grey.400',
                    }}
                  />
                  <Typography
                    sx={{
                      color: activeStep >= 2 ? 'grey.900' : 'grey.500',
                      fontSize: '0.8125rem',
                      fontWeight: activeStep === 2 ? 600 : 400,
                    }}
                  >
                    2. Menjalankan Migrasi Skema Tabel (50+ migrations)
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Box
                    sx={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      bgcolor: activeStep >= 3 ? 'success.main' : 'grey.400',
                    }}
                  />
                  <Typography
                    sx={{
                      color: activeStep >= 3 ? 'grey.900' : 'grey.500',
                      fontSize: '0.8125rem',
                      fontWeight: activeStep === 3 ? 600 : 400,
                    }}
                  >
                    3. Menyiapkan Akun Default Admin Sekolah
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Box>
        )}

        {/* SUCCESS RESULT SCREEN */}
        {provisionResult && !isProvisioning && (
          <Box sx={{ py: 1 }}>
            <Box
              sx={{
                p: 2.5,
                bgcolor: 'success.light',
                border: `1px solid ${theme.palette.success.main}`,
                borderRadius: '12px',
                mb: 3,
                textAlign: 'center',
              }}
            >
              <Box
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  bgcolor: 'background.paper',
                  color: 'success.dark',
                  mb: 1,
                }}
              >
                <IconCheck size={24} stroke={2.5} />
              </Box>
              <Typography variant="h4" sx={{ color: 'success.dark', fontWeight: 600 }}>
                Sekolah Berhasil Diaktifkan!
              </Typography>
              <Typography sx={{ color: 'grey.700', fontSize: '0.8rem', mt: 0.25 }}>
                Simpan atau salin kredensial berikut untuk diberikan ke admin sekolah.
              </Typography>
            </Box>

            <Box
              sx={{
                bgcolor: 'grey.50',
                border: `1px solid ${theme.palette.grey[200]}`,
                borderRadius: '10px',
                p: 2.5,
                mb: 2.5,
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
                <Typography sx={{ color: 'grey.600', fontSize: '0.78rem' }}>
                  Subdomain LMS
                </Typography>
                <Typography
                  component="a"
                  href={`http://${slug}.localhost:3000`}
                  target="_blank"
                  rel="noreferrer"
                  sx={{
                    color: 'secondary.main',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    textDecoration: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.5,
                    '&:hover': { textDecoration: 'underline' },
                  }}
                >
                  {slug}.localhost:3000 <IconExternalLink size={14} />
                </Typography>
              </Box>

              <Divider sx={{ borderColor: 'grey.200', my: 1.25 }} />

              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
                <Typography sx={{ color: 'grey.600', fontSize: '0.78rem' }}>
                  Email Admin
                </Typography>
                <Typography sx={{ color: 'grey.900', fontSize: '0.8125rem', fontWeight: 600 }}>
                  {provisionResult.adminCredentials?.email}
                </Typography>
              </Box>

              <Divider sx={{ borderColor: 'grey.200', my: 1.25 }} />

              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography sx={{ color: 'grey.600', fontSize: '0.78rem' }}>
                  Kata Sandi Sementara
                </Typography>
                <Typography
                  sx={{
                    color: 'secondary.main',
                    fontFamily: 'monospace',
                    fontSize: '0.875rem',
                    fontWeight: 700,
                    bgcolor: 'background.paper',
                    px: 1.25,
                    py: 0.5,
                    borderRadius: '6px',
                    border: `1px solid ${theme.palette.grey[200]}`,
                  }}
                >
                  {provisionResult.adminCredentials?.temporaryPassword}
                </Typography>
              </Box>
            </Box>

            <Button
              fullWidth
              variant="outlined"
              color="secondary"
              onClick={handleCopyCredentials}
              startIcon={copied ? <IconCheck size={18} /> : <IconCopy size={18} />}
              sx={{
                py: 1,
                borderRadius: '8px',
                fontSize: '0.8125rem',
                textTransform: 'none',
                fontWeight: 600,
              }}
            >
              {copied ? 'Kredensial Berhasil Disalin!' : 'Salin Semua Kredensial'}
            </Button>
          </Box>
        )}

        {/* INPUT FORM (INITIAL STATE) */}
        {!isProvisioning && !provisionResult && (
          <Box component="form" onSubmit={handleProvision} noValidate>
            <Box sx={{ mb: 2 }}>
              <Typography
                component="label"
                sx={{ display: 'block', color: 'grey.700', fontSize: '0.78rem', fontWeight: 600, mb: 0.5 }}
              >
                Nama Sekolah / Organisasi *
              </Typography>
              <TextField
                fullWidth
                size="small"
                placeholder="Contoh: SMA Negeri 1 Denpasar"
                value={name}
                onChange={handleNameChange}
                required
                autoFocus
                sx={{
                  '& .MuiOutlinedInput-root': {
                    bgcolor: 'grey.50',
                    borderRadius: '8px',
                  },
                }}
              />
            </Box>

            <Box sx={{ mb: 2 }}>
              <Typography
                component="label"
                sx={{ display: 'block', color: 'grey.700', fontSize: '0.78rem', fontWeight: 600, mb: 0.5 }}
              >
                Subdomain Slug (URL-Safe) *
              </Typography>
              <TextField
                fullWidth
                size="small"
                placeholder="sman1-denpasar"
                value={slug}
                onChange={(e) => setSlug(e.target.value.toLowerCase())}
                required
                helperText={`Akses: http://${slug || 'nama-sekolah'}.localhost:3000`}
                FormHelperTextProps={{ sx: { color: 'grey.600', fontSize: '0.725rem' } }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    bgcolor: 'grey.50',
                    borderRadius: '8px',
                    fontFamily: 'monospace',
                  },
                }}
              />
            </Box>

            <Divider sx={{ borderColor: 'grey.200', my: 2.5 }} />

            <Typography variant="h5" sx={{ color: 'grey.900', fontWeight: 600, mb: 1.5 }}>
              Akun Administrator Utama Sekolah
            </Typography>

            <Box sx={{ mb: 2 }}>
              <Typography
                component="label"
                sx={{ display: 'block', color: 'grey.700', fontSize: '0.78rem', fontWeight: 600, mb: 0.5 }}
              >
                Nama Lengkap Admin *
              </Typography>
              <TextField
                fullWidth
                size="small"
                placeholder="Contoh: I Wayan Sudarma, S.Pd"
                value={adminName}
                onChange={(e) => setAdminName(e.target.value)}
                required
                sx={{
                  '& .MuiOutlinedInput-root': {
                    bgcolor: 'grey.50',
                    borderRadius: '8px',
                  },
                }}
              />
            </Box>

            <Box sx={{ mb: 2 }}>
              <Typography
                component="label"
                sx={{ display: 'block', color: 'grey.700', fontSize: '0.78rem', fontWeight: 600, mb: 0.5 }}
              >
                Email Admin Sekolah *
              </Typography>
              <TextField
                fullWidth
                size="small"
                type="email"
                placeholder="admin@sman1denpasar.sch.id"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                required
                sx={{
                  '& .MuiOutlinedInput-root': {
                    bgcolor: 'grey.50',
                    borderRadius: '8px',
                  },
                }}
              />
            </Box>

            <Box sx={{ mb: 1 }}>
              <Typography
                component="label"
                sx={{ display: 'block', color: 'grey.700', fontSize: '0.78rem', fontWeight: 600, mb: 0.5 }}
              >
                Kata Sandi Kustom (Opsional)
              </Typography>
              <TextField
                fullWidth
                size="small"
                type="password"
                placeholder="Biarkan kosong untuk generate otomatis"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                helperText="Jika kosong, sistem akan menghasilkan password acak yang aman"
                FormHelperTextProps={{ sx: { color: 'grey.600', fontSize: '0.725rem' } }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    bgcolor: 'grey.50',
                    borderRadius: '8px',
                  },
                }}
              />
            </Box>
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 2.5, borderTop: `1px solid ${theme.palette.grey[200]}` }}>
        {provisionResult ? (
          <>
            <Button
              variant="outlined"
              color="secondary"
              onClick={handleClose}
              sx={{
                textTransform: 'none',
                borderRadius: '8px',
                fontSize: '0.8125rem',
                fontWeight: 600,
              }}
            >
              Selesai & Tutup
            </Button>
            <Button
              variant="contained"
              color="secondary"
              component="a"
              href={`http://${slug}.localhost:3000/login`}
              target="_blank"
              endIcon={<IconExternalLink size={16} />}
              sx={{
                textTransform: 'none',
                borderRadius: '8px',
                fontWeight: 600,
                fontSize: '0.8125rem',
                boxShadow: 'none',
                '&:hover': { boxShadow: 'none' },
              }}
            >
              Buka Portal Sekolah
            </Button>
          </>
        ) : (
          <>
            <Button
              onClick={handleClose}
              disabled={isProvisioning}
              sx={{
                color: 'grey.700',
                textTransform: 'none',
                fontSize: '0.8125rem',
              }}
            >
              Batal
            </Button>
            <Button
              variant="contained"
              color="secondary"
              onClick={handleProvision}
              disabled={isProvisioning || !name.trim() || !slug.trim()}
              startIcon={<IconDatabase size={18} />}
              sx={{
                textTransform: 'none',
                borderRadius: '8px',
                fontWeight: 600,
                fontSize: '0.8125rem',
                px: 2.5,
                boxShadow: 'none',
                '&:hover': { boxShadow: 'none' },
              }}
            >
              Provisioning Sekarang
            </Button>
          </>
        )}
      </DialogActions>
    </Dialog>
  );
}

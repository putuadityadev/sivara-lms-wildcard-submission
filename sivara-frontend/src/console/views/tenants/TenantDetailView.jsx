import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import {
  Box,
  Typography,
  Grid,
  Card,
  Paper,
  Button,
  Chip,
  Divider,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Stack,
} from '@mui/material';
import {
  IconArrowLeft,
  IconDatabase,
  IconUsers,
  IconKey,
  IconAlertTriangle,
  IconCheck,
  IconExternalLink,
  IconTrash,
  IconCopy,
  IconRefresh,
} from '@tabler/icons-react';
import useConfig from 'hooks/useConfig';
import consoleApiClient from '../../api/consoleApiClient';

export default function TenantDetailView() {
  const theme = useTheme();
  const {
    state: { borderRadius = 8 },
  } = useConfig();
  const { id } = useParams();
  const navigate = useNavigate();

  const [tenant, setTenant] = useState(null);
  const [admins, setAdmins] = useState([]);
  const [healthStatus, setHealthStatus] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isHealthChecking, setIsHealthChecking] = useState(false);
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  // Reset password state
  const [selectedAdminForReset, setSelectedAdminForReset] = useState(null);
  const [newPasswordCustom, setNewPasswordCustom] = useState('');
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [resetResult, setResetResult] = useState(null);
  const [copiedReset, setCopiedReset] = useState(false);

  // Delete dialog state
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchTenantData = async () => {
    setIsLoading(true);
    setActionError('');
    try {
      const [tenantRes, adminsRes] = await Promise.all([
        consoleApiClient.get(`/tenants/${id}`),
        consoleApiClient.get(`/tenants/${id}/admins`).catch(() => ({ data: [] })),
      ]);

      const tenantData = tenantRes?.data || tenantRes;
      if (tenantData?.id) {
        setTenant(tenantData);
      }

      const adminsList = Array.isArray(adminsRes?.data?.data)
        ? adminsRes.data.data
        : Array.isArray(adminsRes?.data)
        ? adminsRes.data
        : Array.isArray(adminsRes)
        ? adminsRes
        : [];
      setAdmins(adminsList);
    } catch (err) {
      setActionError(err?.message || 'Gagal memuat detail tenant');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTenantData();
  }, [id]);

  const handleHealthCheck = async () => {
    setIsHealthChecking(true);
    try {
      const res = await consoleApiClient.get(`/tenants/${id}/health`);
      setHealthStatus(res?.data || res);
    } catch (err) {
      setHealthStatus({ healthy: false, message: err?.message || 'Ping failed' });
    } finally {
      setIsHealthChecking(false);
    }
  };

  const handleStatusChange = async (action) => {
    setActionError('');
    setActionSuccess('');
    try {
      const res = await consoleApiClient.post(`/tenants/${id}/${action}`);
      setActionSuccess(res?.message || res?.data?.message || `Status tenant berhasil diperbarui`);
      fetchTenantData();
    } catch (err) {
      setActionError(err?.message || `Gagal mengubah status tenant`);
    }
  };

  const handleExecutePasswordReset = async () => {
    if (!selectedAdminForReset) return;
    setIsResettingPassword(true);
    setActionError('');

    try {
      const res = await consoleApiClient.post(`/tenants/${id}/reset-admin-password`, {
        adminUserId: selectedAdminForReset.id,
        newPassword: newPasswordCustom.trim() || undefined,
      });

      setResetResult(res?.data?.data || res?.data || res);
    } catch (err) {
      setActionError(err?.message || 'Gagal mereset password admin sekolah');
      setSelectedAdminForReset(null);
    } finally {
      setIsResettingPassword(false);
    }
  };

  const handleDeleteTenant = async () => {
    setIsDeleting(true);
    try {
      await consoleApiClient.delete(`/tenants/${id}`);
      navigate('/tenants', { replace: true });
    } catch (err) {
      setActionError(err?.message || 'Gagal menghapus tenant sekolah');
      setIsDeleting(false);
      setIsDeleteDialogOpen(false);
    }
  };

  if (isLoading) {
    return (
      <Box sx={{ py: 10, textAlign: 'center' }}>
        <CircularProgress size={32} color="secondary" />
        <Typography sx={{ color: 'grey.600', fontSize: '0.875rem', mt: 2 }}>
          Memuat data sekolah...
        </Typography>
      </Box>
    );
  }

  if (!tenant) {
    return (
      <Box sx={{ py: 6, textAlign: 'center' }}>
        <Alert severity="error" sx={{ maxWidth: 480, mx: 'auto', mb: 2 }}>
          Tenant tidak ditemukan atau telah dihapus.
        </Alert>
        <Button
          variant="outlined"
          color="secondary"
          onClick={() => navigate('/tenants')}
          startIcon={<IconArrowLeft size={16} />}
        >
          Kembali ke Daftar Sekolah
        </Button>
      </Box>
    );
  }

  const isTenantActive = tenant.status === 'active';

  return (
    <Box sx={{ pb: 3 }}>
      {/* 1. TOP PROFILE HEADER BANNER (Consistent with LMS Teacher/Admin Standard) */}
      <Card
        elevation={0}
        sx={{
          p: { xs: 2.5, sm: 3 },
          mb: 3,
          borderRadius: `${borderRadius}px`,
          border: '1px solid',
          borderColor: 'grey.200',
          bgcolor: 'background.paper',
        }}
      >
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={2.5}
          alignItems={{ xs: 'flex-start', md: 'center' }}
          justifyContent="space-between"
        >
          <Box sx={{ minWidth: 0 }}>
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 0.75, flexWrap: 'wrap', gap: 1 }}>
              <Button
                size="small"
                variant="outlined"
                color="secondary"
                onClick={() => navigate('/tenants')}
                startIcon={<IconArrowLeft size={15} />}
                sx={{
                  borderRadius: '8px',
                  height: 30,
                  px: 1.5,
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  textTransform: 'none',
                  borderColor: 'grey.300',
                  color: 'grey.700',
                }}
              >
                Kembali
              </Button>

              <Typography
                variant="h2"
                sx={{
                  fontWeight: 700,
                  color: 'grey.900',
                  fontSize: { xs: '1.25rem', sm: '1.45rem' },
                }}
              >
                {tenant.name}
              </Typography>

              <Chip
                label={isTenantActive ? 'AKTIF' : tenant.status === 'suspended' ? 'DITANGGUHKAN' : 'INAKTIF'}
                size="small"
                sx={{
                  fontSize: '0.6875rem',
                  fontWeight: 600,
                  height: 24,
                  bgcolor: isTenantActive ? 'success.light' : 'warning.light',
                  color: isTenantActive ? 'success.dark' : 'warning.dark',
                  border: '1px solid',
                  borderColor: isTenantActive ? 'success.main' : 'warning.main',
                }}
              />
            </Stack>

            <Typography variant="body2" sx={{ color: 'grey.600', fontWeight: 500 }}>
              ID: {tenant.id} • Terdaftar sejak: {new Date(tenant.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
            </Typography>
          </Box>

          <Button
            variant="contained"
            color="secondary"
            component="a"
            href={`http://${tenant.slug}.localhost:3000`}
            target="_blank"
            rel="noreferrer"
            endIcon={<IconExternalLink size={16} />}
            sx={{
              borderRadius: `${borderRadius}px`,
              height: 38,
              px: 2.25,
              fontSize: '0.8125rem',
              textTransform: 'none',
              fontWeight: 600,
              boxShadow: 'none',
              whiteSpace: 'nowrap',
              '&:hover': { boxShadow: 'none' },
            }}
          >
            Buka Portal LMS
          </Button>
        </Stack>
      </Card>

      {/* Notifications */}
      {actionSuccess && (
        <Alert severity="success" sx={{ mb: 2.5, borderRadius: `${borderRadius}px` }}>
          {actionSuccess}
        </Alert>
      )}
      {actionError && (
        <Alert severity="error" sx={{ mb: 2.5, borderRadius: `${borderRadius}px` }}>
          {actionError}
        </Alert>
      )}

      {/* 2. BALANCED 50-50 TWO-COLUMN CARDS */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {/* Left Column: Database Configuration (50%) */}
        <Grid item xs={12} md={6}>
          <Card
            elevation={0}
            sx={{
              bgcolor: 'background.paper',
              border: `1px solid ${theme.palette.grey[200]}`,
              borderRadius: `${borderRadius}px`,
              p: 2.5,
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <Box>
              {/* Card Header */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 2.5 }}>
                <Box
                  sx={{
                    p: 0.75,
                    borderRadius: '8px',
                    bgcolor: 'secondary.light',
                    color: 'secondary.dark',
                    display: 'flex',
                  }}
                >
                  <IconDatabase size={20} />
                </Box>
                <Box>
                  <Typography variant="h4" sx={{ color: 'grey.900', fontWeight: 700, fontSize: '1rem' }}>
                    Konfigurasi Database Terisolasi
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'grey.500', display: 'block' }}>
                    Spesifikasi koneksi PostgreSQL terisolasi per sekolah
                  </Typography>
                </Box>
              </Box>

              {/* Key-Value Specifications */}
              <Stack spacing={1.25} sx={{ mb: 2.5 }}>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    py: 1,
                    borderBottom: '1px solid',
                    borderColor: 'grey.100',
                  }}
                >
                  <Typography variant="body2" sx={{ color: 'grey.600', fontWeight: 500 }}>
                    Nama Database
                  </Typography>
                  <Chip
                    label={tenant.databaseName}
                    size="small"
                    sx={{
                      fontFamily: 'monospace',
                      fontWeight: 600,
                      fontSize: '0.78rem',
                      bgcolor: 'secondary.light',
                      color: 'secondary.dark',
                      border: '1px solid',
                      borderColor: 'secondary.200',
                      height: 24,
                    }}
                  />
                </Box>

                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    py: 1,
                    borderBottom: '1px solid',
                    borderColor: 'grey.100',
                  }}
                >
                  <Typography variant="body2" sx={{ color: 'grey.600', fontWeight: 500 }}>
                    Host & Port
                  </Typography>
                  <Typography sx={{ color: 'grey.900', fontFamily: 'monospace', fontSize: '0.8125rem', fontWeight: 600 }}>
                    {tenant.databaseHost}:{tenant.databasePort}
                  </Typography>
                </Box>

                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    py: 1,
                    borderBottom: '1px solid',
                    borderColor: 'grey.100',
                  }}
                >
                  <Typography variant="body2" sx={{ color: 'grey.600', fontWeight: 500 }}>
                    Subdomain URL
                  </Typography>
                  <Typography
                    component="a"
                    href={`http://${tenant.slug}.localhost:3000`}
                    target="_blank"
                    rel="noreferrer"
                    sx={{
                      color: 'secondary.main',
                      fontFamily: 'monospace',
                      fontWeight: 600,
                      fontSize: '0.8125rem',
                      textDecoration: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 0.5,
                      '&:hover': { textDecoration: 'underline' },
                    }}
                  >
                    {tenant.slug}.localhost:3000 <IconExternalLink size={13} />
                  </Typography>
                </Box>

                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    py: 1,
                  }}
                >
                  <Typography variant="body2" sx={{ color: 'grey.600', fontWeight: 500 }}>
                    Tanggal Dibuat
                  </Typography>
                  <Typography sx={{ color: 'grey.800', fontSize: '0.8125rem', fontWeight: 500 }}>
                    {new Date(tenant.createdAt).toLocaleString('id-ID', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </Typography>
                </Box>
              </Stack>
            </Box>

            {/* Health Ping Box */}
            <Box
              sx={{
                p: 2,
                borderRadius: '8px',
                bgcolor: 'grey.50',
                border: `1px solid ${theme.palette.grey[200]}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1.5,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
                <Box
                  sx={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    bgcolor: healthStatus?.healthy ? 'success.main' : 'warning.main',
                    flexShrink: 0,
                  }}
                />
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ color: 'grey.900', fontSize: '0.8125rem', fontWeight: 600, lineHeight: 1.2 }}>
                    {healthStatus ? healthStatus.message : 'Koneksi Database Aktif'}
                  </Typography>
                  <Typography sx={{ color: 'grey.500', fontSize: '0.725rem' }}>
                    {healthStatus ? 'Hasil uji diagnostik real-time' : 'Klik tombol untuk verifikasi koneksi'}
                  </Typography>
                </Box>
              </Box>

              <Button
                size="small"
                variant="outlined"
                color="secondary"
                onClick={handleHealthCheck}
                disabled={isHealthChecking}
                startIcon={
                  isHealthChecking ? <CircularProgress size={13} color="inherit" /> : <IconRefresh size={15} />
                }
                sx={{
                  borderRadius: '6px',
                  height: 32,
                  px: 1.5,
                  fontSize: '0.75rem',
                  textTransform: 'none',
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                }}
              >
                {isHealthChecking ? 'Menguji...' : 'Ping Koneksi'}
              </Button>
            </Box>
          </Card>
        </Grid>

        {/* Right Column: Operational Status & Lifecycle Controls (50%) */}
        <Grid item xs={12} md={6}>
          <Card
            elevation={0}
            sx={{
              bgcolor: 'background.paper',
              border: `1px solid ${theme.palette.grey[200]}`,
              borderRadius: `${borderRadius}px`,
              p: 2.5,
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <Box>
              {/* Card Header */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 2.5 }}>
                <Box
                  sx={{
                    p: 0.75,
                    borderRadius: '8px',
                    bgcolor: 'warning.light',
                    color: 'warning.dark',
                    display: 'flex',
                  }}
                >
                  <IconAlertTriangle size={20} />
                </Box>
                <Box>
                  <Typography variant="h4" sx={{ color: 'grey.900', fontWeight: 700, fontSize: '1rem' }}>
                    Kontrol Status Operasional
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'grey.500', display: 'block' }}>
                    Kelola status aksesibilitas domain dan siklus hidup tenant
                  </Typography>
                </Box>
              </Box>

              {/* Status Context Banner */}
              <Box
                sx={{
                  p: 2,
                  mb: 2.5,
                  borderRadius: '8px',
                  bgcolor: isTenantActive ? 'success.light' : 'warning.light',
                  border: '1px solid',
                  borderColor: isTenantActive ? 'success.main' : 'warning.main',
                }}
              >
                <Typography sx={{ color: isTenantActive ? 'success.dark' : 'warning.dark', fontWeight: 700, fontSize: '0.85rem' }}>
                  Status: {isTenantActive ? 'Sekolah Aktif Beroperasi' : tenant.status === 'suspended' ? 'Sekolah Ditangguhkan' : 'Sekolah Inaktif'}
                </Typography>
                <Typography sx={{ color: 'grey.700', fontSize: '0.75rem', mt: 0.25 }}>
                  {isTenantActive
                    ? 'Civitas sekolah dapat mengakses portal LMS, materi, absensi, dan ujian secara normal.'
                    : 'Akses ke subdomain dibatasi sementara oleh Super Admin.'}
                </Typography>
              </Box>

              {/* Compact Operational Action Buttons */}
              <Box sx={{ mb: 2.5 }}>
                <Typography
                  variant="caption"
                  sx={{
                    color: 'grey.600',
                    fontWeight: 600,
                    display: 'block',
                    mb: 1.25,
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    fontSize: '0.7rem',
                  }}
                >
                  Tindakan Operasional
                </Typography>

                {isTenantActive ? (
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                    <Button
                      fullWidth
                      variant="outlined"
                      color="warning"
                      onClick={() => handleStatusChange('suspend')}
                      startIcon={<IconAlertTriangle size={16} />}
                      sx={{
                        height: 38,
                        borderRadius: '8px',
                        textTransform: 'none',
                        fontWeight: 600,
                        fontSize: '0.8rem',
                      }}
                    >
                      Tangguhkan (Suspend)
                    </Button>

                    <Button
                      fullWidth
                      variant="outlined"
                      color="error"
                      onClick={() => handleStatusChange('deactivate')}
                      sx={{
                        height: 38,
                        borderRadius: '8px',
                        textTransform: 'none',
                        fontWeight: 600,
                        fontSize: '0.8rem',
                      }}
                    >
                      Non-aktifkan
                    </Button>
                  </Stack>
                ) : (
                  <Button
                    fullWidth
                    variant="contained"
                    color="success"
                    onClick={() => handleStatusChange('activate')}
                    startIcon={<IconCheck size={18} />}
                    sx={{
                      height: 38,
                      borderRadius: '8px',
                      textTransform: 'none',
                      fontWeight: 600,
                      fontSize: '0.8125rem',
                      boxShadow: 'none',
                      '&:hover': { boxShadow: 'none' },
                    }}
                  >
                    Aktifkan Kembali Sekolah
                  </Button>
                )}
              </Box>
            </Box>

            {/* Danger Zone: Clean & Non-Aggressive Footer */}
            <Box sx={{ pt: 1.5, borderTop: '1px solid', borderColor: 'grey.200' }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1.5}>
                <Box>
                  <Typography sx={{ color: 'error.main', fontSize: '0.75rem', fontWeight: 600 }}>
                    Zona Bahaya
                  </Typography>
                  <Typography sx={{ color: 'grey.500', fontSize: '0.7rem' }}>
                    Hapus dan arsipkan database sekolah ini secara permanen
                  </Typography>
                </Box>

                <Button
                  size="small"
                  variant="outlined"
                  color="error"
                  onClick={() => setIsDeleteDialogOpen(true)}
                  startIcon={<IconTrash size={15} />}
                  sx={{
                    height: 32,
                    borderRadius: '6px',
                    textTransform: 'none',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    px: 1.5,
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                  }}
                >
                  Hapus Sekolah
                </Button>
              </Stack>
            </Box>
          </Card>
        </Grid>
      </Grid>

      {/* 3. SECTION: SCHOOL ADMIN MANAGEMENT */}
      <Paper
        elevation={0}
        sx={{
          bgcolor: 'background.paper',
          border: `1px solid ${theme.palette.grey[200]}`,
          borderRadius: `${borderRadius}px`,
          overflow: 'hidden',
        }}
      >
        <Box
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
                p: 0.75,
                borderRadius: '8px',
                bgcolor: 'secondary.light',
                color: 'secondary.dark',
                display: 'flex',
              }}
            >
              <IconUsers size={20} />
            </Box>
            <Box>
              <Typography variant="h4" sx={{ color: 'grey.900', fontWeight: 700, fontSize: '1rem' }}>
                Manajemen Akun Administrator Sekolah
              </Typography>
              <Typography variant="caption" sx={{ color: 'grey.500' }}>
                Daftar admin terdaftar di database sekolah ini. Anda dapat mereset kata sandi mereka langsung.
              </Typography>
            </Box>
          </Box>
        </Box>

        <TableContainer>
          <Table>
            <TableHead sx={{ bgcolor: 'grey.50' }}>
              <TableRow
                sx={{
                  '& th': {
                    borderBottom: `1px solid ${theme.palette.grey[300]}`,
                    py: 1.5,
                    fontWeight: 600,
                    color: 'grey.700',
                    fontSize: '0.8125rem',
                  },
                  '& th:not(:last-of-type)': {
                    borderRight: `1px solid ${theme.palette.grey[200]}`,
                  },
                }}
              >
                <TableCell sx={{ px: 2.5 }}>Nama Lengkap</TableCell>
                <TableCell>Email Login</TableCell>
                <TableCell>Status Akun</TableCell>
                <TableCell align="right" sx={{ px: 2.5 }}>Tindakan</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {admins.length > 0 ? (
                admins.map((adm) => (
                  <TableRow
                    key={adm.id}
                    hover
                    sx={{
                      '& td': {
                        borderBottom: `1px solid ${theme.palette.grey[200]}`,
                        py: 1.5,
                        fontSize: '0.8125rem',
                      },
                      '& td:not(:last-of-type)': {
                        borderRight: `1px solid ${theme.palette.grey[200]}`,
                      },
                    }}
                  >
                    <TableCell sx={{ px: 2.5 }}>
                      <Typography sx={{ color: 'grey.900', fontWeight: 600, fontSize: '0.84rem' }}>
                        {adm.name || adm.fullName}
                      </Typography>
                      <Typography sx={{ color: 'grey.500', fontSize: '0.725rem' }}>
                        Role: {adm.role}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography sx={{ color: 'secondary.main', fontSize: '0.8125rem', fontFamily: 'monospace', fontWeight: 600 }}>
                        {adm.email}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={adm.isActive !== false ? 'Aktif' : 'Non-aktif'}
                        size="small"
                        sx={{
                          fontSize: '0.6875rem',
                          fontWeight: 600,
                          height: 22,
                          bgcolor: adm.isActive !== false ? 'success.light' : 'grey.100',
                          color: adm.isActive !== false ? 'success.dark' : 'grey.600',
                          border: '1px solid',
                          borderColor: adm.isActive !== false ? 'success.main' : 'grey.300',
                        }}
                      />
                    </TableCell>

                    <TableCell align="right" sx={{ px: 2.5 }}>
                      <Button
                        size="small"
                        variant="outlined"
                        color="secondary"
                        onClick={() => {
                          setSelectedAdminForReset(adm);
                          setResetResult(null);
                          setNewPasswordCustom('');
                        }}
                        startIcon={<IconKey size={15} />}
                        sx={{
                          borderRadius: '6px',
                          px: 1.5,
                          py: 0.4,
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          textTransform: 'none',
                        }}
                      >
                        Reset Password
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 4, color: 'grey.500', borderBottom: 'none' }}>
                    Tidak ada akun admin ditemukan atau database sekolah sedang offline.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* MODAL RESET PASSWORD */}
      <Dialog
        open={Boolean(selectedAdminForReset)}
        onClose={() => !isResettingPassword && setSelectedAdminForReset(null)}
        maxWidth="xs"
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
        <DialogTitle sx={{ p: 2.5, borderBottom: `1px solid ${theme.palette.grey[200]}` }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <IconKey size={20} color={theme.palette.secondary.main} />
            <Typography variant="h4" sx={{ color: 'grey.900', fontWeight: 600 }}>
              Reset Password Admin
            </Typography>
          </Box>
        </DialogTitle>

        <DialogContent sx={{ p: 2.5 }}>
          {resetResult ? (
            <Box sx={{ textAlign: 'center', py: 1 }}>
              <Box
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 48,
                  height: 48,
                  borderRadius: '50%',
                  bgcolor: 'success.light',
                  color: 'success.dark',
                  mb: 1.5,
                }}
              >
                <IconCheck size={26} stroke={2.5} />
              </Box>
              <Typography variant="h4" sx={{ color: 'grey.900', fontWeight: 600, mb: 0.5 }}>
                Password Berhasil Direset!
              </Typography>
              <Typography sx={{ color: 'grey.600', fontSize: '0.78rem', mb: 2 }}>
                Berikan password baru ini kepada admin sekolah:
              </Typography>

              <Box
                sx={{
                  bgcolor: 'grey.50',
                  border: `1px solid ${theme.palette.grey[200]}`,
                  borderRadius: '8px',
                  p: 2,
                  mb: 2,
                  textAlign: 'left',
                }}
              >
                <Typography sx={{ color: 'grey.600', fontSize: '0.725rem', mb: 0.5 }}>
                  Email: {resetResult.email}
                </Typography>
                <Typography
                  sx={{
                    color: 'secondary.main',
                    fontFamily: 'monospace',
                    fontSize: '1.1rem',
                    fontWeight: 700,
                  }}
                >
                  {resetResult.temporaryPassword}
                </Typography>
              </Box>

              <Button
                fullWidth
                variant="outlined"
                color="secondary"
                onClick={() => {
                  navigator.clipboard.writeText(resetResult.temporaryPassword);
                  setCopiedReset(true);
                  setTimeout(() => setCopiedReset(false), 2000);
                }}
                startIcon={copiedReset ? <IconCheck size={18} /> : <IconCopy size={18} />}
                sx={{
                  py: 0.8,
                  borderRadius: '8px',
                  textTransform: 'none',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                }}
              >
                {copiedReset ? 'Tersalin ke Clipboard!' : 'Salin Password Baru'}
              </Button>
            </Box>
          ) : (
            <Box sx={{ pt: 1 }}>
              <Typography sx={{ color: 'grey.700', fontSize: '0.8125rem', mb: 2 }}>
                Anda akan mereset password untuk akun{' '}
                <strong style={{ color: theme.palette.grey[900] }}>{selectedAdminForReset?.email}</strong>.
              </Typography>

              <Box sx={{ mb: 1 }}>
                <Typography component="label" sx={{ display: 'block', color: 'grey.700', fontSize: '0.75rem', fontWeight: 600, mb: 0.5 }}>
                  Kata Sandi Baru (Opsional)
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  type="password"
                  placeholder="Kosongkan untuk generate otomatis"
                  value={newPasswordCustom}
                  onChange={(e) => setNewPasswordCustom(e.target.value)}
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

        <DialogActions sx={{ p: 2, borderTop: `1px solid ${theme.palette.grey[200]}` }}>
          {resetResult ? (
            <Button
              fullWidth
              variant="contained"
              color="secondary"
              onClick={() => setSelectedAdminForReset(null)}
              sx={{ textTransform: 'none', borderRadius: '8px', fontWeight: 600 }}
            >
              Selesai
            </Button>
          ) : (
            <>
              <Button
                onClick={() => setSelectedAdminForReset(null)}
                disabled={isResettingPassword}
                sx={{ color: 'grey.700', textTransform: 'none' }}
              >
                Batal
              </Button>
              <Button
                variant="contained"
                color="secondary"
                onClick={handleExecutePasswordReset}
                disabled={isResettingPassword}
                sx={{
                  textTransform: 'none',
                  borderRadius: '8px',
                  fontWeight: 600,
                  fontSize: '0.8rem',
                  boxShadow: 'none',
                  '&:hover': { boxShadow: 'none' },
                }}
              >
                {isResettingPassword ? 'Mereset...' : 'Reset Sekarang'}
              </Button>
            </>
          )}
        </DialogActions>
      </Dialog>

      {/* DELETE CONFIRMATION DIALOG */}
      <Dialog
        open={isDeleteDialogOpen}
        onClose={() => !isDeleting && setIsDeleteDialogOpen(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          elevation: 0,
          sx: {
            bgcolor: 'background.paper',
            border: `1px solid ${theme.palette.error.light}`,
            borderRadius: `${borderRadius}px`,
          },
        }}
      >
        <DialogTitle sx={{ p: 2.5, borderBottom: `1px solid ${theme.palette.grey[200]}`, color: 'error.main', fontWeight: 600 }}>
          Konfirmasi Penghapusan Tenant
        </DialogTitle>
        <DialogContent sx={{ p: 2.5 }}>
          <Typography sx={{ color: 'grey.800', fontSize: '0.85rem', mb: 1 }}>
            Apakah Anda yakin ingin menghapus sekolah <strong>{tenant.name}</strong>?
          </Typography>
          <Typography sx={{ color: 'grey.600', fontSize: '0.78rem' }}>
            Database PostgreSQL akan diarsipkan secara otomatis sebelum dihapus dari central repository.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2, borderTop: `1px solid ${theme.palette.grey[200]}` }}>
          <Button
            onClick={() => setIsDeleteDialogOpen(false)}
            disabled={isDeleting}
            sx={{ color: 'grey.700', textTransform: 'none' }}
          >
            Batal
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleDeleteTenant}
            disabled={isDeleting}
            sx={{ textTransform: 'none', borderRadius: '8px', fontWeight: 600, boxShadow: 'none', '&:hover': { boxShadow: 'none' } }}
          >
            {isDeleting ? 'Menghapus...' : 'Ya, Hapus Sekarang'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}


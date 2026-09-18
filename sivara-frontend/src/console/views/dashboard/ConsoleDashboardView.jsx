import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Card,
  Paper,
  Button,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  Stack,
  Divider,
  useTheme,
} from '@mui/material';
import {
  IconPlus,
  IconBuildingBank,
  IconCheck,
  IconAlertTriangle,
  IconRefresh,
  IconArrowRight,
  IconExternalLink,
} from '@tabler/icons-react';
import consoleApiClient from '../../api/consoleApiClient';
import ProvisionModal from '../tenants/ProvisionModal';
import useConfig from 'hooks/useConfig';

export default function ConsoleDashboardView() {
  const navigate = useNavigate();
  const theme = useTheme();
  const {
    state: { borderRadius = 8 },
  } = useConfig();

  const [overview, setOverview] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProvisionOpen, setIsProvisionOpen] = useState(false);

  const fetchOverview = async () => {
    setIsLoading(true);
    try {
      const res = await consoleApiClient.get('/dashboard/overview');
      if (res?.success) {
        setOverview(res.data);
      }
    } catch (err) {
      console.error('Failed to load dashboard overview:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  const stats = overview?.statistics || {
    total: 0,
    active: 0,
    inactive: 0,
    pending: 0,
    suspended: 0,
  };

  const currentDateStr = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  const attentionCount = (stats.suspended || 0) + (stats.inactive || 0) + (stats.pending || 0);

  return (
    <Box sx={{ pb: 3 }}>
      {/* 1. Header Greeting & Summary Banner */}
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
          {/* Left Block: Greeting + Subtitle + Status Chips */}
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="h2"
              sx={{
                fontWeight: 700,
                color: 'grey.900',
                fontSize: { xs: '1.25rem', sm: '1.45rem' },
                mb: 0.5,
              }}
            >
              Selamat Datang, Super Admin!
            </Typography>
            <Typography variant="body2" sx={{ color: 'grey.600', fontWeight: 500, mb: 1.5 }}>
              {currentDateStr} • Administrator Utama • Sivara Platform Control Plane
            </Typography>

            {/* Real Statistics Chips directly from API */}
            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" sx={{ gap: 1 }}>
              <Chip
                icon={<IconBuildingBank size={15} color={theme.palette.secondary.dark} />}
                label={`${stats.total} Sekolah Terdaftar`}
                size="small"
                sx={{
                  fontWeight: 600,
                  fontSize: '0.75rem',
                  height: 26,
                  bgcolor: 'secondary.light',
                  color: 'secondary.dark',
                  border: '1px solid',
                  borderColor: 'secondary.200',
                }}
              />

              <Chip
                icon={<IconCheck size={15} color={theme.palette.success.dark} />}
                label={`${stats.active} Aktif Beroperasi`}
                size="small"
                sx={{
                  fontWeight: 600,
                  fontSize: '0.75rem',
                  height: 26,
                  bgcolor: 'success.light',
                  color: 'success.dark',
                  border: '1px solid',
                  borderColor: 'success.main',
                }}
              />

              {attentionCount > 0 && (
                <Chip
                  icon={<IconAlertTriangle size={15} color={theme.palette.warning.dark} />}
                  label={`${attentionCount} Perlu Perhatian`}
                  size="small"
                  sx={{
                    fontWeight: 600,
                    fontSize: '0.75rem',
                    height: 26,
                    bgcolor: 'warning.light',
                    color: 'warning.dark',
                    border: '1px solid',
                    borderColor: 'warning.main',
                  }}
                />
              )}
            </Stack>
          </Box>

          {/* Right Block: Clean, aligned action buttons box */}
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.25}
            alignItems="center"
            sx={{
              flexShrink: 0,
              width: { xs: '100%', sm: 'auto' },
            }}
          >
            <Button
              fullWidth={false}
              variant="outlined"
              color="secondary"
              startIcon={<IconRefresh size={16} />}
              onClick={fetchOverview}
              disabled={isLoading}
              sx={{
                borderRadius: `${borderRadius}px`,
                height: 38,
                px: 2,
                fontSize: '0.8125rem',
                textTransform: 'none',
                fontWeight: 600,
                whiteSpace: 'nowrap',
                bgcolor: 'background.paper',
                borderColor: 'grey.300',
                '&:hover': {
                  bgcolor: 'grey.50',
                  borderColor: 'secondary.main',
                },
              }}
            >
              Segarkan
            </Button>

            <Button
              fullWidth={false}
              variant="contained"
              color="secondary"
              startIcon={<IconPlus size={16} />}
              onClick={() => setIsProvisionOpen(true)}
              sx={{
                borderRadius: `${borderRadius}px`,
                height: 38,
                px: 2.25,
                fontSize: '0.8125rem',
                textTransform: 'none',
                fontWeight: 600,
                boxShadow: 'none',
                whiteSpace: 'nowrap',
                '&:hover': {
                  boxShadow: 'none',
                },
              }}
            >
              Daftarkan Sekolah
            </Button>
          </Stack>
        </Stack>
      </Card>

      {/* 2. Main Two-Column Layout (Matching Teacher Dashboard flexbox standard) */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', lg: 'row' },
          gap: 3,
          alignItems: 'flex-start',
        }}
      >
        {/* Left Column (Main, flex: 1): Recent Registered Schools Table */}
        <Box sx={{ flex: 1, width: '100%', minWidth: 0 }}>
          <Card
            elevation={0}
            sx={{
              borderRadius: `${borderRadius}px`,
              border: '1px solid',
              borderColor: 'grey.200',
              bgcolor: 'background.paper',
              overflow: 'hidden',
            }}
          >
            {/* Card Header */}
            <Box
              sx={{
                p: 2.5,
                pb: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <Box>
                <Typography variant="h3" sx={{ fontWeight: 700, color: 'grey.900', fontSize: '1.1rem' }}>
                  Sekolah Terdaftar Terbaru
                </Typography>
                <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', mt: 0.25 }}>
                  Daftar instansi pendidikan aktif dan database tenant terkait.
                </Typography>
              </Box>

              <Button
                variant="text"
                color="secondary"
                size="small"
                endIcon={<IconArrowRight size={16} />}
                onClick={() => navigate('/tenants')}
                sx={{ fontWeight: 600, textTransform: 'none', fontSize: '0.8125rem' }}
              >
                Kelola Semua
              </Button>
            </Box>

            {/* Clean Data Table with Distinct Separated Columns (Sekat-Sekat Standard) */}
            <Box sx={{ px: 2.5, pb: 2.5 }}>
              {isLoading ? (
                <Box sx={{ py: 6, textAlign: 'center' }}>
                  <CircularProgress size={28} color="secondary" />
                </Box>
              ) : overview?.recentTenants?.length === 0 ? (
                <Box sx={{ py: 6, textAlign: 'center' }}>
                  <Typography variant="body2" sx={{ color: 'grey.500' }}>
                    Belum ada sekolah yang terdaftar.
                  </Typography>
                </Box>
              ) : (
                <TableContainer
                  component={Paper}
                  elevation={0}
                  sx={{
                    borderRadius: '8px',
                    border: '1px solid',
                    borderColor: 'grey.200',
                    overflow: 'hidden',
                  }}
                >
                  <Table sx={{ minWidth: 620 }} aria-label="recent schools table">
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
                        <TableCell sx={{ px: 2 }}>Nama Sekolah</TableCell>
                        <TableCell sx={{ px: 2 }}>Subdomain Akses</TableCell>
                        <TableCell sx={{ px: 2 }}>Tanggal Pendaftaran</TableCell>
                        <TableCell sx={{ px: 2 }}>Status</TableCell>
                        <TableCell align="right" sx={{ px: 2 }}>Tindakan</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {overview?.recentTenants?.map((tenant) => (
                        <TableRow
                          key={tenant.id}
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
                          <TableCell sx={{ px: 2 }}>
                            <Typography sx={{ fontWeight: 600, color: 'grey.900', fontSize: '0.85rem' }}>
                              {tenant.name}
                            </Typography>
                          </TableCell>

                          <TableCell sx={{ px: 2 }}>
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
                          </TableCell>

                          <TableCell sx={{ px: 2 }}>
                            <Typography sx={{ color: 'grey.600', fontSize: '0.8rem' }}>
                              {new Date(tenant.createdAt).toLocaleDateString('id-ID', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })}
                            </Typography>
                          </TableCell>

                          <TableCell sx={{ px: 2 }}>
                            <Chip
                              label={
                                tenant.status === 'active'
                                  ? 'AKTIF'
                                  : tenant.status === 'suspended'
                                  ? 'DITANGGUHKAN'
                                  : 'INAKTIF'
                              }
                              size="small"
                              sx={{
                                height: 22,
                                fontSize: '0.675rem',
                                fontWeight: 600,
                                bgcolor:
                                  tenant.status === 'active'
                                    ? 'success.light'
                                    : tenant.status === 'suspended'
                                    ? 'warning.light'
                                    : 'grey.100',
                                color:
                                  tenant.status === 'active'
                                    ? 'success.dark'
                                    : tenant.status === 'suspended'
                                    ? 'warning.dark'
                                    : 'grey.600',
                                border: '1px solid',
                                borderColor:
                                  tenant.status === 'active'
                                    ? 'success.main'
                                    : tenant.status === 'suspended'
                                    ? 'warning.main'
                                    : 'grey.300',
                              }}
                            />
                          </TableCell>

                          <TableCell align="right" sx={{ px: 2 }}>
                            <Button
                              size="small"
                              variant="outlined"
                              color="secondary"
                              onClick={() => navigate(`/tenants/${tenant.id}`)}
                              sx={{
                                borderRadius: '6px',
                                minHeight: '28px',
                                px: 1.5,
                                fontSize: '0.75rem',
                                fontWeight: 600,
                                textTransform: 'none',
                              }}
                            >
                              Detail & Kontrol
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Box>
          </Card>
        </Box>

        {/* Right Column (Sidebar, 360px): Recent Audit Activity Stream */}
        <Box sx={{ width: { xs: '100%', lg: '360px' }, flexShrink: 0 }}>
          <Card
            elevation={0}
            sx={{
              borderRadius: `${borderRadius}px`,
              border: '1px solid',
              borderColor: 'grey.200',
              bgcolor: 'background.paper',
              p: 2.5,
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
              <Box>
                <Typography variant="h3" sx={{ fontWeight: 700, color: 'grey.900', fontSize: '1.1rem' }}>
                  Aktivitas Audit Terkini
                </Typography>
                <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', mt: 0.25 }}>
                  Log rekam jejak operasional platform
                </Typography>
              </Box>
              <Button
                variant="text"
                color="secondary"
                size="small"
                endIcon={<IconArrowRight size={16} />}
                onClick={() => navigate('/audit-logs')}
                sx={{ fontWeight: 600, textTransform: 'none', fontSize: '0.8125rem', minWidth: 'auto', p: 0 }}
              >
                Semua
              </Button>
            </Stack>

            <Divider sx={{ mb: 2, borderColor: 'grey.200' }} />

            {isLoading ? (
              <Box sx={{ py: 4, textAlign: 'center' }}>
                <CircularProgress size={24} color="secondary" />
              </Box>
            ) : overview?.recentActivity?.length === 0 ? (
              <Typography variant="body2" sx={{ color: 'grey.500', textAlign: 'center', py: 3 }}>
                Belum ada catatan aktivitas audit.
              </Typography>
            ) : (
              <Stack spacing={1.5}>
                {overview?.recentActivity?.map((activity) => (
                  <Box
                    key={activity.id}
                    sx={{
                      p: 1.5,
                      borderRadius: '8px',
                      bgcolor: 'grey.50',
                      border: '1px solid',
                      borderColor: 'grey.200',
                    }}
                  >
                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
                      <Chip
                        label={activity.action.replace(/_/g, ' ')}
                        size="small"
                        sx={{
                          height: 20,
                          fontSize: '0.65rem',
                          fontWeight: 600,
                          bgcolor: 'secondary.light',
                          color: 'secondary.dark',
                          border: '1px solid',
                          borderColor: 'secondary.main',
                        }}
                      />
                      <Typography variant="caption" sx={{ color: 'grey.500', fontSize: '0.725rem', fontFamily: 'monospace' }}>
                        {new Date(activity.createdAt).toLocaleTimeString('id-ID', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </Typography>
                    </Stack>
                    <Typography variant="caption" sx={{ color: 'grey.800', display: 'block', fontWeight: 500 }}>
                      {activity.details?.slug
                        ? `Tenant: ${activity.details.slug}`
                        : activity.details?.targetAdminEmail
                        ? `Admin: ${activity.details.targetAdminEmail}`
                        : 'Operasi sistem administratif'}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            )}
          </Card>
        </Box>
      </Box>

      {/* Provisioning Modal */}
      <ProvisionModal
        open={isProvisionOpen}
        onClose={() => setIsProvisionOpen(false)}
        onSuccess={() => {
          setIsProvisionOpen(false);
          fetchOverview();
        }}
      />
    </Box>
  );
}

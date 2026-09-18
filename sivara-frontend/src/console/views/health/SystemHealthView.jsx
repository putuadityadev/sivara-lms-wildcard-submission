import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import {
  Box,
  Typography,
  Card,
  Paper,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  CircularProgress,
  Stack,
} from '@mui/material';
import {
  IconRefresh,
  IconCheck,
  IconAlertTriangle,
  IconDatabase,
  IconExternalLink,
} from '@tabler/icons-react';
import useConfig from 'hooks/useConfig';
import consoleApiClient from '../../api/consoleApiClient';

export default function SystemHealthView() {
  const navigate = useNavigate();
  const theme = useTheme();
  const {
    state: { borderRadius = 8 },
  } = useConfig();

  const [healthData, setHealthData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchHealth = async () => {
    setIsLoading(true);
    try {
      const res = await consoleApiClient.get('/dashboard/health');
      if (res?.success) {
        setHealthData(res.data);
      }
    } catch (err) {
      console.error('Failed to load system health:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHealth();
  }, []);

  const isHealthy = healthData?.overall === 'healthy';

  return (
    <Box sx={{ pb: 3 }}>
      {/* 1. Top Header Banner (Matching Sivara LMS Teacher Dashboard Header Pattern) */}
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
          {/* Left Block: Title, Subtitle, and Real Diagnostic Status Chips */}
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
              Kesehatan Koneksi Multi-Tenant
            </Typography>
            <Typography variant="body2" sx={{ color: 'grey.600', fontWeight: 500, mb: 1.5 }}>
              Pemantauan koneksi real-time ke setiap database tenant PostgreSQL yang aktif
            </Typography>

            {healthData && (
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" sx={{ gap: 1 }}>
                <Chip
                  icon={
                    isHealthy ? (
                      <IconCheck size={15} color={theme.palette.success.dark} />
                    ) : (
                      <IconAlertTriangle size={15} color={theme.palette.warning.dark} />
                    )
                  }
                  label={isHealthy ? 'Semua Koneksi Normal' : `${healthData.unhealthyTenants} Koneksi Terganggu`}
                  size="small"
                  sx={{
                    fontWeight: 600,
                    fontSize: '0.75rem',
                    height: 26,
                    bgcolor: isHealthy ? 'success.light' : 'warning.light',
                    color: isHealthy ? 'success.dark' : 'warning.dark',
                    border: '1px solid',
                    borderColor: isHealthy ? 'success.main' : 'warning.main',
                  }}
                />

                <Chip
                  icon={<IconDatabase size={15} color={theme.palette.secondary.dark} />}
                  label={`${healthData.healthyTenants ?? 0} / ${healthData.tenantsChecked ?? 0} Terhubung`}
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
              </Stack>
            )}
          </Box>

          {/* Right Action Button: Crisp and right-aligned */}
          <Box sx={{ flexShrink: 0, width: { xs: '100%', sm: 'auto' } }}>
            <Button
              fullWidth={false}
              variant="contained"
              color="secondary"
              onClick={fetchHealth}
              disabled={isLoading}
              startIcon={
                isLoading ? <CircularProgress size={14} color="inherit" /> : <IconRefresh size={16} />
              }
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
              {isLoading ? 'Memeriksa...' : 'Uji Ulang Seluruh Koneksi'}
            </Button>
          </Box>
        </Stack>
      </Card>

      {/* 2. Main Details Table Card (Sekat-Sekat Standard) */}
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
        <Box sx={{ p: 2.5, pb: 2 }}>
          <Typography variant="h3" sx={{ fontWeight: 700, color: 'grey.900', fontSize: '1.1rem' }}>
            Hasil Diagnostik Basis Data Tenant
          </Typography>
          <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', mt: 0.25 }}>
            Hasil uji ping koneksi real-time langsung ke masing-masing database sekolah.
          </Typography>
        </Box>

        <Box sx={{ px: 2.5, pb: 2.5 }}>
          {isLoading ? (
            <Box sx={{ py: 6, textAlign: 'center' }}>
              <CircularProgress size={28} color="secondary" />
            </Box>
          ) : healthData?.details?.length === 0 ? (
            <Box sx={{ py: 6, textAlign: 'center' }}>
              <Typography variant="body2" sx={{ color: 'grey.500' }}>
                Tidak ada tenant aktif untuk diperiksa.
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
              <Table aria-label="health status table">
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
                    <TableCell sx={{ px: 2, width: '25%' }}>Subdomain Tenant</TableCell>
                    <TableCell sx={{ px: 2, width: '20%' }}>Status Koneksi</TableCell>
                    <TableCell sx={{ px: 2, width: '40%' }}>Pesan Diagnosa Sistem</TableCell>
                    <TableCell align="right" sx={{ px: 2, width: '15%' }}>Tindakan</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {healthData?.details?.map((t) => (
                    <TableRow
                      key={t.slug}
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
                        <Typography
                          component="a"
                          href={`http://${t.slug}.localhost:3000`}
                          target="_blank"
                          rel="noreferrer"
                          sx={{
                            color: 'secondary.main',
                            fontWeight: 600,
                            fontSize: '0.825rem',
                            fontFamily: 'monospace',
                            textDecoration: 'none',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 0.5,
                            '&:hover': { textDecoration: 'underline' },
                          }}
                        >
                          {t.slug}.localhost:3000 <IconExternalLink size={13} />
                        </Typography>
                      </TableCell>

                      <TableCell sx={{ px: 2 }}>
                        <Chip
                          label={t.healthy ? 'TERHUBUNG' : 'GAGAL'}
                          size="small"
                          sx={{
                            fontSize: '0.6875rem',
                            fontWeight: 600,
                            height: 22,
                            bgcolor: t.healthy ? 'success.light' : 'error.light',
                            color: t.healthy ? 'success.dark' : 'error.dark',
                            border: '1px solid',
                            borderColor: t.healthy ? 'success.main' : 'error.main',
                          }}
                        />
                      </TableCell>

                      <TableCell sx={{ px: 2 }}>
                        <Typography sx={{ color: 'grey.800', fontSize: '0.8rem', fontFamily: 'monospace' }}>
                          {t.message}
                        </Typography>
                      </TableCell>

                      <TableCell align="right" sx={{ px: 2 }}>
                        <Button
                          size="small"
                          variant="outlined"
                          color="secondary"
                          onClick={() => navigate(`/tenants/${t.tenantId}`)}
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
  );
}

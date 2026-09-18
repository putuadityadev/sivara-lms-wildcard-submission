import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import {
  Box,
  Typography,
  Paper,
  Button,
  TextField,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  TablePagination,
  CircularProgress,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  IconPlus,
  IconSearch,
  IconRefresh,
  IconExternalLink,
  IconDatabase,
} from '@tabler/icons-react';
import useConfig from 'hooks/useConfig';
import consoleApiClient from '../../api/consoleApiClient';
import ProvisionModal from './ProvisionModal';

const STATUS_FILTERS = [
  { label: 'Semua Status', value: '' },
  { label: 'Aktif', value: 'active' },
  { label: 'Ditangguhkan', value: 'suspended' },
  { label: 'Inaktif', value: 'inactive' },
];

export default function TenantListView() {
  const theme = useTheme();
  const {
    state: { borderRadius },
  } = useConfig();
  const navigate = useNavigate();

  const [tenants, setTenants] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0); // 0-based for MUI TablePagination
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isProvisionOpen, setIsProvisionOpen] = useState(false);

  const fetchTenants = async () => {
    setIsLoading(true);
    try {
      const params = {
        page: page + 1,
        limit,
        search: search.trim() || undefined,
        status: statusFilter || undefined,
      };
      const res = await consoleApiClient.get('/tenants', { params });
      if (res?.success) {
        setTenants(res.tenants || []);
        setTotal(res.total || 0);
      }
    } catch (err) {
      console.error('Failed to load tenants:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTenants();
  }, [page, limit, statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(0);
    fetchTenants();
  };

  return (
    <Box>
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          gap: 2,
          mb: 3,
        }}
      >
        <Box>
          <Typography
            variant="h3"
            sx={{ fontWeight: 700, color: 'grey.900', mb: 0.5 }}
          >
            Manajemen Sekolah (Tenants)
          </Typography>
          <Typography variant="caption" sx={{ color: 'grey.600', fontSize: '0.85rem' }}>
            Kelola konfigurasi database, status aktif, dan akun admin setiap instansi sekolah
          </Typography>
        </Box>

        <Button
          variant="contained"
          color="secondary"
          onClick={() => setIsProvisionOpen(true)}
          startIcon={<IconPlus size={18} />}
          sx={{
            borderRadius: `${borderRadius}px`,
            px: 2.25,
            py: 1.1,
            fontWeight: 600,
            fontSize: '0.85rem',
            textTransform: 'none',
            boxShadow: 'none',
            '&:hover': { boxShadow: 'none' },
          }}
        >
          Daftarkan Sekolah Baru
        </Button>
      </Box>

      {/* Filter & Search Bar */}
      <Paper
        elevation={0}
        sx={{
          bgcolor: 'background.paper',
          border: `1px solid ${theme.palette.grey[200]}`,
          borderRadius: `${borderRadius}px`,
          p: 2,
          mb: 2.5,
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'stretch', md: 'center' },
          gap: 2,
        }}
      >
        {/* Status Chips */}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {STATUS_FILTERS.map((f) => {
            const isSelected = statusFilter === f.value;
            return (
              <Chip
                key={f.value}
                label={f.label}
                clickable
                onClick={() => {
                  setStatusFilter(f.value);
                  setPage(0);
                }}
                sx={{
                  bgcolor: isSelected ? 'secondary.light' : 'grey.50',
                  color: isSelected ? 'secondary.dark' : 'grey.700',
                  border: '1px solid',
                  borderColor: isSelected ? 'secondary.main' : 'grey.200',
                  fontWeight: isSelected ? 600 : 500,
                  fontSize: '0.78rem',
                  borderRadius: '8px',
                  '&:hover': {
                    bgcolor: isSelected ? 'secondary.light' : 'grey.100',
                  },
                }}
              />
            );
          })}
        </Box>

        {/* Search Input */}
        <Box component="form" onSubmit={handleSearchSubmit} sx={{ display: 'flex', gap: 1 }}>
          <TextField
            size="small"
            placeholder="Cari nama atau subdomain..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <IconSearch size={18} color={theme.palette.grey[500]} />
                </InputAdornment>
              ),
            }}
            sx={{
              minWidth: { xs: '100%', sm: 280 },
              '& .MuiOutlinedInput-root': {
                bgcolor: 'grey.50',
                borderRadius: '8px',
              },
            }}
          />
          <Tooltip title="Muat ulang tabel">
            <IconButton
              size="small"
              onClick={fetchTenants}
              sx={{
                bgcolor: 'grey.50',
                color: 'grey.700',
                border: `1px solid ${theme.palette.grey[200]}`,
                borderRadius: '8px',
                p: 1,
                '&:hover': { bgcolor: 'grey.100', color: 'secondary.main' },
              }}
            >
              <IconRefresh size={18} />
            </IconButton>
          </Tooltip>
        </Box>
      </Paper>

      {/* Main Table with clean border dividers ("sekat-sekat") */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: `${borderRadius}px`,
          border: `1px solid ${theme.palette.grey[200]}`,
          overflow: 'hidden',
          bgcolor: 'background.paper',
        }}
      >
        <TableContainer>
          <Table sx={{ minWidth: 700 }}>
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
                <TableCell sx={{ px: 2.5 }}>Nama Sekolah</TableCell>
                <TableCell>Subdomain Akses</TableCell>
                <TableCell>Database Name</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right" sx={{ px: 2.5 }}>Tindakan</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 6, borderBottom: 'none' }}>
                    <CircularProgress size={28} color="secondary" />
                  </TableCell>
                </TableRow>
              ) : tenants.length > 0 ? (
                tenants.map((tenant) => (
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
                    <TableCell sx={{ px: 2.5 }}>
                      <Typography sx={{ color: 'grey.900', fontWeight: 600, fontSize: '0.85rem' }}>
                        {tenant.name}
                      </Typography>
                      <Typography sx={{ color: 'grey.600', fontSize: '0.725rem' }}>
                        Admin: {tenant.adminName} ({tenant.adminEmail})
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography
                        component="a"
                        href={`http://${tenant.slug}.localhost:3000`}
                        target="_blank"
                        rel="noreferrer"
                        sx={{
                          color: 'secondary.main',
                          fontSize: '0.8125rem',
                          fontFamily: 'monospace',
                          fontWeight: 600,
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

                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                        <IconDatabase size={16} color={theme.palette.grey[500]} />
                        <Typography
                          sx={{
                            color: 'grey.700',
                            fontSize: '0.78rem',
                            fontFamily: 'monospace',
                          }}
                        >
                          {tenant.databaseName}
                        </Typography>
                      </Box>
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={tenant.status === 'active' ? 'Aktif' : tenant.status === 'suspended' ? 'Ditangguhkan' : tenant.status}
                        size="small"
                        sx={{
                          fontSize: '0.6875rem',
                          fontWeight: 600,
                          height: 22,
                          textTransform: 'uppercase',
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

                    <TableCell align="right" sx={{ px: 2.5 }}>
                      <Button
                        variant="outlined"
                        color="secondary"
                        size="small"
                        onClick={() => navigate(`/tenants/${tenant.id}`)}
                        sx={{
                          borderRadius: '6px',
                          px: 1.75,
                          py: 0.5,
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          textTransform: 'none',
                        }}
                      >
                        Detail & Kontrol
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 6, color: 'grey.500', borderBottom: 'none' }}>
                    Tidak ada sekolah yang cocok dengan pencarian atau filter.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Pagination */}
        <TablePagination
          component="div"
          count={total}
          page={page}
          onPageChange={(e, newPage) => setPage(newPage)}
          rowsPerPage={limit}
          onRowsPerPageChange={(e) => {
            setLimit(parseInt(e.target.value, 10));
            setPage(0);
          }}
          rowsPerPageOptions={[5, 10, 25, 50]}
          labelRowsPerPage="Baris per halaman:"
          sx={{
            color: 'grey.700',
            borderTop: `1px solid ${theme.palette.grey[200]}`,
          }}
        />
      </Paper>

      {/* Provisioning Modal */}
      <ProvisionModal
        open={isProvisionOpen}
        onClose={() => setIsProvisionOpen(false)}
        onSuccess={() => fetchTenants()}
      />
    </Box>
  );
}

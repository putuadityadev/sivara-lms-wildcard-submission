import React, { useState, useEffect } from 'react';
import { useTheme } from '@mui/material/styles';
import {
  Box,
  Typography,
  Paper,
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
import { IconRefresh } from '@tabler/icons-react';
import useConfig from 'hooks/useConfig';
import consoleApiClient from '../../api/consoleApiClient';

export default function ConsoleAuditLogView() {
  const theme = useTheme();
  const {
    state: { borderRadius },
  } = useConfig();

  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [limit, setLimit] = useState(10);
  const [isLoading, setIsLoading] = useState(true);

  const fetchLogs = async () => {
    setIsLoading(true);
    try {
      const res = await consoleApiClient.get('/dashboard/audit-logs', {
        params: { page: page + 1, limit },
      });
      if (res?.success) {
        setLogs(res.data || []);
        setTotal(res.pagination?.total || 0);
      }
    } catch (err) {
      console.error('Failed to load audit logs:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [page, limit]);

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h3" sx={{ fontWeight: 700, color: 'grey.900', mb: 0.5 }}>
            Audit Logs Platform
          </Typography>
          <Typography variant="caption" sx={{ color: 'grey.600', fontSize: '0.85rem' }}>
            Rekam jejak seluruh aktivitas administratif dan siklus hidup tenant sekolah
          </Typography>
        </Box>

        <Tooltip title="Muat ulang logs">
          <IconButton
            size="small"
            onClick={fetchLogs}
            sx={{
              bgcolor: 'background.paper',
              color: 'grey.700',
              border: `1px solid ${theme.palette.grey[200]}`,
              borderRadius: '8px',
              p: 1,
              '&:hover': { bgcolor: 'grey.50', color: 'secondary.main' },
            }}
          >
            <IconRefresh size={18} />
          </IconButton>
        </Tooltip>
      </Box>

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
          <Table sx={{ minWidth: 650 }}>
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
                <TableCell sx={{ px: 2.5 }}>Waktu (Timestamp)</TableCell>
                <TableCell>Tindakan / Event</TableCell>
                <TableCell>Target Tenant</TableCell>
                <TableCell sx={{ px: 2.5 }}>Rincian Detail</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 6, borderBottom: 'none' }}>
                    <CircularProgress size={28} color="secondary" />
                  </TableCell>
                </TableRow>
              ) : logs.length > 0 ? (
                logs.map((log) => (
                  <TableRow
                    key={log.id}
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
                      <Typography sx={{ color: 'grey.700', fontSize: '0.8rem', fontFamily: 'monospace' }}>
                        {new Date(log.createdAt).toLocaleString('id-ID')}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={log.action}
                        size="small"
                        sx={{
                          fontSize: '0.6875rem',
                          fontWeight: 600,
                          height: 22,
                          fontFamily: 'monospace',
                          bgcolor: 'secondary.light',
                          color: 'secondary.dark',
                          border: '1px solid',
                          borderColor: 'secondary.main',
                        }}
                      />
                    </TableCell>

                    <TableCell>
                      <Typography sx={{ color: 'grey.900', fontSize: '0.8rem', fontFamily: 'monospace', fontWeight: 600 }}>
                        {log.details?.slug || log.tenantId || '-'}
                      </Typography>
                    </TableCell>

                    <TableCell sx={{ px: 2.5 }}>
                      <Typography sx={{ color: 'grey.600', fontSize: '0.75rem', fontFamily: 'monospace' }}>
                        {JSON.stringify(log.details) !== '{}' ? JSON.stringify(log.details) : '-'}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 6, color: 'grey.500', borderBottom: 'none' }}>
                    Belum ada audit log terekam.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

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
          rowsPerPageOptions={[10, 25, 50]}
          labelRowsPerPage="Baris per halaman:"
          sx={{
            color: 'grey.700',
            borderTop: `1px solid ${theme.palette.grey[200]}`,
          }}
        />
      </Paper>
    </Box>
  );
}

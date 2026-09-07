// ==============================|| TEACHER PLOTTING (PEMETAAN GURU KE KELAS) TAB ||============================== //

import { useState, useMemo } from 'react';
import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import InputAdornment from '@mui/material/InputAdornment';
import Paper from '@mui/material/Paper';
import TableContainer from '@mui/material/TableContainer';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import TableBody from '@mui/material/TableBody';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';

// assets & icons
import {
  IconSearch,
  IconPlus,
  IconEdit,
  IconTrash,
  IconAffiliate,
  IconRefresh
} from '@tabler/icons-react';

import AnimateButton from 'ui-component/extended/AnimateButton';
import useConfig from 'hooks/useConfig';

export default function TeacherPlottingTab({
  plottings = [],
  classes = [],
  onAddPlotting,
  onEditPlotting,
  onDeletePlotting
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [classFilter, setClassFilter] = useState('all');

  const filteredPlottings = useMemo(() => {
    return plottings.filter((item) => {
      const matchSearch =
        item.teacherName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.subjectName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.className.toLowerCase().includes(searchQuery.toLowerCase());

      const matchClass = classFilter === 'all' || item.classId === classFilter;

      return matchSearch && matchClass;
    });
  }, [plottings, searchQuery, classFilter]);

  const handleReset = () => {
    setSearchQuery('');
    setClassFilter('all');
  };

  const isFiltering = searchQuery !== '' || classFilter !== 'all';

  const getInitials = (name = '') => {
    const parts = name.trim().split(' ');
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <Box>
      {/* 1. FILTER & TOOLBAR */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2, sm: 2.25 },
          mb: 2.5,
          bgcolor: 'background.paper',
          borderRadius: `${borderRadius}px`,
          border: `1px solid ${theme.palette.grey[200]}`
        }}
      >
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          alignItems={{ xs: 'stretch', sm: 'center' }}
          justifyContent="space-between"
        >
          {/* Search */}
          <TextField
            size="small"
            placeholder="Cari guru, mapel, atau rombel..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <IconSearch size="18px" color={theme.palette.text.secondary} />
                  </InputAdornment>
                )
              }
            }}
            sx={{
              width: { xs: '100%', sm: 300, md: 340 },
              '& .MuiOutlinedInput-root': { bgcolor: 'grey.50' }
            }}
          />

          <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" sx={{ gap: 1 }}>
            {/* Filter Rombel */}
            <TextField
              select
              size="small"
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              sx={{ minWidth: 170 }}
            >
              <MenuItem value="all">Semua Rombel</MenuItem>
              {classes.map((cls) => (
                <MenuItem key={cls.id} value={cls.id}>
                  {cls.name}
                </MenuItem>
              ))}
            </TextField>

            {isFiltering && (
              <Button
                variant="text"
                size="small"
                color="secondary"
                startIcon={<IconRefresh size="16px" />}
                onClick={handleReset}
                sx={{ minHeight: '38px', borderRadius: '8px' }}
              >
                Reset
              </Button>
            )}

            <AnimateButton>
              <Button
                variant="contained"
                color="secondary"
                size="small"
                startIcon={<IconPlus size="18px" />}
                onClick={onAddPlotting}
                sx={{
                  borderRadius: '8px',
                  minHeight: '38px',
                  px: 2,
                  fontWeight: 600,
                  boxShadow: 'none'
                }}
              >
                + Petakan Guru
              </Button>
            </AnimateButton>
          </Stack>
        </Stack>
      </Paper>

      {/* 2. TABLE */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: `${borderRadius}px`,
          border: `1px solid ${theme.palette.grey[200]}`,
          overflow: 'hidden',
          bgcolor: 'background.paper'
        }}
      >
        <TableContainer>
          <Table sx={{ minWidth: 680 }}>
            <TableHead>
              <TableRow sx={{ bgcolor: 'grey.50' }}>
                <TableCell sx={{ fontWeight: 600, color: 'text.primary', py: 1.5, fontSize: '0.8125rem' }}>
                  Guru Pengampu
                </TableCell>
                <TableCell sx={{ fontWeight: 600, color: 'text.primary', py: 1.5, fontSize: '0.8125rem' }}>
                  Mata Pelajaran
                </TableCell>
                <TableCell sx={{ fontWeight: 600, color: 'text.primary', py: 1.5, fontSize: '0.8125rem' }}>
                  Rombel Ditugaskan
                </TableCell>
                <TableCell sx={{ fontWeight: 600, color: 'text.primary', py: 1.5, fontSize: '0.8125rem' }}>
                  Alokasi Jam (JP)
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 600, color: 'text.primary', py: 1.5, fontSize: '0.8125rem' }}>
                  Aksi
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {filteredPlottings.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} sx={{ py: 5, textAlign: 'center' }}>
                    <Avatar
                      sx={{
                        width: 44,
                        height: 44,
                        mx: 'auto',
                        mb: 1.5,
                        bgcolor: 'grey.100',
                        color: 'text.secondary'
                      }}
                    >
                      <IconAffiliate size="22px" />
                    </Avatar>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                      Tidak Ada Pemetaan
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.8125rem' }}>
                      {isFiltering ? 'Tidak ada penugasan yang cocok dengan filter.' : 'Belum ada guru yang dipetakan ke rombel.'}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filteredPlottings.map((item) => (
                  <TableRow
                    key={item.id}
                    hover
                    sx={{
                      transition: 'background-color 0.15s ease-in-out',
                      '&:hover': { bgcolor: 'grey.50' }
                    }}
                  >
                    {/* Guru Pengampu */}
                    <TableCell sx={{ py: 1.5 }}>
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <Avatar
                          sx={{
                            width: 34,
                            height: 34,
                            fontSize: '0.78rem',
                            fontWeight: 600,
                            bgcolor: theme.palette.primary.light,
                            color: theme.palette.primary.dark
                          }}
                        >
                          {getInitials(item.teacherName)}
                        </Avatar>
                        <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.875rem' }}>
                          {item.teacherName}
                        </Typography>
                      </Stack>
                    </TableCell>

                    {/* Mata Pelajaran */}
                    <TableCell sx={{ py: 1.5 }}>
                      <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.primary' }}>
                        {item.subjectName}
                      </Typography>
                    </TableCell>

                    {/* Rombel */}
                    <TableCell sx={{ py: 1.5 }}>
                      <Chip
                        label={item.className}
                        size="small"
                        sx={{
                          bgcolor: 'secondary.light',
                          color: 'secondary.dark',
                          fontWeight: 600,
                          fontSize: '0.75rem',
                          height: '24px'
                        }}
                      />
                    </TableCell>

                    {/* Alokasi JP */}
                    <TableCell sx={{ py: 1.5 }}>
                      <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 500 }}>
                        {item.weeklyHours} JP / Minggu
                      </Typography>
                    </TableCell>

                    {/* Aksi */}
                    <TableCell align="right" sx={{ py: 1.5 }}>
                      <Stack direction="row" spacing={0.75} justifyContent="flex-end">
                        <Tooltip title="Ubah Plotting">
                          <IconButton
                            size="small"
                            onClick={() => onEditPlotting && onEditPlotting(item)}
                            sx={{
                              color: 'text.secondary',
                              borderRadius: '8px',
                              '&:hover': { bgcolor: 'primary.light', color: 'primary.dark' }
                            }}
                          >
                            <IconEdit size="18px" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Lepaskan Penugasan">
                          <IconButton
                            size="small"
                            onClick={() => onDeletePlotting && onDeletePlotting(item)}
                            sx={{
                              color: 'text.secondary',
                              borderRadius: '8px',
                              '&:hover': { bgcolor: 'error.light', color: 'error.main' }
                            }}
                          >
                            <IconTrash size="18px" />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
}

TeacherPlottingTab.propTypes = {
  plottings: PropTypes.array.isRequired,
  classes: PropTypes.array.isRequired,
  onAddPlotting: PropTypes.func.isRequired,
  onEditPlotting: PropTypes.func.isRequired,
  onDeletePlotting: PropTypes.func.isRequired
};

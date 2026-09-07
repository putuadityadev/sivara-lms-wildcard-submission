// ==============================|| SUBJECT & CURRICULUM MANAGEMENT TAB ||============================== //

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
  IconBooks,
  IconRefresh
} from '@tabler/icons-react';

import AnimateButton from 'ui-component/extended/AnimateButton';
import useConfig from 'hooks/useConfig';
import { SUBJECT_CATEGORIES } from './mockAcademicData';

export default function SubjectManagementTab({
  subjects = [],
  onAddSubject,
  onEditSubject,
  onDeleteSubject
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const filteredSubjects = useMemo(() => {
    return subjects.filter((sub) => {
      const matchSearch =
        sub.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sub.code.toLowerCase().includes(searchQuery.toLowerCase());

      const matchCategory = categoryFilter === 'all' || sub.category === categoryFilter;

      return matchSearch && matchCategory;
    });
  }, [subjects, searchQuery, categoryFilter]);

  const handleReset = () => {
    setSearchQuery('');
    setCategoryFilter('all');
  };

  const isFiltering = searchQuery !== '' || categoryFilter !== 'all';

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
            placeholder="Cari mata pelajaran atau kode..."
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
            {/* Filter Kategori */}
            <TextField
              select
              size="small"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              sx={{ minWidth: 170 }}
            >
              <MenuItem value="all">Semua Kategori</MenuItem>
              {SUBJECT_CATEGORIES.map((cat) => (
                <MenuItem key={cat} value={cat}>
                  {cat}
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
                onClick={onAddSubject}
                sx={{
                  borderRadius: '8px',
                  minHeight: '38px',
                  px: 2,
                  fontWeight: 600,
                  boxShadow: 'none'
                }}
              >
                + Tambah Mapel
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
                  Kode & Mata Pelajaran
                </TableCell>
                <TableCell sx={{ fontWeight: 600, color: 'text.primary', py: 1.5, fontSize: '0.8125rem' }}>
                  Kategori
                </TableCell>
                <TableCell sx={{ fontWeight: 600, color: 'text.primary', py: 1.5, fontSize: '0.8125rem' }}>
                  Beban Belajar
                </TableCell>
                <TableCell sx={{ fontWeight: 600, color: 'text.primary', py: 1.5, fontSize: '0.8125rem' }}>
                  Target KKTP (Nilai)
                </TableCell>
                <TableCell sx={{ fontWeight: 600, color: 'text.primary', py: 1.5, fontSize: '0.8125rem' }}>
                  Kurikulum
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 600, color: 'text.primary', py: 1.5, fontSize: '0.8125rem' }}>
                  Aksi
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {filteredSubjects.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} sx={{ py: 5, textAlign: 'center' }}>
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
                      <IconBooks size="22px" />
                    </Avatar>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                      Tidak Ada Mata Pelajaran
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.8125rem' }}>
                      {isFiltering ? 'Tidak ada mapel yang cocok dengan kriteria filter.' : 'Belum ada mata pelajaran.'}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filteredSubjects.map((sub) => (
                  <TableRow
                    key={sub.id}
                    hover
                    sx={{
                      transition: 'background-color 0.15s ease-in-out',
                      '&:hover': { bgcolor: 'grey.50' }
                    }}
                  >
                    {/* Kode & Nama */}
                    <TableCell sx={{ py: 1.5 }}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary' }}>
                          {sub.name}
                        </Typography>
                    </TableCell>

                    {/* Kategori */}
                    <TableCell sx={{ py: 1.5 }}>
                      <Chip
                        label={sub.category}
                        size="small"
                        sx={{
                          fontWeight: 600,
                          fontSize: '0.75rem',
                          height: '24px',
                          bgcolor: sub.category === 'Wajib Nasional' ? 'primary.light' : 'warning.light',
                          color: sub.category === 'Wajib Nasional' ? 'primary.dark' : 'warning.dark'
                        }}
                      />
                    </TableCell>

                    {/* Beban JP */}
                    <TableCell sx={{ py: 1.5 }}>
                      <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 500 }}>
                        {sub.weeklyHours} Jam Pelajaran (JP) / Minggu
                      </Typography>
                    </TableCell>

                    {/* KKTP */}
                    <TableCell sx={{ py: 1.5 }}>
                      <Chip
                        label={`KKTP ${sub.kktp}`}
                        size="small"
                        variant="outlined"
                        sx={{
                          fontWeight: 600,
                          fontSize: '0.75rem',
                          height: '22px',
                          borderColor: theme.palette.grey[300],
                          color: 'text.primary'
                        }}
                      />
                    </TableCell>

                    {/* Kurikulum */}
                    <TableCell sx={{ py: 1.5 }}>
                      <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.8125rem' }}>
                        {sub.curriculum}
                      </Typography>
                    </TableCell>

                    {/* Aksi */}
                    <TableCell align="right" sx={{ py: 1.5 }}>
                      <Stack direction="row" spacing={0.75} justifyContent="flex-end">
                        <Tooltip title="Edit Mapel">
                          <IconButton
                            size="small"
                            onClick={() => onEditSubject && onEditSubject(sub)}
                            sx={{
                              color: 'text.secondary',
                              borderRadius: '8px',
                              '&:hover': { bgcolor: 'primary.light', color: 'primary.dark' }
                            }}
                          >
                            <IconEdit size="18px" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Hapus Mapel">
                          <IconButton
                            size="small"
                            onClick={() => onDeleteSubject && onDeleteSubject(sub)}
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

SubjectManagementTab.propTypes = {
  subjects: PropTypes.array.isRequired,
  onAddSubject: PropTypes.func.isRequired,
  onEditSubject: PropTypes.func.isRequired,
  onDeleteSubject: PropTypes.func.isRequired
};

// ==============================|| CLASS & ROMBEL MANAGEMENT TAB ||============================== //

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
  IconBuildingArch,
  IconRefresh
} from '@tabler/icons-react';

import AnimateButton from 'ui-component/extended/AnimateButton';
import useConfig from 'hooks/useConfig';
import { GRADE_LEVEL_OPTIONS } from './mockAcademicData';

export default function ClassManagementTab({
  classes = [],
  onAddClass,
  onEditClass,
  onDeleteClass
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [gradeFilter, setGradeFilter] = useState('all');

  const filteredClasses = useMemo(() => {
    return classes.filter((cls) => {
      const matchSearch =
        cls.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (cls.homeroomTeacher && cls.homeroomTeacher.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (cls.room && cls.room.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchGrade = gradeFilter === 'all' || cls.grade === Number(gradeFilter);

      return matchSearch && matchGrade;
    });
  }, [classes, searchQuery, gradeFilter]);

  const handleReset = () => {
    setSearchQuery('');
    setGradeFilter('all');
  };

  const isFiltering = searchQuery !== '' || gradeFilter !== 'all';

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
          {/* Search Box */}
          <TextField
            size="small"
            placeholder="Cari rombel, ruang, atau wali kelas..."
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
            {/* Filter Tingkat */}
            <TextField
              select
              size="small"
              value={gradeFilter}
              onChange={(e) => setGradeFilter(e.target.value)}
              sx={{ minWidth: 160 }}
            >
              <MenuItem value="all">Semua Tingkat</MenuItem>
              {GRADE_LEVEL_OPTIONS.map((g) => (
                <MenuItem key={g.value} value={g.value}>
                  {g.label}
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
                onClick={onAddClass}
                sx={{
                  borderRadius: '8px',
                  minHeight: '38px',
                  px: 2,
                  fontWeight: 600,
                  boxShadow: 'none'
                }}
              >
                + Tambah Rombel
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
                  Nama Rombongan Belajar
                </TableCell>
                <TableCell sx={{ fontWeight: 600, color: 'text.primary', py: 1.5, fontSize: '0.8125rem' }}>
                  Tingkat
                </TableCell>
                <TableCell sx={{ fontWeight: 600, color: 'text.primary', py: 1.5, fontSize: '0.8125rem' }}>
                  Ruang Kelas
                </TableCell>
                <TableCell sx={{ fontWeight: 600, color: 'text.primary', py: 1.5, fontSize: '0.8125rem' }}>
                  Wali Kelas
                </TableCell>
                <TableCell sx={{ fontWeight: 600, color: 'text.primary', py: 1.5, fontSize: '0.8125rem' }}>
                  Kapasitas Siswa
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 600, color: 'text.primary', py: 1.5, fontSize: '0.8125rem' }}>
                  Aksi
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {filteredClasses.length === 0 ? (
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
                      <IconBuildingArch size="22px" />
                    </Avatar>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                      Tidak Ada Data Rombel
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.8125rem' }}>
                      {isFiltering ? 'Tidak ada kelas yang cocok dengan filter.' : 'Belum ada rombel yang didaftarkan.'}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filteredClasses.map((cls) => (
                  <TableRow
                    key={cls.id}
                    hover
                    sx={{
                      transition: 'background-color 0.15s ease-in-out',
                      '&:hover': { bgcolor: 'grey.50' }
                    }}
                  >
                    {/* Nama Rombel */}
                    <TableCell sx={{ py: 1.5 }}>
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <Box
                          sx={{
                            width: 34,
                            height: 34,
                            borderRadius: '8px',
                            bgcolor: 'primary.light',
                            color: 'primary.dark',
                            fontWeight: 700,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.875rem'
                          }}
                        >
                          {cls.grade}
                        </Box>
                        <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary' }}>
                          {cls.name}
                        </Typography>
                      </Stack>
                    </TableCell>

                    {/* Tingkat */}
                    <TableCell sx={{ py: 1.5 }}>
                      <Typography variant="body2" sx={{ color: 'text.primary' }}>
                        Tingkat {cls.grade} (Fase D)
                      </Typography>
                    </TableCell>

                    {/* Ruang Kelas */}
                    <TableCell sx={{ py: 1.5 }}>
                      <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.8125rem' }}>
                        {cls.room || '-'}
                      </Typography>
                    </TableCell>

                    {/* Wali Kelas */}
                    <TableCell sx={{ py: 1.5 }}>
                      <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.primary' }}>
                        {cls.homeroomTeacher || 'Belum Ditugaskan'}
                      </Typography>
                    </TableCell>

                    {/* Kapasitas */}
                    <TableCell sx={{ py: 1.5 }}>
                      <Chip
                        label={`${cls.studentCount || 0} / ${cls.maxCapacity || 34} Siswa`}
                        size="small"
                        sx={{
                          fontWeight: 600,
                          fontSize: '0.75rem',
                          height: '24px',
                          bgcolor: 'grey.100',
                          color: 'text.primary'
                        }}
                      />
                    </TableCell>

                    {/* Aksi */}
                    <TableCell align="right" sx={{ py: 1.5 }}>
                      <Stack direction="row" spacing={0.75} justifyContent="flex-end">
                        <Tooltip title="Edit Rombel">
                          <IconButton
                            size="small"
                            onClick={() => onEditClass && onEditClass(cls)}
                            sx={{
                              color: 'text.secondary',
                              borderRadius: '8px',
                              '&:hover': { bgcolor: 'primary.light', color: 'primary.dark' }
                            }}
                          >
                            <IconEdit size="18px" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Hapus Rombel">
                          <IconButton
                            size="small"
                            onClick={() => onDeleteClass && onDeleteClass(cls)}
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

ClassManagementTab.propTypes = {
  classes: PropTypes.array.isRequired,
  onAddClass: PropTypes.func.isRequired,
  onEditClass: PropTypes.func.isRequired,
  onDeleteClass: PropTypes.func.isRequired
};

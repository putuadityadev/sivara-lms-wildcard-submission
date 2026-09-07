// ==============================|| ACADEMIC SPREADSHEET MATRIX VIEW (GRID PENUGASAN GURU) ||============================== //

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
import Card from '@mui/material/Card';
import Divider from '@mui/material/Divider';
import TableContainer from '@mui/material/TableContainer';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import TableBody from '@mui/material/TableBody';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import LinearProgress from '@mui/material/LinearProgress';

// assets & icons
import {
  IconSearch,
  IconPlus,
  IconSparkles,
  IconEdit,
  IconTrash,
  IconBuildingArch,
  IconBooks
} from '@tabler/icons-react';

import AnimateButton from 'ui-component/extended/AnimateButton';
import useConfig from 'hooks/useConfig';

export default function AcademicMatrixView({
  classes = [],
  subjects = [],
  plottings = [],
  onCellClick,
  onApplyKurikulumMerdeka,
  onAddClass,
  onEditClass,
  onDeleteClass,
  onAddSubject,
  onEditSubject,
  onDeleteSubject
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  // Search & Grade Level Filter (Clean Single Dropdown)
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGrade, setSelectedGrade] = useState('all'); // 'all' | 7 | 8 | 9

  // Filtered classes (columns)
  const filteredClasses = useMemo(() => {
    if (selectedGrade === 'all') return classes;
    return classes.filter((c) => c.grade === Number(selectedGrade));
  }, [classes, selectedGrade]);

  // Filtered subjects (rows)
  const filteredSubjects = useMemo(() => {
    if (!searchQuery.trim()) return subjects;
    const lower = searchQuery.toLowerCase();
    return subjects.filter(
      (s) => s.name.toLowerCase().includes(lower) || s.code.toLowerCase().includes(lower)
    );
  }, [subjects, searchQuery]);

  // Quick lookup mapping for plottings: key = `${subjectId}_${classId}`
  const plottingMap = useMemo(() => {
    const map = {};
    plottings.forEach((p) => {
      map[`${p.subjectId}_${p.classId}`] = p;
    });
    return map;
  }, [plottings]);

  // Stats calculation
  const totalCells = subjects.length * classes.length;
  const assignedCells = plottings.length;
  const completionPercentage = totalCells > 0 ? Math.round((assignedCells / totalCells) * 100) : 0;
  const remainingCells = Math.max(0, totalCells - assignedCells);

  const getInitials = (name = '') => {
    const parts = name.trim().split(' ');
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <Card
      elevation={0}
      sx={{
        borderRadius: `${borderRadius}px`,
        border: `1px solid ${theme.palette.grey[200]}`,
        bgcolor: 'background.paper',
        overflow: 'hidden'
      }}
    >
      {/* 1. TOP TOOLBAR (SINGLE-ROW CLEAN LAYOUT, ZERO STACKING / WRAPPING) */}
      <Box sx={{ p: { xs: 2, sm: 2.25 }, pb: 2 }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={2}
          alignItems={{ xs: 'stretch', md: 'center' }}
          justifyContent="space-between"
        >
          {/* Left: Search Box + Single Grade Dropdown */}
          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ flexWrap: 'nowrap' }}>
            <TextField
              size="small"
              placeholder="Cari mata pelajaran..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <IconSearch size="17px" color={theme.palette.text.secondary} />
                    </InputAdornment>
                  )
                }
              }}
              sx={{
                width: { xs: '100%', sm: 220 },
                '& .MuiOutlinedInput-root': { bgcolor: 'grey.50' }
              }}
            />

            {/* Dropdown Tingkat */}
            <TextField
              select
              size="small"
              value={selectedGrade}
              onChange={(e) => setSelectedGrade(e.target.value)}
              sx={{
                minWidth: 155,
                '& .MuiOutlinedInput-root': { bgcolor: 'grey.50' }
              }}
            >
              <MenuItem value="all">Semua Tingkat ({classes.length})</MenuItem>
              {[7, 8, 9].map((g) => {
                const count = classes.filter((c) => c.grade === g).length;
                return (
                  <MenuItem key={g} value={g}>
                    Tingkat {g} ({count} Kelas)
                  </MenuItem>
                );
              })}
            </TextField>
          </Stack>

          {/* Right: Clean, Non-Wrapping Action Buttons */}
          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            sx={{ flexWrap: 'nowrap', justifyContent: { xs: 'flex-start', md: 'flex-end' } }}
          >
            {/* 1-Click Template Kurikulum Merdeka */}
            <Button
              variant="outlined"
              color="secondary"
              size="small"
              startIcon={<IconSparkles size="15px" />}
              onClick={onApplyKurikulumMerdeka}
              sx={{
                borderRadius: '8px',
                minHeight: '36px',
                px: 1.5,
                fontWeight: 600,
                fontSize: '0.8125rem',
                whiteSpace: 'nowrap'
              }}
            >
              Template Mapel
            </Button>

            {/* Tambah Rombel */}
            <Button
              variant="outlined"
              size="small"
              startIcon={<IconBuildingArch size="15px" />}
              onClick={onAddClass}
              sx={{
                borderRadius: '8px',
                minHeight: '36px',
                px: 1.5,
                fontWeight: 600,
                fontSize: '0.8125rem',
                borderColor: theme.palette.grey[300],
                color: 'text.primary',
                whiteSpace: 'nowrap'
              }}
            >
              + Rombel
            </Button>

            {/* Tambah Mapel */}
            <AnimateButton>
              <Button
                variant="contained"
                color="secondary"
                size="small"
                startIcon={<IconPlus size="15px" />}
                onClick={onAddSubject}
                sx={{
                  borderRadius: '8px',
                  minHeight: '36px',
                  px: 1.75,
                  fontWeight: 600,
                  fontSize: '0.8125rem',
                  boxShadow: 'none',
                  whiteSpace: 'nowrap'
                }}
              >
                + Mapel
              </Button>
            </AnimateButton>
          </Stack>
        </Stack>

        {/* Simplified Status Bar */}
        <Box sx={{ mt: 1.75, pt: 1.25, borderTop: `1px solid ${theme.palette.grey[100]}` }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.75 }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, fontSize: '0.75rem' }}>
              Progres Plotting: <strong style={{ color: theme.palette.text.primary }}>{assignedCells}</strong> dari{' '}
              <strong style={{ color: theme.palette.text.primary }}>{totalCells}</strong> Alokasi ({completionPercentage}%)
            </Typography>
            <Typography
              variant="caption"
              sx={{
                color: remainingCells === 0 ? 'success.dark' : 'secondary.dark',
                fontWeight: 600,
                fontSize: '0.75rem'
              }}
            >
              {remainingCells === 0 ? 'Semua Terisi (100%)' : `${remainingCells} Alokasi Kosong`}
            </Typography>
          </Stack>
          <LinearProgress
            variant="determinate"
            value={completionPercentage}
            color="secondary"
            sx={{ height: 5, borderRadius: 3, bgcolor: 'grey.100' }}
          />
        </Box>
      </Box>

      <Divider />

      {/* 2. SPREADSHEET MATRIX GRID TABLE (SCHEDULE TABLE SPREADSHEET STYLE) */}
      <TableContainer sx={{ maxHeight: 660 }}>
          <Table stickyHeader sx={{ minWidth: 780 }}>
            {/* Table Header: Columns are Classes */}
            <TableHead>
              <TableRow
                sx={{
                  '& th': {
                    bgcolor: 'grey.50',
                    borderBottom: `1px solid ${theme.palette.grey[300]}`,
                    py: 1.25
                  },
                  '& th:not(:last-of-type)': {
                    borderRight: `1px solid ${theme.palette.grey[200]}`
                  }
                }}
              >
                {/* Fixed Column 1: Subject Header */}
                <TableCell
                  sx={{
                    width: 250,
                    minWidth: 250,
                    position: 'sticky',
                    left: 0,
                    zIndex: 3,
                    bgcolor: 'grey.50 !important',
                    fontWeight: 700,
                    color: 'text.primary',
                    fontSize: '0.8125rem'
                  }}
                >
                  Mata Pelajaran & Beban
                </TableCell>

                {/* Class Columns */}
                {filteredClasses.map((cls) => (
                  <TableCell
                    key={cls.id}
                    align="center"
                    sx={{
                      minWidth: 160,
                      fontWeight: 600,
                      color: 'text.primary',
                      fontSize: '0.8125rem'
                    }}
                  >
                    <Stack direction="row" spacing={0.5} justifyContent="center" alignItems="center">
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                        {cls.name}
                      </Typography>
                      <Tooltip title="Edit Rombel">
                        <IconButton
                          size="small"
                          onClick={() => onEditClass && onEditClass(cls)}
                          sx={{ p: 0.2, color: 'text.secondary', '&:hover': { color: 'primary.main' } }}
                        >
                          <IconEdit size="13px" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Hapus Rombel">
                        <IconButton
                          size="small"
                          onClick={() => onDeleteClass && onDeleteClass(cls)}
                          sx={{ p: 0.2, color: 'text.secondary', '&:hover': { color: 'error.main' } }}
                        >
                          <IconTrash size="13px" />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.7rem', display: 'block' }}>
                      {cls.homeroomTeacher ? `Wali: ${cls.homeroomTeacher.split(',')[0]}` : 'Belum Ada Wali'}
                    </Typography>
                  </TableCell>
                ))}

                {/* Interactive Add Class Column Header (Rightmost Column) */}
                <TableCell
                  align="center"
                  sx={{
                    width: 130,
                    minWidth: 130,
                    bgcolor: 'grey.50',
                    borderBottom: `1px solid ${theme.palette.grey[300]}`,
                    py: 1
                  }}
                >
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<IconBuildingArch size="14px" />}
                    onClick={onAddClass}
                    sx={{
                      borderRadius: '8px',
                      py: 0.5,
                      px: 1.25,
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      borderColor: theme.palette.grey[300],
                      color: 'text.secondary',
                      whiteSpace: 'nowrap',
                      '&:hover': {
                        borderColor: 'secondary.main',
                        color: 'secondary.dark',
                        bgcolor: 'secondary.light'
                      }
                    }}
                  >
                    + Rombel
                  </Button>
                </TableCell>
              </TableRow>
            </TableHead>

            {/* Table Body: Rows are Subjects */}
            <TableBody>
              {filteredClasses.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={2} sx={{ py: 8, textAlign: 'center', borderBottom: 'none' }}>
                    <Box sx={{ maxWidth: 440, mx: 'auto' }}>
                      <Avatar
                        sx={{
                          width: 56,
                          height: 56,
                          mx: 'auto',
                          mb: 2,
                          bgcolor: 'secondary.light',
                          color: 'secondary.dark'
                        }}
                      >
                        <IconBuildingArch size="28px" />
                      </Avatar>
                      <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.75 }}>
                        {classes.length === 0 ? 'Belum Ada Rombongan Belajar' : `Tidak Ada Rombel di Tingkat ${selectedGrade}`}
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2.5, fontSize: '0.85rem', lineHeight: 1.6 }}>
                        {classes.length === 0
                          ? 'Tambahkan data rombel kelas terlebih dahulu agar matriks penugasan guru dapat ditampilkan.'
                          : `Belum ada rombongan belajar yang terdaftar untuk Tingkat ${selectedGrade}.`}
                      </Typography>
                      <Stack direction="row" spacing={1.5} justifyContent="center">
                        {selectedGrade !== 'all' && (
                          <Button variant="outlined" size="small" onClick={() => setSelectedGrade('all')} sx={{ borderRadius: '8px' }}>
                            Tampilkan Semua Tingkat
                          </Button>
                        )}
                        <Button
                          variant="contained"
                          color="secondary"
                          size="small"
                          startIcon={<IconPlus size="16px" />}
                          onClick={onAddClass}
                          sx={{ borderRadius: '8px' }}
                        >
                          + Tambah Rombel
                        </Button>
                      </Stack>
                    </Box>
                  </TableCell>
                </TableRow>
              ) : filteredSubjects.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={filteredClasses.length + 2} sx={{ py: 8, textAlign: 'center', borderBottom: 'none' }}>
                    <Box sx={{ maxWidth: 460, mx: 'auto' }}>
                      <Avatar
                        sx={{
                          width: 56,
                          height: 56,
                          mx: 'auto',
                          mb: 2,
                          bgcolor: searchQuery ? 'grey.100' : 'secondary.light',
                          color: searchQuery ? 'text.secondary' : 'secondary.dark'
                        }}
                      >
                        {searchQuery ? <IconSearch size="28px" /> : <IconBooks size="28px" />}
                      </Avatar>
                      <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.75 }}>
                        {searchQuery ? 'Mata Pelajaran Tidak Ditemukan' : 'Belum Ada Mata Pelajaran'}
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2.5, fontSize: '0.85rem', lineHeight: 1.6 }}>
                        {searchQuery ? (
                          <>
                            Tidak ada mata pelajaran yang cocok dengan pencarian &ldquo;<strong>{searchQuery}</strong>&rdquo;. Silakan periksa kata kunci Anda.
                          </>
                        ) : (
                          'Daftar mata pelajaran belum tersedia. Muat 10 mapel standar Kurikulum Merdeka atau tambahkan mata pelajaran baru.'
                        )}
                      </Typography>

                      <Stack direction="row" spacing={1.5} justifyContent="center">
                        {searchQuery ? (
                          <Button
                            variant="outlined"
                            color="secondary"
                            size="small"
                            onClick={() => setSearchQuery('')}
                            sx={{ borderRadius: '8px' }}
                          >
                            Bersihkan Pencarian
                          </Button>
                        ) : (
                          <>
                            <Button
                              variant="contained"
                              color="secondary"
                              size="small"
                              startIcon={<IconSparkles size="16px" />}
                              onClick={onApplyKurikulumMerdeka}
                              sx={{ borderRadius: '8px' }}
                            >
                              Standar Kurikulum Merdeka
                            </Button>
                            <Button
                              variant="outlined"
                              size="small"
                              startIcon={<IconPlus size="16px" />}
                              onClick={onAddSubject}
                              sx={{ borderRadius: '8px' }}
                            >
                              + Tambah Mapel
                            </Button>
                          </>
                        )}
                      </Stack>
                    </Box>
                  </TableCell>
                </TableRow>
              ) : (
                <>
                  {filteredSubjects.map((sub) => (
                  <TableRow
                    key={sub.id}
                    hover
                    sx={{
                      '& td': {
                        borderBottom: `1px solid ${theme.palette.grey[200]}`,
                        py: 1.15
                      },
                      '& td:not(:last-of-type)': {
                        borderRight: `1px solid ${theme.palette.grey[200]}`
                      }
                    }}
                  >
                  {/* Fixed Column 1: Subject Info */}
                  <TableCell
                    sx={{
                      position: 'sticky',
                      left: 0,
                      zIndex: 1,
                      bgcolor: 'background.paper',
                      boxShadow: '2px 0 6px -2px rgba(0,0,0,0.05)'
                    }}
                  >
                    <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between">
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                          {sub.name}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.72rem', display: 'block', mt: 0.25 }}>
                          {sub.weeklyHours} JP/Minggu • KKTP {sub.kktp}
                        </Typography>
                      </Box>

                      {/* Subject Quick Actions */}
                      <Stack direction="row" spacing={0.2}>
                        <Tooltip title="Ubah Mapel">
                          <IconButton
                            size="small"
                            onClick={() => onEditSubject && onEditSubject(sub)}
                            sx={{ p: 0.2, color: 'text.secondary', '&:hover': { color: 'primary.main' } }}
                          >
                            <IconEdit size="13px" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Hapus Mapel">
                          <IconButton
                            size="small"
                            onClick={() => onDeleteSubject && onDeleteSubject(sub)}
                            sx={{ p: 0.2, color: 'text.secondary', '&:hover': { color: 'error.main' } }}
                          >
                            <IconTrash size="13px" />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </Stack>
                  </TableCell>

                  {/* Matrix Cells: Teacher Assignment for (Subject x Class) */}
                  {filteredClasses.map((cls) => {
                    const plot = plottingMap[`${sub.id}_${cls.id}`];
                    const isAssigned = Boolean(plot);

                    return (
                      <TableCell
                        key={cls.id}
                        align="center"
                        sx={{
                          p: 0.75,
                          bgcolor: isAssigned ? 'inherit' : 'rgba(244, 246, 248, 0.35)'
                        }}
                      >
                        {isAssigned ? (
                          /* Cell Assigned: Clean Pill with Teacher Name */
                          <Box
                            onClick={() => onCellClick(sub, cls, plot)}
                            sx={{
                              py: 0.75,
                              px: 1,
                              borderRadius: '8px',
                              bgcolor: 'primary.light',
                              border: `1px solid ${theme.palette.primary.main}30`,
                              cursor: 'pointer',
                              textAlign: 'center',
                              transition: 'all 0.15s ease-in-out',
                              '&:hover': {
                                bgcolor: 'primary.main',
                                color: '#ffffff',
                                boxShadow: '0 2px 8px rgba(103, 58, 183, 0.25)',
                                '& .teacher-name': { color: '#ffffff' },
                                '& .teacher-initial': { bgcolor: '#ffffff', color: 'primary.main' }
                              }
                            }}
                          >
                            <Stack direction="row" spacing={0.75} alignItems="center" justifyContent="center">
                              <Avatar
                                className="teacher-initial"
                                sx={{
                                  width: 20,
                                  height: 20,
                                  fontSize: '0.625rem',
                                  fontWeight: 700,
                                  bgcolor: 'primary.main',
                                  color: '#ffffff'
                                }}
                              >
                                {getInitials(plot.teacherName)}
                              </Avatar>
                              <Typography
                                className="teacher-name"
                                variant="caption"
                                sx={{
                                  fontWeight: 600,
                                  color: 'primary.dark',
                                  fontSize: '0.75rem',
                                  maxWidth: 120,
                                  whiteSpace: 'nowrap',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis'
                                }}
                              >
                                {plot.teacherName.split(',')[0]}
                              </Typography>
                            </Stack>
                          </Box>
                        ) : (
                          /* Cell Unassigned: 1-Click Fast Setup Button */
                          <Button
                            variant="text"
                            size="small"
                            onClick={() => onCellClick(sub, cls, null)}
                            startIcon={<IconPlus size="12px" />}
                            sx={{
                              width: '100%',
                              py: 0.65,
                              px: 0.75,
                              borderRadius: '8px',
                              border: '1px dashed',
                              borderColor: theme.palette.grey[300],
                              color: 'text.secondary',
                              fontSize: '0.72rem',
                              fontWeight: 500,
                              textTransform: 'none',
                              '&:hover': {
                                bgcolor: 'grey.100',
                                borderColor: 'secondary.main',
                                color: 'secondary.dark'
                              }
                            }}
                          >
                            Pilih Guru
                          </Button>
                        )}
                      </TableCell>
                    );
                  })}

                  {/* Empty cell aligned with Add Class header column */}
                  <TableCell
                    align="center"
                    sx={{
                      bgcolor: 'rgba(244, 246, 248, 0.4)',
                      color: 'text.disabled',
                      fontSize: '0.75rem',
                      borderBottom: `1px solid ${theme.palette.grey[200]}`
                    }}
                  >
                    —
                  </TableCell>
                </TableRow>
              ))}

              {/* Interactive Add Subject Row (Bottom of Subject List) */}
              <TableRow sx={{ bgcolor: 'grey.50' }}>
                <TableCell
                  sx={{
                    position: 'sticky',
                    left: 0,
                    zIndex: 1,
                    bgcolor: 'grey.50',
                    py: 1.25,
                    px: 2,
                    boxShadow: '2px 0 6px -2px rgba(0,0,0,0.05)',
                    borderBottom: 'none'
                  }}
                >
                  <Button
                    variant="text"
                    color="secondary"
                    size="small"
                    startIcon={<IconPlus size="15px" />}
                    onClick={onAddSubject}
                    sx={{
                      fontWeight: 600,
                      fontSize: '0.8125rem',
                      p: 0,
                      '&:hover': { bgcolor: 'transparent', textDecoration: 'underline' }
                    }}
                  >
                    + Tambah Mapel Baru
                  </Button>
                </TableCell>

                {/* Empty cells across class columns */}
                {filteredClasses.map((cls) => (
                  <TableCell
                    key={cls.id}
                    sx={{
                      bgcolor: 'grey.50',
                      borderRight: `1px solid ${theme.palette.grey[200]}`,
                      borderBottom: 'none'
                    }}
                  />
                ))}
                <TableCell sx={{ bgcolor: 'grey.50', borderBottom: 'none' }} />
              </TableRow>
            </>
          )}
        </TableBody>
          </Table>
        </TableContainer>
    </Card>
  );
}

AcademicMatrixView.propTypes = {
  classes: PropTypes.array.isRequired,
  subjects: PropTypes.array.isRequired,
  plottings: PropTypes.array.isRequired,
  onCellClick: PropTypes.func.isRequired,
  onApplyKurikulumMerdeka: PropTypes.func.isRequired,
  onAddClass: PropTypes.func.isRequired,
  onEditClass: PropTypes.func.isRequired,
  onDeleteClass: PropTypes.func.isRequired,
  onAddSubject: PropTypes.func.isRequired,
  onEditSubject: PropTypes.func.isRequired,
  onDeleteSubject: PropTypes.func.isRequired
};

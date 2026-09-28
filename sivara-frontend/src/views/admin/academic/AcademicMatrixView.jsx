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
import Card from '@mui/material/Card';
import Divider from '@mui/material/Divider';
import TableContainer from '@mui/material/TableContainer';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import TableBody from '@mui/material/TableBody';
import Avatar from '@mui/material/Avatar';
import Tooltip from '@mui/material/Tooltip';
import LinearProgress from '@mui/material/LinearProgress';

// assets & icons
import {
  IconSearch,
  IconPlus,
  IconSparkles,
  IconUserCheck,
  IconBooks,
  IconBuildingArch,
  IconClock,
  IconCalendarTime
} from '@tabler/icons-react';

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

  // Search & Grade Level Filter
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
      (s) => s.name.toLowerCase().includes(lower) || (s.code && s.code.toLowerCase().includes(lower))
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
      {/* 1. TOP TOOLBAR (CLEAN, FOCUSED LAYOUT) */}
      <Box sx={{ p: { xs: 2, sm: 2.25 }, pb: 2 }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={2}
          alignItems={{ xs: 'stretch', md: 'center' }}
          justifyContent="space-between"
        >
          {/* Left: Search Box + Grade Dropdown */}
          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ flexWrap: 'wrap', gap: 1 }}>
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
                width: { xs: '100%', sm: 230 },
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
                minWidth: 160,
                '& .MuiOutlinedInput-root': { bgcolor: 'grey.50' }
              }}
            >
              <MenuItem value="all">Semua Tingkat ({classes.length} Kelas)</MenuItem>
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

          {/* Right: Kurikulum Merdeka Template */}
          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            sx={{ justifyContent: { xs: 'flex-start', md: 'flex-end' } }}
          >
            <Button
              variant="outlined"
              color="secondary"
              size="small"
              startIcon={<IconSparkles size="15px" />}
              onClick={onApplyKurikulumMerdeka}
              sx={{
                borderRadius: '8px',
                minHeight: '36px',
                px: 1.75,
                fontWeight: 500,
                fontSize: '0.8125rem',
                whiteSpace: 'nowrap'
              }}
            >
              Template Kurikulum Merdeka
            </Button>
          </Stack>
        </Stack>

        {/* Progress Status Bar */}
        <Box sx={{ mt: 1.75, pt: 1.25, borderTop: `1px solid ${theme.palette.grey[100]}` }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.75 }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 500, fontSize: '0.75rem' }}>
              Progres Penugasan:{' '}
              <strong style={{ color: theme.palette.text.primary, fontWeight: 600 }}>{assignedCells}</strong> dari{' '}
              <strong style={{ color: theme.palette.text.primary, fontWeight: 600 }}>{totalCells}</strong> Alokasi ({completionPercentage}%)
            </Typography>
            <Typography
              variant="caption"
              sx={{
                color: remainingCells === 0 ? 'success.dark' : 'text.secondary',
                fontWeight: 500,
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
            sx={{ height: 4, borderRadius: 2, bgcolor: 'grey.100' }}
          />
        </Box>
      </Box>

      <Divider />

      {/* 2. SPREADSHEET MATRIX GRID TABLE */}
      <TableContainer sx={{ maxHeight: 680 }}>
        <Table stickyHeader sx={{ minWidth: 700 }}>
          {/* Table Header: Classes */}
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
                  width: 240,
                  minWidth: 240,
                  position: 'sticky',
                  left: 0,
                  zIndex: 3,
                  bgcolor: 'grey.50 !important',
                  fontWeight: 600,
                  color: 'grey.700',
                  fontSize: '0.8125rem'
                }}
              >
                Mata Pelajaran
              </TableCell>

              {/* Class Columns */}
              {filteredClasses.map((cls) => (
                <TableCell
                  key={cls.id}
                  align="center"
                  sx={{
                    minWidth: 145,
                    maxWidth: 180,
                    fontWeight: 500,
                    color: 'grey.700',
                    fontSize: '0.8125rem',
                    py: 1.25,
                    px: 1
                  }}
                >
                  <Typography
                    variant="subtitle2"
                    sx={{
                      fontWeight: 600,
                      color: 'text.primary',
                      fontSize: '0.8125rem'
                    }}
                  >
                    {cls.name}
                  </Typography>

                  {cls.homeroomTeacher ? (
                    <Tooltip title={`Wali Kelas: ${cls.homeroomTeacher}`} arrow placement="top">
                      <Box
                        sx={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 0.4,
                          mt: 0.4,
                          px: 0.75,
                          py: 0.15,
                          borderRadius: '4px',
                          bgcolor: 'success.light',
                          color: 'success.dark',
                          maxWidth: '100%'
                        }}
                      >
                        <IconUserCheck size="12px" stroke={2} />
                        <Typography
                          variant="caption"
                          sx={{
                            fontSize: '0.6875rem',
                            fontWeight: 500,
                            color: 'inherit',
                            maxWidth: 120,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                          }}
                        >
                          {cls.homeroomTeacher.split(',')[0]}
                        </Typography>
                      </Box>
                    </Tooltip>
                  ) : (
                    <Typography
                      variant="caption"
                      sx={{
                        color: 'grey.400',
                        fontSize: '0.6875rem',
                        fontWeight: 400,
                        mt: 0.4,
                        display: 'block'
                      }}
                    >
                      Wali: —
                    </Typography>
                  )}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>

          {/* Table Body: Subjects */}
          <TableBody>
            {filteredClasses.length === 0 ? (
              <TableRow>
                <TableCell colSpan={2} sx={{ py: 8, textAlign: 'center', borderBottom: 'none' }}>
                  <Box sx={{ maxWidth: 440, mx: 'auto' }}>
                    <Avatar
                      sx={{
                        width: 52,
                        height: 52,
                        mx: 'auto',
                        mb: 2,
                        bgcolor: 'grey.100',
                        color: 'text.secondary'
                      }}
                    >
                      <IconBuildingArch size="26px" />
                    </Avatar>
                    <Typography variant="h4" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.75 }}>
                      {classes.length === 0 ? 'Belum Ada Rombongan Belajar' : `Tidak Ada Rombel di Tingkat ${selectedGrade}`}
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2, fontSize: '0.8125rem' }}>
                      {classes.length === 0
                        ? 'Tambahkan data rombel kelas terlebih dahulu pada menu Rombongan Belajar.'
                        : `Belum ada rombongan belajar yang terdaftar untuk Tingkat ${selectedGrade}.`}
                    </Typography>
                    {selectedGrade !== 'all' && (
                      <Button variant="outlined" size="small" onClick={() => setSelectedGrade('all')} sx={{ borderRadius: '8px' }}>
                        Tampilkan Semua Tingkat
                      </Button>
                    )}
                  </Box>
                </TableCell>
              </TableRow>
            ) : filteredSubjects.length === 0 ? (
              <TableRow>
                <TableCell colSpan={filteredClasses.length + 1} sx={{ py: 8, textAlign: 'center', borderBottom: 'none' }}>
                  <Box sx={{ maxWidth: 460, mx: 'auto' }}>
                    <Avatar
                      sx={{
                        width: 52,
                        height: 52,
                        mx: 'auto',
                        mb: 2,
                        bgcolor: searchQuery ? 'grey.100' : 'secondary.light',
                        color: searchQuery ? 'text.secondary' : 'secondary.dark'
                      }}
                    >
                      {searchQuery ? <IconSearch size="26px" /> : <IconBooks size="26px" />}
                    </Avatar>
                    <Typography variant="h4" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.75 }}>
                      {searchQuery ? 'Mata Pelajaran Tidak Ditemukan' : 'Belum Ada Mata Pelajaran'}
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2.5, fontSize: '0.8125rem' }}>
                      {searchQuery ? (
                        <>
                          Tidak ada mata pelajaran yang cocok dengan pencarian &ldquo;<strong>{searchQuery}</strong>&rdquo;. Silakan periksa kata kunci Anda.
                        </>
                      ) : (
                        'Daftar mata pelajaran belum tersedia. Gunakan tombol di bawah untuk memuat standar Kurikulum Merdeka.'
                      )}
                    </Typography>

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
                      <Button
                        variant="contained"
                        color="secondary"
                        size="small"
                        startIcon={<IconSparkles size="16px" />}
                        onClick={onApplyKurikulumMerdeka}
                        sx={{ borderRadius: '8px' }}
                      >
                        Terapkan Standar Kurikulum Merdeka
                      </Button>
                    )}
                  </Box>
                </TableCell>
              </TableRow>
            ) : (
              filteredSubjects.map((sub) => (
                <TableRow
                  key={sub.id}
                  hover
                  sx={{
                    '& td': {
                      borderBottom: `1px solid ${theme.palette.grey[200]}`,
                      py: 0.85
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
                      boxShadow: '2px 0 6px -2px rgba(0,0,0,0.06)',
                      width: 240,
                      minWidth: 240,
                      maxWidth: 260,
                      py: 1,
                      px: 2
                    }}
                  >
                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: 600,
                        color: 'text.primary',
                        fontSize: '0.8125rem',
                        lineHeight: 1.3
                      }}
                    >
                      {sub.name}
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{
                        color: 'text.secondary',
                        fontSize: '0.715rem',
                        fontWeight: 400,
                        display: 'block',
                        mt: 0.25
                      }}
                    >
                      {sub.weeklyHours} JP/Minggu {sub.code ? `• ${sub.code}` : ''}
                    </Typography>
                  </TableCell>

                  {/* Matrix Cells: Teacher Assignment for (Subject x Class) */}
                  {filteredClasses.map((cls) => {
                    const plot = plottingMap[`${sub.id}_${cls.id}`];
                    const isAssigned = Boolean(plot);

                    return (
                      <TableCell
                        key={cls.id}
                        align="center"
                        onClick={() => onCellClick(sub, cls, plot || null)}
                        sx={{
                          p: 0.65,
                          cursor: 'pointer',
                          transition: 'background-color 0.15s ease-in-out',
                          '&:hover': {
                            bgcolor: isAssigned ? 'primary.light' : 'grey.100',
                            '& .empty-cell-btn': {
                              opacity: 1,
                              transform: 'scale(1)'
                            },
                            '& .empty-cell-icon': {
                              opacity: 0
                            }
                          }
                        }}
                      >
                        {isAssigned ? (
                          /* Cell Assigned: Clean Pill with Teacher Name & Avatar + Schedule Badge */
                          <Tooltip
                            title={
                              <Box sx={{ p: 0.25 }}>
                                <Typography variant="subtitle2" sx={{ color: '#fff', fontWeight: 600, fontSize: '0.75rem' }}>
                                  {plot.teacherName}
                                </Typography>
                                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.7rem', display: 'block' }}>
                                  {sub.name} • {cls.name}
                                </Typography>
                                <Typography variant="caption" sx={{ color: 'secondary.light', fontSize: '0.7rem', display: 'block', mt: 0.35 }}>
                                  Jadwal: {plot.schedule || 'Belum diatur'} • Ruang: {plot.room || cls.room || 'Ruang Kelas'}
                                </Typography>
                                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.66rem', display: 'block', mt: 0.25 }}>
                                  Klik untuk ubah guru atau jadwal tatap muka
                                </Typography>
                              </Box>
                            }
                            arrow
                            placement="top"
                          >
                            <Box
                              sx={{
                                py: 0.6,
                                px: 0.85,
                                borderRadius: '6px',
                                bgcolor: '#f5f3ff',
                                border: '1px solid #ddd6fe',
                                textAlign: 'center',
                                transition: 'all 0.15s ease-in-out',
                                '&:hover': {
                                  bgcolor: 'primary.light',
                                  borderColor: 'primary.main',
                                  boxShadow: '0 2px 8px rgba(103, 58, 183, 0.18)'
                                }
                              }}
                            >
                              <Stack direction="row" spacing={0.75} alignItems="center" justifyContent="center">
                                <Avatar
                                  sx={{
                                    width: 22,
                                    height: 22,
                                    fontSize: '0.625rem',
                                    fontWeight: 600,
                                    bgcolor: 'primary.main',
                                    color: '#ffffff'
                                  }}
                                >
                                  {getInitials(plot.teacherName)}
                                </Avatar>
                                <Typography
                                  variant="caption"
                                  sx={{
                                    fontWeight: 500,
                                    color: 'primary.dark',
                                    fontSize: '0.75rem',
                                    maxWidth: 110,
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis'
                                  }}
                                >
                                  {plot.teacherName.split(',')[0]}
                                </Typography>
                              </Stack>

                              {/* Subtle Schedule Badge */}
                              {plot.schedule ? (
                                <Stack
                                  direction="row"
                                  spacing={0.35}
                                  alignItems="center"
                                  justifyContent="center"
                                  sx={{
                                    mt: 0.35,
                                    px: 0.6,
                                    py: 0.15,
                                    borderRadius: '4px',
                                    bgcolor: 'rgba(103, 58, 183, 0.08)',
                                    width: 'fit-content',
                                    mx: 'auto'
                                  }}
                                >
                                  <IconClock size={10} color={theme.palette.secondary.main} />
                                  <Typography
                                    variant="caption"
                                    sx={{
                                      fontSize: '0.67rem',
                                      fontWeight: 500,
                                      color: 'secondary.dark',
                                      lineHeight: 1.15,
                                      whiteSpace: 'nowrap'
                                    }}
                                  >
                                    {plot.schedule}
                                  </Typography>
                                </Stack>
                              ) : (
                                <Typography
                                  variant="caption"
                                  sx={{
                                    display: 'block',
                                    fontSize: '0.65rem',
                                    color: 'grey.400',
                                    mt: 0.25,
                                    lineHeight: 1.15
                                  }}
                                >
                                  Jadwal: —
                                </Typography>
                              )}
                            </Box>
                          </Tooltip>
                        ) : (
                          /* Cell Unassigned: Calm resting state with smooth hover affordance */
                          <Box
                            sx={{
                              minHeight: 34,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              position: 'relative'
                            }}
                          >
                            {/* Resting subtle icon */}
                            <Box
                              className="empty-cell-icon"
                              sx={{
                                width: 22,
                                height: 22,
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: 'grey.300',
                                transition: 'opacity 0.15s ease'
                              }}
                            >
                              <IconPlus size="13px" stroke={1.5} />
                            </Box>

                            {/* Hover button */}
                            <Box
                              className="empty-cell-btn"
                              sx={{
                                position: 'absolute',
                                opacity: 0,
                                transform: 'scale(0.95)',
                                transition: 'all 0.15s ease-in-out',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 0.5,
                                px: 1,
                                py: 0.45,
                                borderRadius: '6px',
                                bgcolor: 'background.paper',
                                border: `1px dashed ${theme.palette.secondary.main}`,
                                color: 'secondary.dark',
                                fontSize: '0.72rem',
                                fontWeight: 500,
                                whiteSpace: 'nowrap',
                                boxShadow: '0 1px 4px rgba(0,0,0,0.06)'
                              }}
                            >
                              <IconPlus size="11px" stroke={2} />
                              <span>Pilih Guru</span>
                            </Box>
                          </Box>
                        )}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))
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
  onAddClass: PropTypes.func,
  onEditClass: PropTypes.func,
  onDeleteClass: PropTypes.func,
  onAddSubject: PropTypes.func,
  onEditSubject: PropTypes.func,
  onDeleteSubject: PropTypes.func
};

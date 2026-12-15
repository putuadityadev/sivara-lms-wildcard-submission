// ==============================|| USER LIST TABLE (MINIMALIST, CLEAN, SCANNABLE & PAGINATED) ||============================== //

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
import TablePagination from '@mui/material/TablePagination';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import CircularProgress from '@mui/material/CircularProgress';

// assets & icons
import {
  IconSearch,
  IconFilter,
  IconEye,
  IconEdit,
  IconKey,
  IconTrash,
  IconDotsVertical,
  IconRefresh
} from '@tabler/icons-react';

import useConfig from 'hooks/useConfig';

const DEFAULT_CLASSES = [
  { id: '7-A', label: 'Kelas 7-A' },
  { id: '7-B', label: 'Kelas 7-B' },
  { id: '7-C', label: 'Kelas 7-C' },
  { id: '8-A', label: 'Kelas 8-A' },
  { id: '8-B', label: 'Kelas 8-B' },
  { id: '8-C', label: 'Kelas 8-C' },
  { id: '9-A', label: 'Kelas 9-A' },
  { id: '9-B', label: 'Kelas 9-B' }
];

const DEFAULT_SUBJECTS = [
  'Ilmu Pengetahuan Alam (IPA)',
  'Matematika',
  'Bahasa Indonesia',
  'Bahasa Inggris',
  'Informatika',
  'Pendidikan Jasmani & Olahraga (PJOK)',
  'Pendidikan Pancasila (PPKn)',
  'Seni Budaya',
  'Prakarya & Kewirausahaan',
  'Pendidikan Agama & Budi Pekerti'
];

const DEFAULT_DEPARTMENTS = [
  'Tata Usaha & Kepegawaian',
  'IT & Operator Dapodik',
  'Perpustakaan Sekolah',
  'Keuangan & Administrasi BOS',
  'Laboratorium & Sarpras'
];

export default function UserListTable({
  userType = 'student', // 'student' | 'teacher' | 'staff'
  data = [],
  totalCount, // If provided, enables server-side pagination (e.g. 847)
  page = 0,
  rowsPerPage = 10,
  onPageChange,
  onRowsPerPageChange,
  searchQuery: controlledSearchQuery,
  onSearchChange,
  filterValue: controlledFilterValue,
  onFilterChange,
  onResetFilters,
  onViewDetail,
  onEditUser,
  onResetPassword,
  onDeleteUser,
  classes = [],
  subjects = [],
  departments = [],
  isLoading = false
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  const isServerSide = totalCount !== undefined;

  // Local state fallbacks if not controlled
  const [internalSearch, setInternalSearch] = useState('');
  const [internalFilter, setInternalFilter] = useState('all');
  const [clientPage, setClientPage] = useState(0);
  const [clientRowsPerPage, setClientRowsPerPage] = useState(10);

  const activeSearch = controlledSearchQuery !== undefined ? controlledSearchQuery : internalSearch;
  const activeFilter = controlledFilterValue !== undefined ? controlledFilterValue : internalFilter;

  const handleSearchInputChange = (e) => {
    const val = e.target.value;
    if (onSearchChange) {
      onSearchChange(val);
    } else {
      setInternalSearch(val);
      setClientPage(0);
    }
  };

  const handleFilterSelectChange = (e) => {
    const val = e.target.value;
    if (onFilterChange) {
      onFilterChange(val);
    } else {
      setInternalFilter(val);
      setClientPage(0);
    }
  };

  const handleReset = () => {
    if (onResetFilters) {
      onResetFilters();
    } else {
      setInternalSearch('');
      setInternalFilter('all');
      setClientPage(0);
    }
  };

  const classList =
    classes && classes.length > 0
      ? classes.map((c) => ({ id: c.id, label: c.name || c.label || `Kelas ${c.id}` }))
      : DEFAULT_CLASSES;

  const subjectList =
    subjects && subjects.length > 0
      ? subjects.map((s) => (typeof s === 'string' ? s : s.name || s.code))
      : DEFAULT_SUBJECTS;

  const departmentList =
    departments && departments.length > 0 ? departments : DEFAULT_DEPARTMENTS;

  // Action Menu State per row
  const [anchorEl, setAnchorEl] = useState(null);
  const [activeMenuUser, setActiveMenuUser] = useState(null);

  const handleOpenMenu = (event, user) => {
    setAnchorEl(event.currentTarget);
    setActiveMenuUser(user);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
    setActiveMenuUser(null);
  };

  // Client-side filtering (only used when !isServerSide)
  const filteredData = useMemo(() => {
    if (isServerSide) return data;
    return data.filter((item) => {
      // 1. Search Query Match
      const searchLower = activeSearch.toLowerCase();
      const matchSearch =
        item.name.toLowerCase().includes(searchLower) ||
        (item.email && item.email.toLowerCase().includes(searchLower)) ||
        (item.nis && String(item.nis).includes(searchLower)) ||
        (item.nip && String(item.nip).includes(searchLower));

      // 2. Category Filter Match
      let matchCategory = true;
      if (activeFilter !== 'all') {
        if (userType === 'student') {
          matchCategory =
            item.rombelId === activeFilter ||
            item.classId === activeFilter ||
            item.grade === activeFilter;
        } else if (userType === 'teacher') {
          matchCategory =
            item.subject === activeFilter ||
            (item.subjects && item.subjects.includes(activeFilter));
        } else if (userType === 'staff') {
          matchCategory = item.department === activeFilter;
        }
      }

      return matchSearch && matchCategory;
    });
  }, [data, activeSearch, activeFilter, userType, isServerSide]);

  // Compute displayed rows and pagination values
  const rowsToDisplay = isServerSide
    ? data
    : filteredData.slice(
        clientPage * clientRowsPerPage,
        clientPage * clientRowsPerPage + clientRowsPerPage
      );

  const totalItemCount = isServerSide ? totalCount : filteredData.length;
  const currentPage = isServerSide ? page : clientPage;
  const currentRowsPerPage = isServerSide ? rowsPerPage : clientRowsPerPage;

  const handlePageChangeInternal = (event, newPage) => {
    if (isServerSide && onPageChange) {
      onPageChange(event, newPage);
    } else {
      setClientPage(newPage);
    }
  };

  const handleRowsPerPageChangeInternal = (event) => {
    const newLimit = parseInt(event.target.value, 10);
    if (isServerSide && onRowsPerPageChange) {
      onRowsPerPageChange(event);
    } else {
      setClientRowsPerPage(newLimit);
      setClientPage(0);
    }
  };

  const isFilteringActive = activeSearch !== '' || activeFilter !== 'all';

  // Helper avatar initials
  const getInitials = (name = '') => {
    const parts = name.trim().split(' ');
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <Box>
      {/* 1. FILTER & SEARCH TOOLBAR */}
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
            placeholder={
              userType === 'student'
                ? 'Cari nama atau NIS siswa...'
                : userType === 'teacher'
                  ? 'Cari nama atau NIP guru...'
                  : userType === 'principal'
                    ? 'Cari nama atau NIP kepala sekolah...'
                    : 'Cari nama staf atau NIP...'
            }
            value={activeSearch}
            onChange={handleSearchInputChange}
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
              width: { xs: '100%', sm: 320, md: 360 },
              '& .MuiOutlinedInput-root': {
                bgcolor: 'grey.50'
              }
            }}
          />

          {/* Filter Dropdown */}
          <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap">
            {userType === 'student' && (
              <TextField
                select
                size="small"
                value={activeFilter}
                onChange={handleFilterSelectChange}
                sx={{ minWidth: 180 }}
              >
                <MenuItem value="all">Semua Tingkat/Kelas</MenuItem>
                <MenuItem value="7">Tingkat Kelas 7</MenuItem>
                <MenuItem value="8">Tingkat Kelas 8</MenuItem>
                <MenuItem value="9">Tingkat Kelas 9</MenuItem>
                {classList.map((cls) => (
                  <MenuItem key={cls.id} value={cls.id}>
                    {cls.label}
                  </MenuItem>
                ))}
              </TextField>
            )}

            {userType === 'teacher' && (
              <TextField
                select
                size="small"
                value={activeFilter}
                onChange={handleFilterSelectChange}
                sx={{ minWidth: 220 }}
              >
                <MenuItem value="all">Semua Mata Pelajaran</MenuItem>
                {subjectList.map((sub) => (
                  <MenuItem key={sub} value={sub}>
                    {sub}
                  </MenuItem>
                ))}
              </TextField>
            )}

            {userType === 'staff' && (
              <TextField
                select
                size="small"
                value={activeFilter}
                onChange={handleFilterSelectChange}
                sx={{ minWidth: 200 }}
              >
                <MenuItem value="all">Semua Unit Kerja</MenuItem>
                {departmentList.map((dept) => (
                  <MenuItem key={dept} value={dept}>
                    {dept}
                  </MenuItem>
                ))}
              </TextField>
            )}

            {/* Reset Filter Button */}
            {isFilteringActive && (
              <Button
                variant="text"
                size="small"
                color="secondary"
                startIcon={<IconRefresh size="16px" />}
                onClick={handleReset}
                sx={{ minHeight: '38px', borderRadius: '8px', px: 1.5 }}
              >
                Reset
              </Button>
            )}
          </Stack>
        </Stack>
      </Paper>

      {/* 2. MAIN DATA TABLE */}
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
          <Table sx={{ minWidth: 700 }}>
            <TableHead sx={{ bgcolor: 'grey.50' }}>
              <TableRow
                sx={{
                  '& th': {
                    borderBottom: `1px solid ${theme.palette.grey[300]}`,
                    py: 1.5,
                    fontWeight: 500,
                    color: 'grey.700',
                    fontSize: '0.8125rem'
                  },
                  '& th:not(:last-of-type)': {
                    borderRight: `1px solid ${theme.palette.grey[200]}`
                  }
                }}
              >
                <TableCell sx={{ fontWeight: 500, color: 'grey.700', py: 1.5, fontSize: '0.8125rem' }}>
                  {userType === 'student'
                    ? 'Nama Siswa'
                    : userType === 'teacher'
                      ? 'Nama Guru'
                      : userType === 'principal'
                        ? 'Nama Kepala Sekolah'
                        : 'Nama Staf'}
                </TableCell>

                <TableCell sx={{ fontWeight: 500, color: 'grey.700', py: 1.5, fontSize: '0.8125rem' }}>
                  {userType === 'student' ? 'NIS / NISN' : 'NIP'}
                </TableCell>

                {userType === 'student' && (
                  <TableCell sx={{ fontWeight: 500, color: 'grey.700', py: 1.5, fontSize: '0.8125rem' }}>
                    Kelas
                  </TableCell>
                )}

                {userType === 'teacher' && (
                  <>
                    <TableCell sx={{ fontWeight: 500, color: 'grey.700', py: 1.5, fontSize: '0.8125rem' }}>
                      Mata Pelajaran
                    </TableCell>
                    <TableCell sx={{ fontWeight: 500, color: 'grey.700', py: 1.5, fontSize: '0.8125rem' }}>
                      Status
                    </TableCell>
                  </>
                )}

                {userType === 'principal' && (
                  <>
                    <TableCell sx={{ fontWeight: 500, color: 'grey.700', py: 1.5, fontSize: '0.8125rem' }}>
                      Jabatan & Penugasan
                    </TableCell>
                    <TableCell sx={{ fontWeight: 500, color: 'grey.700', py: 1.5, fontSize: '0.8125rem' }}>
                      Hak Akses & Supervisi
                    </TableCell>
                  </>
                )}

                {userType === 'staff' && (
                  <>
                    <TableCell sx={{ fontWeight: 500, color: 'grey.700', py: 1.5, fontSize: '0.8125rem' }}>
                      Jabatan & Unit Kerja
                    </TableCell>
                    <TableCell sx={{ fontWeight: 500, color: 'grey.700', py: 1.5, fontSize: '0.8125rem' }}>
                      Hak Akses
                    </TableCell>
                  </>
                )}

                <TableCell sx={{ fontWeight: 500, color: 'grey.700', py: 1.5, fontSize: '0.8125rem' }}>
                  Email
                </TableCell>

                <TableCell align="right" sx={{ fontWeight: 500, color: 'grey.700', py: 1.5, fontSize: '0.8125rem' }}>
                  Aksi
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} sx={{ py: 6, textAlign: 'center' }}>
                    <CircularProgress size={32} color="secondary" />
                    <Typography variant="body2" sx={{ mt: 1.5, color: 'text.secondary' }}>
                      Memuat data {userType === 'student' ? 'siswa' : userType === 'teacher' ? 'guru' : userType === 'principal' ? 'kepala sekolah' : 'staf'}...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : rowsToDisplay.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} sx={{ py: 6, textAlign: 'center' }}>
                    <Box sx={{ maxWidth: 360, mx: 'auto' }}>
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
                        <IconFilter size="22px" />
                      </Avatar>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                        Tidak Ada Pengguna
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2, fontSize: '0.8125rem' }}>
                        {isFilteringActive
                          ? 'Tidak ada data yang cocok dengan kriteria pencarian atau filter Anda.'
                          : `Belum ada data ${userType === 'student' ? 'siswa' : userType === 'teacher' ? 'guru' : userType === 'principal' ? 'kepala sekolah' : 'staf'} yang terdaftar.`}
                      </Typography>
                      {isFilteringActive && (
                        <Button
                          variant="outlined"
                          size="small"
                          color="secondary"
                          onClick={handleReset}
                          sx={{ borderRadius: '8px' }}
                        >
                          Reset Pencarian
                        </Button>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
              ) : (
                rowsToDisplay.map((user) => {
                  const initials = getInitials(user.name || user.fullName);
                  const isMale = user.gender === 'L';
                  const primarySubject = user.subject || (user.subjects && user.subjects[0]) || 'Umum';
                  const extraSubjects = (user.subjects || []).filter((s) => s !== primarySubject);

                  return (
                    <TableRow
                      key={user.id}
                      hover
                      sx={{
                        '&:hover': { bgcolor: 'grey.50' },
                        transition: 'background-color 0.15s ease',
                        '& td, & th': {
                          borderBottom: `1px solid ${theme.palette.grey[200]}`,
                          py: 1.5
                        },
                        '& td:not(:last-of-type), & th:not(:last-of-type)': {
                          borderRight: `1px solid ${theme.palette.grey[200]}`
                        },
                        '&:last-child td, &:last-child th': {
                          borderBottom: 0
                        }
                      }}
                    >
                      {/* ================= COLUMN: NAMA ================= */}
                      <TableCell sx={{ py: 1.5 }}>
                        <Stack direction="row" spacing={1.5} alignItems="center">
                          <Avatar
                            sx={{
                              width: 36,
                              height: 36,
                              fontSize: '0.8125rem',
                              fontWeight: 600,
                              bgcolor: isMale ? 'primary.light' : 'secondary.light',
                              color: isMale ? 'primary.dark' : 'secondary.dark'
                            }}
                          >
                            {initials}
                          </Avatar>
                          <Box>
                            <Typography
                              variant="subtitle2"
                              sx={{
                                fontWeight: 600,
                                color: 'text.primary',
                                cursor: 'pointer',
                                '&:hover': { color: 'primary.main', textDecoration: 'underline' }
                              }}
                              onClick={() => onViewDetail && onViewDetail(user)}
                            >
                              {user.name || user.fullName}
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                              {user.gender === 'L' ? 'Laki-laki' : 'Perempuan'}
                            </Typography>
                          </Box>
                        </Stack>
                      </TableCell>

                      {/* ================= COLUMN: NIS / NIP ================= */}
                      <TableCell sx={{ py: 1.5 }}>
                        <Stack spacing={0.25}>
                          <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.primary', fontSize: '0.8125rem' }}>
                            {userType === 'student' ? user.nis : user.nip}
                          </Typography>
                          {userType === 'student' && user.nisn && user.nisn !== user.nis && (
                            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                              NISN: {user.nisn}
                            </Typography>
                          )}
                        </Stack>
                      </TableCell>

                      {/* ================= COLUMN: SISWA (KELAS) ================= */}
                      {userType === 'student' && (
                        <TableCell sx={{ py: 1.5 }}>
                          <Chip
                            label={user.className || (user.grade ? `Kelas ${user.grade}` : '-')}
                            size="small"
                            sx={{
                              bgcolor: 'primary.light',
                              color: 'primary.dark',
                              fontWeight: 500,
                              fontSize: '0.75rem',
                              height: '24px'
                            }}
                          />
                        </TableCell>
                      )}

                      {/* ================= COLUMNS: GURU (MAPEL & STATUS) ================= */}
                      {userType === 'teacher' && (
                        <>
                          <TableCell sx={{ py: 1.5 }}>
                            <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap">
                              <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.primary' }}>
                                {primarySubject}
                              </Typography>
                              {extraSubjects.length > 0 && (
                                <Tooltip title={`Mapel tambahan: ${extraSubjects.join(', ')}`} arrow>
                                  <Chip
                                    label={`+${extraSubjects.length} Mapel`}
                                    size="small"
                                    variant="outlined"
                                    sx={{
                                      height: '20px',
                                      fontSize: '0.68rem',
                                      fontWeight: 500,
                                      borderColor: theme.palette.grey[300],
                                      color: 'text.secondary',
                                      cursor: 'help'
                                    }}
                                  />
                                </Tooltip>
                              )}
                            </Stack>
                          </TableCell>

                          <TableCell sx={{ py: 1.5 }}>
                            <Chip
                              label={user.employmentType || 'PNS'}
                              size="small"
                              sx={{
                                fontWeight: 500,
                                fontSize: '0.75rem',
                                height: '24px',
                                bgcolor:
                                  user.employmentType === 'PNS'
                                    ? 'primary.light'
                                    : user.employmentType === 'PPPK'
                                      ? 'warning.light'
                                      : 'grey.100',
                                color:
                                  user.employmentType === 'PNS'
                                    ? 'primary.dark'
                                    : user.employmentType === 'PPPK'
                                      ? 'warning.dark'
                                      : 'grey.800'
                              }}
                            />
                          </TableCell>
                        </>
                      )}

                      {/* ================= COLUMNS: TENDIK (JABATAN & HAK AKSES) ================= */}
                      {userType === 'staff' && (
                        <>
                          <TableCell sx={{ py: 1.5 }}>
                            <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.primary' }}>
                              {user.roleTitle || 'Staf Administrasi'}
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                              {user.department || 'Tata Usaha & Kepegawaian'}
                            </Typography>
                          </TableCell>

                          <TableCell sx={{ py: 1.5 }}>
                            <Chip
                              label={user.accessLevel || 'Staff Admin'}
                              size="small"
                              sx={{
                                fontWeight: 500,
                                fontSize: '0.75rem',
                                height: '24px',
                                bgcolor: user.accessLevel === 'Super Admin' ? 'error.light' : 'secondary.light',
                                color: user.accessLevel === 'Super Admin' ? 'error.dark' : 'secondary.dark'
                              }}
                            />
                          </TableCell>
                        </>
                      )}

                      {/* ================= COLUMNS: KEPALA SEKOLAH (JABATAN & HAK AKSES) ================= */}
                      {userType === 'principal' && (
                        <>
                          <TableCell sx={{ py: 1.5 }}>
                            <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                              Kepala Sekolah
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                              {user.department || 'Pimpinan Satuan Pendidikan'}
                            </Typography>
                          </TableCell>

                          <TableCell sx={{ py: 1.5 }}>
                            <Chip
                              label="Supervisi & Eksekutif"
                              size="small"
                              sx={{
                                fontWeight: 600,
                                fontSize: '0.75rem',
                                height: '24px',
                                bgcolor: 'secondary.light',
                                color: 'secondary.dark'
                              }}
                            />
                          </TableCell>
                        </>
                      )}

                      {/* ================= COLUMN: EMAIL ================= */}
                      <TableCell sx={{ py: 1.5 }}>
                        <Typography variant="body2" sx={{ color: 'text.primary', fontSize: '0.8125rem' }}>
                          {user.email}
                        </Typography>
                      </TableCell>

                      {/* ================= COLUMN: AKSI ================= */}
                      <TableCell align="right" sx={{ py: 1.5 }}>
                        <Stack direction="row" spacing={0.75} justifyContent="flex-end" alignItems="center">
                          <Button
                            variant="outlined"
                            size="small"
                            startIcon={<IconEye size="15px" />}
                            onClick={() => onViewDetail && onViewDetail(user)}
                            sx={{
                              borderRadius: '8px',
                              minHeight: '32px',
                              px: 1.5,
                              fontSize: '0.78rem',
                              fontWeight: 600,
                              borderColor: theme.palette.grey[300],
                              color: 'text.primary',
                              '&:hover': {
                                borderColor: 'primary.main',
                                bgcolor: 'primary.light',
                                color: 'primary.dark'
                              }
                            }}
                          >
                            Detail
                          </Button>

                          <IconButton
                            size="small"
                            onClick={(e) => handleOpenMenu(e, user)}
                            sx={{
                              color: 'text.secondary',
                              borderRadius: '8px',
                              '&:hover': { bgcolor: 'grey.100' }
                            }}
                          >
                            <IconDotsVertical size="18px" />
                          </IconButton>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* 3. TABLE PAGINATION */}
        <TablePagination
          component="div"
          count={totalItemCount}
          page={currentPage}
          onPageChange={handlePageChangeInternal}
          rowsPerPage={currentRowsPerPage}
          onRowsPerPageChange={handleRowsPerPageChangeInternal}
          rowsPerPageOptions={[10, 25, 50, 100]}
          labelRowsPerPage="Baris per halaman:"
          labelDisplayedRows={({ from, to, count }) =>
            `${from}–${to} dari ${count !== -1 ? count : `lebih dari ${to}`} ${
              userType === 'student' ? 'siswa' : userType === 'teacher' ? 'guru' : 'staf'
            }`
          }
          sx={{
            borderTop: `1px solid ${theme.palette.grey[200]}`,
            bgcolor: 'background.paper',
            '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': {
              fontSize: '0.8125rem',
              color: 'text.secondary'
            }
          }}
        />
      </Paper>

      {/* Row Context Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleCloseMenu}
        slotProps={{
          paper: {
            sx: {
              borderRadius: '8px',
              minWidth: 170,
              boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
              border: `1px solid ${theme.palette.grey[200]}`
            }
          }
        }}
      >
        <MenuItem
          onClick={() => {
            const u = activeMenuUser;
            handleCloseMenu();
            if (onEditUser && u) onEditUser(u);
          }}
        >
          <ListItemIcon>
            <IconEdit size="16px" color={theme.palette.text.primary} />
          </ListItemIcon>
          <ListItemText primaryTypographyProps={{ variant: 'body2', fontWeight: 500 }}>
            Edit Data
          </ListItemText>
        </MenuItem>

        <MenuItem
          onClick={() => {
            const u = activeMenuUser;
            handleCloseMenu();
            if (onResetPassword && u) onResetPassword(u);
          }}
        >
          <ListItemIcon>
            <IconKey size="16px" color={theme.palette.warning.dark} />
          </ListItemIcon>
          <ListItemText primaryTypographyProps={{ variant: 'body2', fontWeight: 500 }}>
            Reset Password
          </ListItemText>
        </MenuItem>

        <MenuItem
          onClick={() => {
            const u = activeMenuUser;
            handleCloseMenu();
            if (onDeleteUser && u) onDeleteUser(u);
          }}
          sx={{ color: 'error.main' }}
        >
          <ListItemIcon>
            <IconTrash size="16px" color={theme.palette.error.main} />
          </ListItemIcon>
          <ListItemText primaryTypographyProps={{ variant: 'body2', fontWeight: 500, color: 'error.main' }}>
            Hapus Pengguna
          </ListItemText>
        </MenuItem>
      </Menu>
    </Box>
  );
}

UserListTable.propTypes = {
  userType: PropTypes.oneOf(['student', 'teacher', 'staff', 'principal']),
  data: PropTypes.array,
  totalCount: PropTypes.number,
  page: PropTypes.number,
  rowsPerPage: PropTypes.number,
  onPageChange: PropTypes.func,
  onRowsPerPageChange: PropTypes.func,
  searchQuery: PropTypes.string,
  onSearchChange: PropTypes.func,
  filterValue: PropTypes.string,
  onFilterChange: PropTypes.func,
  onResetFilters: PropTypes.func,
  onViewDetail: PropTypes.func,
  onEditUser: PropTypes.func,
  onResetPassword: PropTypes.func,
  onDeleteUser: PropTypes.func,
  classes: PropTypes.array,
  subjects: PropTypes.array,
  departments: PropTypes.array,
  isLoading: PropTypes.bool
};

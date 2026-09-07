// ==============================|| USER LIST TABLE (MINIMALIST, CLEAN & SCANNABLE) ||============================== //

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
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';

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
import { AVAILABLE_CLASSES, AVAILABLE_SUBJECTS, AVAILABLE_DEPARTMENTS } from './mockUsersData';

export default function UserListTable({
  userType = 'student', // 'student' | 'teacher' | 'staff'
  data = [],
  onViewDetail,
  onEditUser,
  onResetPassword,
  onDeleteUser
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [filterValue, setFilterValue] = useState('all');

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

  // Filter logic
  const filteredData = useMemo(() => {
    return data.filter((item) => {
      // 1. Search Query Match
      const searchLower = searchQuery.toLowerCase();
      const matchSearch =
        item.name.toLowerCase().includes(searchLower) ||
        (item.email && item.email.toLowerCase().includes(searchLower)) ||
        (item.nis && item.nis.includes(searchLower)) ||
        (item.nip && item.nip.includes(searchLower));

      // 2. Category Filter Match
      let matchCategory = true;
      if (filterValue !== 'all') {
        if (userType === 'student') {
          matchCategory = item.rombelId === filterValue;
        } else if (userType === 'teacher') {
          // Check primary subject or in subjects array
          matchCategory =
            item.subject === filterValue || (item.subjects && item.subjects.includes(filterValue));
        } else if (userType === 'staff') {
          matchCategory = item.department === filterValue;
        }
      }

      return matchSearch && matchCategory;
    });
  }, [data, searchQuery, filterValue, userType]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setFilterValue('all');
  };

  const isFilteringActive = searchQuery !== '' || filterValue !== 'all';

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
                  : 'Cari nama staf atau NIP...'
            }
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
              width: { xs: '100%', sm: 320, md: 360 },
              '& .MuiOutlinedInput-root': {
                bgcolor: 'grey.50'
              }
            }}
          />

          {/* Filter Dropdown */}
          <Stack direction="row" spacing={1.5} alignItems="center">
            {userType === 'student' && (
              <TextField
                select
                size="small"
                value={filterValue}
                onChange={(e) => setFilterValue(e.target.value)}
                sx={{ minWidth: 160 }}
              >
                <MenuItem value="all">Semua Kelas</MenuItem>
                {AVAILABLE_CLASSES.map((cls) => (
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
                value={filterValue}
                onChange={(e) => setFilterValue(e.target.value)}
                sx={{ minWidth: 210 }}
              >
                <MenuItem value="all">Semua Mata Pelajaran</MenuItem>
                {AVAILABLE_SUBJECTS.map((sub) => (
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
                value={filterValue}
                onChange={(e) => setFilterValue(e.target.value)}
                sx={{ minWidth: 200 }}
              >
                <MenuItem value="all">Semua Unit Kerja</MenuItem>
                {AVAILABLE_DEPARTMENTS.map((dept) => (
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
                onClick={handleResetFilters}
                sx={{ minHeight: '38px', borderRadius: '8px', px: 1.5 }}
              >
                Reset
              </Button>
            )}
          </Stack>
        </Stack>
      </Paper>

      {/* 2. MAIN DATA TABLE (CLEAN, BREATHABLE, SINGLE-LINE DATA) */}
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
            <TableHead>
              <TableRow sx={{ bgcolor: 'grey.50' }}>
                <TableCell sx={{ fontWeight: 600, color: 'text.primary', py: 1.5, fontSize: '0.8125rem' }}>
                  {userType === 'student' ? 'Nama Siswa' : userType === 'teacher' ? 'Nama Guru' : 'Nama Staf'}
                </TableCell>

                {userType === 'student' && (
                  <TableCell sx={{ fontWeight: 600, color: 'text.primary', py: 1.5, fontSize: '0.8125rem' }}>
                    Kelas
                  </TableCell>
                )}

                {userType === 'teacher' && (
                  <>
                    <TableCell sx={{ fontWeight: 600, color: 'text.primary', py: 1.5, fontSize: '0.8125rem' }}>
                      Mata Pelajaran
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, color: 'text.primary', py: 1.5, fontSize: '0.8125rem' }}>
                      Status Kepegawaian
                    </TableCell>
                  </>
                )}

                {userType === 'staff' && (
                  <>
                    <TableCell sx={{ fontWeight: 600, color: 'text.primary', py: 1.5, fontSize: '0.8125rem' }}>
                      Jabatan & Unit Kerja
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, color: 'text.primary', py: 1.5, fontSize: '0.8125rem' }}>
                      Level Akses
                    </TableCell>
                  </>
                )}

                <TableCell sx={{ fontWeight: 600, color: 'text.primary', py: 1.5, fontSize: '0.8125rem' }}>
                  Email
                </TableCell>

                <TableCell align="right" sx={{ fontWeight: 600, color: 'text.primary', py: 1.5, fontSize: '0.8125rem' }}>
                  Aksi
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {filteredData.length === 0 ? (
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
                          ? 'Tidak ada data yang cocok dengan kriteria filter saat ini.'
                          : 'Belum ada data pada direktori ini.'}
                      </Typography>
                      {isFilteringActive && (
                        <Button variant="outlined" size="small" onClick={handleResetFilters}>
                          Bersihkan Filter
                        </Button>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
              ) : (
                filteredData.map((user) => {
                  const teacherSubjects = user.subjects || (user.subject ? [user.subject] : []);
                  const primarySubject = teacherSubjects[0] || user.subject || '-';
                  const extraSubjects = teacherSubjects.slice(1);

                  return (
                    <TableRow
                      key={user.id}
                      hover
                      sx={{
                        transition: 'background-color 0.15s ease-in-out',
                        '&:hover': {
                          bgcolor: 'grey.50'
                        }
                      }}
                    >
                      {/* ================= COLUMN 1: NAMA & PROFIL ================= */}
                      <TableCell sx={{ py: 1.5 }}>
                        <Stack direction="row" spacing={1.5} alignItems="center">
                          <Avatar
                            sx={{
                              width: 36,
                              height: 36,
                              fontSize: '0.8rem',
                              fontWeight: 600,
                              bgcolor:
                                userType === 'student'
                                  ? theme.palette.success.light
                                  : userType === 'teacher'
                                    ? theme.palette.primary.light
                                    : theme.palette.warning.light,
                              color:
                                userType === 'student'
                                  ? theme.palette.success.dark
                                  : userType === 'teacher'
                                    ? theme.palette.primary.dark
                                    : theme.palette.warning.dark
                            }}
                          >
                            {getInitials(user.name)}
                          </Avatar>
                          <Box>
                            <Typography
                              variant="subtitle1"
                              onClick={() => onViewDetail && onViewDetail(user)}
                              sx={{
                                fontWeight: 600,
                                color: 'text.primary',
                                cursor: 'pointer',
                                fontSize: '0.875rem',
                                '&:hover': { color: 'primary.main', textDecoration: 'underline' }
                              }}
                            >
                              {user.name}
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>
                              {userType === 'student'
                                ? `NIS: ${user.nis}`
                                : userType === 'teacher'
                                  ? user.nip !== '-'
                                    ? `NIP: ${user.nip}`
                                    : 'Guru Non-NIP'
                                  : user.nip !== '-'
                                    ? `NIP: ${user.nip}`
                                    : 'Staf Non-NIP'}
                            </Typography>
                          </Box>
                        </Stack>
                      </TableCell>

                      {/* ================= COLUMN: SISWA (KELAS) ================= */}
                      {userType === 'student' && (
                        <TableCell sx={{ py: 1.5 }}>
                          <Chip
                            label={user.className}
                            size="small"
                            sx={{
                              bgcolor: 'primary.light',
                              color: 'primary.dark',
                              fontWeight: 600,
                              fontSize: '0.75rem',
                              height: '24px'
                            }}
                          />
                        </TableCell>
                      )}

                      {/* ================= COLUMNS: GURU (MAPEL & KEPEGAWAIAN) ================= */}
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
                                      fontWeight: 600,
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
                              label={user.employmentType}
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
                              {user.roleTitle}
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                              {user.department}
                            </Typography>
                          </TableCell>

                          <TableCell sx={{ py: 1.5 }}>
                            <Chip
                              label={user.accessLevel}
                              size="small"
                              sx={{
                                fontWeight: 600,
                                fontSize: '0.75rem',
                                height: '24px',
                                bgcolor: user.accessLevel === 'Super Admin' ? 'error.light' : 'secondary.light',
                                color: user.accessLevel === 'Super Admin' ? 'error.dark' : 'secondary.dark'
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
  userType: PropTypes.oneOf(['student', 'teacher', 'staff']),
  data: PropTypes.array,
  onViewDetail: PropTypes.func,
  onEditUser: PropTypes.func,
  onResetPassword: PropTypes.func,
  onDeleteUser: PropTypes.func
};

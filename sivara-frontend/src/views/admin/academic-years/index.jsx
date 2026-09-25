import { useState, useEffect, useCallback } from 'react';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import CircularProgress from '@mui/material/CircularProgress';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';

// assets
import {
  IconCalendarTime,
  IconPlus,
  IconCircleCheck,
  IconLock,
  IconArchive,
  IconPlayerPlay,
  IconDotsVertical,
  IconEdit,
  IconTrash,
  IconRefresh,
  IconCalendarEvent,
} from '@tabler/icons-react';

import {
  getAcademicYearsApi,
  getActiveAcademicYearApi,
  createAcademicYearApi,
  updateAcademicYearApi,
  activateAcademicYearApi,
  updateAcademicYearStatusApi,
  deleteAcademicYearApi,
  freezeGradesApi,
} from 'api/adminAcademic';
import { useAcademicYear, ACADEMIC_YEAR_EVENTS } from 'contexts/AcademicYearContext';
import useConfig from 'hooks/useConfig';
import AcademicPeriodModal from '../academic/AcademicPeriodModal';

export default function AcademicYearsView() {
  const theme = useTheme();
  const config = useConfig();
  const borderRadius = config?.state?.borderRadius ?? 8;
  const { refreshActiveAcademicYear } = useAcademicYear();

  const [academicYears, setAcademicYears] = useState([]);
  const [activeYear, setActiveYear] = useState(null);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [yearToEdit, setYearToEdit] = useState(null);

  // Status Action Menu State
  const [menuAnchorEl, setMenuAnchorEl] = useState(null);
  const [targetYearForStatus, setTargetYearForStatus] = useState(null);

  // Toast State
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

  const showToast = (message, severity = 'success') => {
    setToast({ open: true, message, severity });
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [allYears, currentActive] = await Promise.all([
        getAcademicYearsApi(),
        getActiveAcademicYearApi(),
      ]);

      const list = Array.isArray(allYears) ? allYears : allYears?.data || [];
      list.sort((a, b) => {
        if (a.year !== b.year) return b.year.localeCompare(a.year);
        return b.semester - a.semester;
      });

      setAcademicYears(list);
      setActiveYear(currentActive?.data !== undefined ? currentActive.data : currentActive);
    } catch (err) {
      console.error('Failed to load academic years:', err);
      showToast('Gagal memuat daftar periode akademik', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleActivate = async (yearItem) => {
    try {
      await activateAcademicYearApi(yearItem.id);
      showToast(`Periode ${yearItem.name} berhasil diaktifkan!`);
      await loadData();
      refreshActiveAcademicYear();
      window.dispatchEvent(
        new CustomEvent(ACADEMIC_YEAR_EVENTS.UPDATED, { detail: yearItem })
      );
    } catch (err) {
      showToast(err?.message || 'Gagal mengaktifkan periode', 'error');
    }
  };

  const handleOpenStatusMenu = (event, yearItem) => {
    setMenuAnchorEl(event.currentTarget);
    setTargetYearForStatus(yearItem);
  };

  const handleCloseStatusMenu = () => {
    setMenuAnchorEl(null);
    setTargetYearForStatus(null);
  };

  const handleChangeStatus = async (newStatus) => {
    if (!targetYearForStatus) return;
    try {
      await updateAcademicYearStatusApi(targetYearForStatus.id, newStatus);
      showToast(`Status periode diubah menjadi ${newStatus}`);
      handleCloseStatusMenu();
      await loadData();
      refreshActiveAcademicYear();
    } catch (err) {
      showToast(err?.message || 'Gagal memperbarui status periode', 'error');
    }
  };

  const handleFreezeGrades = async (yearItem) => {
    const confirmed = window.confirm(
      `Apakah Anda yakin ingin membekukan (freeze) seluruh nilai pada ${yearItem.name}?\nStatus akan beralih ke ARCHIVED dan nilai menjadi permanen.`,
    );
    if (!confirmed) return;

    try {
      await freezeGradesApi(yearItem.id);
      showToast(`Nilai pada ${yearItem.name} berhasil dibekukan!`);
      await loadData();
      refreshActiveAcademicYear();
    } catch (err) {
      showToast(err?.message || 'Gagal membekukan nilai', 'error');
    }
  };

  const handleDelete = async (yearItem) => {
    if (yearItem.is_active) {
      showToast('Tidak dapat menghapus tahun ajaran yang sedang aktif', 'warning');
      return;
    }
    const confirmed = window.confirm(`Hapus periode ${yearItem.name}? Tindakan ini tidak dapat dibatalkan.`);
    if (!confirmed) return;

    try {
      await deleteAcademicYearApi(yearItem.id);
      showToast('Periode berhasil dihapus');
      await loadData();
      refreshActiveAcademicYear();
    } catch (err) {
      showToast(err?.message || 'Gagal menghapus periode (terdapat data rombel/KBM terhubung)', 'error');
    }
  };

  const handleSavePeriod = async (formData) => {
    try {
      if (formData.id) {
        await updateAcademicYearApi(formData.id, {
          year: formData.year,
          semester: formData.semester === 'Genap' || formData.semester === 2 ? 2 : 1,
          start_date: formData.startDate,
          end_date: formData.endDate,
          description: formData.curriculumName,
        });
        showToast('Periode akademik berhasil diperbarui');
      } else {
        await createAcademicYearApi({
          year: formData.year,
          semester: formData.semester === 'Genap' || formData.semester === 2 ? 2 : 1,
          name: `Tahun Ajaran ${formData.year} Semester ${formData.semester}`,
          start_date: formData.startDate,
          end_date: formData.endDate,
          description: formData.curriculumName,
        });
        showToast('Tahun ajaran baru berhasil ditambahkan');
      }
      setIsModalOpen(false);
      await loadData();
      refreshActiveAcademicYear();
    } catch (err) {
      showToast(err?.message || 'Gagal menyimpan periode akademik', 'error');
    }
  };

  const getStatusBadge = (status, isActive) => {
    if (isActive) {
      return (
        <Chip
          icon={<IconPlayerPlay size={13} />}
          label="Aktif Berjalan"
          color="success"
          size="small"
          sx={{ fontWeight: 700 }}
        />
      );
    }
    switch (status) {
      case 'GRADING_LOCKED':
        return (
          <Chip
            icon={<IconLock size={13} />}
            label="Kunci Nilai"
            color="warning"
            size="small"
            sx={{ fontWeight: 700 }}
          />
        );
      case 'ARCHIVED':
        return (
          <Chip
            icon={<IconArchive size={13} />}
            label="Diarsipkan"
            color="default"
            size="small"
            sx={{ fontWeight: 600 }}
          />
        );
      case 'PLANNED':
      default:
        return (
          <Chip
            icon={<IconCalendarEvent size={13} />}
            label="Direncanakan"
            color="info"
            size="small"
            sx={{ fontWeight: 600 }}
          />
        );
    }
  };

  return (
    <Box>
      {/* 1. Header Title & Actions */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h3" sx={{ fontWeight: 700 }}>
            Tata Kelola Periode Akademik
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Manajemen siklus tahun ajaran, semester ganjil/genap, penguncian nilai rapor, dan arsip data sekolah.
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.5}>
          <Button
            variant="outlined"
            size="small"
            startIcon={<IconRefresh size={16} />}
            onClick={loadData}
            sx={{ borderRadius: '8px' }}
          >
            Segarkan
          </Button>

          <Button
            variant="contained"
            color="secondary"
            size="small"
            startIcon={<IconPlus size={16} />}
            onClick={() => {
              setYearToEdit(null);
              setIsModalOpen(true);
            }}
            sx={{ borderRadius: '8px', fontWeight: 600 }}
          >
            Tambah Periode Baru
          </Button>
        </Stack>
      </Stack>

      {/* 2. Active Period Spotlight Card */}
      {activeYear && (
        <Card
          sx={{
            mb: 3,
            borderRadius: '12px',
            border: '1px solid',
            borderColor: 'secondary.light',
            bgcolor: 'background.paper',
            boxShadow: '0 2px 14px 0 rgba(32, 40, 45, 0.08)',
          }}
        >
          <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={7}>
                <Stack spacing={1}>
                  <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap">
                    <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary' }}>
                      {activeYear.name || `${activeYear.year} Semester ${activeYear.semester}`}
                    </Typography>
                    <Chip
                      icon={<IconCircleCheck size={14} />}
                      label="Periode KBM Aktif Saat Ini"
                      color="secondary"
                      size="small"
                      sx={{ fontWeight: 700 }}
                    />
                    {getStatusBadge(activeYear.status, activeYear.is_active)}
                  </Stack>

                  <Typography variant="body2" color="text.secondary">
                    Rentang Waktu KBM:{' '}
                    <strong>
                      {activeYear.start_date
                        ? new Date(activeYear.start_date).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })
                        : '-'}{' '}
                      s.d.{' '}
                      {activeYear.end_date
                        ? new Date(activeYear.end_date).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })
                        : '-'}
                    </strong>{' '}
                    • Standar Kurikulum: <strong>Kurikulum Merdeka (Fase D)</strong>
                  </Typography>
                </Stack>
              </Grid>

              <Grid item xs={12} md={5}>
                <Stack
                  direction="row"
                  spacing={1}
                  justifyContent={{ xs: 'flex-start', md: 'flex-end' }}
                  flexWrap="wrap"
                  sx={{ gap: 1 }}
                >
                  <Button
                    variant="outlined"
                    color="warning"
                    size="small"
                    startIcon={<IconLock size={15} />}
                    onClick={() => handleFreezeGrades(activeYear)}
                    sx={{ borderRadius: '8px', fontWeight: 600 }}
                  >
                    Kunci & Freeze Nilai
                  </Button>

                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<IconEdit size={15} />}
                    onClick={() => {
                      setYearToEdit({
                        id: activeYear.id,
                        year: activeYear.year,
                        semester: activeYear.semester === 2 ? 'Genap' : 'Ganjil',
                        startDate: activeYear.start_date,
                        endDate: activeYear.end_date,
                        curriculumName: activeYear.description || 'Kurikulum Merdeka (Fase D)',
                      });
                      setIsModalOpen(true);
                    }}
                    sx={{ borderRadius: '8px' }}
                  >
                    Ubah Detail
                  </Button>
                </Stack>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      )}

      {/* 3. All Academic Years Table */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: `${borderRadius}px`,
          border: `1px solid ${theme.palette.grey[200]}`,
          overflow: 'hidden',
          bgcolor: 'background.paper'
        }}
      >
        <Box sx={{ px: 3, py: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
          <Typography variant="h4" sx={{ fontWeight: 700 }}>
            Daftar Seluruh Periode Akademik
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Total {academicYears.length} periode terdaftar dalam basis data sekolah
          </Typography>
        </Box>

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 250 }}>
            <CircularProgress size={32} color="secondary" />
          </Box>
        ) : (
          <TableContainer>
            <Table size="small">
              <TableHead sx={{ bgcolor: 'grey.50' }}>
                <TableRow
                  sx={{
                    '& th': {
                      borderBottom: `1px solid ${theme.palette.grey[300]}`,
                      py: 1.5,
                      fontWeight: 600,
                      color: 'grey.700',
                      fontSize: '0.8125rem'
                    },
                    '& th:not(:last-of-type)': {
                      borderRight: `1px solid ${theme.palette.grey[200]}`
                    }
                  }}
                >
                  <TableCell sx={{ fontWeight: 600 }}>Tahun Ajaran & Semester</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Nama Periode</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Tanggal Pelaksanaan</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 600 }}>
                    Status Siklus
                  </TableCell>
                  <TableCell align="center" sx={{ fontWeight: 600 }}>
                    Status Sistem
                  </TableCell>
                  <TableCell align="center" sx={{ fontWeight: 600, width: 140 }}>
                    Aksi
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {academicYears.length > 0 ? (
                  academicYears.map((ay) => {
                    const isActive = activeYear?.id === ay.id || ay.is_active;
                    return (
                      <TableRow
                        key={ay.id}
                        hover
                        sx={{
                          '&:hover': { bgcolor: 'grey.50' },
                          transition: 'background-color 0.15s ease',
                          bgcolor: isActive ? '#f3e5f5' : 'inherit',
                          '& td, & th': {
                            borderBottom: `1px solid ${theme.palette.grey[200]}`,
                            py: 1.2
                          },
                          '& td:not(:last-of-type), & th:not(:last-of-type)': {
                            borderRight: `1px solid ${theme.palette.grey[200]}`
                          },
                          '&:last-child td, &:last-child th': {
                            borderBottom: 0
                          }
                        }}
                      >
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>
                            {ay.year}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Semester {ay.semester === 1 ? '1 (Ganjil)' : '2 (Genap)'}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {ay.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {ay.description || 'Kurikulum Merdeka'}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Typography variant="body2">
                            {ay.start_date ? new Date(ay.start_date).toLocaleDateString('id-ID') : '-'} s.d.{' '}
                            {ay.end_date ? new Date(ay.end_date).toLocaleDateString('id-ID') : '-'}
                          </Typography>
                        </TableCell>

                        <TableCell align="center">{getStatusBadge(ay.status, isActive)}</TableCell>

                        <TableCell align="center">
                          {isActive ? (
                            <Chip label="Aktif" color="secondary" size="small" sx={{ fontWeight: 700 }} />
                          ) : (
                            <Button
                              variant="outlined"
                              size="small"
                              onClick={() => handleActivate(ay)}
                              sx={{ borderRadius: '6px', fontSize: '0.75rem', py: 0.2 }}
                            >
                              Aktifkan
                            </Button>
                          )}
                        </TableCell>

                        <TableCell align="center">
                          <Stack direction="row" spacing={0.5} justifyContent="center">
                            <Tooltip title="Ubah Status Siklus">
                              <IconButton size="small" onClick={(e) => handleOpenStatusMenu(e, ay)}>
                                <IconDotsVertical size={18} />
                              </IconButton>
                            </Tooltip>

                            <Tooltip title="Edit Detail">
                              <IconButton
                                size="small"
                                onClick={() => {
                                  setYearToEdit({
                                    id: ay.id,
                                    year: ay.year,
                                    semester: ay.semester === 2 ? 'Genap' : 'Ganjil',
                                    startDate: ay.start_date,
                                    endDate: ay.end_date,
                                    curriculumName: ay.description || 'Kurikulum Merdeka (Fase D)',
                                  });
                                  setIsModalOpen(true);
                                }}
                              >
                                <IconEdit size={18} />
                              </IconButton>
                            </Tooltip>

                            {!isActive && (
                              <Tooltip title="Hapus Periode">
                                <IconButton size="small" color="error" onClick={() => handleDelete(ay)}>
                                  <IconTrash size={18} />
                                </IconButton>
                              </Tooltip>
                            )}
                          </Stack>
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                      <Typography variant="body2" color="text.secondary">
                        Belum ada tahun ajaran terdaftar. Klik tombol Tambah Periode Baru untuk memulai.
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      {/* Status Transition Action Menu */}
      <Menu anchorEl={menuAnchorEl} open={Boolean(menuAnchorEl)} onClose={handleCloseStatusMenu}>
        <Box sx={{ px: 2, py: 1 }}>
          <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary' }}>
            UBAH STATUS SIKLUS:
          </Typography>
        </Box>
        <MenuItem onClick={() => handleChangeStatus('ACTIVE')}>
          <ListItemIcon>
            <IconPlayerPlay size={16} color={theme.palette.success.main} />
          </ListItemIcon>
          <ListItemText primary="ACTIVE (KBM Berjalan)" />
        </MenuItem>
        <MenuItem onClick={() => handleChangeStatus('GRADING_LOCKED')}>
          <ListItemIcon>
            <IconLock size={16} color={theme.palette.warning.main} />
          </ListItemIcon>
          <ListItemText primary="GRADING_LOCKED (Kunci Nilai Siswa)" />
        </MenuItem>
        <MenuItem onClick={() => handleChangeStatus('ARCHIVED')}>
          <ListItemIcon>
            <IconArchive size={16} color={theme.palette.grey[600]} />
          </ListItemIcon>
          <ListItemText primary="ARCHIVED (Arsipkan Permanen)" />
        </MenuItem>
        <MenuItem onClick={() => handleChangeStatus('PLANNED')}>
          <ListItemIcon>
            <IconCalendarEvent size={16} color={theme.palette.info.main} />
          </ListItemIcon>
          <ListItemText primary="PLANNED (Rencana Masa Depan)" />
        </MenuItem>
      </Menu>

      {/* Academic Period Modal (Create / Edit) */}
      <AcademicPeriodModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        period={yearToEdit}
        onSavePeriod={handleSavePeriod}
      />

      {/* Snackbar Feedback */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert severity={toast.severity} variant="filled" sx={{ width: '100%' }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

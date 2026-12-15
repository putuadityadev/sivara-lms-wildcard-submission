// ==============================|| SIVARA LMS — MANAJEMEN MATA PELAJARAN ||============================== //

import { useState, useEffect, useMemo, useCallback } from 'react';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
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
import CircularProgress from '@mui/material/CircularProgress';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

// assets & icons
import {
  IconSearch,
  IconPlus,
  IconEdit,
  IconTrash,
  IconBooks,
  IconBook,
  IconSparkles,
  IconRefresh,
  IconClock,
  IconCertificate
} from '@tabler/icons-react';

import AnimateButton from 'ui-component/extended/AnimateButton';
import useConfig from 'hooks/useConfig';

// Modals from academic
import SubjectFormModal from '../academic/SubjectFormModal';
import DeleteAcademicDialog from '../academic/DeleteAcademicDialog';

// API services
import {
  getSubjectsApi,
  createSubjectApi,
  updateSubjectApi,
  deleteSubjectApi,
  seedKurikulumMerdekaApi
} from 'api/adminAcademic';

export default function AdminSubjectsPage() {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  // State
  const [subjects, setSubjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all'); // 'all' | 'Wajib Nasional' | 'Muatan Lokal' | 'Pilihan'

  // Modals
  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);
  const [subjectToEdit, setSubjectToEdit] = useState(null);

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [subjectToDelete, setSubjectToDelete] = useState(null);
  const [isSeeding, setIsSeeding] = useState(false);

  // Toast
  const [toast, setToast] = useState({
    open: false,
    message: '',
    severity: 'success'
  });

  const showToast = (message, severity = 'success') => {
    setToast({ open: true, message, severity });
  };

  // 1. Data Loader
  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const subjectsRes = await getSubjectsApi();
      const normalizedSubjects = (subjectsRes || []).map((s) => ({
        id: s.id,
        code: s.code || `MAPEL-${s.id.slice(0, 4).toUpperCase()}`,
        name: s.name,
        category: s.type === 'CORE' ? 'Wajib Nasional' : s.type === 'ELECTIVE' ? 'Muatan Lokal' : 'Pilihan',
        type: s.type,
        weeklyHours: s.weeklyHours || 4,
        kktp: 75,
        curriculum: 'Kurikulum Merdeka'
      }));

      setSubjects(normalizedSubjects);
    } catch (err) {
      console.error('Error loading subjects data:', err);
      showToast(err?.message || 'Gagal memuat daftar mata pelajaran.', 'error');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Filtered subjects
  const filteredSubjects = useMemo(() => {
    return subjects.filter((sub) => {
      const matchSearch =
        !searchQuery.trim() ||
        sub.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sub.code.toLowerCase().includes(searchQuery.toLowerCase());

      const matchCat = selectedCategory === 'all' || sub.category === selectedCategory;

      return matchSearch && matchCat;
    });
  }, [subjects, searchQuery, selectedCategory]);

  // Statistics
  const stats = useMemo(() => {
    const total = subjects.length;
    const coreCount = subjects.filter((s) => s.category === 'Wajib Nasional').length;
    const mulokCount = subjects.filter((s) => s.category === 'Muatan Lokal').length;
    const electiveCount = subjects.filter((s) => s.category === 'Pilihan').length;
    const totalHours = subjects.reduce((sum, s) => sum + (s.weeklyHours || 0), 0);
    return { total, coreCount, mulokCount, electiveCount, totalHours };
  }, [subjects]);

  // Handlers
  const handleOpenAdd = () => {
    setSubjectToEdit(null);
    setIsSubjectModalOpen(true);
  };

  const handleOpenEdit = (sub) => {
    setSubjectToEdit(sub);
    setIsSubjectModalOpen(true);
  };

  const handleOpenDelete = (sub) => {
    setSubjectToDelete(sub);
    setIsDeleteDialogOpen(true);
  };

  const handleApplyKurikulumMerdeka = async () => {
    try {
      setIsSeeding(true);
      await seedKurikulumMerdekaApi();
      showToast('10 Mata Pelajaran Standar Kurikulum Merdeka (Fase D) berhasil dimuat dan disimpan!');
      await loadData();
    } catch (err) {
      console.error('Error seeding Kurikulum Merdeka:', err);
      showToast(err?.message || 'Gagal memuat template Kurikulum Merdeka.', 'error');
    } finally {
      setIsSeeding(false);
    }
  };

  const handleSaveSubject = async (payload) => {
    try {
      if (subjectToEdit?.id) {
        await updateSubjectApi(subjectToEdit.id, {
          name: payload.name,
          code: payload.code,
          description: payload.description,
          type: payload.type
        });
        showToast(`Mata pelajaran ${payload.name} berhasil diperbarui.`);
      } else {
        await createSubjectApi({
          name: payload.name,
          code: payload.code,
          description: payload.description,
          type: payload.type
        });
        showToast(`Mata pelajaran ${payload.name} berhasil ditambahkan.`);
      }
      await loadData();
    } catch (err) {
      console.error('Error saving subject:', err);
      showToast(err?.message || 'Gagal menyimpan mata pelajaran.', 'error');
    }
  };

  const handleConfirmDelete = async (item) => {
    try {
      await deleteSubjectApi(item.id);
      showToast(`Mata pelajaran ${item.name} berhasil dihapus.`, 'info');
      await loadData();
    } catch (err) {
      console.error('Error deleting subject:', err);
      showToast(err?.message || 'Gagal menghapus mata pelajaran.', 'error');
    }
  };

  return (
    <Box>
      {/* 1. Page Header & Stats Banner */}
      <Card
        elevation={0}
        sx={{
          p: { xs: 2.5, sm: 3 },
          mb: 3,
          borderRadius: `${borderRadius}px`,
          border: `1px solid ${theme.palette.grey[200]}`,
          bgcolor: 'background.paper'
        }}
      >
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={{ xs: 2, md: 3 }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', md: 'center' }}
        >
          <Box sx={{ minWidth: 0, flex: 1, pr: { md: 2 } }}>
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 0.5, flexWrap: 'wrap', gap: 1 }}>
              <Typography variant="h2" sx={{ fontWeight: 600, color: 'grey.900', fontSize: { xs: '1.25rem', sm: '1.4rem' } }}>
                Manajemen Mata Pelajaran
              </Typography>
              <Chip
                label={`${stats.total} Mapel Terdaftar`}
                size="small"
                sx={{
                  height: 24,
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  bgcolor: 'secondary.light',
                  color: 'secondary.dark'
                }}
              />
            </Stack>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Kelola struktur kurikulum, alokasi beban jam mengajar mingguan, dan kriteria ketuntasan mata pelajaran.
            </Typography>
          </Box>

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            alignItems="center"
            sx={{
              width: { xs: '100%', sm: 'auto' },
              flexShrink: 0,
              alignSelf: { xs: 'stretch', md: 'center' }
            }}
          >
            {/* 1-Click Starter Pack */}
            <Button
              variant="outlined"
              color="secondary"
              startIcon={isSeeding ? <CircularProgress size={16} color="inherit" /> : <IconSparkles size="18px" />}
              onClick={handleApplyKurikulumMerdeka}
              disabled={isSeeding}
              sx={{
                borderRadius: `${borderRadius}px`,
                height: 40,
                px: 2,
                fontWeight: 600,
                whiteSpace: 'nowrap',
                width: { xs: '100%', sm: 'auto' },
                borderWidth: '1.5px',
                borderColor: 'secondary.main',
                '&:hover': {
                  borderWidth: '1.5px',
                  borderColor: 'secondary.dark',
                  bgcolor: 'secondary.light'
                }
              }}
            >
              {isSeeding ? 'Memuat...' : 'Template Mapel (1-Click)'}
            </Button>

            {/* Tambah Mapel */}
            <AnimateButton sx={{ width: { xs: '100%', sm: 'auto' } }}>
              <Button
                variant="contained"
                color="secondary"
                startIcon={<IconPlus size="18px" />}
                onClick={handleOpenAdd}
                sx={{
                  borderRadius: `${borderRadius}px`,
                  height: 40,
                  px: 2.5,
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  width: { xs: '100%', sm: 'auto' },
                  boxShadow: 'none'
                }}
              >
                Tambah Mapel
              </Button>
            </AnimateButton>
          </Stack>
        </Stack>

        {/* Quick Summary Chips */}
        <Stack
          direction="row"
          spacing={1}
          sx={{
            mt: 2.5,
            pt: 2,
            borderTop: `1px solid ${theme.palette.grey[100]}`,
            flexWrap: 'wrap',
            gap: 1
          }}
        >
          <Chip
            icon={<IconBooks size="15px" color={theme.palette.primary.main} />}
            label={`Wajib Nasional: ${stats.coreCount} Mapel`}
            size="small"
            sx={{ fontWeight: 500, fontSize: '0.75rem', bgcolor: 'primary.light', color: 'primary.dark' }}
          />
          <Chip
            icon={<IconBook size="15px" color="#2e7d32" />}
            label={`Muatan Lokal: ${stats.mulokCount} Mapel`}
            size="small"
            sx={{ fontWeight: 500, fontSize: '0.75rem', bgcolor: '#e8f5e9', color: '#2e7d32' }}
          />
          {stats.electiveCount > 0 && (
            <Chip
              icon={<IconBook size="15px" color={theme.palette.orange?.dark || '#d84315'} />}
              label={`Pilihan: ${stats.electiveCount} Mapel`}
              size="small"
              sx={{ fontWeight: 500, fontSize: '0.75rem', bgcolor: 'orange.light', color: 'orange.dark' }}
            />
          )}
          <Chip
            icon={<IconClock size="15px" color={theme.palette.secondary.main} />}
            label={`Total Beban: ${stats.totalHours} Jam / Minggu`}
            size="small"
            sx={{ fontWeight: 500, fontSize: '0.75rem', bgcolor: 'secondary.light', color: 'secondary.dark' }}
          />
        </Stack>
      </Card>

      {/* 2. Search & Filter Bar */}
      <Paper
        elevation={0}
        sx={{
          p: 2,
          mb: 2.5,
          borderRadius: `${borderRadius}px`,
          border: `1px solid ${theme.palette.grey[200]}`,
          bgcolor: 'background.paper'
        }}
      >
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={1.5}
          alignItems={{ xs: 'stretch', md: 'center' }}
          justifyContent="space-between"
        >
          {/* Search Box */}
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
            sx={{ width: { xs: '100%', sm: 320 } }}
          />

          {/* Filters */}
          <Stack direction="row" spacing={1.25} alignItems="center" sx={{ flexWrap: 'wrap', gap: 1 }}>
            <TextField
              select
              size="small"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              sx={{ minWidth: 200 }}
            >
              <MenuItem value="all">Semua Kategori ({subjects.length})</MenuItem>
              <MenuItem value="Wajib Nasional">Wajib Nasional ({stats.coreCount})</MenuItem>
              <MenuItem value="Muatan Lokal">Muatan Lokal ({stats.mulokCount})</MenuItem>
              <MenuItem value="Pilihan">Pilihan ({stats.electiveCount})</MenuItem>
            </TextField>

            {(searchQuery || selectedCategory !== 'all') && (
              <Button
                variant="text"
                size="small"
                color="secondary"
                startIcon={<IconRefresh size="15px" />}
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
                sx={{ borderRadius: '8px', fontWeight: 600 }}
              >
                Reset
              </Button>
            )}
          </Stack>
        </Stack>
      </Paper>

      {/* 3. Main Data Table with Column Partitions (ScheduleTable Pattern) */}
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
          <Table sx={{ minWidth: 720 }}>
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
                <TableCell sx={{ width: '32%' }}>Kode & Mata Pelajaran</TableCell>
                <TableCell sx={{ width: '20%' }}>Kategori Kurikulum</TableCell>
                <TableCell sx={{ width: '18%' }}>Beban Belajar</TableCell>
                <TableCell sx={{ width: '20%' }}>Kurikulum & KKTP</TableCell>
                <TableCell align="center" sx={{ width: '10%' }}>Aksi</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} sx={{ py: 6, textAlign: 'center' }}>
                    <CircularProgress size={32} color="secondary" />
                    <Typography variant="body2" sx={{ mt: 1.5, color: 'text.secondary' }}>
                      Memuat daftar mata pelajaran...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : filteredSubjects.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} sx={{ py: 6, textAlign: 'center' }}>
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
                    <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2, fontSize: '0.8125rem' }}>
                      {searchQuery || selectedCategory !== 'all'
                        ? 'Tidak ada mata pelajaran yang cocok dengan filter atau kata kunci pencarian.'
                        : 'Belum ada data mata pelajaran terdaftar. Gunakan tombol template 1-click untuk memuat preset Kurikulum Merdeka.'}
                    </Typography>
                    <Button
                      variant="outlined"
                      size="small"
                      color="secondary"
                      startIcon={<IconPlus size="15px" />}
                      onClick={handleOpenAdd}
                      sx={{ borderRadius: '8px', fontWeight: 500 }}
                    >
                      Tambah Mapel Baru
                    </Button>
                  </TableCell>
                </TableRow>
              ) : (
                filteredSubjects.map((sub) => {
                  return (
                    <TableRow
                      key={sub.id}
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
                      {/* 1. Kode & Nama Mapel */}
                      <TableCell>
                        <Stack direction="row" spacing={1.5} alignItems="center">
                          <Avatar
                            sx={{
                              width: 36,
                              height: 36,
                              bgcolor: 'primary.light',
                              color: 'primary.dark',
                              borderRadius: '8px',
                              fontWeight: 500
                            }}
                          >
                            <IconBook size="18px" />
                          </Avatar>
                          <Box>
                            <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.900' }}>
                              {sub.name}
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'grey.500' }}>
                              Kode: {sub.code}
                            </Typography>
                          </Box>
                        </Stack>
                      </TableCell>

                      {/* 2. Kategori */}
                      <TableCell>
                        <Chip
                          label={sub.category}
                          size="small"
                          sx={{
                            fontWeight: 500,
                            fontSize: '0.725rem',
                            bgcolor:
                              sub.category === 'Wajib Nasional'
                                ? 'primary.light'
                                : sub.category === 'Muatan Lokal'
                                  ? '#e8f5e9'
                                  : 'orange.light',
                            color:
                              sub.category === 'Wajib Nasional'
                                ? 'primary.dark'
                                : sub.category === 'Muatan Lokal'
                                  ? '#2e7d32'
                                  : 'orange.dark'
                          }}
                        />
                      </TableCell>

                      {/* 3. Beban Jam */}
                      <TableCell>
                        <Stack direction="row" spacing={0.75} alignItems="center">
                          <IconClock size="15px" color={theme.palette.grey[500]} />
                          <Typography variant="body2" sx={{ fontWeight: 500, color: 'grey.800', fontSize: '0.8125rem' }}>
                            {sub.weeklyHours} Jam / Minggu
                          </Typography>
                        </Stack>
                      </TableCell>

                      {/* 4. Kurikulum & KKTP */}
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500, color: 'grey.900', fontSize: '0.8125rem' }}>
                          Kurikulum Merdeka (Fase D)
                        </Typography>
                        <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mt: 0.25 }}>
                          <IconCertificate size="13px" color={theme.palette.grey[500]} />
                          <Typography variant="caption" sx={{ color: 'grey.500' }}>
                            KKTP Standar: {sub.kktp}
                          </Typography>
                        </Stack>
                      </TableCell>

                      {/* 5. Aksi */}
                      <TableCell align="center">
                        <Stack direction="row" spacing={0.5} justifyContent="center">
                          <Tooltip title="Edit Mapel">
                            <IconButton
                              size="small"
                              color="secondary"
                              onClick={() => handleOpenEdit(sub)}
                              sx={{ p: 0.75 }}
                            >
                              <IconEdit size="16px" />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="Hapus Mapel">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleOpenDelete(sub)}
                              sx={{ p: 0.75 }}
                            >
                              <IconTrash size="16px" />
                            </IconButton>
                          </Tooltip>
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

      {/* Subject Form Modal */}
      <SubjectFormModal
        open={isSubjectModalOpen}
        onClose={() => setIsSubjectModalOpen(false)}
        subjectToEdit={subjectToEdit}
        onSaveSubject={handleSaveSubject}
      />

      {/* Delete Dialog */}
      <DeleteAcademicDialog
        open={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        item={subjectToDelete}
        type="subject"
        onConfirmDelete={handleConfirmDelete}
      />

      {/* Toast Feedback */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setToast((prev) => ({ ...prev, open: false }))}
          severity={toast.severity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}


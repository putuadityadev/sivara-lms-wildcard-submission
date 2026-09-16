// ==============================|| SHARED MATERIALS TAB & MANAGER COMPONENT ||============================== //

import { useState, useMemo } from 'react';
import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import MenuItem from '@mui/material/MenuItem';
import TableContainer from '@mui/material/TableContainer';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import TableBody from '@mui/material/TableBody';
import Paper from '@mui/material/Paper';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import CircularProgress from '@mui/material/CircularProgress';

// assets & icons
import {
  IconSearch,
  IconPlus,
  IconDownload,
  IconFileText,
  IconMovie,
  IconPresentation,
  IconFileCode,
  IconLink,
  IconEye,
  IconEdit,
  IconTrash,
  IconFilter
} from '@tabler/icons-react';

import AnimateButton from 'ui-component/extended/AnimateButton';
import useConfig from 'hooks/useConfig';
import EmptyState from 'ui-component/cards/EmptyState';

// sub-modals
import MaterialFormModal from './MaterialFormModal';
import MaterialPreviewModal from './MaterialPreviewModal';
import DeleteMaterialDialog from './DeleteMaterialDialog';
import { downloadMaterialFile } from 'api/materials';

// Helper to determine icon and styling based on material type
export const getMaterialTypeConfig = (type = '', theme) => {
  const t = (type || '').toUpperCase();
  if (t.includes('PDF')) {
    return {
      icon: <IconFileText size="20px" />,
      bg: '#ffebee',
      color: '#d32f2f',
      label: 'PDF'
    };
  }
  if (t.includes('VIDEO') || t.includes('MP4') || t.includes('YOUTUBE')) {
    return {
      icon: <IconMovie size="20px" />,
      bg: theme.palette.primary.light || '#ede7f6',
      color: theme.palette.primary.main,
      label: 'Video'
    };
  }
  if (t.includes('SLIDE') || t.includes('PPT') || t.includes('PRESENTATION')) {
    return {
      icon: <IconPresentation size="20px" />,
      bg: '#fff8e1',
      color: '#f57c00',
      label: 'Slide PPT'
    };
  }
  if (t.includes('LINK') || t.includes('URL') || t.includes('WEB')) {
    return {
      icon: <IconLink size="20px" />,
      bg: '#e3f2fd',
      color: '#1976d2',
      label: 'Tautan'
    };
  }
  return {
    icon: <IconFileCode size="20px" />,
    bg: '#e8f5e9',
    color: '#2e7d32',
    label: type || 'Dokumen'
  };
};

export default function MaterialsTab({
  classData,
  loading = false,
  searchQuery: externalSearchQuery,
  onSearchChange: externalOnSearchChange,
  onAddMaterial: externalOnAddMaterial,
  onMaterialsUpdate,
  onSaveMaterial,
  onDeleteMaterial,
  showToast
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  // Internal state if not controlled from outside
  const [internalSearch, setInternalSearch] = useState('');
  const searchQuery = externalSearchQuery !== undefined ? externalSearchQuery : internalSearch;
  const handleSearchChange = (val) => {
    if (externalOnSearchChange) {
      externalOnSearchChange(val);
    } else {
      setInternalSearch(val);
    }
  };

  // Selected session filter state: 'all' or session ID
  const [selectedSessionFilter, setSelectedSessionFilter] = useState('all');

  // Modals state
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [materialToEdit, setMaterialToEdit] = useState(null);
  const [targetSessionForForm, setTargetSessionForForm] = useState(null);

  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [materialToPreview, setMaterialToPreview] = useState(null);
  const [sessionForPreview, setSessionForPreview] = useState(null);

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [materialToDelete, setMaterialToDelete] = useState(null);
  const [sessionForDelete, setSessionForDelete] = useState(null);

  // Map session numbers for quick lookup
  const sessionMap = useMemo(() => {
    const map = {};
    (classData.sessions || []).forEach((s) => {
      map[s.id] = s;
    });
    return map;
  }, [classData.sessions]);

  // Filtered materials
  const filteredMaterials = useMemo(() => {
    return (classData.materials || []).filter((mat) => {
      const q = (searchQuery || '').toLowerCase().trim();
      const matchSearch =
        mat.title.toLowerCase().includes(q) ||
        (mat.description && mat.description.toLowerCase().includes(q));

      const matSessionId = mat.sessionId || null;
      const matchSession =
        selectedSessionFilter === 'all' ||
        (selectedSessionFilter === 'general' && !matSessionId) ||
        (matSessionId && String(matSessionId) === String(selectedSessionFilter));

      return matchSearch && matchSession;
    });
  }, [classData.materials, searchQuery, selectedSessionFilter]);

  // Modal Handlers
  const handleOpenAddModal = (sessionId = null) => {
    if (externalOnAddMaterial) {
      externalOnAddMaterial(sessionId);
      return;
    }
    const foundSession = (classData.sessions || []).find((s) => sessionId && String(s.id) === String(sessionId)) || classData.sessions?.[0] || null;
    setMaterialToEdit(null);
    setTargetSessionForForm(foundSession);
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (material) => {
    const foundSession = (material.sessionId && sessionMap[material.sessionId]) || classData.sessions?.[0] || null;
    setMaterialToEdit(material);
    setTargetSessionForForm(foundSession);
    setIsFormModalOpen(true);
  };

  const handleOpenPreview = (material) => {
    const foundSession = (material.sessionId && sessionMap[material.sessionId]) || classData.sessions?.[0] || null;
    setMaterialToPreview(material);
    setSessionForPreview(foundSession);
    setIsPreviewModalOpen(true);
  };

  const handleOpenDelete = (material) => {
    const foundSession = (material.sessionId && sessionMap[material.sessionId]) || classData.sessions?.[0] || null;
    setMaterialToDelete(material);
    setSessionForDelete(foundSession);
    setIsDeleteDialogOpen(true);
  };

  const handleSaveMaterial = (savedData, targetSessionId, isEdit) => {
    if (onSaveMaterial) {
      onSaveMaterial(savedData, targetSessionId, isEdit);
      return;
    }

    const updatedMaterials = isEdit
      ? (classData.materials || []).map((m) => (m.id === savedData.id ? { ...savedData, sessionId: targetSessionId } : m))
      : [{ ...savedData, sessionId: targetSessionId }, ...(classData.materials || [])];

    if (onMaterialsUpdate) {
      onMaterialsUpdate(classData.id, updatedMaterials);
    }

    if (showToast) {
      showToast(isEdit ? `Materi "${savedData.title}" berhasil diperbarui.` : `Materi "${savedData.title}" berhasil diunggah!`, 'success');
    }
  };

  const handleConfirmDelete = (material) => {
    if (onDeleteMaterial) {
      onDeleteMaterial(material);
      setIsDeleteDialogOpen(false);
      return;
    }

    const updatedMaterials = (classData.materials || []).filter((m) => m.id !== material.id);
    if (onMaterialsUpdate) {
      onMaterialsUpdate(classData.id, updatedMaterials);
    }
    setIsDeleteDialogOpen(false);
    if (showToast) {
      showToast(`Berkas materi "${material.title}" telah dihapus.`, 'info');
    }
  };

  return (
    <Box>
      {/* 1. Filter, Search, and Action Bar */}
      <Box
        sx={{
          p: 2,
          mb: 2.5,
          bgcolor: 'background.paper',
          border: `1px solid ${theme.palette.grey[200]}`,
          borderRadius: `${borderRadius}px`,
          display: 'flex',
          flexWrap: 'wrap',
          gap: 2,
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ flex: 1, minWidth: 0, width: { xs: '100%', sm: 'auto' } }}>
          {/* Search Field */}
          <TextField
            placeholder="Cari judul materi / berkas..."
            size="small"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            InputProps={{
              startAdornment: <IconSearch size="18px" style={{ marginRight: '8px', color: theme.palette.grey[400] }} />
            }}
            sx={{
              minWidth: { xs: '100%', sm: '280px' },
              '& .MuiOutlinedInput-root': {
                borderRadius: '8px'
              }
            }}
          />

          {/* Session Dropdown Filter */}
          <TextField
            select
            size="small"
            value={selectedSessionFilter}
            onChange={(e) => setSelectedSessionFilter(e.target.value)}
            InputProps={{
              startAdornment: <IconFilter size="16px" style={{ marginRight: '8px', color: theme.palette.grey[500] }} />
            }}
            sx={{
              minWidth: { xs: '100%', sm: '240px' },
              '& .MuiOutlinedInput-root': {
                borderRadius: '8px'
              }
            }}
          >
            <MenuItem value="all">Semua Sesi Pertemuan</MenuItem>
            <MenuItem value="general">Umum / Seluruh Sesi</MenuItem>
            {(classData.sessions || []).map((session) => (
              <MenuItem key={session.id} value={session.id}>
                Pertemuan {session.number || session.sessionNumber || 1}: {session.title}
              </MenuItem>
            ))}
          </TextField>
        </Stack>

        <Stack direction="row" spacing={2} alignItems="center">
          <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 600, display: { xs: 'none', md: 'block' } }}>
            <strong>{filteredMaterials.length}</strong> berkas materi
          </Typography>

          <AnimateButton>
            <Button
              variant="contained"
              color="primary"
              startIcon={<IconPlus size="18px" />}
              onClick={() => handleOpenAddModal(selectedSessionFilter === 'all' || selectedSessionFilter === 'general' ? (classData.sessions?.[0]?.id || null) : selectedSessionFilter)}
              sx={{ fontWeight: 600 }}
            >
              Unggah Materi Baru
            </Button>
          </AnimateButton>
        </Stack>
      </Box>

      {/* 2. Materials Clean Data Table */}
      <TableContainer
        component={Paper}
        sx={{
          borderRadius: `${borderRadius}px`,
          border: `1px solid ${theme.palette.grey[200]}`,
          boxShadow: 'none',
          overflow: 'hidden'
        }}
      >
        <Table sx={{ minWidth: 700 }} aria-label="class materials table">
          <TableHead sx={{ bgcolor: 'grey.50' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 500, color: 'grey.700', py: 2, width: '40%' }}>Judul Materi & Format</TableCell>
              <TableCell sx={{ fontWeight: 500, color: 'grey.700', py: 2, width: '28%' }}>Sesi Pertemuan</TableCell>
              <TableCell sx={{ fontWeight: 500, color: 'grey.700', py: 2, width: '17%' }}>Ukuran & Tanggal</TableCell>
              <TableCell align="center" sx={{ fontWeight: 500, color: 'grey.700', py: 2, width: '15%' }}>Aksi</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4} sx={{ py: 6, textAlign: 'center' }}>
                  <CircularProgress size={32} thickness={4} />
                  <Typography variant="body2" sx={{ mt: 1.5, color: 'grey.500', fontWeight: 500 }}>
                    Memuat materi pembelajaran...
                  </Typography>
                </TableCell>
              </TableRow>
            ) : filteredMaterials.length > 0 ? (
              filteredMaterials.map((mat) => {
                const typeConfig = getMaterialTypeConfig(mat.type, theme);
                const sessionInfo = mat.sessionId ? sessionMap[mat.sessionId] : null;

                return (
                  <TableRow
                    key={mat.id}
                    hover
                    sx={{
                      transition: 'background-color 0.2s',
                      '&:last-child td, &:last-child th': { border: 0 }
                    }}
                  >
                    {/* Material Title & Icon */}
                    <TableCell sx={{ py: 2 }}>
                      <Stack direction="row" spacing={2} alignItems="center">
                        <Avatar
                          sx={{
                            bgcolor: typeConfig.bg,
                            color: typeConfig.color,
                            width: 40,
                            height: 40,
                            borderRadius: '10px'
                          }}
                        >
                          {typeConfig.icon}
                        </Avatar>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography
                            variant="subtitle1"
                            sx={{
                              fontWeight: 600,
                              color: 'grey.900',
                              fontSize: '0.9rem',
                              lineHeight: 1.3
                            }}
                          >
                            {mat.title}
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', mt: 0.25 }}>
                            Format: <strong style={{ color: typeConfig.color }}>{typeConfig.label}</strong>
                          </Typography>
                        </Box>
                      </Stack>
                    </TableCell>

                    {/* Session Reference */}
                    <TableCell sx={{ py: 2 }}>
                      {sessionInfo ? (
                        <Box>
                          <Chip
                            label={`Pertemuan ${sessionInfo.number || sessionInfo.sessionNumber || 1}`}
                            size="small"
                            sx={{
                              bgcolor: 'primary.light',
                              color: 'primary.main',
                              fontWeight: 600,
                              fontSize: '0.75rem',
                              mb: 0.5
                            }}
                          />
                          <Typography
                            variant="caption"
                            sx={{
                              display: 'block',
                              color: 'grey.600',
                              maxWidth: '240px',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis'
                            }}
                          >
                            {sessionInfo.title}
                          </Typography>
                        </Box>
                      ) : (
                        <Chip label="Umum / Seluruh Sesi" size="small" sx={{ bgcolor: 'grey.100', color: 'grey.700', fontWeight: 600 }} />
                      )}
                    </TableCell>

                    {/* File Size & Upload Date */}
                    <TableCell sx={{ py: 2 }}>
                      <Typography variant="body2" sx={{ color: 'grey.800', fontWeight: 500 }}>
                        {mat.size || (mat.file_url ? 'Dokumen' : '-')}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'grey.400', display: 'block', mt: 0.25 }}>
                        {mat.date || mat.uploadedAt || 'Tersedia'}
                      </Typography>
                    </TableCell>

                    {/* Action Buttons */}
                    <TableCell align="center" sx={{ py: 2 }}>
                      <Stack direction="row" spacing={0.75} justifyContent="center" alignItems="center">
                        <Tooltip title="Pratinjau Materi">
                          <Button
                            variant="outlined"
                            size="small"
                            color="primary"
                            startIcon={<IconEye size="15px" />}
                            onClick={() => handleOpenPreview(mat)}
                            sx={{
                              fontWeight: 600,
                              fontSize: '0.78rem',
                              px: 1.25,
                              py: 0.35
                            }}
                          >
                            Lihat
                          </Button>
                        </Tooltip>

                        <Tooltip title={mat.type === 'YOUTUBE' || mat.type === 'video' ? 'Tonton di YouTube' : mat.type === 'EXTERNAL_LINK' || mat.type === 'link' ? 'Buka Tautan Web' : 'Unduh Berkas'}>
                          <IconButton
                            size="small"
                            color="inherit"
                            onClick={async () => {
                              try {
                                if (mat.type === 'YOUTUBE' || mat.type === 'video' || mat.youtubeUrl) {
                                  window.open(mat.youtubeUrl || mat.fileUrl || mat.url, '_blank', 'noopener,noreferrer');
                                  return;
                                }
                                if (mat.type === 'EXTERNAL_LINK' || mat.type === 'link' || (mat.externalUrl && !mat.fileUrl)) {
                                  window.open(mat.externalUrl || mat.fileUrl || mat.url, '_blank', 'noopener,noreferrer');
                                  return;
                                }
                                if (showToast) showToast(`Mengunduh berkas: ${mat.title}...`, 'info');
                                await downloadMaterialFile(mat);
                                if (showToast) showToast(`Berkas "${mat.title}" berhasil diunduh!`, 'success');
                              } catch (err) {
                                console.error('Gagal mengunduh berkas:', err);
                                if (showToast) showToast('Gagal mengunduh berkas: ' + (err.message || 'File tidak tersedia'), 'error');
                              }
                            }}
                            sx={{
                              color: 'grey.600',
                              border: `1px solid ${theme.palette.grey[300]}`,
                              borderRadius: '6px',
                              p: 0.5,
                              '&:hover': { color: 'primary.main', bgcolor: 'primary.light', borderColor: 'primary.main' }
                            }}
                          >
                            {mat.type === 'YOUTUBE' || mat.type === 'video' ? (
                              <IconMovie size="16px" />
                            ) : mat.type === 'EXTERNAL_LINK' || mat.type === 'link' ? (
                              <IconLink size="16px" />
                            ) : (
                              <IconDownload size="16px" />
                            )}
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="Ubah Materi">
                          <IconButton
                            size="small"
                            color="inherit"
                            onClick={() => handleOpenEditModal(mat)}
                            sx={{
                              color: 'grey.600',
                              border: `1px solid ${theme.palette.grey[300]}`,
                              borderRadius: '6px',
                              p: 0.5,
                              '&:hover': { color: 'primary.main', bgcolor: 'primary.light', borderColor: 'primary.main' }
                            }}
                          >
                            <IconEdit size="16px" />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="Hapus Materi">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleOpenDelete(mat)}
                            sx={{
                              color: 'error.main',
                              border: `1px solid ${theme.palette.grey[300]}`,
                              borderRadius: '6px',
                              p: 0.5,
                              '&:hover': { bgcolor: 'error.light', borderColor: 'error.main' }
                            }}
                          >
                            <IconTrash size="16px" />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={4} sx={{ py: 4, textAlign: 'center' }}>
                  <EmptyState
                    type="materials"
                    title={searchQuery || selectedSessionFilter !== 'all' ? 'Materi Tidak Ditemukan' : 'Belum Ada Materi Pembelajaran'}
                    description={
                      searchQuery || selectedSessionFilter !== 'all'
                        ? 'Tidak ada berkas materi yang cocok dengan filter atau kata kunci pencarian.'
                        : 'Belum ada dokumen atau berkas pembelajaran yang diunggah untuk kelas ini. Unggah materi sekarang untuk mempermudah siswa belajar.'
                    }
                    actionLabel="Unggah Materi Sekarang"
                    actionIcon={<IconPlus size={18} />}
                    onAction={() => handleOpenAddModal(selectedSessionFilter === 'all' ? (classData.sessions?.[0]?.id || null) : selectedSessionFilter)}
                  />
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* 3. Sub-Modals */}
      {/* Add / Edit Form Modal */}
      <MaterialFormModal
        open={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        onSave={handleSaveMaterial}
        materialToEdit={materialToEdit}
        targetSession={targetSessionForForm}
        allSessions={classData.sessions || []}
        currentClassName={classData.name}
      />

      {/* Preview Modal */}
      <MaterialPreviewModal
        open={isPreviewModalOpen}
        onClose={() => setIsPreviewModalOpen(false)}
        material={materialToPreview}
        session={sessionForPreview}
        className={classData.name}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteMaterialDialog
        open={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleConfirmDelete}
        material={materialToDelete}
        sessionTitle={sessionForDelete ? `Pertemuan ${sessionForDelete.number || sessionForDelete.sessionNumber || 1}: ${sessionForDelete.title}` : ''}
      />
    </Box>
  );
}

MaterialsTab.propTypes = {
  classData: PropTypes.object.isRequired,
  loading: PropTypes.bool,
  searchQuery: PropTypes.string,
  onSearchChange: PropTypes.func,
  onAddMaterial: PropTypes.func,
  onMaterialsUpdate: PropTypes.func,
  showToast: PropTypes.func
};

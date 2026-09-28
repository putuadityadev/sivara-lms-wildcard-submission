// ==============================|| SIVARA LMS — CLASS SESSION AGENDA & KBM TIMELINE ||============================== //

import { useState, useMemo } from 'react';
import PropTypes from 'prop-types';
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Grid from '@mui/material/Grid';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormControl from '@mui/material/FormControl';
import FormLabel from '@mui/material/FormLabel';
import Paper from '@mui/material/Paper';

// assets & icons
import {
  IconCheck,
  IconCalendarEvent,
  IconPlayerPlay,
  IconPlus,
  IconSparkles,
  IconEdit,
  IconTrash,
  IconPaperclip,
  IconNotebook,
  IconRefresh,
  IconClock,
  IconBuildingArch,
  IconFileText
} from '@tabler/icons-react';

import Modal from 'ui-component/extended/Modal';
import { Form, FormRow, FormField, FormActions } from 'ui-component/extended/Form';
import {
  generateCourseSessionsApi,
  createCourseSessionApi,
  updateCourseSessionApi,
  deleteCourseSessionApi,
  completeCourseSessionApi,
  linkMaterialToCourseSessionApi
} from 'api/courses';

export default function SessionAgenda({
  sessions = [],
  classId,
  selectedClass = null,
  onShowSummary,
  onSessionsUpdated,
  showToast,
  navigate
}) {
  const theme = useTheme();
  const borderRadius = theme.shape?.borderRadius || 12;

  // Loading States
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSubmittingModal, setIsSubmittingModal] = useState(false);

  // Modal States
  const [isSessionFormOpen, setIsSessionFormOpen] = useState(false);
  const [sessionFormData, setSessionFormData] = useState({
    id: null,
    sessionNumber: 1,
    title: '',
    topic: '',
    learningObjectives: '',
    date: new Date().toISOString().split('T')[0],
    startTime: '07:30',
    endTime: '09:00',
    room: selectedClass?.room || 'Ruang Kelas',
    status: 'PLANNED'
  });

  const [isJournalModalOpen, setIsJournalModalOpen] = useState(false);
  const [journalSession, setJournalSession] = useState(null);
  const [journalNotes, setJournalNotes] = useState('');

  const [isLinkMaterialModalOpen, setIsLinkMaterialModalOpen] = useState(false);
  const [linkTargetSession, setLinkTargetSession] = useState(null);
  const [selectedMaterialId, setSelectedMaterialId] = useState('');

  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [sessionToDelete, setSessionToDelete] = useState(null);

  const [isRegenerateConfirmOpen, setIsRegenerateConfirmOpen] = useState(false);

  // Statistics
  const completedCount = useMemo(() => {
    return sessions.filter((s) => s.status === 'completed').length;
  }, [sessions]);

  const activeCount = useMemo(() => {
    return sessions.filter((s) => s.status === 'active' || (s.isToday && s.status !== 'completed')).length;
  }, [sessions]);

  // ---------------------------------------------------------------------------
  // Action Handlers: Auto-Generate 14 Sessions
  // ---------------------------------------------------------------------------
  const handleGenerate14Sessions = async () => {
    if (!classId) return;
    setIsGenerating(true);
    try {
      const generated = await generateCourseSessionsApi(classId);
      if (onSessionsUpdated) {
        await onSessionsUpdated(classId, generated);
      }
      if (showToast) {
        showToast('14 Sesi KBM berhasil disusun otomatis sesuai jadwal semester ini!', 'success');
      }
      setIsRegenerateConfirmOpen(false);
    } catch (err) {
      console.error('Failed to generate course sessions:', err);
      const errMsg = err?.response?.data?.message || err?.message || 'Gagal menyusun sesi pertemuan.';
      if (showToast) {
        showToast(errMsg, 'error');
      }
    } finally {
      setIsGenerating(false);
    }
  };

  // ---------------------------------------------------------------------------
  // Action Handlers: Add / Edit Session Modal
  // ---------------------------------------------------------------------------
  const handleOpenAddSession = () => {
    const nextNumber = sessions.length > 0 ? Math.max(...sessions.map((s) => Number(s.sessionNumber || s.number || 0))) + 1 : 1;
    setSessionFormData({
      id: null,
      sessionNumber: nextNumber,
      title: `Pertemuan ${nextNumber}`,
      topic: '',
      learningObjectives: '',
      date: new Date().toISOString().split('T')[0],
      startTime: selectedClass?.time?.includes('-') ? selectedClass.time.split('-')[0].trim().replace('.', ':') : '07:30',
      endTime: selectedClass?.time?.includes('-') ? selectedClass.time.split('-')[1].replace('WITA', '').replace('WIB', '').replace('WIT', '').trim().replace('.', ':') : '09:00',
      room: selectedClass?.room || 'Ruang Kelas',
      status: 'PLANNED'
    });
    setIsSessionFormOpen(true);
  };

  const handleOpenEditSession = (session) => {
    let rawDateStr = session.rawDate;
    if (!rawDateStr || !rawDateStr.includes('-')) {
      rawDateStr = new Date().toISOString().split('T')[0];
    }

    setSessionFormData({
      id: session.id,
      sessionNumber: session.sessionNumber || session.number || 1,
      title: session.title || `Pertemuan ${session.number}`,
      topic: session.topic || '',
      learningObjectives: session.learningObjectives || '',
      date: rawDateStr.split('T')[0],
      startTime: session.startTime ? session.startTime.slice(0, 5) : '07:30',
      endTime: session.endTime ? session.endTime.slice(0, 5) : '09:00',
      room: session.room || selectedClass?.room || 'Ruang Kelas',
      status: session.rawStatus || (session.status === 'completed' ? 'COMPLETED' : session.status === 'active' ? 'IN_PROGRESS' : 'PLANNED')
    });
    setIsSessionFormOpen(true);
  };

  const handleSaveSessionForm = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!sessionFormData.title || !sessionFormData.date) {
      if (showToast) showToast('Judul pertemuan dan tanggal wajib diisi.', 'warning');
      return;
    }

    setIsSubmittingModal(true);
    try {
      const payload = {
        sessionNumber: Number(sessionFormData.sessionNumber),
        title: sessionFormData.title,
        topic: sessionFormData.topic || undefined,
        learningObjectives: sessionFormData.learningObjectives || undefined,
        date: sessionFormData.date,
        startTime: sessionFormData.startTime ? `${sessionFormData.startTime}:00` : undefined,
        endTime: sessionFormData.endTime ? `${sessionFormData.endTime}:00` : undefined,
        room: sessionFormData.room || undefined,
        status: sessionFormData.status || undefined
      };

      if (sessionFormData.id) {
        await updateCourseSessionApi(classId, sessionFormData.id, payload);
        if (showToast) showToast('Data pertemuan KBM berhasil diperbarui!', 'success');
      } else {
        await createCourseSessionApi(classId, payload);
        if (showToast) showToast(`Pertemuan ${sessionFormData.sessionNumber} berhasil ditambahkan!`, 'success');
      }

      setIsSessionFormOpen(false);
      if (onSessionsUpdated) {
        await onSessionsUpdated(classId);
      }
    } catch (err) {
      console.error('Failed to save session:', err);
      const msg = err?.response?.data?.message || err?.message || 'Gagal menyimpan data pertemuan.';
      if (showToast) showToast(msg, 'error');
    } finally {
      setIsSubmittingModal(false);
    }
  };

  // ---------------------------------------------------------------------------
  // Action Handlers: Teacher Journal & Complete Session
  // ---------------------------------------------------------------------------
  const handleOpenJournalModal = (session) => {
    setJournalSession(session);
    setJournalNotes(session.journalNotes || '');
    setIsJournalModalOpen(true);
  };

  const handleSaveJournal = async () => {
    if (!journalSession) return;
    setIsSubmittingModal(true);
    try {
      await completeCourseSessionApi(classId, journalSession.id, journalNotes);
      if (showToast) {
        showToast(`Pertemuan ${journalSession.number} berhasil diselesaikan dengan catatan jurnal tersimpan!`, 'success');
      }
      setIsJournalModalOpen(false);
      if (onSessionsUpdated) {
        await onSessionsUpdated(classId);
      }
    } catch (err) {
      console.error('Failed to save journal notes:', err);
      const msg = err?.response?.data?.message || err?.message || 'Gagal menyelesaikan pertemuan KBM.';
      if (showToast) showToast(msg, 'error');
    } finally {
      setIsSubmittingModal(false);
    }
  };

  // ---------------------------------------------------------------------------
  // Action Handlers: Link Material to Session
  // ---------------------------------------------------------------------------
  const handleOpenLinkMaterial = (session) => {
    setLinkTargetSession(session);
    setSelectedMaterialId('');
    setIsLinkMaterialModalOpen(true);
  };

  const handleSaveLinkMaterial = async () => {
    if (!linkTargetSession || !selectedMaterialId) {
      if (showToast) showToast('Pilih salah satu materi yang ingin ditautkan.', 'warning');
      return;
    }
    setIsSubmittingModal(true);
    try {
      await linkMaterialToCourseSessionApi(classId, linkTargetSession.id, selectedMaterialId);
      if (showToast) {
        showToast(`Materi berhasil ditautkan ke Pertemuan ${linkTargetSession.number}!`, 'success');
      }
      setIsLinkMaterialModalOpen(false);
      if (onSessionsUpdated) {
        await onSessionsUpdated(classId);
      }
    } catch (err) {
      console.error('Failed to link material:', err);
      const msg = err?.response?.data?.message || err?.message || 'Gagal menautkan materi.';
      if (showToast) showToast(msg, 'error');
    } finally {
      setIsSubmittingModal(false);
    }
  };

  // ---------------------------------------------------------------------------
  // Action Handlers: Delete Session
  // ---------------------------------------------------------------------------
  const handleConfirmDeleteSession = async () => {
    if (!sessionToDelete) return;
    setIsSubmittingModal(true);
    try {
      await deleteCourseSessionApi(classId, sessionToDelete.id);
      if (showToast) {
        showToast(`Pertemuan ${sessionToDelete.number} berhasil dihapus.`, 'success');
      }
      setIsDeleteConfirmOpen(false);
      setSessionToDelete(null);
      if (onSessionsUpdated) {
        await onSessionsUpdated(classId);
      }
    } catch (err) {
      console.error('Failed to delete session:', err);
      const msg = err?.response?.data?.message || err?.message || 'Gagal menghapus pertemuan.';
      if (showToast) showToast(msg, 'error');
    } finally {
      setIsSubmittingModal(false);
    }
  };

  // ---------------------------------------------------------------------------
  // RENDER: EMPTY STATE WITH 1-CLICK CTA
  // ---------------------------------------------------------------------------
  if (!sessions || sessions.length === 0) {
    return (
      <Box
        sx={{
          border: `1px solid ${theme.palette.grey[200]}`,
          borderRadius: `${borderRadius}px`,
          bgcolor: 'background.paper',
          p: { xs: 3, sm: 4 },
          textAlign: 'center'
        }}
      >
        <Avatar
          sx={{
            width: 64,
            height: 64,
            bgcolor: 'secondary.lighter',
            color: 'secondary.main',
            mx: 'auto',
            mb: 2.5
          }}
        >
          <IconSparkles size="32px" />
        </Avatar>

        <Typography variant="h3" sx={{ fontWeight: 700, mb: 1, color: 'text.primary', fontSize: { xs: '1.25rem', sm: '1.45rem' } }}>
          Sesi Pertemuan KBM Belum Disusun
        </Typography>

        <Typography variant="body1" sx={{ color: 'text.secondary', mb: 3, maxWidth: 540, mx: 'auto', lineHeight: 1.6, fontSize: '0.9rem' }}>
          Kelas <strong>{selectedClass?.name || 'ini'}</strong> telah diatur untuk jadwal rutin{' '}
          <strong>{selectedClass?.time || 'KBM'}</strong>. Susun 14 sesi pertemuan otomatis untuk mengaktifkan modul presensi, tautan materi, dan agenda pembelajaran satu semester penuh.
        </Typography>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center" alignItems="center">
          <Button
            variant="contained"
            color="secondary"
            size="large"
            disabled={isGenerating}
            startIcon={isGenerating ? <CircularProgress size={18} color="inherit" /> : <IconSparkles size="20px" />}
            onClick={handleGenerate14Sessions}
            sx={{
              fontWeight: 700,
              px: 3.5,
              py: 1.25,
              borderRadius: `${borderRadius}px`,
              boxShadow: '0 4px 14px rgba(103, 58, 183, 0.25)'
            }}
          >
            {isGenerating ? 'Menyusun 14 Sesi...' : 'Susun 14 Sesi KBM Otomatis'}
          </Button>

          <Button
            variant="outlined"
            color="primary"
            size="large"
            startIcon={<IconPlus size="18px" />}
            onClick={handleOpenAddSession}
            sx={{
              fontWeight: 600,
              px: 2.5,
              py: 1.25,
              borderRadius: `${borderRadius}px`
            }}
          >
            + Buat Sesi Manual
          </Button>
        </Stack>

        {/* Modal Buat Sesi Manual */}
        {renderSessionFormModal()}
      </Box>
    );
  }

  // ---------------------------------------------------------------------------
  // RENDER: SESSION LIST & TIMELINE
  // ---------------------------------------------------------------------------
  return (
    <Box>
      {/* Top Header Action Bar */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={2}
        sx={{
          mb: 2.5,
          p: 1.75,
          bgcolor: 'background.paper',
          border: `1px solid ${theme.palette.grey[200]}`,
          borderRadius: `${borderRadius}px`
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap">
          <Chip
            label={`${sessions.length} Sesi Terjadwal`}
            size="small"
            sx={{ bgcolor: 'secondary.lighter', color: 'secondary.main', fontWeight: 700 }}
          />
          <Chip
            label={`${completedCount} Selesai`}
            size="small"
            sx={{ bgcolor: '#e8f5e9', color: '#2e7d32', fontWeight: 700 }}
          />
          {activeCount > 0 && (
            <Chip
              label={`${activeCount} Berlangsung`}
              size="small"
              sx={{ bgcolor: '#fff3e0', color: '#e65100', fontWeight: 700 }}
            />
          )}
        </Stack>

        <Stack direction="row" spacing={1} alignItems="center">
          <Button
            variant="outlined"
            color="primary"
            size="small"
            startIcon={<IconPlus size="16px" />}
            onClick={handleOpenAddSession}
            sx={{ fontWeight: 600, borderRadius: `${borderRadius}px`, textTransform: 'none' }}
          >
            + Tambah Sesi
          </Button>

          <Button
            variant="text"
            color="secondary"
            size="small"
            startIcon={<IconRefresh size="15px" />}
            onClick={() => setIsRegenerateConfirmOpen(true)}
            sx={{ fontWeight: 600, borderRadius: `${borderRadius}px`, textTransform: 'none', color: 'grey.600' }}
          >
            Susun Ulang (14 Sesi)
          </Button>
        </Stack>
      </Stack>

      {/* Clean minimalist list wrapper */}
      <Box
        sx={{
          border: `1px solid ${theme.palette.grey[200]}`,
          borderRadius: `${borderRadius}px`,
          bgcolor: 'background.paper',
          overflow: 'hidden'
        }}
      >
        {sessions.map((session, i) => {
          const isCompleted = session.status === 'completed';
          const isActive = session.status === 'active';
          const isToday = Boolean(session.isToday);
          const isLast = i === sessions.length - 1;

          return (
            <Stack
              key={session.id}
              direction={{ xs: 'column', md: 'row' }}
              alignItems={{ xs: 'flex-start', md: 'center' }}
              justifyContent="space-between"
              spacing={{ xs: 1.5, md: 0 }}
              sx={{
                p: { xs: 2, sm: 2.25 },
                borderBottom: isLast ? 'none' : `1px solid ${theme.palette.grey[200]}`,
                bgcolor: isToday && isActive ? 'rgba(103, 58, 183, 0.04)' : isToday ? 'rgba(103, 58, 183, 0.02)' : 'transparent',
                transition: 'background-color 0.2s',
                '&:hover': {
                  bgcolor: isToday && isActive ? 'rgba(103, 58, 183, 0.07)' : 'grey.50'
                }
              }}
            >
              {/* Left Column: Avatar & Details */}
              <Stack direction="row" spacing={2} alignItems="center" sx={{ flex: 1, minWidth: 0, pr: { md: 2 } }}>
                <Avatar
                  sx={{
                    bgcolor: isCompleted ? '#e8f5e9' : isToday ? 'secondary.main' : isActive ? '#fff3e0' : 'grey.100',
                    color: isCompleted ? '#2e7d32' : isToday ? 'white' : isActive ? '#e65100' : 'grey.600',
                    fontWeight: 700,
                    width: 40,
                    height: 40,
                    fontSize: '0.925rem',
                    boxShadow: isToday ? '0 2px 8px rgba(103, 58, 183, 0.3)' : 'none'
                  }}
                >
                  {isCompleted ? <IconCheck size="20px" stroke={2.5} /> : session.number}
                </Avatar>

                <Box sx={{ minWidth: 0 }}>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5, flexWrap: 'wrap', gap: 0.5 }}>
                    <Typography
                      variant="subtitle1"
                      sx={{
                        fontWeight: 700,
                        color: isToday ? 'secondary.dark' : 'grey.900',
                        fontSize: '0.95rem'
                      }}
                    >
                      Pertemuan {session.number}: {session.title}
                    </Typography>

                    {isCompleted && (
                      <Chip
                        label="Selesai"
                        size="small"
                        sx={{ bgcolor: '#e8f5e9', color: '#2e7d32', fontWeight: 700, fontSize: '0.675rem', height: '20px' }}
                      />
                    )}
                    {isToday && isActive && (
                      <Chip
                        label="Hari Ini • Berlangsung"
                        size="small"
                        sx={{ bgcolor: '#fff3e0', color: '#e65100', fontWeight: 700, fontSize: '0.675rem', height: '20px' }}
                      />
                    )}
                    {isToday && !isActive && !isCompleted && (
                      <Chip
                        label="Hari Ini"
                        size="small"
                        sx={{ bgcolor: 'secondary.lighter', color: 'secondary.main', fontWeight: 700, fontSize: '0.675rem', height: '20px' }}
                      />
                    )}
                    {!isToday && isActive && (
                      <Chip
                        label="Sesi Berjalan"
                        size="small"
                        sx={{ bgcolor: '#fff3e0', color: '#e65100', fontWeight: 700, fontSize: '0.675rem', height: '20px' }}
                      />
                    )}
                  </Stack>

                  {/* Sub Details (Date, Room, TP) */}
                  <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap" sx={{ gap: 0.75 }}>
                    <Typography
                      variant="caption"
                      sx={{
                        color: 'grey.600',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5,
                        fontWeight: 500
                      }}
                    >
                      <IconCalendarEvent size="14px" style={{ color: theme.palette.grey[400] }} />
                      <span>{session.date}</span>
                    </Typography>

                    {session.room && (
                      <Typography
                        variant="caption"
                        sx={{
                          color: 'grey.600',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 0.5,
                          fontWeight: 500
                        }}
                      >
                        <IconBuildingArch size="14px" style={{ color: theme.palette.grey[400] }} />
                        <span>{session.room}</span>
                      </Typography>
                    )}

                    {(session.learningObjectives || session.topic) && (
                      <Typography
                        variant="caption"
                        sx={{
                          color: 'grey.700',
                          bgcolor: 'grey.100',
                          px: 1,
                          py: 0.25,
                          borderRadius: '4px',
                          fontWeight: 500,
                          fontSize: '0.75rem',
                          maxWidth: { xs: '100%', sm: 320 },
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis'
                        }}
                      >
                        <strong>TP:</strong> {session.learningObjectives || session.topic}
                      </Typography>
                    )}

                    {/* Attached Materials Badge */}
                    {session.materials && session.materials.length > 0 && (
                      <Chip
                        icon={<IconFileText size="13px" />}
                        label={`${session.materials.length} Materi`}
                        size="small"
                        variant="outlined"
                        sx={{ height: 20, fontSize: '0.7rem', fontWeight: 600, color: 'primary.main', borderColor: 'primary.light' }}
                      />
                    )}
                  </Stack>
                </Box>
              </Stack>

              {/* Right Column: Actions */}
              <Stack direction="row" spacing={1} alignItems="center" sx={{ flexShrink: 0, width: { xs: '100%', md: 'auto' }, justifyContent: 'flex-end', pt: { xs: 1, md: 0 } }}>
                {isCompleted ? (
                  <Button
                    variant="outlined"
                    color="primary"
                    size="small"
                    startIcon={<IconNotebook size="14px" />}
                    onClick={() => handleOpenJournalModal(session)}
                    sx={{ fontWeight: 600, borderRadius: `${borderRadius}px`, textTransform: 'none' }}
                  >
                    Jurnal & Rangkuman
                  </Button>
                ) : isToday || isActive ? (
                  <Button
                    variant="contained"
                    color="secondary"
                    size="small"
                    startIcon={<IconPlayerPlay size="14px" />}
                    onClick={() => navigate(`/teacher/attendance?class=${classId}&session=${session.id}`)}
                    sx={{ fontWeight: 700, borderRadius: `${borderRadius}px`, textTransform: 'none' }}
                  >
                    {isActive ? 'Lanjutkan KBM' : 'Mulai KBM / Presensi'}
                  </Button>
                ) : (
                  <Button
                    variant="outlined"
                    color="inherit"
                    size="small"
                    startIcon={<IconPlayerPlay size="14px" />}
                    onClick={() => navigate(`/teacher/attendance?class=${classId}&session=${session.id}`)}
                    sx={{
                      fontWeight: 600,
                      borderRadius: `${borderRadius}px`,
                      textTransform: 'none',
                      color: 'grey.700',
                      borderColor: 'grey.300',
                      '&:hover': { bgcolor: 'grey.100', borderColor: 'grey.400' }
                    }}
                  >
                    Isi Presensi
                  </Button>
                )}

                {/* Quick Action Icons */}
                <Tooltip title="Tautkan Materi Pembelajaran">
                  <IconButton
                    size="small"
                    color="primary"
                    onClick={() => handleOpenLinkMaterial(session)}
                    sx={{ bgcolor: 'grey.50', '&:hover': { bgcolor: 'primary.lighter' } }}
                  >
                    <IconPaperclip size="16px" />
                  </IconButton>
                </Tooltip>

                {!isCompleted && (
                  <Tooltip title="Tulis Jurnal & Tandai Selesai">
                    <IconButton
                      size="small"
                      color="secondary"
                      onClick={() => handleOpenJournalModal(session)}
                      sx={{ bgcolor: 'grey.50', '&:hover': { bgcolor: 'secondary.lighter' } }}
                    >
                      <IconNotebook size="16px" />
                    </IconButton>
                  </Tooltip>
                )}

                <Tooltip title="Edit Sesi / TP">
                  <IconButton
                    size="small"
                    onClick={() => handleOpenEditSession(session)}
                    sx={{ bgcolor: 'grey.50', '&:hover': { bgcolor: 'grey.200' } }}
                  >
                    <IconEdit size="16px" />
                  </IconButton>
                </Tooltip>

                <Tooltip title="Hapus Sesi">
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => {
                      setSessionToDelete(session);
                      setIsDeleteConfirmOpen(true);
                    }}
                    sx={{ bgcolor: 'grey.50', '&:hover': { bgcolor: 'error.lighter' } }}
                  >
                    <IconTrash size="16px" />
                  </IconButton>
                </Tooltip>
              </Stack>
            </Stack>
          );
        })}
      </Box>

      {/* MODALS */}
      {renderSessionFormModal()}
      {renderJournalModal()}
      {renderLinkMaterialModal()}
      {renderDeleteConfirmModal()}
      {renderRegenerateConfirmModal()}
    </Box>
  );

  // ---------------------------------------------------------------------------
  // MODAL 1: FORM TAMBAH / EDIT SESI
  // ---------------------------------------------------------------------------
  function renderSessionFormModal() {
    return (
      <Modal
        open={isSessionFormOpen}
        onClose={() => setIsSessionFormOpen(false)}
        title={sessionFormData.id ? `Edit Sesi Pertemuan ${sessionFormData.sessionNumber}` : `Tambah Sesi Pertemuan ${sessionFormData.sessionNumber}`}
        subtitle="Kelola judul pertemuan, topik bahasan, tujuan pembelajaran (TP), dan waktu pelaksanaan KBM."
        maxWidth="sm"
      >
        <Form onSubmit={handleSaveSessionForm}>
          <FormRow columns={2}>
            <FormField label="Nomor Pertemuan" required>
              <TextField
                type="number"
                fullWidth
                size="small"
                value={sessionFormData.sessionNumber}
                onChange={(e) => setSessionFormData({ ...sessionFormData, sessionNumber: Math.max(1, Number(e.target.value)) })}
                inputProps={{ min: 1 }}
              />
            </FormField>

            <FormField label="Tanggal Pertemuan" required>
              <TextField
                type="date"
                fullWidth
                size="small"
                value={sessionFormData.date}
                onChange={(e) => setSessionFormData({ ...sessionFormData, date: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </FormField>
          </FormRow>

          <FormField label="Judul Pertemuan" required>
            <TextField
              fullWidth
              size="small"
              placeholder="Contoh: Pertemuan 1: Pengenalan Gerak Spesifik Lari Jarak Pendek"
              value={sessionFormData.title}
              onChange={(e) => setSessionFormData({ ...sessionFormData, title: e.target.value })}
            />
          </FormField>

          <FormField label="Topik Pembelajaran">
            <TextField
              fullWidth
              size="small"
              placeholder="Contoh: Teknik dasar start jongkok dan aba-aba lari"
              value={sessionFormData.topic}
              onChange={(e) => setSessionFormData({ ...sessionFormData, topic: e.target.value })}
            />
          </FormField>

          <FormField label="Tujuan Pembelajaran (TP) / Indikator">
            <TextField
              fullWidth
              multiline
              rows={2}
              size="small"
              placeholder="Contoh: Peserta didik dapat memahami dan mempraktikkan gerak spesifik start jongkok sesuai panduan."
              value={sessionFormData.learningObjectives}
              onChange={(e) => setSessionFormData({ ...sessionFormData, learningObjectives: e.target.value })}
            />
          </FormField>

          <FormRow columns={2}>
            <FormField label="Jam Mulai">
              <TextField
                type="time"
                fullWidth
                size="small"
                value={sessionFormData.startTime}
                onChange={(e) => setSessionFormData({ ...sessionFormData, startTime: e.target.value })}
              />
            </FormField>

            <FormField label="Jam Selesai">
              <TextField
                type="time"
                fullWidth
                size="small"
                value={sessionFormData.endTime}
                onChange={(e) => setSessionFormData({ ...sessionFormData, endTime: e.target.value })}
              />
            </FormField>
          </FormRow>

          <FormRow columns={2}>
            <FormField label="Ruangan / Lokasi">
              <TextField
                fullWidth
                size="small"
                placeholder="Ruang Kelas / Lapangan"
                value={sessionFormData.room}
                onChange={(e) => setSessionFormData({ ...sessionFormData, room: e.target.value })}
              />
            </FormField>

            <FormField label="Status Pertemuan">
              <Select
                fullWidth
                size="small"
                value={sessionFormData.status || 'PLANNED'}
                onChange={(e) => setSessionFormData({ ...sessionFormData, status: e.target.value })}
              >
                <MenuItem value="PLANNED">Terjadwal (Belum Mulai)</MenuItem>
                <MenuItem value="IN_PROGRESS">Sedang Berlangsung (Aktif)</MenuItem>
                <MenuItem value="COMPLETED">Selesai KBM</MenuItem>
              </Select>
            </FormField>
          </FormRow>

          <FormActions
            onCancel={() => setIsSessionFormOpen(false)}
            submitText={sessionFormData.id ? 'Simpan Perubahan' : 'Tambah Pertemuan'}
            loading={isSubmittingModal}
          />
        </Form>
      </Modal>
    );
  }

  // ---------------------------------------------------------------------------
  // MODAL 2: CATATAN JURNAL & TANDAI SELESAI
  // ---------------------------------------------------------------------------
  function renderJournalModal() {
    return (
      <Modal
        open={isJournalModalOpen}
        onClose={() => setIsJournalModalOpen(false)}
        title={`Jurnal Pembelajaran — Pertemuan ${journalSession?.number || ''}`}
        subtitle={`Catat refleksi KBM dan rangkuman kegiatan kelas ${selectedClass?.name || ''}.`}
        maxWidth="sm"
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: '8px', border: `1px solid ${theme.palette.grey[200]}` }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'grey.800', mb: 0.5 }}>
              {journalSession?.title}
            </Typography>
            <Typography variant="caption" sx={{ color: 'grey.600', display: 'flex', gap: 1 }}>
              <span>Tanggal: <strong>{journalSession?.date}</strong></span>
              <span>•</span>
              <span>Lokasi: <strong>{journalSession?.room || 'Kelas'}</strong></span>
            </Typography>
          </Box>

          <FormField label="Catatan Jurnal / Refleksi Guru" required>
            <TextField
              fullWidth
              multiline
              rows={4}
              placeholder="Tuliskan catatan pelaksanaan pembelajaran, capaian siswa, atau kendala yang dihadapi selama KBM berlangsung..."
              value={journalNotes}
              onChange={(e) => setJournalNotes(e.target.value)}
            />
          </FormField>

          <FormActions
            onCancel={() => setIsJournalModalOpen(false)}
            onSubmit={handleSaveJournal}
            submitText="Simpan & Selesaikan KBM"
            loading={isSubmittingModal}
          />
        </Box>
      </Modal>
    );
  }

  // ---------------------------------------------------------------------------
  // MODAL 3: TAUTKAN MATERI KE SESI
  // ---------------------------------------------------------------------------
  function renderLinkMaterialModal() {
    const classMaterials = selectedClass?.materials || [];

    return (
      <Modal
        open={isLinkMaterialModalOpen}
        onClose={() => setIsLinkMaterialModalOpen(false)}
        title={`Tautkan Materi — Pertemuan ${linkTargetSession?.number || ''}`}
        subtitle="Pilih modul pembelajaran dari Bank Materi untuk dilampirkan pada pertemuan ini."
        maxWidth="sm"
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {classMaterials.length === 0 ? (
            <Box sx={{ py: 3, textAlign: 'center' }}>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                Belum ada materi yang diunggah untuk kelas ini. Silakan buat materi pada tab <strong>Materi Ajar</strong> terlebih dahulu.
              </Typography>
            </Box>
          ) : (
            <FormControl component="fieldset">
              <FormLabel component="legend" sx={{ fontSize: '0.85rem', fontWeight: 600, mb: 1 }}>
                Pilih Materi Pembelajaran:
              </FormLabel>
              <RadioGroup
                value={selectedMaterialId}
                onChange={(e) => setSelectedMaterialId(e.target.value)}
              >
                {classMaterials.map((mat) => (
                  <Paper
                    key={mat.id}
                    variant="outlined"
                    sx={{
                      p: 1.5,
                      mb: 1,
                      borderRadius: '8px',
                      borderColor: selectedMaterialId === mat.id ? 'primary.main' : 'grey.200',
                      bgcolor: selectedMaterialId === mat.id ? 'rgba(103, 58, 183, 0.04)' : 'transparent',
                      cursor: 'pointer'
                    }}
                    onClick={() => setSelectedMaterialId(mat.id)}
                  >
                    <FormControlLabel
                      value={mat.id}
                      control={<Radio size="small" />}
                      label={
                        <Box sx={{ ml: 0.5 }}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                            {mat.title}
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                            Tipe: {mat.type || 'Dokumen'} • {mat.size || ''}
                          </Typography>
                        </Box>
                      }
                      sx={{ width: '100%', m: 0 }}
                    />
                  </Paper>
                ))}
              </RadioGroup>
            </FormControl>
          )}

          <FormActions
            onCancel={() => setIsLinkMaterialModalOpen(false)}
            onSubmit={handleSaveLinkMaterial}
            submitText="Tautkan Materi"
            loading={isSubmittingModal}
            disabled={classMaterials.length === 0 || !selectedMaterialId}
          />
        </Box>
      </Modal>
    );
  }

  // ---------------------------------------------------------------------------
  // MODAL 4: CONFIRM DELETE
  // ---------------------------------------------------------------------------
  function renderDeleteConfirmModal() {
    return (
      <Dialog
        open={isDeleteConfirmOpen}
        onClose={() => setIsDeleteConfirmOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700, color: 'error.main' }}>
          Hapus Sesi Pertemuan?
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Apakah Anda yakin ingin menghapus <strong>Pertemuan {sessionToDelete?.number}: {sessionToDelete?.title}</strong>? Data presensi yang telah dicatat pada pertemuan ini dapat terpengaruh.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setIsDeleteConfirmOpen(false)} color="inherit" disabled={isSubmittingModal}>
            Batal
          </Button>
          <Button
            onClick={handleConfirmDeleteSession}
            color="error"
            variant="contained"
            disabled={isSubmittingModal}
          >
            {isSubmittingModal ? 'Menghapus...' : 'Ya, Hapus'}
          </Button>
        </DialogActions>
      </Dialog>
    );
  }

  // ---------------------------------------------------------------------------
  // MODAL 5: CONFIRM REGENERATE 14 SESSIONS
  // ---------------------------------------------------------------------------
  function renderRegenerateConfirmModal() {
    return (
      <Dialog
        open={isRegenerateConfirmOpen}
        onClose={() => setIsRegenerateConfirmOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700, color: 'secondary.main' }}>
          Susun Ulang 14 Sesi KBM?
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
            Tindakan ini akan menyusun jadwal 14 sesi pertemuan baru sesuai dengan jadwal rutin mingguan kelas ini. Pastikan Anda telah memeriksa kesesuaian tanggal semester.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setIsRegenerateConfirmOpen(false)} color="inherit" disabled={isGenerating}>
            Batal
          </Button>
          <Button
            onClick={handleGenerate14Sessions}
            color="secondary"
            variant="contained"
            disabled={isGenerating}
            startIcon={isGenerating ? <CircularProgress size={16} color="inherit" /> : <IconSparkles size="16px" />}
          >
            {isGenerating ? 'Menyusun...' : 'Ya, Susun 14 Sesi'}
          </Button>
        </DialogActions>
      </Dialog>
    );
  }
}

SessionAgenda.propTypes = {
  sessions: PropTypes.array.isRequired,
  classId: PropTypes.string.isRequired,
  selectedClass: PropTypes.object,
  onShowSummary: PropTypes.func.isRequired,
  onSessionsUpdated: PropTypes.func,
  showToast: PropTypes.func,
  navigate: PropTypes.func.isRequired
};

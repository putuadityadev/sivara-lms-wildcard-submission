import PropTypes from 'prop-types';
import { forwardRef, useState, useRef, useEffect } from 'react';

// material-ui
import Dialog from '@mui/material/Dialog';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Avatar from '@mui/material/Avatar';
import Card from '@mui/material/Card';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import TextField from '@mui/material/TextField';
import Slide from '@mui/material/Slide';
import Divider from '@mui/material/Divider';
import LinearProgress from '@mui/material/LinearProgress';
import Alert from '@mui/material/Alert';

// assets
import {
  IconX,
  IconClock,
  IconAward,
  IconFileText,
  IconUpload,
  IconCheck,
  IconDownload,
  IconTrash,
  IconPaperclip,
  IconMessageDots,
  IconFileCheck,
  IconAlertCircle,
  IconRefresh
} from '@tabler/icons-react';

import { getSubjectIllustration } from 'ui-component/illustrations/SubjectIllustrations';
import { getErrorMessage } from 'utils/errorMessage';

const Transition = forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

// ==============================|| SIVARA STUDENT MOBILE — ASSIGNMENT DETAIL & SUBMISSION MODAL ||============================== //

export default function AssignmentDetailModal({ open, onClose, assignment, onAssignmentSubmitted }) {
  const [activeTab, setActiveTab] = useState(0); // 0: Instruksi & Panduan, 1: Lembar Pengumpulan
  const [attachedFiles, setAttachedFiles] = useState([]);
  const [studentNote, setStudentNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmittedSuccess, setIsSubmittedSuccess] = useState(false);
  const [isEditingSubmission, setIsEditingSubmission] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  const fileInputRef = useRef(null);

  // Sync state when assignment changes
  useEffect(() => {
    if (assignment) {
      setIsSubmittedSuccess(false);
      setIsEditingSubmission(false);
      setErrorMessage(null);
      if (assignment.status === 'submitted' || assignment.status === 'graded') {
        setActiveTab(1); // Jump directly to submission / grade
      } else {
        setActiveTab(0);
      }
      setStudentNote(assignment.studentNote || '');
      if (assignment.submittedFile) {
        setAttachedFiles([assignment.submittedFile]);
      } else {
        setAttachedFiles([]);
      }
    }
  }, [assignment]);

  if (!assignment) return null;

  const isPending = assignment.status === 'pending' && !isSubmittedSuccess;
  const isSubmitted = (assignment.status === 'submitted' || isSubmittedSuccess) && !isEditingSubmission;
  const isGraded = assignment.status === 'graded';
  const isUrgent = assignment.isUrgent;

  // Deadline & Grace Period calculation (7 days max late window - ISS-019)
  const dueDate = assignment.dueDate ? new Date(assignment.dueDate) : null;
  const maxLateDate = dueDate ? new Date(dueDate.getTime() + 7 * 24 * 60 * 60 * 1000) : null;
  const isExpired = maxLateDate && new Date() > maxLateDate;

  // Handle real file pick
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      const newItems = files.map((f) => ({
        name: f.name,
        size: `${(f.size / (1024 * 1024)).toFixed(1)} MB`,
        type: f.name.split('.').pop()?.toLowerCase() || 'doc',
        fileObj: f
      }));
      setAttachedFiles((prev) => [...prev, ...newItems]);
    }
  };

  const handleRemoveFile = (index) => {
    setAttachedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (attachedFiles.length === 0 && !studentNote.trim()) {
      setErrorMessage('Silakan lampirkan berkas jawaban atau isi catatan tugas terlebih dahulu.');
      return;
    }
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      if (onAssignmentSubmitted) {
        await onAssignmentSubmitted(assignment.id, attachedFiles[0]?.fileObj || attachedFiles[0], studentNote);
      }
      setIsSubmittedSuccess(true);
      setIsEditingSubmission(false);
    } catch (err) {
      console.error('Submission error in modal:', err);
      setErrorMessage(getErrorMessage(err, 'Gagal mengumpulkan tugas. Silakan coba kembali.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      TransitionComponent={Transition}
      fullWidth
      maxWidth={false}
      PaperProps={{
        sx: {
          width: '100%',
          maxWidth: { xs: '100%', sm: 480, md: 520 },
          m: 0,
          position: 'fixed',
          bottom: 0,
          left: '50%',
          transform: 'translateX(-50%)',
          borderRadius: '24px 24px 0 0',
          maxHeight: '90vh',
          p: 0,
          overflow: 'hidden',
          bgcolor: 'background.paper',
          boxShadow: '0 -8px 32px rgba(0, 0, 0, 0.18)'
        }
      }}
    >
      {/* 1. Header with Animated Subject Illustration Banner */}
      <Box sx={{ position: 'relative', width: '100%', height: 110, overflow: 'hidden' }}>
        {getSubjectIllustration(assignment.subject, 110)}

        {/* iOS Drag Handle */}
        <Box
          sx={{
            position: 'absolute',
            top: 10,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 38,
            height: 4,
            borderRadius: 2,
            bgcolor: 'rgba(255, 255, 255, 0.85)',
            zIndex: 10
          }}
        />

        {/* Floating Close Button Top Right */}
        <IconButton
          onClick={onClose}
          size="small"
          sx={{
            position: 'absolute',
            top: 10,
            right: 12,
            zIndex: 10,
            bgcolor: 'rgba(0, 0, 0, 0.35)',
            color: '#ffffff',
            backdropFilter: 'blur(8px)',
            '&:hover': { bgcolor: 'rgba(0, 0, 0, 0.55)' }
          }}
        >
          <IconX size="18px" />
        </IconButton>

        {/* Floating Subject Badge Top Left */}
        <Box sx={{ position: 'absolute', top: 12, left: 16, zIndex: 10 }}>
          <Chip
            label={assignment.subject}
            size="small"
            sx={{
              bgcolor: 'rgba(255, 255, 255, 0.92)',
              backdropFilter: 'blur(6px)',
              color: 'primary.main',
              fontWeight: 700,
              fontSize: '0.7rem',
              height: '24px',
              borderRadius: '6px',
              boxShadow: '0 2px 6px rgba(0,0,0,0.1)'
            }}
          />
        </Box>
      </Box>

      {/* 2. Scrollable Assignment Details Body */}
      <Box
        sx={{
          p: 2.25,
          maxHeight: 'calc(90vh - 110px)',
          overflowY: 'auto',
          WebkitOverflowScrolling: 'touch'
        }}
      >
        <Stack spacing={2}>
          {/* Assignment Title & Meta Info */}
          <Box>
            <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1} sx={{ mb: 0.75 }}>
              <Typography variant="h3" sx={{ fontWeight: 700, fontSize: '1.08rem', color: 'grey.900', lineHeight: 1.35 }}>
                {assignment.title}
              </Typography>
            </Stack>
            <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 500, fontSize: '0.75rem' }}>
              Topik: {assignment.topic}
            </Typography>
          </Box>

          {/* Quick Info Grid Matrix (Deadline, Points, Status) */}
          <Card
            elevation={0}
            sx={{
              p: 1.5,
              borderRadius: '14px',
              bgcolor: 'grey.50',
              border: '1px solid',
              borderColor: 'grey.200'
            }}
          >
            <Stack direction="row" justifyContent="space-between" divider={<Divider orientation="vertical" flexItem />}>
              <Box sx={{ flex: 1, textAlign: 'center', px: 0.5 }}>
                <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 500, display: 'block', fontSize: '0.68rem', mb: 0.25 }}>
                  Batas Pengumpulan
                </Typography>
                <Typography
                  variant="subtitle2"
                  sx={{
                    fontWeight: 600,
                    fontSize: '0.78rem',
                    color: isUrgent ? 'orange.dark' : 'grey.900'
                  }}
                >
                  {assignment.dueDate}
                </Typography>
              </Box>

              <Box sx={{ flex: 1, textAlign: 'center', px: 0.5 }}>
                <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 500, display: 'block', fontSize: '0.68rem', mb: 0.25 }}>
                  Bobot Nilai
                </Typography>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, fontSize: '0.78rem', color: 'primary.main' }}>
                  {assignment.points} Poin
                </Typography>
              </Box>

              <Box sx={{ flex: 1, textAlign: 'center', px: 0.5 }}>
                <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 500, display: 'block', fontSize: '0.68rem', mb: 0.25 }}>
                  Status Tugas
                </Typography>
                <Typography
                  variant="subtitle2"
                  sx={{
                    fontWeight: 700,
                    fontSize: '0.78rem',
                    color: isGraded ? 'success.dark' : isSubmitted ? 'info.dark' : isUrgent ? 'orange.dark' : 'grey.700'
                  }}
                >
                  {isGraded ? `Nilai ${assignment.score}` : isSubmitted ? 'Terkirim' : 'Belum Kumpul'}
                </Typography>
              </Box>
            </Stack>
          </Card>

          {/* Teacher Info Strip */}
          <Card
            elevation={0}
            sx={{
              p: 1.25,
              borderRadius: '12px',
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'grey.200'
            }}
          >
            <Stack direction="row" spacing={1.25} alignItems="center">
              <Avatar
                sx={{
                  bgcolor: 'primary.light',
                  color: 'primary.main',
                  width: 34,
                  height: 34,
                  fontSize: '0.85rem',
                  fontWeight: 700
                }}
              >
                {assignment.teacherAvatar || 'G'}
              </Avatar>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 500, display: 'block', fontSize: '0.68rem' }}>
                  Guru Pengampu
                </Typography>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.900', fontSize: '0.82rem' }}>
                  {assignment.teacher}
                </Typography>
              </Box>
            </Stack>
          </Card>

          {/* Segmented Pill Switcher (Instruksi vs Lembar Pengumpulan) */}
          <Box
            sx={{
              p: 0.5,
              borderRadius: '14px',
              bgcolor: 'grey.100',
              display: 'flex'
            }}
          >
            <Box
              onClick={() => setActiveTab(0)}
              sx={{
                flex: 1,
                py: 0.85,
                textAlign: 'center',
                borderRadius: '10px',
                cursor: 'pointer',
                bgcolor: activeTab === 0 ? '#ffffff' : 'transparent',
                boxShadow: activeTab === 0 ? '0 2px 6px rgba(0,0,0,0.06)' : 'none',
                color: activeTab === 0 ? 'primary.main' : 'grey.600',
                fontWeight: activeTab === 0 ? 700 : 500,
                fontSize: '0.78rem',
                transition: 'all 0.16s ease',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 0.6
              }}
            >
              <IconFileText size="15px" />
              Instruksi & Materi
            </Box>

            <Box
              onClick={() => setActiveTab(1)}
              sx={{
                flex: 1,
                py: 0.85,
                textAlign: 'center',
                borderRadius: '10px',
                cursor: 'pointer',
                bgcolor: activeTab === 1 ? '#ffffff' : 'transparent',
                boxShadow: activeTab === 1 ? '0 2px 6px rgba(0,0,0,0.06)' : 'none',
                color: activeTab === 1 ? 'primary.main' : 'grey.600',
                fontWeight: activeTab === 1 ? 700 : 500,
                fontSize: '0.78rem',
                transition: 'all 0.16s ease',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 0.6
              }}
            >
              <IconUpload size="15px" />
              Pengumpulan {isSubmitted || isGraded ? '✓' : ''}
            </Box>
          </Box>

          {/* ============================== TAB 0: INSTRUKSI & PANDUAN ============================== */}
          {activeTab === 0 && (
            <Stack spacing={2}>
              {/* Instructions Text */}
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.900', fontSize: '0.85rem', mb: 0.75 }}>
                  Petunjuk Pengerjaan
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    color: 'grey.700',
                    fontSize: '0.82rem',
                    lineHeight: 1.6,
                    whiteSpace: 'pre-line'
                  }}
                >
                  {assignment.instructions}
                </Typography>
              </Box>

              {/* Checklist / Requirements */}
              {assignment.checklist && assignment.checklist.length > 0 && (
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.900', fontSize: '0.85rem', mb: 1 }}>
                    Kriteria & Checklist Penugasan
                  </Typography>
                  <Stack spacing={0.75}>
                    {assignment.checklist.map((item, idx) => (
                      <Stack
                        key={idx}
                        direction="row"
                        spacing={1}
                        alignItems="flex-start"
                        sx={{
                          p: 1,
                          borderRadius: '10px',
                          bgcolor: 'grey.50',
                          border: '1px solid',
                          borderColor: 'grey.100'
                        }}
                      >
                        <Box
                          sx={{
                            width: 18,
                            height: 18,
                            borderRadius: '50%',
                            bgcolor: 'primary.light',
                            color: 'primary.main',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                            mt: 0.15
                          }}
                        >
                          <IconCheck size="11px" />
                        </Box>
                        <Typography variant="body2" sx={{ color: 'grey.800', fontSize: '0.8rem', lineHeight: 1.4 }}>
                          {item}
                        </Typography>
                      </Stack>
                    ))}
                  </Stack>
                </Box>
              )}

              {/* Teacher Attachments */}
              {assignment.attachments && assignment.attachments.length > 0 && (
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.900', fontSize: '0.85rem', mb: 1 }}>
                    Lampiran dari Guru ({assignment.attachments.length})
                  </Typography>
                  <Stack spacing={1}>
                    {assignment.attachments.map((att, idx) => (
                      <Card
                        key={idx}
                        elevation={0}
                        sx={{
                          p: 1.25,
                          borderRadius: '12px',
                          border: '1px solid',
                          borderColor: 'grey.200',
                          bgcolor: 'background.paper',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between'
                        }}
                      >
                        <Stack direction="row" spacing={1.25} alignItems="center" sx={{ minWidth: 0, mr: 1 }}>
                          <Box
                            sx={{
                              width: 34,
                              height: 34,
                              borderRadius: '8px',
                              bgcolor: 'orange.light',
                              color: 'orange.dark',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0
                            }}
                          >
                            <IconPaperclip size="18px" />
                          </Box>
                          <Box sx={{ minWidth: 0 }}>
                            <Typography
                              variant="subtitle2"
                              sx={{
                                fontWeight: 600,
                                fontSize: '0.8rem',
                                color: 'grey.900',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap'
                              }}
                            >
                              {att.name}
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'grey.500', fontSize: '0.7rem' }}>
                              {att.size} • Panduan Belajar
                            </Typography>
                          </Box>
                        </Stack>

                        <Button
                          variant="outlined"
                          size="small"
                          startIcon={<IconDownload size="14px" />}
                          onClick={() => {
                            if (att.url && att.url !== '#') {
                              window.open(att.url, '_blank', 'noopener,noreferrer');
                            } else if (att.file) {
                              const blobUrl = URL.createObjectURL(att.file);
                              const a = document.createElement('a');
                              a.href = blobUrl;
                              a.download = att.name || 'lampiran';
                              a.click();
                              URL.revokeObjectURL(blobUrl);
                            }
                          }}
                          sx={{
                            borderRadius: '8px',
                            textTransform: 'none',
                            fontSize: '0.72rem',
                            fontWeight: 600,
                            borderColor: 'grey.300',
                            color: 'grey.700',
                            py: 0.3,
                            px: 1,
                            flexShrink: 0
                          }}
                        >
                          Unduh
                        </Button>
                      </Card>
                    ))}
                  </Stack>
                </Box>
              )}

              {/* Quick Action to jump to submission tab */}
              <Box sx={{ pt: 1 }}>
                <Button
                  fullWidth
                  variant="contained"
                  onClick={() => setActiveTab(1)}
                  endIcon={<IconUpload size="16px" />}
                  sx={{
                    borderRadius: '12px',
                    textTransform: 'none',
                    fontWeight: 600,
                    fontSize: '0.86rem',
                    py: 1.1,
                    bgcolor: 'primary.main',
                    boxShadow: '0 4px 12px rgba(103, 58, 183, 0.22)',
                    '&:hover': { bgcolor: 'primary.dark' }
                  }}
                >
                  {isGraded ? 'Lihat Lembar Jawaban & Nilai' : isSubmitted ? 'Lihat Jawaban Terkumpul' : 'Kumpulkan Tugas Ini'}
                </Button>
              </Box>
            </Stack>
          )}

          {/* ============================== TAB 1: PENGUMPULAN JAWABAN ============================== */}
          {activeTab === 1 && (
            <Stack spacing={2}>
              {/* Scenario 1: Graded View (Teacher Feedback & Score Hero) */}
              {isGraded && (
                <Stack spacing={2}>
                  {/* Score Celebration Banner */}
                  <Card
                    elevation={0}
                    sx={{
                      p: 2,
                      borderRadius: '16px',
                      bgcolor: 'success.light',
                      border: '1.5px solid',
                      borderColor: 'success.main',
                      textAlign: 'center'
                    }}
                  >
                    <Stack direction="row" spacing={1.5} alignItems="center" justifyContent="center" sx={{ mb: 0.5 }}>
                      <IconAward size="28px" color="#2e7d32" />
                      <Typography variant="h2" sx={{ fontWeight: 700, fontSize: '1.65rem', color: 'success.dark' }}>
                        {assignment.score}
                        <Typography component="span" sx={{ fontSize: '0.95rem', fontWeight: 500, color: 'success.dark', opacity: 0.8 }}>
                          /{assignment.maxScore || 100}
                        </Typography>
                      </Typography>
                    </Stack>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'success.dark', fontSize: '0.84rem' }}>
                      Pekerjaan Sangat Baik (Predikat A)
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'grey.600', fontSize: '0.72rem' }}>
                      Tugas telah selesai dinilai pada {assignment.gradedAt}
                    </Typography>
                  </Card>

                  {/* Teacher Feedback Quotation Card */}
                  {assignment.teacherFeedback && (
                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.900', fontSize: '0.85rem', mb: 0.75 }}>
                        Catatan & Umpan Balik Guru
                      </Typography>
                      <Card
                        elevation={0}
                        sx={{
                          p: 1.5,
                          borderRadius: '12px',
                          bgcolor: 'grey.50',
                          border: '1px solid',
                          borderColor: 'grey.200',
                          borderLeft: '4px solid',
                          borderLeftColor: 'primary.main'
                        }}
                      >
                        <Stack direction="row" spacing={1} alignItems="flex-start">
                          <IconMessageDots size="18px" color="#673ab7" style={{ flexShrink: 0, marginTop: 2 }} />
                          <Typography variant="body2" sx={{ color: 'grey.800', fontStyle: 'italic', fontSize: '0.82rem', lineHeight: 1.5 }}>
                            &ldquo;{assignment.teacherFeedback}&rdquo;
                          </Typography>
                        </Stack>
                      </Card>
                    </Box>
                  )}
                </Stack>
              )}

              {/* Scenario 2: Already Submitted Alert */}
              {isSubmitted && !isGraded && (
                <Alert
                  icon={<IconFileCheck size="20px" />}
                  severity="info"
                  sx={{
                    borderRadius: '12px',
                    fontSize: '0.8rem',
                    bgcolor: 'info.light',
                    color: 'info.dark',
                    border: '1px solid',
                    borderColor: 'info.main'
                  }}
                >
                  <Typography variant="subtitle2" sx={{ fontWeight: 600, fontSize: '0.82rem', color: 'info.dark' }}>
                    Tugas Berhasil Dikumpulkan
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'grey.700', display: 'block', mt: 0.25 }}>
                    Dikirim pada {assignment.submittedAt || '04 Sep 2026, 14:20 WITA'}. Guru akan segera memeriksa lembar jawabanmu.
                  </Typography>
                </Alert>
              )}

              {/* Submitted File List or Attached Files */}
              <Box>
                {errorMessage && (
                  <Alert severity="error" sx={{ borderRadius: '12px', mb: 1.5, fontSize: '0.82rem' }}>
                    {errorMessage}
                  </Alert>
                )}
                {isExpired && !isSubmitted && !isGraded && (
                  <Alert severity="error" sx={{ borderRadius: '12px', mb: 1.5, fontSize: '0.82rem', fontWeight: 500 }}>
                    Waktu pengumpulan tugas telah ditutup karena telah melewati batas waktu toleransi keterlambatan (grace period).
                  </Alert>
                )}

                <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.900', fontSize: '0.85rem', mb: 1 }}>
                  {isSubmitted || isGraded ? 'Berkas Jawaban Terkumpul' : 'Berkas Tugas Siswa'}
                </Typography>

                {attachedFiles.length === 0 ? (
                  /* Drag & Drop simulated dropzone */
                  <Box
                    onClick={() => {
                      if (!isExpired) {
                        fileInputRef.current?.click();
                      }
                    }}
                    sx={{
                      p: 3,
                      borderRadius: '16px',
                      border: '2px dashed',
                      borderColor: isExpired ? 'grey.300' : 'primary.200',
                      bgcolor: isExpired ? 'grey.100' : 'grey.50',
                      textAlign: 'center',
                      cursor: isExpired ? 'not-allowed' : 'pointer',
                      transition: 'all 0.16s ease',
                      '&:hover': {
                        borderColor: isExpired ? 'grey.300' : 'primary.main',
                        bgcolor: isExpired ? 'grey.100' : 'primary.light'
                      }
                    }}
                  >
                    <Box
                      sx={{
                        width: 44,
                        height: 44,
                        borderRadius: '50%',
                        bgcolor: 'primary.light',
                        color: 'primary.main',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mx: 'auto',
                        mb: 1
                      }}
                    >
                      <IconUpload size="22px" />
                    </Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.900', fontSize: '0.85rem', mb: 0.25 }}>
                      Ketuk untuk Unggah Berkas
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', fontSize: '0.72rem' }}>
                      Format yang didukung: {assignment.allowedFormats || 'PDF, DOCX, JPG'}
                    </Typography>
                  </Box>
                ) : (
                  /* Attached Files Cards */
                  <Stack spacing={1}>
                    {attachedFiles.map((file, idx) => (
                      <Card
                        key={idx}
                        elevation={0}
                        sx={{
                          p: 1.25,
                          borderRadius: '12px',
                          border: '1px solid',
                          borderColor: isSubmitted || isGraded ? 'info.light' : 'grey.200',
                          bgcolor: isSubmitted || isGraded ? 'grey.50' : 'background.paper',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between'
                        }}
                      >
                        <Stack direction="row" spacing={1.25} alignItems="center" sx={{ minWidth: 0, mr: 1 }}>
                          <Box
                            sx={{
                              width: 34,
                              height: 34,
                              borderRadius: '8px',
                              bgcolor: 'primary.light',
                              color: 'primary.main',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0
                            }}
                          >
                            <IconFileText size="18px" />
                          </Box>
                          <Box sx={{ minWidth: 0 }}>
                            <Typography
                              variant="subtitle2"
                              sx={{
                                fontWeight: 600,
                                fontSize: '0.8rem',
                                color: 'grey.900',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap'
                              }}
                            >
                              {file.name}
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'grey.500', fontSize: '0.7rem' }}>
                              {file.size} • Siap dikumpulkan
                            </Typography>
                          </Box>
                        </Stack>

                        {!isSubmitted && !isGraded && (
                          <IconButton
                            size="small"
                            onClick={() => handleRemoveFile(idx)}
                            sx={{ color: 'error.main', '&:hover': { bgcolor: 'error.light' } }}
                          >
                            <IconTrash size="16px" />
                          </IconButton>
                        )}
                      </Card>
                    ))}

                    {!isSubmitted && !isGraded && (
                      <Button
                        size="small"
                        startIcon={<IconPaperclip size="14px" />}
                        onClick={() => fileInputRef.current?.click()}
                        sx={{
                          textTransform: 'none',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          alignSelf: 'flex-start',
                          color: 'primary.main'
                        }}
                      >
                        + Tambah Berkas Lainnya
                      </Button>
                    )}
                  </Stack>
                )}

                {/* Hidden Native File Input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                  multiple
                />
              </Box>

              {/* Student Note Input (Optional) */}
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.900', fontSize: '0.85rem', mb: 0.75 }}>
                  Catatan untuk Guru (Opsional)
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  rows={2}
                  disabled={isSubmitted || isGraded}
                  placeholder="Tuliskan catatan tambahan mengenai tugasmu jika ada..."
                  value={studentNote}
                  onChange={(e) => setStudentNote(e.target.value)}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '12px',
                      fontSize: '0.82rem',
                      bgcolor: isSubmitted || isGraded ? 'grey.100' : 'background.paper'
                    }
                  }}
                />
              </Box>

              {/* Submission Action Buttons */}
              <Box sx={{ pt: 1 }}>
                {isPending && (
                  <Button
                    fullWidth
                    variant="contained"
                    disabled={isExpired || (attachedFiles.length === 0 && !studentNote.trim()) || isSubmitting}
                    onClick={handleSubmit}
                    startIcon={isSubmitting ? null : isExpired ? null : <IconCheck size="18px" />}
                    sx={{
                      borderRadius: '12px',
                      textTransform: 'none',
                      fontWeight: 600,
                      fontSize: '0.88rem',
                      py: 1.1,
                      bgcolor: isExpired ? 'grey.400' : 'primary.main',
                      boxShadow: isExpired ? 'none' : '0 4px 14px rgba(103, 58, 183, 0.25)',
                      '&:hover': { bgcolor: isExpired ? 'grey.400' : 'primary.dark' }
                    }}
                  >
                    {isSubmitting
                      ? 'Mengunggah Jawaban...'
                      : isExpired
                        ? 'Waktu Pengumpulan Telah Ditutup'
                        : 'Kumpulkan Tugas Sekarang'}
                  </Button>
                )}

                {isSubmitted && !isGraded && (
                  <Button
                    fullWidth
                    variant="outlined"
                    onClick={() => setIsEditingSubmission(true)}
                    startIcon={<IconRefresh size="16px" />}
                    sx={{
                      borderRadius: '12px',
                      textTransform: 'none',
                      fontWeight: 600,
                      fontSize: '0.84rem',
                      py: 0.9,
                      borderColor: 'grey.300',
                      color: 'grey.700'
                    }}
                  >
                    Perbarui Berkas Jawaban
                  </Button>
                )}

                {isGraded && (
                  <Button
                    fullWidth
                    variant="outlined"
                    onClick={onClose}
                    sx={{
                      borderRadius: '12px',
                      textTransform: 'none',
                      fontWeight: 600,
                      fontSize: '0.84rem',
                      py: 0.9,
                      borderColor: 'grey.300',
                      color: 'grey.700'
                    }}
                  >
                    Tutup Lembar Tugas
                  </Button>
                )}
              </Box>
            </Stack>
          )}
        </Stack>
      </Box>
    </Dialog>
  );
}

AssignmentDetailModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  assignment: PropTypes.object,
  onAssignmentSubmitted: PropTypes.func
};

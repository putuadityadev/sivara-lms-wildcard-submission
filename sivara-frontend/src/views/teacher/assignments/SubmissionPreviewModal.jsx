// ==============================|| SUBMISSION PREVIEW MODAL COMPONENT ||============================== //

import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import TextField from '@mui/material/TextField';
import Avatar from '@mui/material/Avatar';
import IconButton from '@mui/material/IconButton';
import Grid from '@mui/material/Grid';
import InputAdornment from '@mui/material/InputAdornment';
import Paper from '@mui/material/Paper';
import CircularProgress from '@mui/material/CircularProgress';
import Link from '@mui/material/Link';

// assets & icons
import {
  IconX,
  IconDownload,
  IconFileText,
  IconDeviceFloppy,
  IconExternalLink,
  IconFileOff,
  IconInbox
} from '@tabler/icons-react';

import AnimateButton from 'ui-component/extended/AnimateButton';
import useConfig from 'hooks/useConfig';
import { getSubmissionFileBlobApi, getSubmissionFileMime, downloadSubmissionFileApi } from 'api/assignments';

const FEEDBACK_PHRASES = [
  'Kerja bagus, pertahankan! 👍',
  'Jawaban lengkap dan rapi ✨',
  'Perhatikan kembali instruksi tugas 📝',
  'Tingkatkan ketelitian jawaban'
];

export default function SubmissionPreviewModal({
  open,
  onClose,
  submission,
  assignment,
  onSaveSingleGrade
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  const [score, setScore] = useState('');
  const [feedback, setFeedback] = useState('');

  // Authenticated file preview (object URL of the fetched Blob)
  const [previewUrl, setPreviewUrl] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (submission) {
      setScore(submission.score !== null && submission.score !== undefined ? submission.score : '');
      setFeedback(submission.feedback || '');
    }
  }, [submission]);

  const fileName = submission?.file?.name || '';
  const fileMime = getSubmissionFileMime(fileName);
  const isImage = fileMime.startsWith('image/');
  const isPdf = fileMime === 'application/pdf';
  const canPreview = isImage || isPdf;

  useEffect(() => {
    if (!open || !submission?.id || !submission?.file?.url || !canPreview) return undefined;

    let objectUrl = null;
    let cancelled = false;
    setPreviewLoading(true);
    setPreviewError(false);
    setPreviewUrl(null);

    getSubmissionFileBlobApi(submission.id, fileName)
      .then((blob) => {
        if (cancelled) return;
        objectUrl = window.URL.createObjectURL(blob);
        setPreviewUrl(objectUrl);
      })
      .catch(() => {
        if (!cancelled) setPreviewError(true);
      })
      .finally(() => {
        if (!cancelled) setPreviewLoading(false);
      });

    return () => {
      cancelled = true;
      if (objectUrl) window.URL.revokeObjectURL(objectUrl);
    };
  }, [open, submission?.id, submission?.file?.url, fileName, canPreview]);

  if (!submission || !assignment) return null;

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadSubmissionFileApi(submission.id, fileName);
    } catch {
      setPreviewError(true);
    } finally {
      setDownloading(false);
    }
  };

  const hasText = Boolean(submission.submissionText?.trim());
  const hasLink = Boolean(submission.externalLink?.trim());
  const hasAnyContent = Boolean(submission.file) || hasText || hasLink;

  const handleScoreChange = (val) => {
    if (val === '' || (/^\d+$/.test(val) && Number(val) >= 0 && Number(val) <= 100)) {
      setScore(val);
    }
  };

  const handleSave = () => {
    const numericScore = score !== '' ? Number(score) : null;
    onSaveSingleGrade({
      ...submission,
      score: numericScore,
      feedback: feedback,
      isGraded: numericScore !== null
    });
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: `${borderRadius}px`,
          p: 0,
          maxHeight: '92vh',
          display: 'flex',
          flexDirection: 'column'
        }
      }}
    >
      {/* Header Dialog */}
      <DialogTitle
        sx={{
          p: 2.25,
          bgcolor: 'grey.50',
          borderBottom: `1px solid ${theme.palette.grey[200]}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Avatar
            sx={{
              bgcolor: 'primary.main',
              color: '#ffffff',
              width: 40,
              height: 40,
              fontWeight: 700
            }}
          >
            {submission.avatar || submission.studentName.charAt(0)}
          </Avatar>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary' }}>
              {submission.studentName} (NIS: {submission.nis})
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              {assignment.title} • {assignment.className}
            </Typography>
          </Box>
        </Box>

        <IconButton onClick={onClose} sx={{ color: 'grey.500', '&:hover': { bgcolor: 'grey.200' } }}>
          <IconX size="20px" />
        </IconButton>
      </DialogTitle>

      {/* Main Preview & Grading Columns */}
      <DialogContent sx={{ p: 0, flex: 1, overflowY: 'auto' }}>
        <Grid container sx={{ minHeight: 480 }}>
          {/* Left Column: File Document Viewer Simulation */}
          <Grid
            item
            xs={12}
            md={7.5}
            sx={{
              p: 3,
              borderRight: { md: `1px solid ${theme.palette.grey[200]}` },
              bgcolor: 'grey.100',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            {/* Document Header Bar */}
            <Box
              sx={{
                p: 1.5,
                mb: 2,
                bgcolor: '#ffffff',
                borderRadius: '10px',
                border: `1px solid ${theme.palette.grey[300]}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                <IconFileText size="22px" color={theme.palette.primary.main} />
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                    {submission.file ? submission.file.name : 'Teks Jawaban Siswa'}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    Diunggah: {submission.submittedAt} {submission.file ? `• ${submission.file.size}` : ''}
                  </Typography>
                </Box>
              </Box>

              {submission.file && (
                <Button
                  size="small"
                  variant="outlined"
                  color="primary"
                  onClick={handleDownload}
                  disabled={downloading}
                  startIcon={downloading ? <CircularProgress size={14} /> : <IconDownload size="15px" />}
                >
                  {downloading ? 'Mengunduh...' : 'Unduh Berkas'}
                </Button>
              )}
            </Box>

            {/* Document Body Simulation */}
            <Paper
              elevation={0}
              sx={{
                p: 4,
                flex: 1,
                bgcolor: '#ffffff',
                borderRadius: '12px',
                border: `1px solid ${theme.palette.grey[300]}`,
                overflowY: 'auto',
                boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
              }}
            >
              <Box sx={{ borderBottom: `1px solid ${theme.palette.grey[200]}`, pb: 2, mb: 2.5 }}>
                <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
                  {assignment.title}
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  Nama: <strong>{submission.studentName}</strong> | NIS: <strong>{submission.studentNis || submission.nis || '-'}</strong> | Kelas: <strong>{assignment.className || 'Kelas'}</strong>
                </Typography>
              </Box>

              {/* Attached file preview */}
              {submission.file && (
                <Box sx={{ mb: hasText || hasLink ? 3 : 0 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'primary.main', mb: 1 }}>
                    Berkas Jawaban
                  </Typography>

                  {canPreview && previewLoading && (
                    <Box sx={{ py: 8, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5 }}>
                      <CircularProgress size={28} />
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        Memuat pratinjau berkas...
                      </Typography>
                    </Box>
                  )}

                  {canPreview && !previewLoading && previewUrl && isImage && (
                    <Box
                      component="a"
                      href={previewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      sx={{ display: 'block', borderRadius: '8px', overflow: 'hidden', border: `1px solid ${theme.palette.grey[200]}`, bgcolor: 'grey.50' }}
                    >
                      <Box
                        component="img"
                        src={previewUrl}
                        alt={`Jawaban ${submission.studentName}`}
                        sx={{ display: 'block', width: '100%', maxHeight: 640, objectFit: 'contain' }}
                      />
                    </Box>
                  )}

                  {canPreview && !previewLoading && previewUrl && isPdf && (
                    <Box
                      component="iframe"
                      src={previewUrl}
                      title={`Jawaban ${submission.studentName}`}
                      sx={{ width: '100%', height: 640, border: `1px solid ${theme.palette.grey[200]}`, borderRadius: '8px' }}
                    />
                  )}

                  {(!canPreview || (previewError && !previewLoading)) && (
                    <Box
                      sx={{
                        py: 5,
                        px: 2,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 1,
                        textAlign: 'center',
                        border: `1px dashed ${theme.palette.grey[300]}`,
                        borderRadius: '8px'
                      }}
                    >
                      <IconFileOff size="32px" color={theme.palette.grey[500]} />
                      <Typography variant="subtitle2" sx={{ fontWeight: 500, color: 'text.primary' }}>
                        {previewError ? 'Berkas gagal dimuat' : 'Pratinjau tidak tersedia untuk format ini'}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        Gunakan tombol &quot;Unduh Berkas&quot; untuk membuka {fileName}.
                      </Typography>
                    </Box>
                  )}
                </Box>
              )}

              {/* Student written answer */}
              {hasText && (
                <Box sx={{ mb: hasLink ? 3 : 0 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'primary.main', mb: 1 }}>
                    Jawaban Tertulis
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{
                      color: 'text.primary',
                      lineHeight: 1.7,
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-word',
                      pl: 2,
                      borderLeft: `3px solid ${theme.palette.primary.main}40`
                    }}
                  >
                    {submission.submissionText}
                  </Typography>
                </Box>
              )}

              {/* External link */}
              {hasLink && (
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'primary.main', mb: 1 }}>
                    Tautan Lampiran
                  </Typography>
                  <Link
                    href={submission.externalLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    underline="hover"
                    sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, wordBreak: 'break-all', fontWeight: 500 }}
                  >
                    <IconExternalLink size="16px" />
                    {submission.externalLink}
                  </Link>
                </Box>
              )}

              {/* Empty state */}
              {!hasAnyContent && (
                <Box sx={{ py: 8, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, textAlign: 'center' }}>
                  <IconInbox size="36px" color={theme.palette.grey[400]} />
                  <Typography variant="subtitle2" sx={{ fontWeight: 500, color: 'text.primary' }}>
                    Belum ada jawaban
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    Siswa belum melampirkan berkas, teks, maupun tautan untuk tugas ini.
                  </Typography>
                </Box>
              )}

              {submission.remarks && (
                <Typography variant="caption" sx={{ display: 'block', mt: 3, color: 'text.secondary', fontStyle: 'italic' }}>
                  Catatan pengiriman: {submission.remarks}
                </Typography>
              )}
            </Paper>
          </Grid>

          {/* Right Column: Grading Form & Feedback Panel */}
          <Grid item xs={12} md={4.5} sx={{ p: 3, display: 'flex', flexDirection: 'column' }}>
            <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
              Penilaian & Catatan
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', mb: 2.5 }}>
              Masukkan nilai dan berikan catatan evaluasi untuk siswa ini.
            </Typography>

            {/* Score Input Box */}
            <Box
              sx={{
                p: 2.5,
                mb: 3,
                bgcolor: 'primary.light',
                borderRadius: '12px',
                border: `1px solid ${theme.palette.primary.main}30`
              }}
            >
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.dark', mb: 1 }}>
                Nilai Akhir (Skala 0 - {assignment.maxScore || 100}) <span style={{ color: 'red' }}>*</span>
              </Typography>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <TextField
                  fullWidth
                  size="medium"
                  placeholder={`0 - ${assignment.maxScore || 100}`}
                  value={score}
                  onChange={(e) => handleScoreChange(e.target.value)}
                  inputProps={{
                    style: { textAlign: 'center', fontWeight: 800, fontSize: '1.4rem', color: theme.palette.primary.main }
                  }}
                  InputProps={{
                    endAdornment: <InputAdornment position="end">/ {assignment.maxScore || 100} Poin</InputAdornment>,
                    sx: { borderRadius: '8px', bgcolor: '#ffffff', height: 50 }
                  }}
                />
              </Box>

              {/* Quick Score Chips */}
              <Stack direction="row" spacing={1} sx={{ mt: 1.5, justifyContent: 'center' }}>
                {['75', '80', '85', '90', '95', '100'].map((preset) => (
                  <Chip
                    key={preset}
                    label={preset}
                    clickable
                    size="small"
                    onClick={() => handleScoreChange(preset)}
                    sx={{
                      fontWeight: 700,
                      bgcolor: '#ffffff',
                      color: 'primary.main',
                      border: `1px solid ${theme.palette.primary.main}40`,
                      '&:hover': { bgcolor: 'primary.main', color: '#ffffff' }
                    }}
                  />
                ))}
              </Stack>
            </Box>

            {/* Feedback Input Box */}
            <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.75 }}>
              Catatan / Feedback untuk Siswa
            </Typography>
            <TextField
              fullWidth
              multiline
              rows={4}
              placeholder="Berikan apresiasi atau catatan bagian mana yang perlu diperbaiki..."
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              InputProps={{ sx: { borderRadius: '8px', fontSize: '0.88rem' } }}
            />

            {/* Quick Feedback Phrases */}
            <Stack direction="row" spacing={0.75} sx={{ mt: 1, flexWrap: 'wrap', gap: 0.75 }}>
              {FEEDBACK_PHRASES.map((phrase) => (
                <Chip
                  key={phrase}
                  label={phrase}
                  clickable
                  size="small"
                  variant="outlined"
                  onClick={() => setFeedback((prev) => (prev ? `${prev} ${phrase}` : phrase))}
                  sx={{
                    borderRadius: '6px',
                    fontSize: '0.72rem',
                    fontWeight: 500
                  }}
                />
              ))}
            </Stack>
          </Grid>
        </Grid>
      </DialogContent>

      {/* Footer Dialog Actions */}
      <DialogActions
        sx={{
          p: 2.25,
          bgcolor: 'grey.50',
          borderTop: `1px solid ${theme.palette.grey[200]}`,
          display: 'flex',
          justifyContent: 'space-between'
        }}
      >
        <Button
          onClick={onClose}
          variant="outlined"
          color="inherit"
        >
          Tutup
        </Button>

        <AnimateButton>
          <Button
            onClick={handleSave}
            variant="contained"
            color="primary"
            startIcon={<IconDeviceFloppy size="18px" />}
          >
            Simpan Nilai Siswa
          </Button>
        </AnimateButton>
      </DialogActions>
    </Dialog>
  );
}

SubmissionPreviewModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  submission: PropTypes.object,
  assignment: PropTypes.object,
  onSaveSingleGrade: PropTypes.func.isRequired
};

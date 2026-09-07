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
import Divider from '@mui/material/Divider';

// assets & icons
import {
  IconX,
  IconDownload,
  IconFileText,
  IconCheck,
  IconChevronLeft,
  IconChevronRight,
  IconSparkles,
  IconDeviceFloppy,
  IconClock
} from '@tabler/icons-react';

import AnimateButton from 'ui-component/extended/AnimateButton';
import useConfig from 'hooks/useConfig';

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

  useEffect(() => {
    if (submission) {
      setScore(submission.score !== null && submission.score !== undefined ? submission.score : '');
      setFeedback(submission.feedback || '');
    }
  }, [submission]);

  if (!submission || !assignment) return null;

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
                  startIcon={<IconDownload size="15px" />}
                >
                  Unduh Berkas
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
                  Nama: <strong>{submission.studentName}</strong> | NIS: <strong>{submission.nis}</strong> | Kelas: <strong>{assignment.className}</strong>
                </Typography>
              </Box>

              <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'primary.main', mb: 1 }}>
                Hasil Pengerjaan & Analisis Jawaban:
              </Typography>

              <Typography variant="body1" sx={{ color: 'text.primary', lineHeight: 1.7, mb: 2 }}>
                Berikut adalah hasil penyusunan kunci determinasi untuk spesimen yang diamati di sekitar lingkungan rumah:
              </Typography>

              <Box sx={{ bgcolor: 'grey.50', p: 2, borderRadius: '8px', border: `1px solid ${theme.palette.grey[200]}`, mb: 2 }}>
                <Typography variant="body2" sx={{ fontFamily: 'monospace', lineHeight: 1.8 }}>
                  1. a. Hewan bertulang belakang (Vertebrata) ................ ke no 2<br />
                  &nbsp;&nbsp;&nbsp;b. Hewan tidak bertulang belakang (Avertebrata) ..... ke no 4<br />
                  2. a. Bergerak dengan sirip, bernapas dengan insang ..... Ikan Mas (Pisces)<br />
                  &nbsp;&nbsp;&nbsp;b. Bergerak tidak dengan sirip ........................ ke no 3<br />
                  3. a. Tubuh ditutupi bulu, memiliki paruh ............... Burung Gereja (Aves)<br />
                  &nbsp;&nbsp;&nbsp;b. Tubuh ditutupi rambut, menyusui .................... Kucing (Mamalia)<br />
                  4. a. Kaki berbuku-buku, tubuh beruas ................... Belalang (Arthropoda)<br />
                  &nbsp;&nbsp;&nbsp;b. Tubuh lunak, bercangkang .......................... Bekicot (Mollusca)
                </Typography>
              </Box>

              <Typography variant="body2" sx={{ color: 'text.secondary', fontStyle: 'italic' }}>
                * Catatan Pengamatan: Semua spesimen berhasil diidentifikasi dengan ciri morfologi luar yang terlihat jelas.
              </Typography>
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
                Nilai Akhir (Skala 0 - 100) <span style={{ color: 'red' }}>*</span>
              </Typography>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <TextField
                  fullWidth
                  size="medium"
                  placeholder="0 - 100"
                  value={score}
                  onChange={(e) => handleScoreChange(e.target.value)}
                  inputProps={{
                    style: { textAlign: 'center', fontWeight: 800, fontSize: '1.4rem', color: theme.palette.primary.main }
                  }}
                  InputProps={{
                    endAdornment: <InputAdornment position="end">/ 100 Poin</InputAdornment>,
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
              {[
                'Bagan sangat rapi & akurat! 👍',
                'Analisis spesimen sangat lengkap ✨',
                'Perhatikan penomoran dikotomi 📝',
                'Tingkatkan ketelitian identifikasi'
              ].map((phrase) => (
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

// ==============================|| SIVARA LMS — ACADEMIC YEAR ONBOARDING MODAL ||============================== //

import { useState } from "react";
import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';

// icons
import {
  IconSparkles,
  IconCalendar,
  IconSchool,
  IconCheck,
  IconArrowRight,
  IconArrowLeft,
  IconRocket,
} from "@tabler/icons-react";

// project imports
import AcademicYearOnboardingIllustration from 'ui-component/illustrations/AcademicYearOnboardingIllustration';
import AnimateButton from 'ui-component/extended/AnimateButton';
import useConfig from 'hooks/useConfig';
import { createAcademicYearApi, activateAcademicYearApi } from 'api/adminAcademic';

/**
 * Onboarding Modal for freshly provisioned tenants without an active Academic Year.
 * Guides the School Administrator step-by-step to understand and configure the first academic period.
 */
export default function AcademicYearOnboardingModal({ open, onClose, onSuccess }) {
  const theme = useTheme();
  const {
    state: { borderRadius = 8 }
  } = useConfig();

  const [activeStep, setActiveStep] = useState(0); // 0: Intro, 1: Form, 2: Success
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Default values based on current calendar
  const currentYearNum = new Date().getFullYear();
  const defaultYear = `${currentYearNum}/${currentYearNum + 1}`;

  const [formData, setFormData] = useState({
    year: defaultYear,
    semester: 1, // 1 = Ganjil, 2 = Genap
    name: `Tahun Ajaran ${defaultYear} Semester Ganjil`,
    start_date: `${currentYearNum}-07-13`,
    end_date: `${currentYearNum}-12-19`,
    description: 'Tahun ajaran perdana implementasi Kurikulum Merdeka'
  });

  const [createdYearData, setCreatedYearData] = useState(null);

  // Update name automatically when year or semester changes
  const handleYearChange = (newYear) => {
    const semLabel = formData.semester === 1 ? 'Semester Ganjil' : 'Semester Genap';
    setFormData((prev) => ({
      ...prev,
      year: newYear,
      name: `Tahun Ajaran ${newYear} ${semLabel}`
    }));
  };

  const handleSemesterChange = (newSemester) => {
    const semLabel = newSemester === 1 ? 'Semester Ganjil' : 'Semester Genap';
    const sDate = newSemester === 1 ? `${currentYearNum}-07-13` : `${currentYearNum + 1}-01-05`;
    const eDate = newSemester === 1 ? `${currentYearNum}-12-19` : `${currentYearNum + 1}-06-20`;

    setFormData((prev) => ({
      ...prev,
      semester: newSemester,
      start_date: sDate,
      end_date: eDate,
      name: `Tahun Ajaran ${prev.year} ${semLabel}`
    }));
  };

  // Submit Handler
  const handleSaveAcademicYear = async () => {
    setErrorMessage('');
    setIsSubmitting(true);

    try {
      const payload = {
        year: formData.year.trim(),
        semester: Number(formData.semester),
        name: formData.name.trim(),
        start_date: formData.start_date,
        end_date: formData.end_date,
        description: formData.description?.trim() || undefined,
        is_active: true
      };

      const res = await createAcademicYearApi(payload);
      const createdData = res?.data || res;

      // Ensure it is explicitly active
      if (createdData?.id) {
        try {
          await activateAcademicYearApi(createdData.id);
        } catch (e) {
          console.warn('Academic year activation note (might already be active):', e);
        }
      }

      setCreatedYearData(createdData);
      setActiveStep(2); // Move to Celebration Step
    } catch (err) {
      console.error('Failed to create academic year during onboarding:', err);
      setErrorMessage(err?.message || 'Gagal membuat tahun ajaran. Pastikan format data valid.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFinish = () => {
    if (onSuccess) {
      onSuccess(createdYearData);
    }
    if (onClose) {
      onClose();
    }
  };

  return (
    <Dialog
      open={open}
      maxWidth="sm"
      fullWidth
      disableEscapeKeyDown
      PaperProps={{
        sx: {
          borderRadius: `${borderRadius * 1.5}px`,
          p: { xs: 2, sm: 3 },
          boxShadow: '0 24px 48px rgba(103, 58, 183, 0.16)',
          border: '1px solid',
          borderColor: 'divider',
          overflow: 'hidden'
        }
      }}
    >
      <DialogContent sx={{ p: { xs: 1, sm: 2 } }}>
        {/* ===================== STEP INDICATOR ===================== */}
        <Stack direction="row" spacing={1} justifyContent="center" sx={{ mb: 2.5 }}>
          {[0, 1, 2].map((stepIdx) => (
            <Box
              key={stepIdx}
              sx={{
                width: activeStep === stepIdx ? 28 : 8,
                height: 6,
                borderRadius: 3,
                bgcolor: activeStep === stepIdx ? 'primary.main' : activeStep > stepIdx ? 'primary.light' : 'grey.200',
                transition: 'all 0.3s ease-in-out'
              }}
            />
          ))}
        </Stack>

        {/* ===================== STEP 0: WELCOME & EDUCATION ===================== */}
        {activeStep === 0 && (
          <Box sx={{ textAlign: 'center' }}>
            <AcademicYearOnboardingIllustration step="welcome" width={260} height={180} />

            <Chip
              icon={<IconSparkles size={15} />}
              label="Setup Perdana Sekolah"
              size="small"
              sx={{
                bgcolor: 'primary.light',
                color: 'primary.dark',
                fontWeight: 600,
                fontSize: '0.75rem',
                mb: 1.5
              }}
            />

            <Typography variant="h3" sx={{ fontWeight: 700, color: 'text.primary', mb: 1 }}>
              Selamat Datang di Sivara LMS!
            </Typography>

            <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: 440, mx: 'auto', mb: 3 }}>
              Sistem sekolah Anda baru saja dibuat. Sebelum mulai menginput kelas dan siswa, sistem memerlukan <b>Tahun Ajaran & Semester</b> sebagai fondasi utama.
            </Typography>

            {/* Educational Value Cards */}
            <Stack spacing={1.5} sx={{ textAlign: 'left', mb: 3 }}>
              <Paper
                elevation={0}
                sx={{
                  p: 1.5,
                  borderRadius: `${borderRadius}px`,
                  bgcolor: 'grey.50',
                  border: '1px solid',
                  borderColor: 'grey.200',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5
                }}
              >
                <Box
                  sx={{
                    width: 38,
                    height: 38,
                    borderRadius: `${borderRadius}px`,
                    bgcolor: 'primary.light',
                    color: 'primary.main',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  <IconSchool size={20} />
                </Box>
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                    Fondasi Rombel & Jadwal Guru
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    Setiap rombongan belajar (kelas) dan pembagian mengajar guru terikat dengan tahun ajaran aktif.
                  </Typography>
                </Box>
              </Paper>

              <Paper
                elevation={0}
                sx={{
                  p: 1.5,
                  borderRadius: `${borderRadius}px`,
                  bgcolor: 'grey.50',
                  border: '1px solid',
                  borderColor: 'grey.200',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5
                }}
              >
                <Box
                  sx={{
                    width: 38,
                    height: 38,
                    borderRadius: `${borderRadius}px`,
                    bgcolor: 'warning.light',
                    color: 'warning.dark',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  <IconCalendar size={20} />
                </Box>
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                    Presensi & KBM Terstruktur
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    Presensi harian, materi pembelajaran, tugas, dan nilai ujian diarsipkan rapi per semester.
                  </Typography>
                </Box>
              </Paper>
            </Stack>

            <AnimateButton>
              <Button
                variant="contained"
                color="primary"
                fullWidth
                size="large"
                endIcon={<IconArrowRight size={18} />}
                onClick={() => setActiveStep(1)}
                sx={{
                  borderRadius: `${borderRadius}px`,
                  py: 1.25,
                  fontWeight: 600,
                  boxShadow: theme.shadows[4]
                }}
              >
                Lanjut: Atur Tahun Ajaran Pertama
              </Button>
            </AnimateButton>
          </Box>
        )}

        {/* ===================== STEP 1: CONFIGURATION FORM ===================== */}
        {activeStep === 1 && (
          <Box>
            <Box sx={{ textAlign: 'center', mb: 2 }}>
              <AcademicYearOnboardingIllustration step="config" width={220} height={150} />
              <Typography variant="h3" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
                Atur Periode Tahun Ajaran
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                Masukkan tahun kalender dan semester yang sedang berjalan di sekolah Anda.
              </Typography>
            </Box>

            {errorMessage && (
              <Alert severity="error" sx={{ mb: 2, borderRadius: `${borderRadius}px` }}>
                {errorMessage}
              </Alert>
            )}

            <Stack spacing={2}>
              {/* Semester Selector Cards */}
              <Box>
                <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', display: 'block', mb: 1 }}>
                  PILIH SEMESTER AKTIF
                </Typography>
                <Grid container spacing={1.5}>
                  <Grid item xs={6}>
                    <Paper
                      elevation={0}
                      onClick={() => handleSemesterChange(1)}
                      sx={{
                        p: 1.5,
                        cursor: 'pointer',
                        borderRadius: `${borderRadius}px`,
                        border: '2px solid',
                        borderColor: formData.semester === 1 ? 'primary.main' : 'grey.200',
                        bgcolor: formData.semester === 1 ? 'primary.light' : 'background.paper',
                        transition: 'all 0.2s',
                        textAlign: 'center',
                        '&:hover': {
                          borderColor: 'primary.main'
                        }
                      }}
                    >
                      <Typography variant="subtitle1" sx={{ fontWeight: 700, color: formData.semester === 1 ? 'primary.dark' : 'text.primary' }}>
                        Semester 1 (Ganjil)
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                        Juli — Desember
                      </Typography>
                    </Paper>
                  </Grid>

                  <Grid item xs={6}>
                    <Paper
                      elevation={0}
                      onClick={() => handleSemesterChange(2)}
                      sx={{
                        p: 1.5,
                        cursor: 'pointer',
                        borderRadius: `${borderRadius}px`,
                        border: '2px solid',
                        borderColor: formData.semester === 2 ? 'primary.main' : 'grey.200',
                        bgcolor: formData.semester === 2 ? 'primary.light' : 'background.paper',
                        transition: 'all 0.2s',
                        textAlign: 'center',
                        '&:hover': {
                          borderColor: 'primary.main'
                        }
                      }}
                    >
                      <Typography variant="subtitle1" sx={{ fontWeight: 700, color: formData.semester === 2 ? 'primary.dark' : 'text.primary' }}>
                        Semester 2 (Genap)
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                        Januari — Juni
                      </Typography>
                    </Paper>
                  </Grid>
                </Grid>
              </Box>

              {/* Periode Tahun */}
              <Grid container spacing={1.5}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Periode Tahun Ajaran"
                    value={formData.year}
                    onChange={(e) => handleYearChange(e.target.value)}
                    placeholder="Contoh: 2026/2027"
                    fullWidth
                    size="small"
                    required
                    helperText="Format: YYYY/YYYY"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Nama Label Periode"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    fullWidth
                    size="small"
                    required
                  />
                </Grid>
              </Grid>

              {/* Dates */}
              <Grid container spacing={1.5}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Tanggal Mulai KBM"
                    type="date"
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                    fullWidth
                    size="small"
                    InputLabelProps={{ shrink: true }}
                    required
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Tanggal Selesai KBM"
                    type="date"
                    value={formData.end_date}
                    onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                    fullWidth
                    size="small"
                    InputLabelProps={{ shrink: true }}
                    required
                  />
                </Grid>
              </Grid>

              {/* Description */}
              <TextField
                label="Catatan / Kurikulum (Opsional)"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Contoh: Kurikulum Merdeka Fase D"
                fullWidth
                size="small"
                multiline
                rows={2}
              />
            </Stack>

            {/* Action Buttons */}
            <Stack direction="row" spacing={1.5} sx={{ mt: 3 }}>
              <Button
                variant="outlined"
                color="inherit"
                disabled={isSubmitting}
                startIcon={<IconArrowLeft size={18} />}
                onClick={() => setActiveStep(0)}
                sx={{ borderRadius: `${borderRadius}px`, px: 2 }}
              >
                Kembali
              </Button>

              <Box sx={{ flexGrow: 1 }} />

              <AnimateButton>
                <Button
                  variant="contained"
                  color="primary"
                  disabled={isSubmitting || !formData.year || !formData.name}
                  endIcon={isSubmitting ? <CircularProgress size={18} color="inherit" /> : <IconCheck size={18} />}
                  onClick={handleSaveAcademicYear}
                  sx={{
                    borderRadius: `${borderRadius}px`,
                    px: 3,
                    py: 1,
                    fontWeight: 600,
                    boxShadow: theme.shadows[3]
                  }}
                >
                  {isSubmitting ? 'Menyimpan...' : 'Simpan & Aktifkan'}
                </Button>
              </AnimateButton>
            </Stack>
          </Box>
        )}

        {/* ===================== STEP 2: CELEBRATION & READY ===================== */}
        {activeStep === 2 && (
          <Box sx={{ textAlign: 'center' }}>
            <AcademicYearOnboardingIllustration step="success" width={260} height={180} />

            <Typography variant="h3" sx={{ fontWeight: 700, color: 'text.primary', mb: 1 }}>
              Hore! Tahun Ajaran Telah Aktif 🎉
            </Typography>

            <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: 420, mx: 'auto', mb: 2.5 }}>
              Fondasi sekolah telah siap. Semua fitur seperti rombel kelas, jadwal, dan KBM kini dapat berjalan normal.
            </Typography>

            {/* Summary Card */}
            <Paper
              elevation={0}
              sx={{
                p: 2,
                borderRadius: `${borderRadius}px`,
                bgcolor: 'success.light',
                border: '1px solid',
                borderColor: 'success.main',
                mb: 3,
                textAlign: 'left'
              }}
            >
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'success.dark' }}>
                  {formData.name}
                </Typography>
                <Chip label="Aktif" size="small" color="success" sx={{ fontWeight: 600, height: 22 }} />
              </Stack>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                Periode: {formData.start_date} s/d {formData.end_date}
              </Typography>
            </Paper>

            {/* Next Recommended Actions */}
            <Stack spacing={1} sx={{ textAlign: 'left', mb: 3 }}>
              <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary' }}>
                LANGKAH BERIKUTNYA YANG DISARANKAN:
              </Typography>
              <Stack direction="row" spacing={1} alignItems="center">
                <IconCheck size={16} color={theme.palette.success.main} />
                <Typography variant="body2">1. Daftarkan Rombongan Belajar (Rombel / Kelas)</Typography>
              </Stack>
              <Stack direction="row" spacing={1} alignItems="center">
                <IconCheck size={16} color={theme.palette.success.main} />
                <Typography variant="body2">2. Tambahkan Data Guru & Mata Pelajaran</Typography>
              </Stack>
              <Stack direction="row" spacing={1} alignItems="center">
                <IconCheck size={16} color={theme.palette.success.main} />
                <Typography variant="body2">3. Mulai Plotting Pembagian Jam Mengajar KBM</Typography>
              </Stack>
            </Stack>

            <AnimateButton>
              <Button
                variant="contained"
                color="primary"
                fullWidth
                size="large"
                endIcon={<IconRocket size={20} />}
                onClick={handleFinish}
                sx={{
                  borderRadius: `${borderRadius}px`,
                  py: 1.25,
                  fontWeight: 700,
                  boxShadow: theme.shadows[4]
                }}
              >
                Mulai Kelola Sekolah Sekarang
              </Button>
            </AnimateButton>
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
}

AcademicYearOnboardingModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func,
  onSuccess: PropTypes.func
};


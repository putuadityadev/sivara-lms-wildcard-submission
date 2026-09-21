import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stepper from '@mui/material/Stepper';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Paper from '@mui/material/Paper';
import Grid from '@mui/material/Grid';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import TextField from '@mui/material/TextField';
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';

// assets
import {
  IconArrowRight,
  IconArrowLeft,
  IconCheck,
  IconAlertTriangle,
  IconSchool,
  IconUsers,
  IconAward,
  IconX,
} from '@tabler/icons-react';

import { getPromotionEligibilityApi, executePromotionApi } from 'api/adminAcademic';

const STEPS = [
  'Audit Kelayakan',
  'Matriks Keputusan',
  'Tahun Ajaran Baru',
  'Konfirmasi Eksekusi',
];

export default function PromotionWizardModal({
  open,
  onClose,
  academicYear,
  onSuccess,
}) {
  const theme = useTheme();
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [executing, setExecuting] = useState(false);
  const [eligibilityData, setEligibilityData] = useState(null);
  const [decisions, setDecisions] = useState({}); // studentId -> { action, targetClassName }

  // Target Year Form
  const [targetYear, setTargetYear] = useState('2027/2028');
  const [targetStartDate, setTargetStartDate] = useState('2027-07-12');
  const [targetEndDate, setTargetEndDate] = useState('2028-06-25');
  const [targetDescription, setTargetDescription] = useState('Tahun Ajaran Baru Kurikulum Merdeka');

  useEffect(() => {
    if (open && academicYear?.id) {
      loadEligibility();
      // Compute default next year e.g. "2026/2027" -> "2027/2028"
      if (academicYear.year) {
        const parts = academicYear.year.split('/');
        if (parts.length === 2) {
          const y1 = parseInt(parts[0], 10) + 1;
          const y2 = parseInt(parts[1], 10) + 1;
          setTargetYear(`${y1}/${y2}`);
        }
      }
    } else {
      setActiveStep(0);
      setEligibilityData(null);
      setDecisions({});
    }
  }, [open, academicYear?.id]);

  const loadEligibility = async () => {
    setLoading(true);
    try {
      const res = await getPromotionEligibilityApi(academicYear.id);
      const data = res?.data !== undefined ? res.data : res;
      setEligibilityData(data);

      // Initialize decisions map
      const initialDecisions = {};
      (data.roster || []).forEach((item) => {
        initialDecisions[item.studentId] = {
          action: item.recommendedAction,
          targetClassName: item.defaultTargetClassName,
        };
      });
      setDecisions(initialDecisions);
    } catch (err) {
      console.error('Failed to load promotion eligibility:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDecisionChange = (studentId, field, value) => {
    setDecisions((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [field]: value,
      },
    }));
  };

  const handleNext = () => {
    setActiveStep((prev) => Math.min(prev + 1, STEPS.length - 1));
  };

  const handleBack = () => {
    setActiveStep((prev) => Math.max(prev - 1, 0));
  };

  const handleExecutePromotion = async () => {
    setExecuting(true);
    try {
      const studentDecisionList = Object.entries(decisions).map(([studentId, d]) => ({
        studentId,
        action: d.action,
        targetClassName: d.targetClassName,
      }));

      const payload = {
        targetYear,
        targetStartDate,
        targetEndDate,
        targetDescription,
        studentDecisions: studentDecisionList,
      };

      const result = await executePromotionApi(academicYear.id, payload);
      alert(result?.message || 'Kenaikan kelas berhasil dieksekusi!');
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      console.error('Execution failed:', err);
      alert(err?.message || 'Gagal mengeksekusi kenaikan kelas');
    } finally {
      setExecuting(false);
    }
  };

  const stats = eligibilityData?.stats || {
    totalStudents: 0,
    promoteCount: 0,
    graduateCount: 0,
    riskCount: 0,
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: { borderRadius: '12px', minHeight: '620px' },
      }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          pb: 1,
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center">
          <IconSchool size={24} color={theme.palette.secondary.main} />
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700 }}>
              Wizard Kenaikan Kelas & Kelulusan (Class Promotion Engine)
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Transisi Periode Akademik Akhir Tahun • Transaksi Atomik (ACID)
            </Typography>
          </Box>
        </Stack>

        <Button variant="text" size="small" onClick={onClose} sx={{ minWidth: 36, p: 0.5 }}>
          <IconX size={20} />
        </Button>
      </DialogTitle>

      <Box sx={{ px: 3, pt: 2.5, pb: 1.5 }}>
        <Stepper activeStep={activeStep} alternativeLabel>
          {STEPS.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
      </Box>

      <DialogContent sx={{ px: 3, py: 2 }}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 350 }}>
            <CircularProgress size={36} color="secondary" />
          </Box>
        ) : (
          <>
            {/* STEP 0: AUDIT KELAYAKAN */}
            {activeStep === 0 && (
              <Box>
                <Alert severity="info" sx={{ mb: 3, borderRadius: '8px' }}>
                  Proses ini mengevaluasi seluruh siswa aktif pada{' '}
                  <strong>{academicYear?.name || 'Tahun Ajaran Berjalan'}</strong>. Siswa tingkat 7 & 8 akan
                  dipromosikan ke tingkat berikutnya, sedangkan siswa tingkat 9 akan diluluskan menjadi Alumni.
                </Alert>

                <Grid container spacing={2} sx={{ mb: 3 }}>
                  <Grid item xs={12} sm={3}>
                    <Paper
                      variant="outlined"
                      sx={{ p: 2, textAlign: 'center', borderRadius: '8px', bgcolor: 'grey.50' }}
                    >
                      <IconUsers size={28} color={theme.palette.secondary.main} />
                      <Typography variant="h3" sx={{ fontWeight: 700, mt: 1 }}>
                        {stats.totalStudents}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Total Siswa Aktif
                      </Typography>
                    </Paper>
                  </Grid>

                  <Grid item xs={12} sm={3}>
                    <Paper
                      variant="outlined"
                      sx={{ p: 2, textAlign: 'center', borderRadius: '8px', bgcolor: 'success.light' }}
                    >
                      <IconSchool size={28} color={theme.palette.success.dark} />
                      <Typography variant="h3" sx={{ fontWeight: 700, mt: 1, color: 'success.dark' }}>
                        {stats.promoteCount}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'success.dark', fontWeight: 600 }}>
                        Siap Naik Kelas (7➔8, 8➔9)
                      </Typography>
                    </Paper>
                  </Grid>

                  <Grid item xs={12} sm={3}>
                    <Paper
                      variant="outlined"
                      sx={{ p: 2, textAlign: 'center', borderRadius: '8px', bgcolor: 'primary.light' }}
                    >
                      <IconAward size={28} color={theme.palette.primary.dark} />
                      <Typography variant="h3" sx={{ fontWeight: 700, mt: 1, color: 'primary.dark' }}>
                        {stats.graduateCount}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'primary.dark', fontWeight: 600 }}>
                        Siap Lulus (Tingkat 9)
                      </Typography>
                    </Paper>
                  </Grid>

                  <Grid item xs={12} sm={3}>
                    <Paper
                      variant="outlined"
                      sx={{ p: 2, textAlign: 'center', borderRadius: '8px', bgcolor: stats.riskCount > 0 ? 'warning.light' : 'grey.50' }}
                    >
                      <IconAlertTriangle size={28} color={theme.palette.warning.dark} />
                      <Typography variant="h3" sx={{ fontWeight: 700, mt: 1, color: stats.riskCount > 0 ? 'warning.dark' : 'text.primary' }}>
                        {stats.riskCount}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Nilai &lt; KKTP (Perlu Tinjauan)
                      </Typography>
                    </Paper>
                  </Grid>
                </Grid>

                <Paper variant="outlined" sx={{ p: 2, borderRadius: '8px' }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
                    Aturan Kebijakan Kurikulum Merdeka (Kemendikbudristek):
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                    • Siswa yang tuntas seluruh asesmen otomatis dipromosikan ke tingkat berikutnya secara paralel (e.g. 7A ➔ 8A).
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                    • Siswa tingkat akhir (Kelas 9) status pendaftarannya ditutup dengan predikat <strong>GRADUATED</strong>.
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    • Anda dapat mengatur tindakan individual (tinggal kelas / alokasi rombel kustom) pada langkah berikutnya.
                  </Typography>
                </Paper>
              </Box>
            )}

            {/* STEP 1: MATRIKS KEPUTUSAN */}
            {activeStep === 1 && (
              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1.5 }}>
                  Tinjau dan Sesuaikan Keputusan Kenaikan Siswa:
                </Typography>

                <TableContainer
                  component={Paper}
                  variant="outlined"
                  sx={{ borderRadius: '8px', maxHeight: '42vh' }}
                >
                  <Table stickyHeader size="small">
                    <TableHead>
                      <TableRow sx={{ '& th': { bgcolor: 'grey.100', fontWeight: 700 } }}>
                        <TableCell sx={{ width: 40 }}>No</TableCell>
                        <TableCell>Nama Siswa</TableCell>
                        <TableCell align="center">Kelas Asal</TableCell>
                        <TableCell align="center">Rata-rata</TableCell>
                        <TableCell align="center" sx={{ minWidth: 150 }}>
                          Keputusan Tindakan
                        </TableCell>
                        <TableCell align="center" sx={{ minWidth: 120 }}>
                          Rombel Target
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {(eligibilityData?.roster || []).map((item, idx) => {
                        const decision = decisions[item.studentId] || {};
                        return (
                          <TableRow key={item.studentId} hover>
                            <TableCell align="center">{idx + 1}</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>{item.fullName}</TableCell>
                            <TableCell align="center">{item.currentClassName}</TableCell>
                            <TableCell align="center">
                              <Typography
                                variant="body2"
                                sx={{
                                  fontWeight: 700,
                                  color: item.isAtRisk ? 'warning.dark' : 'text.primary',
                                }}
                              >
                                {item.averageScore}
                              </Typography>
                            </TableCell>
                            <TableCell align="center">
                              <FormControl size="small" fullWidth>
                                <Select
                                  value={decision.action || 'PROMOTE'}
                                  onChange={(e) =>
                                    handleDecisionChange(item.studentId, 'action', e.target.value)
                                  }
                                  sx={{ fontSize: '0.8rem', height: 32 }}
                                >
                                  {String(item.currentLevel) === '9' ? (
                                    [
                                      <MenuItem key="grad" value="GRADUATE">
                                        Lulus (Alumni)
                                      </MenuItem>,
                                      <MenuItem key="retain" value="RETAIN">
                                        Tidak Lulus (Tinggal)
                                      </MenuItem>,
                                    ]
                                  ) : (
                                    [
                                      <MenuItem key="prom" value="PROMOTE">
                                        Naik Kelas
                                      </MenuItem>,
                                      <MenuItem key="ret" value="RETAIN">
                                        Tinggal di Kelas {item.currentLevel}
                                      </MenuItem>,
                                    ]
                                  )}
                                </Select>
                              </FormControl>
                            </TableCell>
                            <TableCell align="center">
                              <TextField
                                size="small"
                                value={decision.targetClassName || ''}
                                onChange={(e) =>
                                  handleDecisionChange(item.studentId, 'targetClassName', e.target.value)
                                }
                                disabled={decision.action === 'GRADUATE'}
                                placeholder="e.g. 8A"
                                sx={{ width: 90, '& input': { textAlign: 'center', fontSize: '0.8rem', py: 0.8 } }}
                              />
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            )}

            {/* STEP 2: TAHUN AJARAN BARU */}
            {activeStep === 2 && (
              <Box>
                <Alert severity="info" sx={{ mb: 3, borderRadius: '8px' }}>
                  Sistem akan membuat Tahun Ajaran Baru berstatus <strong>ACTIVE</strong> (Semester 1 / Ganjil),
                  dan otomatis mengarsipkan periode saat ini (ARCHIVED).
                </Alert>

                <Paper variant="outlined" sx={{ p: 3, borderRadius: '8px' }}>
                  <Grid container spacing={2.5}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        label="Tahun Ajaran Baru (Format YYYY/YYYY)"
                        fullWidth
                        required
                        value={targetYear}
                        onChange={(e) => setTargetYear(e.target.value)}
                        helperText="Contoh: 2027/2028"
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        label="Semester Baru"
                        fullWidth
                        disabled
                        value="Semester 1 (Ganjil)"
                        helperText="Tahun ajaran baru selalu dimulai dari Semester Ganjil"
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        label="Tanggal Mulai Semester Baru"
                        type="date"
                        fullWidth
                        required
                        value={targetStartDate}
                        onChange={(e) => setTargetStartDate(e.target.value)}
                        InputLabelProps={{ shrink: true }}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        label="Tanggal Selesai Semester Baru"
                        type="date"
                        fullWidth
                        required
                        value={targetEndDate}
                        onChange={(e) => setTargetEndDate(e.target.value)}
                        InputLabelProps={{ shrink: true }}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        label="Deskripsi / Catatan Periode"
                        fullWidth
                        value={targetDescription}
                        onChange={(e) => setTargetDescription(e.target.value)}
                      />
                    </Grid>
                  </Grid>
                </Paper>
              </Box>
            )}

            {/* STEP 3: KONFIRMASI EKSEKUSI */}
            {activeStep === 3 && (
              <Box>
                <Alert severity="warning" sx={{ mb: 3, borderRadius: '8px' }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                    PERHATIAN: EKSEKUSI MUTASI AKADEMIK BERSKALA BESAR
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 0.5 }}>
                    Proses ini akan dieksekusi dalam satu transaksi atomik (PostgreSQL ACID). Jika terjadi gangguan
                    di tengah proses, seluruh perubahan akan di-rollback tanpa menimbulkan korupsi data.
                  </Typography>
                </Alert>

                <Paper variant="outlined" sx={{ p: 2.5, borderRadius: '8px', bgcolor: 'grey.50' }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1.5 }}>
                    Ringkasan Tindakan yang Akan Dilakukan:
                  </Typography>

                  <Stack spacing={1}>
                    <Typography variant="body2">
                      1. Periode <strong>{academicYear?.name}</strong> akan ditutup dan berstatus <strong>ARCHIVED</strong>.
                    </Typography>
                    <Typography variant="body2">
                      2. Membuat periode baru: <strong>Tahun Ajaran {targetYear} Semester Ganjil (ACTIVE)</strong>.
                    </Typography>
                    <Typography variant="body2">
                      3. Membuat rombel kelas baru pada tahun ajaran target (tingkat 7, 8, 9).
                    </Typography>
                    <Typography variant="body2">
                      4. Mempromosikan <strong>{stats.promoteCount}</strong> siswa ke kelas baru dengan pembaruan profil jenjang.
                    </Typography>
                    <Typography variant="body2">
                      5. Meluluskan <strong>{stats.graduateCount}</strong> siswa tingkat 9 dengan status <strong>GRADUATED</strong>.
                    </Typography>
                  </Stack>
                </Paper>
              </Box>
            )}
          </>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid', borderColor: 'divider' }}>
        <Button onClick={onClose} variant="outlined" color="inherit" sx={{ borderRadius: '8px' }}>
          Batal
        </Button>

        <Box sx={{ flexGrow: 1 }} />

        {activeStep > 0 && (
          <Button
            onClick={handleBack}
            startIcon={<IconArrowLeft size={16} />}
            variant="outlined"
            sx={{ borderRadius: '8px', mr: 1 }}
          >
            Kembali
          </Button>
        )}

        {activeStep < STEPS.length - 1 ? (
          <Button
            onClick={handleNext}
            endIcon={<IconArrowRight size={16} />}
            variant="contained"
            color="secondary"
            sx={{ borderRadius: '8px', px: 2.5 }}
          >
            Lanjut
          </Button>
        ) : (
          <Button
            onClick={handleExecutePromotion}
            startIcon={<IconCheck size={16} />}
            variant="contained"
            color="success"
            disabled={executing}
            sx={{ borderRadius: '8px', px: 2.5, fontWeight: 700 }}
          >
            {executing ? 'Mengeksekusi Mutasi...' : 'Jalankan Kenaikan Kelas (Eksekusi Atomik)'}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}

PromotionWizardModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  academicYear: PropTypes.object,
  onSuccess: PropTypes.func,
};

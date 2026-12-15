// ==============================|| SIVARA LMS — SUPERVISION ASSESSMENT MODAL ||============================== //

import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Chip from '@mui/material/Chip';
import MenuItem from '@mui/material/MenuItem';
import Divider from '@mui/material/Divider';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import IconButton from '@mui/material/IconButton';
import Alert from '@mui/material/Alert';

// assets & icons
import {
  IconFileText,
  IconDownload,
  IconX
} from '@tabler/icons-react';

// project imports
import Modal from 'ui-component/extended/Modal';
import { Form, FormRow, FormField, FormActions } from 'ui-component/extended/Form';
import useConfig from 'hooks/useConfig';
import { updateSupervisionApi } from 'api/supervision';
import { getErrorMessage } from 'utils/errorMessage';

export default function SupervisionAssessmentModal({
  open,
  onClose,
  supervisionItem,
  onSaveAssessment
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  // Active Tab inside modal: 0 = Pra-Observasi, 1 = Observasi Kelas, 2 = Tindak Lanjut
  const [activeStep, setActiveStep] = useState(0);

  // Lightbox for photos
  const [lightboxPhoto, setLightboxPhoto] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    // Pra-Observasi
    modulAjar: 'Lengkap & Kontekstual',
    atp: 'Sesuai Fase D',
    kktp: 'Tersedia dengan Rubrik',
    asesmenDiagnostik: 'Dilakukan di awal materi',
    fokusPerilaku: '',

    // Observasi Kelas
    apersepsiScore: 4,
    diferensiasiScore: 4,
    interaksiScore: 4,
    refleksiScore: 3,
    catatanFaktual: '',

    // Pasca-Observasi & Coaching
    kekuatan: '',
    areaPengembangan: '',
    rencanaTindakLanjut: '',
    targetPenyelesaian: '2026-09-30',
    status: 'completed'
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  useEffect(() => {
    if (supervisionItem) {
      setErrorMessage(null);
      setFormData({
        modulAjar: supervisionItem.aspects?.planning?.modulAjar || 'Lengkap & Kontekstual',
        atp: supervisionItem.aspects?.planning?.atp || 'Sesuai Fase D',
        kktp: supervisionItem.aspects?.planning?.kktp || 'Tersedia dengan Rubrik',
        asesmenDiagnostik: supervisionItem.aspects?.planning?.asesmenDiagnostik || 'Dilakukan di awal materi',
        fokusPerilaku: supervisionItem.aspects?.observation?.fokusPerilaku || supervisionItem.topic || '',

        apersepsiScore: supervisionItem.aspects?.observation?.apersepsiScore ?? 4,
        diferensiasiScore: supervisionItem.aspects?.observation?.diferensiasiScore ?? 4,
        interaksiScore: supervisionItem.aspects?.observation?.interaksiScore ?? 4,
        refleksiScore: supervisionItem.aspects?.observation?.refleksiScore ?? 3,
        catatanFaktual: supervisionItem.aspects?.observation?.catatanFaktual || '',

        kekuatan: supervisionItem.aspects?.feedback?.kekuatan || '',
        areaPengembangan: supervisionItem.aspects?.feedback?.areaPengembangan || '',
        rencanaTindakLanjut: supervisionItem.aspects?.feedback?.rencanaTindakLanjut || '',
        targetPenyelesaian:
          supervisionItem.aspects?.feedback?.targetPenyelesaian ||
          new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
        status: supervisionItem.status || 'completed'
      });
      setActiveStep(0);
    }
  }, [supervisionItem]);

  if (!open || !supervisionItem) return null;

  const evidence = supervisionItem.evidence || null;

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // Calculate scores
  const rawObsScore = Math.round(
    ((Number(formData.apersepsiScore) +
      Number(formData.diferensiasiScore) +
      Number(formData.interaksiScore) +
      Number(formData.refleksiScore)) /
      16) *
      100
  );

  const planningScore = formData.modulAjar.includes('Lengkap') ? 92 : 80;
  const observationScore = rawObsScore;
  const finalScore = Math.round((planningScore + observationScore) / 2);

  let predicate = 'Baik';
  if (finalScore >= 90) predicate = 'Sangat Baik';
  else if (finalScore >= 80) predicate = 'Baik';
  else if (finalScore >= 70) predicate = 'Cukup';
  else predicate = 'Perlu Pembinaan';

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

    const assessmentPayload = {
      id: supervisionItem.id,
      planningScore,
      observationScore,
      finalScore,
      predicate,
      status: formData.status,
      aspects: {
        planning: {
          modulAjar: formData.modulAjar,
          atp: formData.atp,
          kktp: formData.kktp,
          asesmenDiagnostik: formData.asesmenDiagnostik
        },
        observation: {
          fokusPerilaku: formData.fokusPerilaku,
          apersepsiScore: Number(formData.apersepsiScore),
          diferensiasiScore: Number(formData.diferensiasiScore),
          interaksiScore: Number(formData.interaksiScore),
          refleksiScore: Number(formData.refleksiScore),
          catatanFaktual: formData.catatanFaktual
        },
        feedback: {
          kekuatan: formData.kekuatan,
          areaPengembangan: formData.areaPengembangan,
          rencanaTindakLanjut: formData.rencanaTindakLanjut,
          targetPenyelesaian: formData.targetPenyelesaian
        }
      }
    };

    try {
      await updateSupervisionApi(supervisionItem.id, {
        status: formData.status === 'completed' ? 'COMPLETED' : 'IN_PROGRESS',
        completedDate: formData.status === 'completed' ? new Date().toISOString().slice(0, 10) : undefined,
        description: formData.catatanFaktual || supervisionItem.topic,
        notes: JSON.stringify(assessmentPayload)
      });

      onSaveAssessment(assessmentPayload);
      onClose();
    } catch (err) {
      console.error('Failed to save assessment to database:', err);
      setErrorMessage(getErrorMessage(err, 'Gagal menyimpan hasil penilaian ke server. Silakan coba kembali.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        title="Instrumen Penilaian Supervisi Akademik Guru"
        subtitle={`Evaluasi Berkelanjutan Kurikulum Merdeka • ${supervisionItem.teacherName}`}
        maxWidth="md"
        sx={{ borderRadius: `${borderRadius}px` }}
      >
        <Box sx={{ pt: 1 }}>
          {errorMessage && (
            <Alert severity="error" sx={{ mb: 2, borderRadius: '8px' }}>
              {errorMessage}
            </Alert>
          )}

          {/* Header Summary Banner */}
          <Paper
            elevation={0}
            sx={{
              p: 2,
              mb: 2.5,
              bgcolor: 'grey.50',
              borderRadius: '8px',
              border: `1px solid ${theme.palette.grey[200]}`
            }}
          >
            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems="center" spacing={1.5}>
              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'text.primary' }}>
                  {supervisionItem.teacherName} ({supervisionItem.subject})
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  NIP: {supervisionItem.nip} • Sasaran: {supervisionItem.className} • Topik: {supervisionItem.topic}
                </Typography>
              </Box>
              <Stack direction="row" spacing={1} alignItems="center">
                <Chip
                  label={`Skor Sementara: ${finalScore}/100 (${predicate})`}
                  size="medium"
                  sx={{
                    bgcolor: 'primary.main',
                    color: '#ffffff',
                    fontWeight: 700,
                    fontSize: '0.8125rem'
                  }}
                />
              </Stack>
            </Stack>
          </Paper>

          {/* Tab Steps */}
          <Tabs
            value={activeStep}
            onChange={(e, val) => setActiveStep(val)}
            variant="fullWidth"
            sx={{
              mb: 2.5,
              borderBottom: `1px solid ${theme.palette.grey[200]}`,
              '& .MuiTab-root': {
                fontWeight: 600,
                fontSize: '0.84rem',
                minHeight: 44,
                textTransform: 'none'
              }
            }}
          >
            <Tab label="1. Pra-Observasi (Dokumen RPP)" />
            <Tab label="2. Observasi KBM Kelas (Bukti Visual)" />
            <Tab label="3. Pasca-Observasi & Coaching" />
          </Tabs>

          {/* Form Suite Content */}
          <Form onSubmit={handleSubmit} spacing={2.5}>
            {/* STEP 1: PRA-OBSERVASI */}
            {activeStep === 0 && (
              <Stack spacing={2.5}>
                {/* Evidence Panel for Step 1: Uploaded RPP/Modul Ajar */}
                {evidence?.documents && evidence.documents.length > 0 && (
                  <Paper
                    elevation={0}
                    sx={{
                      p: 1.75,
                      bgcolor: '#f5f3ff',
                      borderRadius: '8px',
                      border: '1px solid #ddd6fe'
                    }}
                  >
                    <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems="center" spacing={1.5}>
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <IconFileText size="26px" color={theme.palette.primary.main} />
                        <Box>
                          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.dark' }}>
                            Berkas Terlampir: {evidence.documents[0].title}
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                            Format {evidence.documents[0].type} • Ukuran {evidence.documents[0].size} • Diunggah {evidence.documents[0].uploadDate}
                          </Typography>
                        </Box>
                      </Stack>
                      <Button
                        size="small"
                        variant="contained"
                        color="primary"
                        startIcon={<IconDownload size="14px" />}
                        onClick={() => {
                          if (evidence.documents[0].url) {
                            window.open(evidence.documents[0].url, '_blank');
                          } else {
                            alert(`Berkas ${evidence.documents[0].title} tidak memiliki tautan unduhan langsung.`);
                          }
                        }}
                        sx={{ borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600, boxShadow: 'none' }}
                      >
                        Unduh Berkas RPP
                      </Button>
                    </Stack>
                  </Paper>
                )}

                <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                  Pemeriksaan Administrasi Perangkat Pembelajaran (Fase D Kurikulum Merdeka)
                </Typography>

                <FormRow spacing={2.5}>
                  <FormField
                    select
                    label="Status Modul Ajar (RPP)"
                    value={formData.modulAjar}
                    onChange={(e) => handleChange('modulAjar', e.target.value)}
                  >
                    <MenuItem value="Lengkap & Kontekstual">Lengkap & Kontekstual (Memenuhi Seluruh Komponen)</MenuItem>
                    <MenuItem value="Lengkap">Lengkap (Format Standar Kemdikbud)</MenuItem>
                    <MenuItem value="Perlu Penyesuaian Asesmen">Perlu Penyesuaian Asesmen & KKTP</MenuItem>
                    <MenuItem value="Belum Tersedia">Belum Tersedia / Perlu Bimbingan Khusus</MenuItem>
                  </FormField>

                  <FormField
                    select
                    label="Alur Tujuan Pembelajaran (ATP)"
                    value={formData.atp}
                    onChange={(e) => handleChange('atp', e.target.value)}
                  >
                    <MenuItem value="Sesuai Fase D">Sistematis & Sesuai Fase D</MenuItem>
                    <MenuItem value="Perlu Pengurutan Ulang">Tersedia, Perlu Penyesuaian Alur Materi</MenuItem>
                    <MenuItem value="Belum Ada">Belum Disusun</MenuItem>
                  </FormField>
                </FormRow>

                <FormRow spacing={2.5}>
                  <FormField
                    select
                    label="Kriteria Ketercapaian (KKTP)"
                    value={formData.kktp}
                    onChange={(e) => handleChange('kktp', e.target.value)}
                  >
                    <MenuItem value="Tersedia dengan Rubrik">Tersedia dengan Rubrik Deskriptif (Rekomendasi)</MenuItem>
                    <MenuItem value="Tersedia Skala Sederhana">Tersedia Skala Nilai Interval Sederhana</MenuItem>
                    <MenuItem value="Belum Lengkap">Belum Lengkap</MenuItem>
                  </FormField>

                  <FormField
                    select
                    label="Asesmen Awal / Diagnostik"
                    value={formData.asesmenDiagnostik}
                    onChange={(e) => handleChange('asesmenDiagnostik', e.target.value)}
                  >
                    <MenuItem value="Dilakukan di awal materi">Dilakukan di Awal Materi (Tes/Kuis/Wawancara)</MenuItem>
                    <MenuItem value="Hanya observasi sikap">Hanya Observasi Sikap Umum</MenuItem>
                    <MenuItem value="Belum dilakukan">Belum Dilakukan</MenuItem>
                  </FormField>
                </FormRow>

                <FormField
                  multiline
                  rows={2}
                  label="Fokus Target Perilaku yang Disepakati"
                  value={formData.fokusPerilaku}
                  onChange={(e) => handleChange('fokusPerilaku', e.target.value)}
                  placeholder="Contoh: Penerapan pembelajaran berdiferensiasi proses dan penguatan pertanyaan pemantik HOTS."
                />
              </Stack>
            )}

            {/* STEP 2: OBSERVASI KBM KELAS */}
            {activeStep === 1 && (
              <Stack spacing={2.5}>
                {/* Evidence Panel for Step 2: Classroom Photos & Video */}
                {evidence?.photos && evidence.photos.length > 0 && (
                  <Paper
                    elevation={0}
                    sx={{
                      p: 1.5,
                      bgcolor: 'grey.50',
                      borderRadius: '8px',
                      border: `1px solid ${theme.palette.grey[200]}`
                    }}
                  >
                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                      <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.primary', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Bukti Nyata KBM ({evidence.photos.length} Foto & Rekaman Video)
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        Klik foto untuk zoom resolusi tinggi
                      </Typography>
                    </Stack>

                    <Grid container spacing={1}>
                      {evidence.photos.map((photo) => (
                        <Grid size={{ xs: 4 }} key={photo.id}>
                          <Box
                            onClick={() => setLightboxPhoto(photo)}
                            sx={{
                              position: 'relative',
                              width: '100%',
                              pt: '54%',
                              borderRadius: '6px',
                              overflow: 'hidden',
                              cursor: 'pointer',
                              border: `1px solid ${theme.palette.grey[300]}`,
                              '&:hover': {
                                opacity: 0.9,
                                borderColor: 'primary.main',
                                transform: 'scale(1.02)'
                              },
                              transition: 'transform 0.2s ease'
                            }}
                          >
                            <Box
                              component="img"
                              src={photo.src}
                              alt={photo.title}
                              sx={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover'
                              }}
                            />
                            <Chip
                              label={photo.phase}
                              size="small"
                              sx={{
                                position: 'absolute',
                                bottom: 4,
                                left: 4,
                                fontSize: '0.6rem',
                                height: 18,
                                fontWeight: 700,
                                bgcolor: 'rgba(0,0,0,0.7)',
                                color: '#ffffff'
                              }}
                            />
                          </Box>
                        </Grid>
                      ))}
                    </Grid>
                  </Paper>
                )}

                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                  Rubrik Observasi Pelaksanaan KBM di Kelas (Skala 1 - 4)
                </Typography>

                <FormRow spacing={2}>
                  <FormField
                    select
                    label="1. Pendahuluan & Apersepsi"
                    value={formData.apersepsiScore}
                    onChange={(e) => handleChange('apersepsiScore', e.target.value)}
                    helperText="Kesiapan kelas, doa, motivasi, & penyampaian tujuan"
                  >
                    <MenuItem value={4}>4 - Sangat Baik (Apersepsi kontekstual, murid sangat siap)</MenuItem>
                    <MenuItem value={3}>3 - Baik (Menyampaikan tujuan dan kaitan materi)</MenuItem>
                    <MenuItem value={2}>2 - Cukup (Kurang memotivasi dan tidak ada pengaitan)</MenuItem>
                    <MenuItem value={1}>1 - Perlu Perbaikan (Langsung masuk materi tanpa pengantar)</MenuItem>
                  </FormField>

                  <FormField
                    select
                    label="2. Pembelajaran Berdiferensiasi"
                    value={formData.diferensiasiScore}
                    onChange={(e) => handleChange('diferensiasiScore', e.target.value)}
                    helperText="Diferensiasi konten/proses/produk sesuai kesiapan siswa"
                  >
                    <MenuItem value={4}>4 - Sangat Baik (Aktivitas berjenjang sesuai kebutuhan murid)</MenuItem>
                    <MenuItem value={3}>3 - Baik (Ada variasi kelompok dan pendampingan)</MenuItem>
                    <MenuItem value={2}>2 - Cukup (Instruksi seragam untuk semua murid)</MenuItem>
                    <MenuItem value={1}>1 - Perlu Perbaikan (Satu arah, tidak mengakomodasi variasi)</MenuItem>
                  </FormField>
                </FormRow>

                <FormRow spacing={2}>
                  <FormField
                    select
                    label="3. Interaksi & Keterlibatan Murid"
                    value={formData.interaksiScore}
                    onChange={(e) => handleChange('interaksiScore', e.target.value)}
                    helperText="Partisipasi aktif siswa dan diskusi kolaboratif"
                  >
                    <MenuItem value={4}>4 - Sangat Baik (Siswa antusias, diskusi bermakna)</MenuItem>
                    <MenuItem value={3}>3 - Baik (Sebagian besar siswa aktif berpartisipasi)</MenuItem>
                    <MenuItem value={2}>2 - Cukup (Didominasi oleh beberapa siswa tertentu)</MenuItem>
                    <MenuItem value={1}>1 - Perlu Perbaikan (Pasif, dominasi penuh oleh guru)</MenuItem>
                  </FormField>

                  <FormField
                    select
                    label="4. Refleksi & Penutup"
                    value={formData.refleksiScore}
                    onChange={(e) => handleChange('refleksiScore', e.target.value)}
                    helperText="Simpulan bersama, asesmen formatif, & umpan balik"
                  >
                    <MenuItem value={4}>4 - Sangat Baik (Murid menyimpulkan & refleksi mandiri)</MenuItem>
                    <MenuItem value={3}>3 - Baik (Guru memfasilitasi simpulan & evaluasi)</MenuItem>
                    <MenuItem value={2}>2 - Cukup (Simpulan terburu-buru oleh guru saja)</MenuItem>
                    <MenuItem value={1}>1 - Perlu Perbaikan (KBM selesai tanpa refleksi/simpulan)</MenuItem>
                  </FormField>
                </FormRow>

                <FormField
                  multiline
                  rows={3}
                  label="Catatan Pengamatan Faktual Kepala Sekolah"
                  value={formData.catatanFaktual}
                  onChange={(e) => handleChange('catatanFaktual', e.target.value)}
                  placeholder="Deskripsikan fakta otentik yang teramati di dalam kelas..."
                  helperText="Tuliskan catatan berbasis bukti nyata (evidence-based) tanpa menghakimi."
                />
              </Stack>
            )}

            {/* STEP 3: PASCA-OBSERVASI & COACHING */}
            {activeStep === 2 && (
              <Stack spacing={2.5}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                  Umpan Balik Pembinaan (Coaching Berkelanjutan) & RTL
                </Typography>

                <FormRow spacing={2}>
                  <FormField
                    multiline
                    rows={2}
                    label="Kekuatan & Kelebihan Guru"
                    value={formData.kekuatan}
                    onChange={(e) => handleChange('kekuatan', e.target.value)}
                    placeholder="Apresiasi praktik baik yang sudah optimal dilakukan guru..."
                  />

                  <FormField
                    multiline
                    rows={2}
                    label="Area yang Perlu Ditingkatkan"
                    value={formData.areaPengembangan}
                    onChange={(e) => handleChange('areaPengembangan', e.target.value)}
                    placeholder="Hal-hal spesifik yang disepakati untuk dikembangkan bersama..."
                  />
                </FormRow>

                <FormRow spacing={2}>
                  <FormField
                    multiline
                    rows={2}
                    label="Rencana Tindak Lanjut (RTL) Pembinaan"
                    value={formData.rencanaTindakLanjut}
                    onChange={(e) => handleChange('rencanaTindakLanjut', e.target.value)}
                    placeholder="Contoh: Mengikuti Modul Pelatihan Mandiri PMM Topik Pembelajaran Berdiferensiasi..."
                  />

                  <FormField
                    type="date"
                    label="Target Batas Penyelesaian RTL"
                    value={formData.targetPenyelesaian}
                    onChange={(e) => handleChange('targetPenyelesaian', e.target.value)}
                  />
                </FormRow>

                <FormField
                  select
                  label="Status Akhir Siklus Supervisi"
                  value={formData.status}
                  onChange={(e) => handleChange('status', e.target.value)}
                >
                  <MenuItem value="completed">Selesai Supervisi (Tindak Lanjut & Coaching Tuntas)</MenuItem>
                  <MenuItem value="waiting_feedback">Menunggu Tindak Lanjut (Observasi Selesai, Belum Coaching)</MenuItem>
                  <MenuItem value="scheduled">Terjadwal (Belum Dilaksanakan)</MenuItem>
                </FormField>
              </Stack>
            )}

            <Divider sx={{ my: 2 }} />

            {/* Dialog Navigation & Actions */}
            <FormActions
              onCancel={onClose}
              cancelText="Tutup"
              submitText="Simpan Hasil Supervisi"
              isSubmitting={isSubmitting}
            />
          </Form>
        </Box>
      </Modal>

      {/* Lightbox Preview for Assessment Modal */}
      <Dialog
        open={Boolean(lightboxPhoto)}
        onClose={() => setLightboxPhoto(null)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: { borderRadius: '12px', overflow: 'hidden' }
        }}
      >
        {lightboxPhoto && (
          <>
            <Box sx={{ position: 'relative', bgcolor: '#000000', textAlign: 'center' }}>
              <IconButton
                onClick={() => setLightboxPhoto(null)}
                sx={{
                  position: 'absolute',
                  top: 12,
                  right: 12,
                  bgcolor: 'rgba(0,0,0,0.6)',
                  color: '#ffffff',
                  '&:hover': { bgcolor: 'rgba(0,0,0,0.85)' }
                }}
              >
                <IconX size="18px" />
              </IconButton>
              <Box
                component="img"
                src={lightboxPhoto.src}
                alt={lightboxPhoto.title}
                sx={{
                  maxHeight: '65vh',
                  maxWidth: '100%',
                  objectFit: 'contain',
                  display: 'block',
                  margin: '0 auto'
                }}
              />
            </Box>
            <DialogContent sx={{ p: 2 }}>
              <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
                {lightboxPhoto.title}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {lightboxPhoto.caption}
              </Typography>
            </DialogContent>
            <DialogActions sx={{ px: 2, pb: 1.5 }}>
              <Button onClick={() => setLightboxPhoto(null)} variant="outlined" sx={{ borderRadius: '8px' }}>
                Tutup
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </>
  );
}

SupervisionAssessmentModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  supervisionItem: PropTypes.object,
  onSaveAssessment: PropTypes.func.isRequired
};

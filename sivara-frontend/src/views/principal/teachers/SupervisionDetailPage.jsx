// ==============================|| SIVARA LMS — SUPERVISION DETAIL PAGE (CLEAN, CREATIVE & STRUCTURED) ||============================== //

import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Avatar from '@mui/material/Avatar';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Card from '@mui/material/Card';
import CardMedia from '@mui/material/CardMedia';
import CardContent from '@mui/material/CardContent';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import IconButton from '@mui/material/IconButton';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

// assets & icons
import {
  IconPrinter,
  IconEdit,
  IconDownload,
  IconEye,
  IconPhoto,
  IconPlayerPlay,
  IconZoomIn,
  IconX,
  IconCircleCheck,
  IconExternalLink,
  IconChecklist,
  IconCalendar,
  IconTarget,
  IconQuote,
  IconSparkles,
  IconFileText
} from '@tabler/icons-react';

// project imports
import DetailBreadcrumb from 'ui-component/extended/DetailBreadcrumb';
import useConfig from 'hooks/useConfig';
import Skeleton from '@mui/material/Skeleton';
import { getSupervisionByIdApi } from 'api/supervision';
import { adaptSupervision } from './supervisionAdapter';
import SupervisionAssessmentModal from './SupervisionAssessmentModal';
import SupervisionPrintDocumentModal from './SupervisionPrintDocumentModal';

export default function SupervisionDetailPage() {
  const theme = useTheme();
  const navigate = useNavigate();
  const { id } = useParams();
  const {
    state: { borderRadius }
  } = useConfig();

  const [detailItem, setDetailItem] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadItem() {
      if (!id) return;
      setIsLoading(true);
      try {
        const res = await getSupervisionByIdApi(id);
        const data = res?.data || res;
        if (data && data.id) {
          setDetailItem(adaptSupervision(data));
        }
      } catch (err) {
        console.error('Could not load supervision detail from backend:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadItem();
  }, [id]);

  const item = detailItem;

  // Tab State: 0 = Lembar Observasi & Rubrik, 1 = Berkas & Bukti KBM, 2 = Rekam Jejak Coaching
  const [activeTab, setActiveTab] = useState(0);

  // Dialogs
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isPrintOpen, setIsPrintOpen] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState(null);
  const [previewDoc, setPreviewDoc] = useState(null);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);

  // Toast
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });
  const showToast = (message, severity = 'success') => setToast({ open: true, message, severity });
  const handleCloseToast = () => setToast((prev) => ({ ...prev, open: false }));

  const isCompleted = item.status === 'completed';
  const evidence = item.evidence || null;

  const handleSaveAssessment = (updated) => {
    setSupervisions((prev) =>
      prev.map((s) => (s.id === updated.id ? { ...s, ...updated } : s))
    );
    showToast('Hasil penilaian supervisi berhasil diperbarui!', 'success');
  };

  const handleDownloadDoc = (doc) => {
    showToast(`Mengunduh dokumen "${doc.title}" (${doc.size})...`, 'info');
  };

  // Helper for Rating Dots
  const renderScoreDots = (score, max = 4) => {
    return (
      <Stack direction="row" spacing={0.5} alignItems="center">
        {Array.from({ length: max }).map((_, idx) => {
          const isFilled = idx < (score || 0);
          return (
            <Box
              key={idx}
              sx={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                bgcolor: isFilled ? 'primary.main' : 'grey.300'
              }}
            />
          );
        })}
      </Stack>
    );
  };

  return (
    <Box sx={{ minHeight: '100%', pb: 4 }}>
      {/* 1. Standard Slim Breadcrumb & Back Navigation */}
      <DetailBreadcrumb
        backText="Kembali ke Supervisi Guru"
        to="/principal/teachers"
        title="Lembar Hasil Supervisi Akademik Guru"
        rightContent={
          <Stack direction="row" spacing={1} alignItems="center">
            <Button
              variant="outlined"
              size="small"
              startIcon={<IconPrinter size="16px" />}
              onClick={() => setIsPrintOpen(true)}
              sx={{ borderRadius: '8px', fontSize: '0.8125rem', fontWeight: 600 }}
            >
              Cetak Laporan
            </Button>
            <Button
              variant="contained"
              color="primary"
              size="small"
              startIcon={<IconEdit size="16px" />}
              onClick={() => setIsEditOpen(true)}
              sx={{ borderRadius: '8px', fontSize: '0.8125rem', fontWeight: 600, boxShadow: 'none' }}
            >
              Ubah Nilai
            </Button>
          </Stack>
        }
      />

      {/* 2. Slim Teacher Hero Card (Balanced & Clean) */}
      <Card
        elevation={0}
        sx={{
          p: { xs: 2, sm: 2.5 },
          mb: 2.5,
          bgcolor: 'background.paper',
          borderRadius: `${borderRadius}px`,
          border: `1px solid ${theme.palette.grey[200]}`
        }}
      >
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', md: 'center' }}
          spacing={2}
        >
          {/* Left: Avatar & Meta */}
          <Stack direction="row" spacing={2} alignItems="center">
            <Avatar
              sx={{
                width: 52,
                height: 52,
                fontSize: '1.2rem',
                fontWeight: 700,
                bgcolor: 'primary.main',
                color: '#ffffff'
              }}
            >
              {item.avatar}
            </Avatar>
            <Box>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ flexWrap: 'wrap', mb: 0.25 }}>
                <Typography variant="h3" sx={{ fontWeight: 700, color: 'grey.900', fontSize: '1.15rem' }}>
                  {item.teacherName}
                </Typography>
                <Chip
                  label={`Guru ${item.subject}`}
                  size="small"
                  sx={{
                    bgcolor: 'primary.light',
                    color: 'primary.dark',
                    fontWeight: 600,
                    fontSize: '0.72rem',
                    height: 22
                  }}
                />
              </Stack>
              <Typography variant="caption" sx={{ color: 'grey.500', display: 'block' }}>
                NIP: {item.nip} • Sasaran: <strong>{item.className}</strong> • Topik: <em>{item.topic}</em>
              </Typography>
            </Box>
          </Stack>

          {/* Right: Minimalist Score Indicator */}
          <Stack direction="row" spacing={2} alignItems="center">
            <Box sx={{ textAlign: { xs: 'left', md: 'right' } }}>
              <Typography variant="caption" sx={{ color: 'grey.500', display: 'block' }}>
                Nilai Akhir
              </Typography>
              <Stack direction="row" spacing={1} alignItems="baseline">
                <Typography variant="h2" sx={{ fontWeight: 800, color: 'primary.dark', fontSize: '1.75rem', lineHeight: 1 }}>
                  {item.finalScore != null ? item.finalScore : '—'}
                </Typography>
                <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 600 }}>
                  / 100
                </Typography>
                {item.predicate && (
                  <Chip
                    label={item.predicate}
                    size="small"
                    sx={{
                      fontWeight: 600,
                      fontSize: '0.72rem',
                      bgcolor: isCompleted ? '#e8f5e9' : 'primary.light',
                      color: isCompleted ? '#2e7d32' : 'primary.dark',
                      height: 22
                    }}
                  />
                )}
              </Stack>
            </Box>
          </Stack>
        </Stack>
      </Card>

      {/* 3. Main Detail Tabs */}
      <Card
        elevation={0}
        sx={{
          bgcolor: 'background.paper',
          borderRadius: `${borderRadius}px`,
          border: `1px solid ${theme.palette.grey[200]}`,
          overflow: 'hidden'
        }}
      >
        <Box sx={{ borderBottom: `1px solid ${theme.palette.grey[200]}`, px: 2 }}>
          <Tabs
            value={activeTab}
            onChange={(e, val) => setActiveTab(val)}
            sx={{
              '& .MuiTab-root': {
                fontWeight: 600,
                fontSize: '0.84rem',
                minHeight: 46,
                textTransform: 'none'
              }
            }}
          >
            <Tab
              icon={<IconChecklist size="17px" />}
              iconPosition="start"
              label="1. Lembar Observasi & Rubrik"
            />
            <Tab
              icon={<IconPhoto size="17px" />}
              iconPosition="start"
              label={
                <Stack direction="row" spacing={0.75} alignItems="center">
                  <span>2. Berkas & Bukti Otentik KBM</span>
                  {evidence && (
                    <Chip
                      label={`${evidence.documents?.length || 0} Berkas`}
                      size="small"
                      sx={{
                        height: 18,
                        fontSize: '0.65rem',
                        fontWeight: 700,
                        bgcolor: activeTab === 1 ? 'primary.main' : 'grey.200',
                        color: activeTab === 1 ? '#ffffff' : 'text.secondary'
                      }}
                    />
                  )}
                </Stack>
              }
            />
            <Tab
              icon={<IconCalendar size="17px" />}
              iconPosition="start"
              label="3. Rekam Jejak Coaching & RTL"
            />
          </Tabs>
        </Box>

        <Box sx={{ p: { xs: 2.5, sm: 3 } }}>
          {/* ================= TAB 0: LEMBAR OBSERVASI & RUBRIK (STRUCTURED & VISUAL) ================= */}
          {activeTab === 0 && (
            <Stack spacing={3}>
              {/* Tahap 1: Verifikasi Berkas Perangkat Ajar */}
              <Box>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'grey.700', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.04em' }}>
                    Tahap 1: Telaah Administrasi & Perangkat Ajar (Pra-Observasi)
                  </Typography>
                  <Chip
                    label={`Skor Telaah: ${item.planningScore || 0}/100`}
                    size="small"
                    sx={{ bgcolor: 'grey.100', color: 'grey.700', fontWeight: 600, height: 22 }}
                  />
                </Stack>

                <Grid container spacing={1.5}>
                  {[
                    { label: 'Modul Ajar (RPP)', val: item.aspects?.planning?.modulAjar || 'Lengkap & Kontekstual', status: 'Terverifikasi' },
                    { label: 'Alur Tujuan (ATP)', val: item.aspects?.planning?.atp || 'Sesuai Fase D', status: 'Sesuai' },
                    { label: 'Kriteria Capaian (KKTP)', val: item.aspects?.planning?.kktp || 'Tersedia dengan Rubrik', status: 'Tersedia' },
                    { label: 'Asesmen Diagnostik', val: item.aspects?.planning?.asesmenDiagnostik || 'Dilakukan di Awal', status: 'Dilakukan' }
                  ].map((doc, idx) => (
                    <Grid size={{ xs: 12, sm: 6, md: 3 }} key={idx}>
                      <Box
                        sx={{
                          p: 1.5,
                          borderRadius: '6px',
                          border: `1px solid ${theme.palette.grey[200]}`,
                          bgcolor: 'grey.50'
                        }}
                      >
                        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
                          <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 500 }}>
                            {doc.label}
                          </Typography>
                          <Stack direction="row" spacing={0.5} alignItems="center">
                            <IconCircleCheck size="13px" color={theme.palette.success.main} />
                            <Typography variant="caption" sx={{ color: 'success.dark', fontWeight: 600, fontSize: '0.6875rem' }}>
                              {doc.status}
                            </Typography>
                          </Stack>
                        </Stack>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: 'grey.800', fontSize: '0.8125rem' }}>
                          {doc.val}
                        </Typography>
                      </Box>
                    </Grid>
                  ))}
                </Grid>

                {/* Target Focus Callout */}
                <Box
                  sx={{
                    mt: 1.5,
                    p: 1.5,
                    borderRadius: '6px',
                    border: '1px solid #e0e7ff',
                    bgcolor: '#f5f7ff',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5
                  }}
                >
                  <IconTarget size="18px" color="#3f51b5" />
                  <Box>
                    <Typography variant="caption" sx={{ color: '#3f51b5', fontWeight: 700, display: 'block' }}>
                      Fokus Perilaku yang Diamati:
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600, color: 'grey.800', fontSize: '0.8125rem' }}>
                      {item.aspects?.observation?.fokusPerilaku || item.topic}
                    </Typography>
                  </Box>
                </Box>
              </Box>

              <Divider />

              {/* Tahap 2: Rubrik Observasi KBM di Kelas (Visual Rating Scorecard) */}
              <Box>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'grey.700', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.04em' }}>
                    Tahap 2: Observasi Pelaksanaan KBM di Kelas (Skor Lapangan: {item.observationScore || 0}/100)
                  </Typography>
                </Stack>

                <Grid container spacing={1.5} sx={{ mb: 2 }}>
                  {[
                    { label: '1. Pendahuluan & Apersepsi', score: item.aspects?.observation?.apersepsiScore || 4, desc: 'Kesiapan murid, motivasi, & penyampaian tujuan' },
                    { label: '2. Pembelajaran Berdiferensiasi', score: item.aspects?.observation?.diferensiasiScore || 4, desc: 'Akomodasi variasi kesiapan belajar murid' },
                    { label: '3. Interaksi & Keterlibatan', score: item.aspects?.observation?.interaksiScore || 4, desc: 'Diskusi kolaboratif & keterlibatan aktif' },
                    { label: '4. Refleksi & Penutup', score: item.aspects?.observation?.refleksiScore || 3, desc: 'Simpulan bersama murid & asesmen formatif' }
                  ].map((rub, idx) => (
                    <Grid size={{ xs: 12, sm: 6, md: 3 }} key={idx}>
                      <Box
                        sx={{
                          p: 1.75,
                          borderRadius: '6px',
                          border: `1px solid ${theme.palette.grey[200]}`,
                          bgcolor: 'grey.50'
                        }}
                      >
                        <Typography variant="caption" sx={{ fontWeight: 600, color: 'grey.700', display: 'block', mb: 0.5 }}>
                          {rub.label}
                        </Typography>
                        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ my: 0.75 }}>
                          {renderScoreDots(rub.score)}
                          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.dark' }}>
                            {rub.score}/4
                          </Typography>
                        </Stack>
                        <Typography variant="caption" sx={{ color: 'grey.500', fontSize: '0.72rem', display: 'block' }}>
                          {rub.desc}
                        </Typography>
                      </Box>
                    </Grid>
                  ))}
                </Grid>

                {/* Observation Quote Card */}
                <Box
                  sx={{
                    p: 2,
                    borderRadius: '6px',
                    border: `1px solid ${theme.palette.grey[200]}`,
                    bgcolor: 'background.paper',
                    display: 'flex',
                    gap: 1.5
                  }}
                >
                  <IconQuote size="24px" color={theme.palette.primary.main} style={{ flexShrink: 0, marginTop: 2 }} />
                  <Box>
                    <Typography variant="caption" sx={{ fontWeight: 700, color: 'grey.700', display: 'block', mb: 0.25 }}>
                      Catatan Observasi Kepala Sekolah:
                    </Typography>
                    <Typography variant="body2" sx={{ fontStyle: 'italic', color: 'grey.700', fontSize: '0.84rem', lineHeight: 1.6 }}>
                      &ldquo;{item.aspects?.observation?.catatanFaktual || 'Belum ada catatan observasi lapangan yang dimasukkan.'}&rdquo;
                    </Typography>
                  </Box>
                </Box>
              </Box>

              <Divider />

              {/* Tahap 3: Pasca-Observasi & Kesepakatan RTL */}
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'grey.700', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.04em', mb: 1.5 }}>
                  Tahap 3: Pasca-Observasi & Rekomendasi Tindak Lanjut (RTL)
                </Typography>

                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Box
                      sx={{
                        p: 2,
                        borderRadius: '6px',
                        border: '1px solid #c8e6c9',
                        bgcolor: '#f1f8e9',
                        height: '100%'
                      }}
                    >
                      <Typography variant="subtitle2" sx={{ color: '#2e7d32', fontWeight: 700, mb: 0.5, fontSize: '0.8125rem' }}>
                        Apresiasi Kekuatan Guru:
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'grey.800', fontSize: '0.8125rem', lineHeight: 1.6 }}>
                        {item.aspects?.feedback?.kekuatan || '—'}
                      </Typography>
                    </Box>
                  </Grid>

                  <Grid size={{ xs: 12, md: 6 }}>
                    <Box
                      sx={{
                        p: 2,
                        borderRadius: '6px',
                        border: '1px solid #d1c4e9',
                        bgcolor: '#ede7f6',
                        height: '100%'
                      }}
                    >
                      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
                        <Typography variant="subtitle2" sx={{ color: 'primary.dark', fontWeight: 700, fontSize: '0.8125rem' }}>
                          Kesepakatan Rencana Tindak Lanjut (RTL):
                        </Typography>
                        <Chip
                          label={`Target: ${item.aspects?.feedback?.targetPenyelesaian || '—'}`}
                          size="small"
                          sx={{ height: 20, fontSize: '0.65rem', fontWeight: 600, bgcolor: 'background.paper' }}
                        />
                      </Stack>
                      <Typography variant="body2" sx={{ color: 'grey.800', fontSize: '0.8125rem', lineHeight: 1.6 }}>
                        {item.aspects?.feedback?.rencanaTindakLanjut || 'Belum dirumuskan.'}
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>
              </Box>
            </Stack>
          )}

          {/* ================= TAB 1: BERKAS & BUKTI OTENTIK KBM ================= */}
          {activeTab === 1 && (
            <Stack spacing={3}>
              {/* 1. Downloadable Curriculum Documents */}
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'grey.700', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.04em', mb: 1.5 }}>
                  1. Perangkat Ajar Kurikulum Merdeka (Dapat Diunduh Langsung)
                </Typography>

                <Grid container spacing={1.5}>
                  {evidence?.documents?.map((doc) => {
                    const isPdf = doc.type.toUpperCase() === 'PDF';
                    return (
                      <Grid size={{ xs: 12, sm: 6, md: 4 }} key={doc.id}>
                        <Paper
                          elevation={0}
                          sx={{
                            p: 2,
                            borderRadius: '6px',
                            border: `1px solid ${theme.palette.grey[200]}`,
                            bgcolor: 'background.paper'
                          }}
                        >
                          <Stack direction="row" spacing={1.5} alignItems="flex-start" sx={{ mb: 1.5 }}>
                            <Avatar
                              variant="rounded"
                              sx={{
                                width: 36,
                                height: 36,
                                bgcolor: isPdf ? '#ffebee' : '#e3f2fd',
                                color: isPdf ? '#d32f2f' : '#1976d2',
                                fontWeight: 700,
                                fontSize: '0.72rem'
                              }}
                            >
                              {doc.type}
                            </Avatar>
                            <Box sx={{ minWidth: 0, flex: 1 }}>
                              <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.900', fontSize: '0.8125rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={doc.title}>
                                {doc.title}
                              </Typography>
                              <Typography variant="caption" sx={{ color: 'grey.500', display: 'block' }}>
                                {doc.size} • Diunggah {doc.uploadDate}
                              </Typography>
                            </Box>
                          </Stack>

                          <Stack direction="row" spacing={1} justifyContent="flex-end">
                            <Button
                              size="small"
                              variant="outlined"
                              onClick={() => setPreviewDoc(doc)}
                              sx={{ fontSize: '0.72rem', minHeight: 28, borderRadius: '6px', color: 'grey.700', borderColor: 'grey.300' }}
                            >
                              Pratinjau
                            </Button>
                            <Button
                              size="small"
                              variant="contained"
                              color="primary"
                              startIcon={<IconDownload size="13px" />}
                              onClick={() => handleDownloadDoc(doc)}
                              sx={{ fontSize: '0.72rem', minHeight: 28, borderRadius: '6px', boxShadow: 'none' }}
                            >
                              Unduh
                            </Button>
                          </Stack>
                        </Paper>
                      </Grid>
                    );
                  })}
                </Grid>
              </Box>

              <Divider />

              {/* 2. Authentic Classroom Photos Gallery */}
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'grey.700', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.04em', mb: 1.5 }}>
                  2. Dokumentasi Foto Nyata Kegiatan Siswa di Kelas (Klik untuk Perbesar)
                </Typography>

                <Grid container spacing={2}>
                  {evidence?.photos?.map((photo) => (
                    <Grid size={{ xs: 12, sm: 4 }} key={photo.id}>
                      <Card
                        elevation={0}
                        onClick={() => setLightboxPhoto(photo)}
                        sx={{
                          cursor: 'pointer',
                          borderRadius: '6px',
                          border: `1px solid ${theme.palette.grey[200]}`,
                          overflow: 'hidden',
                          transition: 'all 0.2s ease',
                          '&:hover': {
                            borderColor: 'primary.main',
                            '& .zoom-overlay': { opacity: 1 }
                          }
                        }}
                      >
                        <Box sx={{ position: 'relative', width: '100%', pt: '58%' }}>
                          <CardMedia
                            component="img"
                            image={photo.src}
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
                              top: 8,
                              left: 8,
                              fontWeight: 600,
                              fontSize: '0.65rem',
                              height: 20,
                              bgcolor: 'rgba(0,0,0,0.65)',
                              color: '#ffffff'
                            }}
                          />
                          <Box
                            className="zoom-overlay"
                            sx={{
                              position: 'absolute',
                              top: 0,
                              left: 0,
                              right: 0,
                              bottom: 0,
                              bgcolor: 'rgba(0, 0, 0, 0.35)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              opacity: 0,
                              transition: 'opacity 0.2s ease',
                              color: '#ffffff'
                            }}
                          >
                            <Stack direction="row" spacing={0.5} alignItems="center">
                              <IconZoomIn size="18px" />
                              <Typography variant="caption" sx={{ color: '#ffffff', fontWeight: 600 }}>
                                Perbesar
                              </Typography>
                            </Stack>
                          </Box>
                        </Box>
                        <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.900', fontSize: '0.8125rem', mb: 0.25 }}>
                            {photo.title}
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', lineHeight: 1.4 }}>
                            {photo.caption}
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </Box>

              <Divider />

              {/* 3. Video Recording Card */}
              {evidence?.video && (
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'grey.700', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.04em', mb: 1.5 }}>
                    3. Rekaman Video Pembelajaran / Microteaching
                  </Typography>

                  <Paper
                    elevation={0}
                    sx={{
                      p: 1.75,
                      borderRadius: '6px',
                      border: `1px solid ${theme.palette.grey[200]}`,
                      bgcolor: 'grey.50'
                    }}
                  >
                    <Grid container spacing={2} alignItems="center">
                      <Grid size={{ xs: 12, sm: 4 }}>
                        <Box
                          onClick={() => setIsVideoModalOpen(true)}
                          sx={{
                            position: 'relative',
                            width: '100%',
                            pt: '54%',
                            borderRadius: '6px',
                            overflow: 'hidden',
                            cursor: 'pointer',
                            bgcolor: '#000000'
                          }}
                        >
                          <CardMedia
                            component="img"
                            image={evidence.video.thumbnail}
                            alt="Thumbnail"
                            sx={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.8 }}
                          />
                          <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Avatar sx={{ width: 40, height: 40, bgcolor: 'primary.main', color: '#ffffff' }}>
                              <IconPlayerPlay size="20px" />
                            </Avatar>
                          </Box>
                          <Chip
                            label={evidence.video.duration}
                            size="small"
                            sx={{ position: 'absolute', bottom: 6, right: 6, fontWeight: 600, fontSize: '0.625rem', height: 18, bgcolor: 'rgba(0,0,0,0.75)', color: '#ffffff' }}
                          />
                        </Box>
                      </Grid>

                      <Grid size={{ xs: 12, sm: 8 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'grey.900', mb: 0.25 }}>
                          {evidence.video.title}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', mb: 1.5 }}>
                          Sumber: {evidence.video.platform} • Direkam: {evidence.video.recordedDate}
                        </Typography>
                        <Button
                          variant="contained"
                          color="primary"
                          size="small"
                          startIcon={<IconPlayerPlay size="14px" />}
                          onClick={() => setIsVideoModalOpen(true)}
                          sx={{ borderRadius: '6px', fontSize: '0.78rem', boxShadow: 'none' }}
                        >
                          Tonton Rekaman Mengajar
                        </Button>
                      </Grid>
                    </Grid>
                  </Paper>
                </Box>
              )}
            </Stack>
          )}

          {/* ================= TAB 2: REKAM JEJAK COACHING & RIWAYAT (TRUE VISUAL TIMELINE) ================= */}
          {activeTab === 2 && (
            <Box sx={{ maxWidth: 640 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'grey.700', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.04em', mb: 2 }}>
                Riwayat Sesi Supervisi & Pembinaan Guru
              </Typography>

              <Stack spacing={0}>
                {[
                  {
                    title: 'Sesi Pasca-Observasi & Coaching RTL',
                    date: '10 September 2026 • 13:00 WITA',
                    desc: 'Dialog reflektif Kepala Sekolah bersama guru. Disepakati alokasi waktu refleksi diperpanjang dan rekomendasi berbagi praktik baik di Kombel IPA sekolah.',
                    status: 'Selesai Disepakati',
                    statusColor: 'success'
                  },
                  {
                    title: 'Observasi KBM Langsung di Kelas 7-A',
                    date: '08 September 2026 • 08:00 - 09:20 WITA',
                    desc: 'Pengamatan KBM di laboratorium alam sekolah. Seluruh 32 murid hadir aktif. Skor observasi lapangan: 88/100.',
                    status: 'Terlaksana',
                    statusColor: 'primary'
                  },
                  {
                    title: 'Telaah Perangkat Ajar & Pra-Observasi',
                    date: '03 September 2026 • 09:30 WITA',
                    desc: 'Pemeriksaan Modul Ajar dan alur pembelajaran Kurikulum Merdeka Fase D. Disepakati fokus diferensiasi proses.',
                    status: 'Terverifikasi',
                    statusColor: 'default'
                  }
                ].map((tl, idx, arr) => (
                  <Stack direction="row" spacing={2} key={idx} sx={{ position: 'relative' }}>
                    {/* Timeline Line & Dot */}
                    <Stack alignItems="center">
                      <Box
                        sx={{
                          width: 14,
                          height: 14,
                          borderRadius: '50%',
                          bgcolor: tl.statusColor === 'success' ? 'success.main' : 'primary.main',
                          border: '2px solid #ffffff',
                          boxShadow: '0 0 0 2px rgba(103, 58, 183, 0.2)',
                          zIndex: 1
                        }}
                      />
                      {idx < arr.length - 1 && (
                        <Box sx={{ width: 2, flex: 1, bgcolor: 'grey.200', my: 0.5 }} />
                      )}
                    </Stack>

                    {/* Timeline Content */}
                    <Box sx={{ pb: 3 }}>
                      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.25 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'grey.900', fontSize: '0.84rem' }}>
                          {tl.title}
                        </Typography>
                        <Chip
                          label={tl.status}
                          size="small"
                          color={tl.statusColor === 'default' ? undefined : tl.statusColor}
                          sx={{ height: 18, fontSize: '0.625rem', fontWeight: 600 }}
                        />
                      </Stack>
                      <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', mb: 0.5 }}>
                        {tl.date}
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'grey.700', fontSize: '0.8125rem', lineHeight: 1.5 }}>
                        {tl.desc}
                      </Typography>
                    </Box>
                  </Stack>
                ))}
              </Stack>
            </Box>
          )}
        </Box>
      </Card>

      {/* ================= MODALS ================= */}
      {isEditOpen && (
        <SupervisionAssessmentModal
          open={isEditOpen}
          onClose={() => setIsEditOpen(false)}
          supervisionItem={item}
          onSaveAssessment={handleSaveAssessment}
        />
      )}

      {isPrintOpen && (
        <SupervisionPrintDocumentModal
          open={isPrintOpen}
          onClose={() => setIsPrintOpen(false)}
          supervisionItem={item}
          allSupervisions={supervisions}
        />
      )}

      {/* Lightbox Dialog */}
      <Dialog
        open={Boolean(lightboxPhoto)}
        onClose={() => setLightboxPhoto(null)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: '10px', overflow: 'hidden' } }}
      >
        {lightboxPhoto && (
          <>
            <Box sx={{ position: 'relative', bgcolor: '#000000', textAlign: 'center' }}>
              <IconButton
                onClick={() => setLightboxPhoto(null)}
                sx={{
                  position: 'absolute',
                  top: 10,
                  right: 10,
                  bgcolor: 'rgba(0,0,0,0.6)',
                  color: '#ffffff',
                  '&:hover': { bgcolor: 'rgba(0,0,0,0.85)' }
                }}
              >
                <IconX size="16px" />
              </IconButton>
              <Box
                component="img"
                src={lightboxPhoto.src}
                alt={lightboxPhoto.title}
                sx={{ maxHeight: '65vh', maxWidth: '100%', objectFit: 'contain', display: 'block', margin: '0 auto' }}
              />
            </Box>
            <DialogContent sx={{ p: 2 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'grey.900', mb: 0.25 }}>
                {lightboxPhoto.title}
              </Typography>
              <Typography variant="caption" sx={{ color: 'grey.500' }}>
                {lightboxPhoto.caption}
              </Typography>
            </DialogContent>
          </>
        )}
      </Dialog>

      {/* Video Dialog */}
      <Dialog
        open={isVideoModalOpen}
        onClose={() => setIsVideoModalOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: '10px', overflow: 'hidden' } }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography variant="h4" sx={{ fontWeight: 700, fontSize: '0.95rem' }}>
              Pemutar Rekaman Video KBM
            </Typography>
            <IconButton onClick={() => setIsVideoModalOpen(false)} size="small">
              <IconX size="16px" />
            </IconButton>
          </Stack>
        </DialogTitle>
        <Divider />
        <DialogContent sx={{ p: 0, bgcolor: '#000000' }}>
          {evidence?.video && (
            <Box sx={{ position: 'relative', width: '100%', pt: '56.25%' }}>
              <Box
                component="img"
                src={evidence.video.thumbnail}
                alt="Video"
                sx={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <Box
                sx={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  bgcolor: 'rgba(0,0,0,0.45)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  alignItems: 'center',
                  color: '#ffffff',
                  p: 2
                }}
              >
                <Avatar sx={{ width: 50, height: 50, bgcolor: 'primary.main', color: '#ffffff', mb: 1 }}>
                  <IconPlayerPlay size="24px" />
                </Avatar>
                <Typography variant="h4" sx={{ color: '#ffffff', fontWeight: 700, textAlign: 'center' }}>
                  {evidence.video.title}
                </Typography>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)', mt: 0.5 }}>
                  {evidence.video.duration} • {evidence.video.platform}
                </Typography>
              </Box>
            </Box>
          )}
        </DialogContent>
      </Dialog>

      {/* Document Preview Dialog */}
      <Dialog
        open={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: '10px' } }}
      >
        {previewDoc && (
          <>
            <DialogTitle sx={{ pb: 1 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="h4" sx={{ fontWeight: 700, fontSize: '0.95rem' }}>
                  Pratinjau Dokumen Kurikulum
                </Typography>
                <IconButton onClick={() => setPreviewDoc(null)} size="small">
                  <IconX size="16px" />
                </IconButton>
              </Stack>
            </DialogTitle>
            <Divider />
            <DialogContent sx={{ p: 2 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.5 }}>
                {previewDoc.title}
              </Typography>
              <Typography variant="body2" sx={{ color: 'grey.600', fontSize: '0.8125rem', mb: 2 }}>
                {previewDoc.description}
              </Typography>
              <Stack spacing={1}>
                {['Komponen Identitas Modul & Alokasi Waktu', 'Profil Pelajar Pancasila', 'Alur Tujuan Pembelajaran (ATP)', 'Rubrik Asesmen Diagnostik & Formatif'].map((c, i) => (
                  <Stack direction="row" spacing={1} alignItems="center" key={i}>
                    <IconCircleCheck size="15px" color={theme.palette.success.main} />
                    <Typography variant="caption" sx={{ fontWeight: 600, color: 'grey.700' }}>
                      {c}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 2, pb: 1.5 }}>
              <Button onClick={() => setPreviewDoc(null)} variant="outlined" size="small">
                Tutup
              </Button>
              <Button
                variant="contained"
                size="small"
                onClick={() => {
                  handleDownloadDoc(previewDoc);
                  setPreviewDoc(null);
                }}
              >
                Unduh Berkas
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Toast Notification */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={handleCloseToast} severity={toast.severity} variant="filled" sx={{ width: '100%', borderRadius: '8px' }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

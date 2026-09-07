// ==============================|| SIVARA LMS — SUPERVISION DETAIL & EVIDENCE MODAL ||============================== //

import { useState } from 'react';
import PropTypes from 'prop-types';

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
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import IconButton from '@mui/material/IconButton';
import Card from '@mui/material/Card';
import CardMedia from '@mui/material/CardMedia';
import CardContent from '@mui/material/CardContent';

// assets & icons
import {
  IconPrinter,
  IconEdit,
  IconCheck,
  IconClock,
  IconCalendar,
  IconDownload,
  IconEye,
  IconFileText,
  IconMovie,
  IconPhoto,
  IconPlayerPlay,
  IconZoomIn,
  IconX,
  IconFileDescription,
  IconChartBar,
  IconUsers,
  IconExternalLink,
  IconCircleCheck
} from '@tabler/icons-react';

// project imports
import Modal from 'ui-component/extended/Modal';
import useConfig from 'hooks/useConfig';

export default function SupervisionDetailModal({
  open,
  onClose,
  supervisionItem,
  onEdit,
  onPrint,
  onToast
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  // Active detail tab: 0 = Rekap Instrumen & RTL, 1 = Berkas & Bukti Otentik KBM
  const [activeTab, setActiveTab] = useState(0);

  // Sub-dialogs state
  const [lightboxPhoto, setLightboxPhoto] = useState(null);
  const [previewDoc, setPreviewDoc] = useState(null);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);

  if (!open || !supervisionItem) return null;

  const item = supervisionItem;
  const isCompleted = item.status === 'completed';
  const evidence = item.evidence || null;

  const handleDownloadDoc = (doc) => {
    if (onToast) {
      onToast(`Mengunduh berkas "${doc.title}" (${doc.size})...`, 'success');
    }
  };

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        title="Lembar Rekapitulasi & Bukti Supervisi Akademik"
        subtitle="Laporan Resmi Pembinaan Mutu Pembelajaran • Tahun Ajaran 2026/2027"
        maxWidth="md"
        sx={{ borderRadius: `${borderRadius}px` }}
      >
        <Box sx={{ pt: 1 }}>
          {/* Profile Card Header */}
          <Paper
            elevation={0}
            sx={{
              p: 2.25,
              mb: 2,
              bgcolor: 'grey.50',
              borderRadius: '8px',
              border: `1px solid ${theme.palette.grey[200]}`
            }}
          >
            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems="center" spacing={2}>
              <Stack direction="row" spacing={2} alignItems="center">
                <Avatar
                  sx={{
                    width: 50,
                    height: 50,
                    fontSize: '1.15rem',
                    fontWeight: 700,
                    bgcolor: 'primary.main',
                    color: '#ffffff'
                  }}
                >
                  {item.avatar}
                </Avatar>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary', fontSize: '1.05rem' }}>
                    {item.teacherName}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                    NIP: {item.nip} • Guru {item.subject}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    Kelas Sasaran: <strong>{item.className}</strong> • Topik: <em>{item.topic}</em>
                  </Typography>
                </Box>
              </Stack>

              <Box sx={{ textAlign: { xs: 'left', sm: 'right' } }}>
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                  Nilai Akhir
                </Typography>
                <Typography variant="h3" sx={{ fontWeight: 800, color: 'primary.dark', fontSize: '1.5rem' }}>
                  {item.finalScore != null ? `${item.finalScore}/100` : 'Belum Dinilai'}
                </Typography>
                {item.predicate && (
                  <Chip
                    label={item.predicate}
                    size="small"
                    sx={{
                      fontWeight: 700,
                      bgcolor: isCompleted ? 'success.light' : 'primary.light',
                      color: isCompleted ? 'success.dark' : 'primary.dark',
                      height: 22
                    }}
                  />
                )}
              </Box>
            </Stack>
          </Paper>

          {/* Navigation Tabs between Assessment Findings and Authentic Evidence Vault */}
          <Tabs
            value={activeTab}
            onChange={(e, val) => setActiveTab(val)}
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
            <Tab
              icon={<IconCheck size="17px" />}
              iconPosition="start"
              label="Hasil Penilaian (3 Tahap Supervisi)"
            />
            <Tab
              icon={<IconPhoto size="17px" />}
              iconPosition="start"
              label={
                <Stack direction="row" alignItems="center" spacing={1}>
                  <span>Berkas & Bukti Otentik KBM</span>
                  {evidence && (
                    <Chip
                      label={`${evidence.documents?.length || 0} Berkas • ${evidence.photos?.length || 0} Foto`}
                      size="small"
                      sx={{
                        height: 20,
                        fontSize: '0.6875rem',
                        fontWeight: 700,
                        bgcolor: activeTab === 1 ? 'primary.main' : 'grey.200',
                        color: activeTab === 1 ? '#ffffff' : 'text.secondary'
                      }}
                    />
                  )}
                </Stack>
              }
            />
          </Tabs>

          {/* ================= TAB 0: HASIL INSTRUMEN PENILAIAN ================= */}
          {activeTab === 0 && (
            <Grid container spacing={2.5}>
              {/* Phase 1: Pra-Observasi */}
              <Grid size={{ xs: 12 }}>
                <Box sx={{ p: 2, bgcolor: 'background.paper', borderRadius: '8px', border: `1px solid ${theme.palette.grey[200]}` }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.05em' }}>
                      Tahap 1: Pra-Observasi (Telaah Administrasi & Perangkat Ajar)
                    </Typography>
                    <Chip
                      label={`Skor: ${item.planningScore || '-'}/100`}
                      size="small"
                      sx={{ fontWeight: 700, bgcolor: 'primary.light', color: 'primary.dark' }}
                    />
                  </Stack>
                  <Grid container spacing={1.5}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                        Status Modul Ajar (RPP):
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {item.aspects?.planning?.modulAjar || 'Lengkap'}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                        Alur Tujuan Pembelajaran (ATP):
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {item.aspects?.planning?.atp || 'Sesuai Fase D'}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                        KKTP:
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {item.aspects?.planning?.kktp || 'Tersedia dengan Rubrik'}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                        Asesmen Awal:
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {item.aspects?.planning?.asesmenDiagnostik || 'Dilakukan di awal'}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                        Kesepakatan Fokus Perilaku:
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                        {item.aspects?.observation?.fokusPerilaku || item.topic}
                      </Typography>
                    </Grid>
                  </Grid>
                </Box>
              </Grid>

              {/* Phase 2: Observasi Kelas */}
              <Grid size={{ xs: 12 }}>
                <Box sx={{ p: 2, bgcolor: 'background.paper', borderRadius: '8px', border: `1px solid ${theme.palette.grey[200]}` }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.05em' }}>
                      Tahap 2: Observasi Pelaksanaan KBM di Kelas
                    </Typography>
                    <Chip
                      label={`Skor Lapangan: ${item.observationScore || '-'}/100`}
                      size="small"
                      sx={{ fontWeight: 700, bgcolor: 'primary.light', color: 'primary.dark' }}
                    />
                  </Stack>
                  <Grid container spacing={1.5} sx={{ mb: 1.5 }}>
                    <Grid size={{ xs: 6, sm: 3 }}>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                        1. Apersepsi:
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: 'primary.dark' }}>
                        Skor: {item.aspects?.observation?.apersepsiScore || '-'}/4
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 6, sm: 3 }}>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                        2. Diferensiasi:
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: 'primary.dark' }}>
                        Skor: {item.aspects?.observation?.diferensiasiScore || '-'}/4
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 6, sm: 3 }}>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                        3. Interaksi Siswa:
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: 'primary.dark' }}>
                        Skor: {item.aspects?.observation?.interaksiScore || '-'}/4
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 6, sm: 3 }}>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                        4. Refleksi Kelas:
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: 'primary.dark' }}>
                        Skor: {item.aspects?.observation?.refleksiScore || '-'}/4
                      </Typography>
                    </Grid>
                  </Grid>

                  <Box sx={{ p: 1.5, bgcolor: 'grey.50', borderRadius: '6px' }}>
                    <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.primary', display: 'block', mb: 0.5 }}>
                      Catatan Pengamatan Langsung Kepala Sekolah:
                    </Typography>
                    <Typography variant="body2" sx={{ fontStyle: 'italic', color: 'text.secondary', fontSize: '0.84rem' }}>
                      &ldquo;{item.aspects?.observation?.catatanFaktual || 'Belum ada catatan observasi.'}&rdquo;
                    </Typography>
                  </Box>
                </Box>
              </Grid>

              {/* Phase 3: Pasca-Observasi & Coaching */}
              <Grid size={{ xs: 12 }}>
                <Box sx={{ p: 2, bgcolor: 'background.paper', borderRadius: '8px', border: `1px solid ${theme.palette.grey[200]}` }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main', mb: 1.5, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.05em' }}>
                    Tahap 3: Pasca-Observasi & Kesepakatan Rencana Tindak Lanjut (RTL)
                  </Typography>
                  <Grid container spacing={1.5}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Typography variant="caption" sx={{ color: 'success.dark', fontWeight: 600, display: 'block' }}>
                        Apresiasi Kekuatan Guru:
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'text.primary', fontSize: '0.82rem' }}>
                        {item.aspects?.feedback?.kekuatan || '—'}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Typography variant="caption" sx={{ color: 'warning.dark', fontWeight: 600, display: 'block' }}>
                        Area Pengembangan:
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'text.primary', fontSize: '0.82rem' }}>
                        {item.aspects?.feedback?.areaPengembangan || '—'}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                      <Divider sx={{ my: 1 }} />
                      <Typography variant="caption" sx={{ color: 'primary.dark', fontWeight: 700, display: 'block' }}>
                        Rekomendasi Tindak Lanjut (RTL):
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.84rem' }}>
                        {item.aspects?.feedback?.rencanaTindakLanjut || 'Belum dirumuskan.'}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.5 }}>
                        Target Batas Penyelesaian:{' '}
                        <strong>{item.aspects?.feedback?.targetPenyelesaian || '—'}</strong>
                      </Typography>
                    </Grid>
                  </Grid>
                </Box>
              </Grid>
            </Grid>
          )}

          {/* ================= TAB 1: BUKTI OTENTIK & BERKAS KBM ================= */}
          {activeTab === 1 && (
            <Stack spacing={3}>
              {/* 1. Dokumen Perangkat Ajar & Modul (Downloadable) */}
              <Box>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'text.primary' }}>
                      1. Dokumen Perangkat Ajar (RPP / Modul Ajar & ATP)
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      Berkas resmi Kurikulum Merdeka yang dapat diunduh untuk verifikasi dan arsip akreditasi.
                    </Typography>
                  </Box>
                  <Chip
                    icon={<IconCheck size="14px" />}
                    label="Terverifikasi Guru"
                    size="small"
                    color="success"
                    variant="outlined"
                    sx={{ fontWeight: 600, height: 24 }}
                  />
                </Stack>

                <Grid container spacing={1.5}>
                  {evidence?.documents?.map((doc) => {
                    const isPdf = doc.type.toUpperCase() === 'PDF';
                    return (
                      <Grid size={{ xs: 12, sm: 6 }} key={doc.id}>
                        <Paper
                          elevation={0}
                          sx={{
                            p: 1.75,
                            borderRadius: '8px',
                            border: `1px solid ${theme.palette.grey[200]}`,
                            bgcolor: 'background.paper',
                            transition: 'all 0.2s ease',
                            '&:hover': {
                              borderColor: 'primary.main',
                              boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
                            }
                          }}
                        >
                          <Stack direction="row" spacing={1.5} alignItems="flex-start">
                            <Avatar
                              variant="rounded"
                              sx={{
                                width: 40,
                                height: 40,
                                bgcolor: isPdf ? '#ffebee' : '#e3f2fd',
                                color: isPdf ? '#d32f2f' : '#1976d2',
                                fontWeight: 700,
                                fontSize: '0.75rem'
                              }}
                            >
                              {doc.type}
                            </Avatar>
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                              <Typography
                                variant="body2"
                                sx={{
                                  fontWeight: 700,
                                  color: 'text.primary',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap'
                                }}
                                title={doc.title}
                              >
                                {doc.title}
                              </Typography>
                              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 0.5 }}>
                                {doc.description}
                              </Typography>
                              <Stack direction="row" spacing={1} alignItems="center">
                                <Chip
                                  label={doc.size}
                                  size="small"
                                  sx={{ height: 18, fontSize: '0.65rem', fontWeight: 600, bgcolor: 'grey.100' }}
                                />
                                <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.7rem' }}>
                                  Diunggah: {doc.uploadDate}
                                </Typography>
                              </Stack>
                            </Box>
                          </Stack>

                          <Divider sx={{ my: 1.25 }} />

                          <Stack direction="row" spacing={1} justifyContent="flex-end">
                            <Button
                              size="small"
                              variant="text"
                              startIcon={<IconEye size="14px" />}
                              onClick={() => setPreviewDoc(doc)}
                              sx={{ fontSize: '0.75rem', minHeight: 28 }}
                            >
                              Pratinjau
                            </Button>
                            <Button
                              size="small"
                              variant="contained"
                              color="primary"
                              startIcon={<IconDownload size="14px" />}
                              onClick={() => handleDownloadDoc(doc)}
                              sx={{ fontSize: '0.75rem', minHeight: 28, boxShadow: 'none' }}
                            >
                              Unduh {doc.type}
                            </Button>
                          </Stack>
                        </Paper>
                      </Grid>
                    );
                  }) || (
                    <Grid size={{ xs: 12 }}>
                      <Typography variant="body2" sx={{ color: 'text.secondary', fontStyle: 'italic' }}>
                        Belum ada dokumen perangkat ajar terlampir.
                      </Typography>
                    </Grid>
                  )}
                </Grid>
              </Box>

              <Divider />

              {/* 2. Galeri Foto Nyata Aktivitas Kelas */}
              <Box>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'text.primary' }}>
                      2. Galeri Foto Nyata Aktivitas Kelas (Dokumentasi KBM)
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      Foto nyata interaksi siswa dan guru di lapangan sebagai bukti autentik proses ajar. Klik foto untuk memperbesar.
                    </Typography>
                  </Box>
                  <Chip
                    icon={<IconPhoto size="14px" />}
                    label={`${evidence?.photos?.length || 0} Foto Terlampir`}
                    size="small"
                    sx={{ fontWeight: 600, height: 24, bgcolor: 'primary.light', color: 'primary.dark' }}
                  />
                </Stack>

                <Grid container spacing={2}>
                  {evidence?.photos?.map((photo) => (
                    <Grid size={{ xs: 12, sm: 4 }} key={photo.id}>
                      <Card
                        elevation={0}
                        onClick={() => setLightboxPhoto(photo)}
                        sx={{
                          cursor: 'pointer',
                          borderRadius: '8px',
                          border: `1px solid ${theme.palette.grey[200]}`,
                          overflow: 'hidden',
                          transition: 'all 0.25s ease',
                          '&:hover': {
                            borderColor: 'primary.main',
                            transform: 'translateY(-2px)',
                            boxShadow: '0 4px 14px rgba(0,0,0,0.08)',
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
                              fontWeight: 700,
                              fontSize: '0.65rem',
                              height: 20,
                              bgcolor: 'rgba(0,0,0,0.65)',
                              color: '#ffffff',
                              backdropFilter: 'blur(4px)'
                            }}
                          />
                          <Chip
                            label={photo.time}
                            size="small"
                            sx={{
                              position: 'absolute',
                              top: 8,
                              right: 8,
                              fontWeight: 600,
                              fontSize: '0.65rem',
                              height: 20,
                              bgcolor: 'rgba(255,255,255,0.85)',
                              color: 'text.primary',
                              backdropFilter: 'blur(4px)'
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
                              <IconZoomIn size="20px" />
                              <Typography variant="caption" sx={{ color: '#ffffff', fontWeight: 700 }}>
                                Perbesar
                              </Typography>
                            </Stack>
                          </Box>
                        </Box>
                        <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary', fontSize: '0.82rem', mb: 0.5 }}>
                            {photo.title}
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', lineHeight: 1.4 }}>
                            {photo.caption}
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                  )) || (
                    <Grid size={{ xs: 12 }}>
                      <Typography variant="body2" sx={{ color: 'text.secondary', fontStyle: 'italic' }}>
                        Belum ada foto kegiatan kelas terlampir.
                      </Typography>
                    </Grid>
                  )}
                </Grid>
              </Box>

              <Divider />

              {/* 3. Video Rekaman Pelaksanaan KBM */}
              {evidence?.video && (
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
                    3. Rekaman Video Pelaksanaan KBM (Microteaching / Dokumentasi Kelas)
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1.5 }}>
                    Memungkinkan Kepala Sekolah melihat gaya mengajar guru, artikulasi penjelasan, dan respon siswa tanpa harus berada fisik di kelas.
                  </Typography>

                  <Paper
                    elevation={0}
                    sx={{
                      p: 2,
                      borderRadius: '8px',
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
                            pt: '56.25%',
                            borderRadius: '6px',
                            overflow: 'hidden',
                            cursor: 'pointer',
                            bgcolor: '#000000',
                            '&:hover .play-btn': {
                              transform: 'scale(1.1)'
                            }
                          }}
                        >
                          <CardMedia
                            component="img"
                            image={evidence.video.thumbnail}
                            alt="Thumbnail Video"
                            sx={{
                              position: 'absolute',
                              top: 0,
                              left: 0,
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                              opacity: 0.8
                            }}
                          />
                          <Box
                            sx={{
                              position: 'absolute',
                              top: 0,
                              left: 0,
                              right: 0,
                              bottom: 0,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}
                          >
                            <Avatar
                              className="play-btn"
                              sx={{
                                width: 44,
                                height: 44,
                                bgcolor: 'primary.main',
                                color: '#ffffff',
                                transition: 'transform 0.2s ease',
                                boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
                              }}
                            >
                              <IconPlayerPlay size="22px" />
                            </Avatar>
                          </Box>
                          <Chip
                            label={evidence.video.duration}
                            size="small"
                            sx={{
                              position: 'absolute',
                              bottom: 8,
                              right: 8,
                              fontWeight: 700,
                              fontSize: '0.65rem',
                              height: 20,
                              bgcolor: 'rgba(0,0,0,0.75)',
                              color: '#ffffff'
                            }}
                          />
                        </Box>
                      </Grid>

                      <Grid size={{ xs: 12, sm: 8 }}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
                          {evidence.video.title}
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.8125rem', mb: 1.5 }}>
                          Sumber: <strong>{evidence.video.platform}</strong> • Direkam pada: <strong>{evidence.video.recordedDate}</strong>
                        </Typography>

                        <Stack direction="row" spacing={1.5}>
                          <Button
                            variant="contained"
                            color="primary"
                            startIcon={<IconPlayerPlay size="16px" />}
                            onClick={() => setIsVideoModalOpen(true)}
                            sx={{ borderRadius: '8px', fontSize: '0.8rem', fontWeight: 600, boxShadow: 'none' }}
                          >
                            Tonton Rekaman Mengajar
                          </Button>
                          <Button
                            variant="outlined"
                            startIcon={<IconExternalLink size="16px" />}
                            onClick={() => {
                              if (onToast) onToast('Membuka tautan video KBM di tab baru...', 'info');
                            }}
                            sx={{ borderRadius: '8px', fontSize: '0.8rem', fontWeight: 600 }}
                          >
                            Tautan Eksternal
                          </Button>
                        </Stack>
                      </Grid>
                    </Grid>
                  </Paper>
                </Box>
              )}

              <Divider />

              {/* 4. Triangulasi Fakta Pembelajaran Sivara LMS */}
              {evidence?.lmsAnalytics && (
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
                    4. Triangulasi Fakta Pembelajaran Sivara LMS
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1.5 }}>
                    Data riil keterlibatan siswa pada sesi KBM ini yang tercatat otomatis di sistem Sivara LMS (bukan sekadar laporan di atas kertas).
                  </Typography>

                  <Grid container spacing={1.5}>
                    <Grid size={{ xs: 6, sm: 3 }}>
                      <Paper
                        elevation={0}
                        sx={{
                          p: 1.5,
                          textAlign: 'center',
                          borderRadius: '8px',
                          border: `1px solid ${theme.palette.grey[200]}`,
                          bgcolor: 'background.paper'
                        }}
                      >
                        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                          Kehadiran Siswa
                        </Typography>
                        <Typography variant="h4" sx={{ fontWeight: 800, color: 'success.dark', mt: 0.5 }}>
                          {evidence.lmsAnalytics.attendanceRate}%
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.7rem' }}>
                          {evidence.lmsAnalytics.studentCount}/{evidence.lmsAnalytics.studentCount} Siswa Hadir
                        </Typography>
                      </Paper>
                    </Grid>

                    <Grid size={{ xs: 6, sm: 3 }}>
                      <Paper
                        elevation={0}
                        sx={{
                          p: 1.5,
                          textAlign: 'center',
                          borderRadius: '8px',
                          border: `1px solid ${theme.palette.grey[200]}`,
                          bgcolor: 'background.paper'
                        }}
                      >
                        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                          Pengumpulan LKPD/Tugas
                        </Typography>
                        <Typography variant="h4" sx={{ fontWeight: 800, color: 'primary.dark', mt: 0.5 }}>
                          {evidence.lmsAnalytics.assignmentCompletion}%
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.7rem' }}>
                          Diserahkan tepat waktu
                        </Typography>
                      </Paper>
                    </Grid>

                    <Grid size={{ xs: 6, sm: 3 }}>
                      <Paper
                        elevation={0}
                        sx={{
                          p: 1.5,
                          textAlign: 'center',
                          borderRadius: '8px',
                          border: `1px solid ${theme.palette.grey[200]}`,
                          bgcolor: 'background.paper'
                        }}
                      >
                        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                          Rata-rata Kuis/Asesmen
                        </Typography>
                        <Typography variant="h4" sx={{ fontWeight: 800, color: 'secondary.dark', mt: 0.5 }}>
                          {evidence.lmsAnalytics.avgQuizScore}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.7rem' }}>
                          Dari skala 100
                        </Typography>
                      </Paper>
                    </Grid>

                    <Grid size={{ xs: 6, sm: 3 }}>
                      <Paper
                        elevation={0}
                        sx={{
                          p: 1.5,
                          textAlign: 'center',
                          borderRadius: '8px',
                          border: `1px solid ${theme.palette.grey[200]}`,
                          bgcolor: 'background.paper'
                        }}
                      >
                        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                          Unduh Materi LMS
                        </Typography>
                        <Typography variant="h4" sx={{ fontWeight: 800, color: 'info.dark', mt: 0.5 }}>
                          100%
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.7rem' }}>
                          Akses materi digital
                        </Typography>
                      </Paper>
                    </Grid>
                  </Grid>
                </Box>
              )}
            </Stack>
          )}

          <Divider sx={{ my: 2.5 }} />

          {/* Footer Actions */}
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Button variant="outlined" onClick={onClose} sx={{ borderRadius: '8px', minHeight: 38 }}>
              Tutup
            </Button>

            <Stack direction="row" spacing={1.5}>
              <Button
                variant="outlined"
                color="secondary"
                startIcon={<IconPrinter size="16px" />}
                onClick={() => {
                  onClose();
                  onPrint(item);
                }}
                sx={{ borderRadius: '8px', minHeight: 38, fontWeight: 600 }}
              >
                Cetak Dokumen
              </Button>
              <Button
                variant="contained"
                color="primary"
                startIcon={<IconEdit size="16px" />}
                onClick={() => {
                  onClose();
                  onEdit(item);
                }}
                sx={{ borderRadius: '8px', minHeight: 38, fontWeight: 600, boxShadow: 'none' }}
              >
                Ubah / Lengkapi Penilaian
              </Button>
            </Stack>
          </Stack>
        </Box>
      </Modal>

      {/* ================= LIGHTBOX DIALOG FOR CLASSROOM PHOTOS ================= */}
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
                  maxHeight: '70vh',
                  maxWidth: '100%',
                  objectFit: 'contain',
                  display: 'block',
                  margin: '0 auto'
                }}
              />
            </Box>
            <DialogContent sx={{ p: 2.5 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2} sx={{ mb: 1 }}>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary' }}>
                    {lightboxPhoto.title}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    Waktu Pengambilan: <strong>{lightboxPhoto.time}</strong> • Sesi KBM: {item.className}
                  </Typography>
                </Box>
                <Chip label={lightboxPhoto.phase} color="primary" size="small" sx={{ fontWeight: 700 }} />
              </Stack>
              <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
                {lightboxPhoto.caption}
              </Typography>
            </DialogContent>
            <DialogActions sx={{ px: 2.5, pb: 2 }}>
              <Button onClick={() => setLightboxPhoto(null)} variant="outlined" sx={{ borderRadius: '8px' }}>
                Tutup
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* ================= DOCUMENT PREVIEW DIALOG ================= */}
      <Dialog
        open={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: { borderRadius: '12px' }
        }}
      >
        {previewDoc && (
          <>
            <DialogTitle sx={{ pb: 1 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <Avatar
                    variant="rounded"
                    sx={{
                      width: 36,
                      height: 36,
                      bgcolor: previewDoc.type.toUpperCase() === 'PDF' ? '#ffebee' : '#e3f2fd',
                      color: previewDoc.type.toUpperCase() === 'PDF' ? '#d32f2f' : '#1976d2',
                      fontWeight: 700,
                      fontSize: '0.75rem'
                    }}
                  >
                    {previewDoc.type}
                  </Avatar>
                  <Box>
                    <Typography variant="h4" sx={{ fontWeight: 700, fontSize: '0.95rem' }}>
                      Pratinjau Berkas Kurikulum
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      {previewDoc.size} • Diunggah {previewDoc.uploadDate}
                    </Typography>
                  </Box>
                </Stack>
                <IconButton onClick={() => setPreviewDoc(null)} size="small">
                  <IconX size="18px" />
                </IconButton>
              </Stack>
            </DialogTitle>
            <Divider />
            <DialogContent sx={{ p: 2.5 }}>
              <Paper elevation={0} sx={{ p: 2, bgcolor: 'grey.50', borderRadius: '8px', mb: 2 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
                  {previewDoc.title}
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.8125rem' }}>
                  {previewDoc.description}
                </Typography>
              </Paper>

              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary', mb: 1 }}>
                Komponen Perangkat Ajar Terverifikasi:
              </Typography>
              <Stack spacing={1}>
                {[
                  'Identitas Modul & Alokasi Waktu KBM (Fase D)',
                  'Profil Pelajar Pancasila & Karakter Siswa',
                  'Tujuan Pembelajaran & Kriteria Ketercapaian (KKTP)',
                  'Langkah Pembelajaran Berdiferensiasi Proses',
                  'Rubrik Asesmen Diagnostik, Formatif & Sumatif'
                ].map((comp, idx) => (
                  <Stack direction="row" spacing={1} alignItems="center" key={idx}>
                    <IconCircleCheck size="16px" color={theme.palette.success.main} />
                    <Typography variant="body2" sx={{ fontSize: '0.8125rem' }}>
                      {comp}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 2.5, pb: 2 }}>
              <Button onClick={() => setPreviewDoc(null)} variant="outlined" sx={{ borderRadius: '8px' }}>
                Tutup
              </Button>
              <Button
                onClick={() => {
                  handleDownloadDoc(previewDoc);
                  setPreviewDoc(null);
                }}
                variant="contained"
                startIcon={<IconDownload size="16px" />}
                sx={{ borderRadius: '8px', boxShadow: 'none' }}
              >
                Unduh Berkas {previewDoc.type}
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* ================= VIDEO PLAYER DIALOG ================= */}
      <Dialog
        open={isVideoModalOpen}
        onClose={() => setIsVideoModalOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: { borderRadius: '12px', overflow: 'hidden' }
        }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography variant="h4" sx={{ fontWeight: 700, fontSize: '1rem' }}>
              Pemutar Rekaman Video KBM Supervisi
            </Typography>
            <IconButton onClick={() => setIsVideoModalOpen(false)} size="small">
              <IconX size="18px" />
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
                alt="Video Screen"
                sx={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover'
                }}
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
                  p: 3
                }}
              >
                <Avatar
                  sx={{
                    width: 56,
                    height: 56,
                    bgcolor: 'primary.main',
                    color: '#ffffff',
                    mb: 1.5,
                    boxShadow: '0 4px 16px rgba(0,0,0,0.5)'
                  }}
                >
                  <IconPlayerPlay size="28px" />
                </Avatar>
                <Typography variant="h4" sx={{ color: '#ffffff', fontWeight: 700, textAlign: 'center' }}>
                  {evidence.video.title}
                </Typography>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)', mt: 0.5 }}>
                  Durasi: {evidence.video.duration} • Platform: {evidence.video.platform}
                </Typography>
              </Box>
            </Box>
          )}
        </DialogContent>
        <Box sx={{ p: 2, bgcolor: 'background.paper' }}>
          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
            Rekaman video ini terhubung secara aman dengan database KBM Sivara LMS sekolah untuk kebutuhan supervisi akademik berkala.
          </Typography>
        </Box>
        <DialogActions sx={{ px: 2.5, pb: 2 }}>
          <Button onClick={() => setIsVideoModalOpen(false)} variant="outlined" sx={{ borderRadius: '8px' }}>
            Tutup
          </Button>
          <Button
            variant="contained"
            startIcon={<IconExternalLink size="16px" />}
            onClick={() => {
              if (onToast) onToast('Membuka pemutar video penuh...', 'info');
              setIsVideoModalOpen(false);
            }}
            sx={{ borderRadius: '8px', boxShadow: 'none' }}
          >
            Buka Video Eksternal
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

SupervisionDetailModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  supervisionItem: PropTypes.object,
  onEdit: PropTypes.func.isRequired,
  onPrint: PropTypes.func.isRequired,
  onToast: PropTypes.func
};

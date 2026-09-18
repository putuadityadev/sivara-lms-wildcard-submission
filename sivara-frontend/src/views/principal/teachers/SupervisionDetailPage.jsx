// ==============================|| SIVARA LMS — SUPERVISION DETAIL PAGE (CLEAN, CREATIVE & STRUCTURED) ||============================== //

import { useState, useEffect } from 'react';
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
import CircularProgress from '@mui/material/CircularProgress';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';

// assets & icons
import {
  IconPrinter,
  IconEdit,
  IconDownload,
  IconPhoto,
  IconPlayerPlay,
  IconZoomIn,
  IconX,
  IconCircleCheck,
  IconChecklist,
  IconCalendar,
  IconTarget,
  IconQuote
} from '@tabler/icons-react';

// project imports
import DetailBreadcrumb from 'ui-component/extended/DetailBreadcrumb';
import useConfig from 'hooks/useConfig';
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

  const isCompleted = item?.status === 'completed';
  const evidence = item?.evidence || null;

  const handleSaveAssessment = (updated) => {
    setDetailItem((prev) => (prev ? { ...prev, ...updated } : updated));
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

  if (isLoading) {
    return (
      <Box sx={{ p: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <CircularProgress color="primary" />
        <Typography variant="body2" sx={{ mt: 2, color: 'text.secondary' }}>
          Memuat detail hasil supervisi...
        </Typography>
      </Box>
    );
  }

  if (!item) {
    return (
      <Box sx={{ minHeight: '100%', pb: 4 }}>
        <DetailBreadcrumb
          backText="Kembali ke Supervisi Guru"
          to="/principal/teachers"
          title="Detail Supervisi Tidak Ditemukan"
        />
        <Paper sx={{ p: 4, textAlign: 'center', mt: 2, borderRadius: `${borderRadius}px` }}>
          <Typography variant="h4" sx={{ mb: 1 }}>
            Data Supervisi Tidak Ditemukan
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
            Data jadwal atau lembar observasi supervisi ini tidak ditemukan di sistem.
          </Typography>
          <Button variant="outlined" onClick={() => navigate('/principal/teachers')}>
            Kembali ke Daftar Supervisi
          </Button>
        </Paper>
      </Box>
    );
  }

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
                <Typography variant="h2" sx={{ fontWeight: 700, color: 'primary.dark', fontSize: '1.75rem', lineHeight: 1 }}>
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
          {/* ================= TAB 0: LEMBAR OBSERVASI & RUBRIK (MINIMALIST SEKAT-SEKAT TABLE) ================= */}
          {activeTab === 0 && (
            <Box>
              <TableContainer
                sx={{
                  borderRadius: `${borderRadius}px`,
                  border: `1px solid ${theme.palette.grey[200]}`,
                  bgcolor: 'background.paper',
                  overflow: 'hidden'
                }}
              >
                <Table sx={{ minWidth: 780 }}>
                  <TableHead sx={{ bgcolor: 'grey.50' }}>
                    <TableRow
                      sx={{
                        '& th': {
                          borderBottom: `1px solid ${theme.palette.grey[300]}`,
                          fontWeight: 600,
                          color: 'grey.700',
                          py: 1.5,
                          px: 2,
                          fontSize: '0.8rem',
                          letterSpacing: '0.02em'
                        },
                        '& th:not(:last-of-type)': {
                          borderRight: `1px solid ${theme.palette.grey[200]}`
                        }
                      }}
                    >
                      <TableCell sx={{ width: 52, textAlign: 'center' }}>No</TableCell>
                      <TableCell sx={{ width: '28%' }}>Tahap & Aspek Observasi</TableCell>
                      <TableCell sx={{ width: '40%' }}>Indikator & Temuan Faktual</TableCell>
                      <TableCell sx={{ textAlign: 'center', width: 140 }}>Capaian / Skor</TableCell>
                      <TableCell sx={{ textAlign: 'center', width: 130 }}>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {/* ================= Bagian I: Perangkat Ajar ================= */}
                    <TableRow sx={{ bgcolor: 'grey.50' }}>
                      <TableCell
                        colSpan={5}
                        sx={{
                          py: 1.25,
                          px: 2.5,
                          borderBottom: `1px solid ${theme.palette.grey[200]}`,
                          borderLeft: `3px solid ${theme.palette.primary.main}`
                        }}
                      >
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                          <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.800', fontSize: '0.8125rem', letterSpacing: '0.01em' }}>
                            I. TELAAH ADMINISTRASI & PERANGKAT PEMBELAJARAN (PRA-OBSERVASI)
                          </Typography>
                          <Chip
                            label={`Skor Telaah: ${item.planningScore || 0} / 100`}
                            size="small"
                            sx={{
                              height: 24,
                              fontWeight: 600,
                              fontSize: '0.75rem',
                              bgcolor: 'primary.light',
                              color: 'primary.dark',
                              borderRadius: '6px'
                            }}
                          />
                        </Stack>
                      </TableCell>
                    </TableRow>
                    <TableRow
                      hover
                      sx={{
                        transition: 'background-color 0.15s ease',
                        '&:hover': { bgcolor: 'rgba(103, 58, 183, 0.02)' },
                        '& td': {
                          borderBottom: `1px solid ${theme.palette.grey[200]}`,
                          py: 1.5,
                          px: 2,
                          fontSize: '0.8125rem'
                        },
                        '& td:not(:last-of-type)': {
                          borderRight: `1px solid ${theme.palette.grey[200]}`
                        }
                      }}
                    >
                      <TableCell sx={{ textAlign: 'center', color: 'grey.500', fontWeight: 500 }}>1</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: 'grey.900' }}>Modul Ajar / RPP</TableCell>
                      <TableCell sx={{ color: 'text.secondary', lineHeight: 1.5 }}>
                        {item.aspects?.planning?.modulAjar || 'Lengkap & Sesuai CP'}
                      </TableCell>
                      <TableCell sx={{ textAlign: 'center' }}>
                        <Typography component="span" sx={{ fontWeight: 600, fontSize: '0.85rem', color: 'grey.900' }}>
                          92
                        </Typography>
                        <Typography component="span" sx={{ color: 'grey.500', fontSize: '0.75rem', fontWeight: 400, ml: 0.5 }}>
                          / 100
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ textAlign: 'center' }}>
                        <Chip
                          label="Terverifikasi"
                          size="small"
                          sx={{ bgcolor: '#e8f5e9', color: '#2e7d32', fontWeight: 600, fontSize: '0.75rem', height: 24, borderRadius: '6px' }}
                        />
                      </TableCell>
                    </TableRow>
                    <TableRow
                      hover
                      sx={{
                        transition: 'background-color 0.15s ease',
                        '&:hover': { bgcolor: 'rgba(103, 58, 183, 0.02)' },
                        '& td': {
                          borderBottom: `1px solid ${theme.palette.grey[200]}`,
                          py: 1.5,
                          px: 2,
                          fontSize: '0.8125rem'
                        },
                        '& td:not(:last-of-type)': {
                          borderRight: `1px solid ${theme.palette.grey[200]}`
                        }
                      }}
                    >
                      <TableCell sx={{ textAlign: 'center', color: 'grey.500', fontWeight: 500 }}>2</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: 'grey.900' }}>Alur Tujuan Pembelajaran (ATP)</TableCell>
                      <TableCell sx={{ color: 'text.secondary', lineHeight: 1.5 }}>
                        {item.aspects?.planning?.atp || 'Sesuai Fase Pembelajaran'}
                      </TableCell>
                      <TableCell sx={{ textAlign: 'center' }}>
                        <Typography component="span" sx={{ fontWeight: 600, fontSize: '0.85rem', color: 'grey.900' }}>
                          90
                        </Typography>
                        <Typography component="span" sx={{ color: 'grey.500', fontSize: '0.75rem', fontWeight: 400, ml: 0.5 }}>
                          / 100
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ textAlign: 'center' }}>
                        <Chip
                          label="Sesuai"
                          size="small"
                          sx={{ bgcolor: '#e8f5e9', color: '#2e7d32', fontWeight: 600, fontSize: '0.75rem', height: 24, borderRadius: '6px' }}
                        />
                      </TableCell>
                    </TableRow>
                    <TableRow
                      hover
                      sx={{
                        transition: 'background-color 0.15s ease',
                        '&:hover': { bgcolor: 'rgba(103, 58, 183, 0.02)' },
                        '& td': {
                          borderBottom: `1px solid ${theme.palette.grey[200]}`,
                          py: 1.5,
                          px: 2,
                          fontSize: '0.8125rem'
                        },
                        '& td:not(:last-of-type)': {
                          borderRight: `1px solid ${theme.palette.grey[200]}`
                        }
                      }}
                    >
                      <TableCell sx={{ textAlign: 'center', color: 'grey.500', fontWeight: 500 }}>3</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: 'grey.900' }}>Kriteria Ketercapaian (KKTP)</TableCell>
                      <TableCell sx={{ color: 'text.secondary', lineHeight: 1.5 }}>
                        {item.aspects?.planning?.kktp || 'Tersedia dengan Rubrik Asesmen'}
                      </TableCell>
                      <TableCell sx={{ textAlign: 'center' }}>
                        <Typography component="span" sx={{ fontWeight: 600, fontSize: '0.85rem', color: 'grey.900' }}>
                          88
                        </Typography>
                        <Typography component="span" sx={{ color: 'grey.500', fontSize: '0.75rem', fontWeight: 400, ml: 0.5 }}>
                          / 100
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ textAlign: 'center' }}>
                        <Chip
                          label="Tersedia"
                          size="small"
                          sx={{ bgcolor: '#e8f5e9', color: '#2e7d32', fontWeight: 600, fontSize: '0.75rem', height: 24, borderRadius: '6px' }}
                        />
                      </TableCell>
                    </TableRow>
                    <TableRow
                      hover
                      sx={{
                        transition: 'background-color 0.15s ease',
                        '&:hover': { bgcolor: 'rgba(103, 58, 183, 0.02)' },
                        '& td': {
                          borderBottom: `1px solid ${theme.palette.grey[200]}`,
                          py: 1.5,
                          px: 2,
                          fontSize: '0.8125rem'
                        },
                        '& td:not(:last-of-type)': {
                          borderRight: `1px solid ${theme.palette.grey[200]}`
                        }
                      }}
                    >
                      <TableCell sx={{ textAlign: 'center', color: 'grey.500', fontWeight: 500 }}>4</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: 'grey.900' }}>Asesmen Awal / Diagnostik</TableCell>
                      <TableCell sx={{ color: 'text.secondary', lineHeight: 1.5 }}>
                        {item.aspects?.planning?.asesmenDiagnostik || 'Dilakukan di awal materi'}
                      </TableCell>
                      <TableCell sx={{ textAlign: 'center' }}>
                        <Typography component="span" sx={{ fontWeight: 600, fontSize: '0.85rem', color: 'grey.900' }}>
                          90
                        </Typography>
                        <Typography component="span" sx={{ color: 'grey.500', fontSize: '0.75rem', fontWeight: 400, ml: 0.5 }}>
                          / 100
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ textAlign: 'center' }}>
                        <Chip
                          label="Dilakukan"
                          size="small"
                          sx={{ bgcolor: '#e8f5e9', color: '#2e7d32', fontWeight: 600, fontSize: '0.75rem', height: 24, borderRadius: '6px' }}
                        />
                      </TableCell>
                    </TableRow>

                    {/* ================= Bagian II: Observasi KBM ================= */}
                    <TableRow sx={{ bgcolor: 'grey.50' }}>
                      <TableCell
                        colSpan={5}
                        sx={{
                          py: 1.25,
                          px: 2.5,
                          borderBottom: `1px solid ${theme.palette.grey[200]}`,
                          borderLeft: `3px solid ${theme.palette.primary.main}`
                        }}
                      >
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                          <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.800', fontSize: '0.8125rem', letterSpacing: '0.01em' }}>
                            II. OBSERVASI PELAKSANAAN PEMBELAJARAN (KBM KELAS)
                          </Typography>
                          <Chip
                            label={`Skor Lapangan: ${item.observationScore || 0} / 100`}
                            size="small"
                            sx={{
                              height: 24,
                              fontWeight: 600,
                              fontSize: '0.75rem',
                              bgcolor: 'primary.light',
                              color: 'primary.dark',
                              borderRadius: '6px'
                            }}
                          />
                        </Stack>
                      </TableCell>
                    </TableRow>
                    <TableRow
                      hover
                      sx={{
                        transition: 'background-color 0.15s ease',
                        '&:hover': { bgcolor: 'rgba(103, 58, 183, 0.02)' },
                        '& td': {
                          borderBottom: `1px solid ${theme.palette.grey[200]}`,
                          py: 1.5,
                          px: 2,
                          fontSize: '0.8125rem'
                        },
                        '& td:not(:last-of-type)': {
                          borderRight: `1px solid ${theme.palette.grey[200]}`
                        }
                      }}
                    >
                      <TableCell sx={{ textAlign: 'center', color: 'grey.500', fontWeight: 500 }}>1</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: 'grey.900' }}>Pendahuluan & Apersepsi</TableCell>
                      <TableCell sx={{ color: 'text.secondary', lineHeight: 1.5 }}>
                        Kesiapan murid, motivasi kontekstual, & penyampaian tujuan pembelajaran
                      </TableCell>
                      <TableCell sx={{ textAlign: 'center' }}>
                        <Stack direction="row" spacing={1} justifyContent="center" alignItems="center">
                          {renderScoreDots(item.aspects?.observation?.apersepsiScore || 4)}
                          <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.8125rem', color: 'grey.800' }}>
                            {item.aspects?.observation?.apersepsiScore || 4}/4
                          </Typography>
                        </Stack>
                      </TableCell>
                      <TableCell sx={{ textAlign: 'center' }}>
                        <Chip
                          label="Sangat Baik"
                          size="small"
                          sx={{ bgcolor: '#e8f5e9', color: '#2e7d32', fontWeight: 600, fontSize: '0.75rem', height: 24, borderRadius: '6px' }}
                        />
                      </TableCell>
                    </TableRow>
                    <TableRow
                      hover
                      sx={{
                        transition: 'background-color 0.15s ease',
                        '&:hover': { bgcolor: 'rgba(103, 58, 183, 0.02)' },
                        '& td': {
                          borderBottom: `1px solid ${theme.palette.grey[200]}`,
                          py: 1.5,
                          px: 2,
                          fontSize: '0.8125rem'
                        },
                        '& td:not(:last-of-type)': {
                          borderRight: `1px solid ${theme.palette.grey[200]}`
                        }
                      }}
                    >
                      <TableCell sx={{ textAlign: 'center', color: 'grey.500', fontWeight: 500 }}>2</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: 'grey.900' }}>Pembelajaran Berdiferensiasi</TableCell>
                      <TableCell sx={{ color: 'text.secondary', lineHeight: 1.5 }}>
                        Akomodasi variasi kesiapan belajar, profil, dan minat murid di kelas
                      </TableCell>
                      <TableCell sx={{ textAlign: 'center' }}>
                        <Stack direction="row" spacing={1} justifyContent="center" alignItems="center">
                          {renderScoreDots(item.aspects?.observation?.diferensiasiScore || 4)}
                          <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.8125rem', color: 'grey.800' }}>
                            {item.aspects?.observation?.diferensiasiScore || 4}/4
                          </Typography>
                        </Stack>
                      </TableCell>
                      <TableCell sx={{ textAlign: 'center' }}>
                        <Chip
                          label="Sangat Baik"
                          size="small"
                          sx={{ bgcolor: '#e8f5e9', color: '#2e7d32', fontWeight: 600, fontSize: '0.75rem', height: 24, borderRadius: '6px' }}
                        />
                      </TableCell>
                    </TableRow>
                    <TableRow
                      hover
                      sx={{
                        transition: 'background-color 0.15s ease',
                        '&:hover': { bgcolor: 'rgba(103, 58, 183, 0.02)' },
                        '& td': {
                          borderBottom: `1px solid ${theme.palette.grey[200]}`,
                          py: 1.5,
                          px: 2,
                          fontSize: '0.8125rem'
                        },
                        '& td:not(:last-of-type)': {
                          borderRight: `1px solid ${theme.palette.grey[200]}`
                        }
                      }}
                    >
                      <TableCell sx={{ textAlign: 'center', color: 'grey.500', fontWeight: 500 }}>3</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: 'grey.900' }}>Interaksi & Keterlibatan Aktif</TableCell>
                      <TableCell sx={{ color: 'text.secondary', lineHeight: 1.5 }}>
                        Diskusi kelompok kolaboratif, respon aktif siswa, dan umpan balik
                      </TableCell>
                      <TableCell sx={{ textAlign: 'center' }}>
                        <Stack direction="row" spacing={1} justifyContent="center" alignItems="center">
                          {renderScoreDots(item.aspects?.observation?.interaksiScore || 4)}
                          <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.8125rem', color: 'grey.800' }}>
                            {item.aspects?.observation?.interaksiScore || 4}/4
                          </Typography>
                        </Stack>
                      </TableCell>
                      <TableCell sx={{ textAlign: 'center' }}>
                        <Chip
                          label="Sangat Baik"
                          size="small"
                          sx={{ bgcolor: '#e8f5e9', color: '#2e7d32', fontWeight: 600, fontSize: '0.75rem', height: 24, borderRadius: '6px' }}
                        />
                      </TableCell>
                    </TableRow>
                    <TableRow
                      hover
                      sx={{
                        transition: 'background-color 0.15s ease',
                        '&:hover': { bgcolor: 'rgba(103, 58, 183, 0.02)' },
                        '& td': {
                          borderBottom: `1px solid ${theme.palette.grey[200]}`,
                          py: 1.5,
                          px: 2,
                          fontSize: '0.8125rem'
                        },
                        '& td:not(:last-of-type)': {
                          borderRight: `1px solid ${theme.palette.grey[200]}`
                        }
                      }}
                    >
                      <TableCell sx={{ textAlign: 'center', color: 'grey.500', fontWeight: 500 }}>4</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: 'grey.900' }}>Refleksi & Asesmen Formatif Penutup</TableCell>
                      <TableCell sx={{ color: 'text.secondary', lineHeight: 1.5 }}>
                        Simpulan bermakna bersama murid, asesmen formatif akhir, refleksi KBM
                      </TableCell>
                      <TableCell sx={{ textAlign: 'center' }}>
                        <Stack direction="row" spacing={1} justifyContent="center" alignItems="center">
                          {renderScoreDots(item.aspects?.observation?.refleksiScore || 3)}
                          <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.8125rem', color: 'grey.800' }}>
                            {item.aspects?.observation?.refleksiScore || 3}/4
                          </Typography>
                        </Stack>
                      </TableCell>
                      <TableCell sx={{ textAlign: 'center' }}>
                        <Chip
                          label="Baik"
                          size="small"
                          sx={{ bgcolor: '#e3f2fd', color: '#1565c0', fontWeight: 600, fontSize: '0.75rem', height: 24, borderRadius: '6px' }}
                        />
                      </TableCell>
                    </TableRow>
                    <TableRow
                      sx={{
                        bgcolor: 'rgba(0, 0, 0, 0.01)',
                        '& td': {
                          borderBottom: `1px solid ${theme.palette.grey[200]}`,
                          py: 1.5,
                          px: 2
                        },
                        '& td:not(:last-of-type)': {
                          borderRight: `1px solid ${theme.palette.grey[200]}`
                        }
                      }}
                    >
                      <TableCell sx={{ textAlign: 'center', color: 'grey.400' }}>
                        <IconQuote size="15px" style={{ display: 'inline-block', verticalAlign: 'middle' }} />
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, color: 'grey.700', fontSize: '0.8125rem' }}>
                        Catatan Faktual Supervisor
                      </TableCell>
                      <TableCell colSpan={3} sx={{ fontStyle: 'italic', color: 'grey.700', fontSize: '0.8125rem', lineHeight: 1.55 }}>
                        &ldquo;{item.aspects?.observation?.catatanFaktual || item.topic || 'Pelaksanaan pembelajaran berjalan tertib sesuai modul ajar.'}&rdquo;
                      </TableCell>
                    </TableRow>

                    {/* ================= Bagian III: RTL ================= */}
                    <TableRow sx={{ bgcolor: 'grey.50' }}>
                      <TableCell
                        colSpan={5}
                        sx={{
                          py: 1.25,
                          px: 2.5,
                          borderBottom: `1px solid ${theme.palette.grey[200]}`,
                          borderLeft: `3px solid ${theme.palette.primary.main}`
                        }}
                      >
                        <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.800', fontSize: '0.8125rem', letterSpacing: '0.01em' }}>
                          III. PASCA-OBSERVASI & RENCANA TINDAK LANJUT (RTL)
                        </Typography>
                      </TableCell>
                    </TableRow>
                    <TableRow
                      hover
                      sx={{
                        transition: 'background-color 0.15s ease',
                        '&:hover': { bgcolor: 'rgba(103, 58, 183, 0.02)' },
                        '& td': {
                          borderBottom: `1px solid ${theme.palette.grey[200]}`,
                          py: 1.5,
                          px: 2,
                          fontSize: '0.8125rem'
                        },
                        '& td:not(:last-of-type)': {
                          borderRight: `1px solid ${theme.palette.grey[200]}`
                        }
                      }}
                    >
                      <TableCell sx={{ textAlign: 'center', color: 'grey.500', fontWeight: 500 }}>1</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: 'grey.900' }}>Apresiasi Kekuatan Guru</TableCell>
                      <TableCell sx={{ color: 'text.secondary', lineHeight: 1.5 }}>
                        {item.aspects?.feedback?.kekuatan || 'Penguasaan materi ajar dan interaksi pembelajaran sangat kondusif.'}
                      </TableCell>
                      <TableCell sx={{ textAlign: 'center', color: 'grey.700', fontWeight: 500 }}>
                        Kompeten
                      </TableCell>
                      <TableCell sx={{ textAlign: 'center' }}>
                        <Chip
                          label="Apresiasi"
                          size="small"
                          sx={{ bgcolor: '#e8f5e9', color: '#2e7d32', fontWeight: 600, fontSize: '0.75rem', height: 24, borderRadius: '6px' }}
                        />
                      </TableCell>
                    </TableRow>
                    <TableRow
                      hover
                      sx={{
                        transition: 'background-color 0.15s ease',
                        '&:hover': { bgcolor: 'rgba(103, 58, 183, 0.02)' },
                        '& td': {
                          borderBottom: `1px solid ${theme.palette.grey[200]}`,
                          py: 1.5,
                          px: 2,
                          fontSize: '0.8125rem'
                        },
                        '& td:not(:last-of-type)': {
                          borderRight: `1px solid ${theme.palette.grey[200]}`
                        }
                      }}
                    >
                      <TableCell sx={{ textAlign: 'center', color: 'grey.500', fontWeight: 500 }}>2</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: 'grey.900' }}>Rencana Tindak Lanjut (RTL)</TableCell>
                      <TableCell sx={{ color: 'text.secondary', lineHeight: 1.5 }}>
                        {item.aspects?.feedback?.rencanaTindakLanjut || 'Peningkatan asesmen formatif digital dan sharing pada Komunitas Belajar.'}
                      </TableCell>
                      <TableCell sx={{ textAlign: 'center' }}>
                        <Chip
                          label={`Target: ${item.aspects?.feedback?.targetPenyelesaian || 'Sep 2026'}`}
                          size="small"
                          variant="outlined"
                          sx={{
                            fontWeight: 600,
                            fontSize: '0.72rem',
                            height: 24,
                            borderRadius: '6px',
                            borderColor: theme.palette.grey[300],
                            color: 'grey.700'
                          }}
                        />
                      </TableCell>
                      <TableCell sx={{ textAlign: 'center' }}>
                        <Chip
                          label="Tindak Lanjut"
                          size="small"
                          sx={{ bgcolor: '#fff8e1', color: '#b78103', fontWeight: 600, fontSize: '0.75rem', height: 24, borderRadius: '6px' }}
                        />
                      </TableCell>
                    </TableRow>

                    {/* ================= Ringkasan Nilai Akhir ================= */}
                    <TableRow
                      sx={{
                        bgcolor: 'grey.50',
                        '& td': {
                          py: 1.75,
                          px: 2,
                          borderBottom: 0
                        },
                        '& td:not(:last-of-type)': {
                          borderRight: `1px solid ${theme.palette.grey[200]}`
                        }
                      }}
                    >
                      <TableCell colSpan={3} sx={{ textAlign: 'right', fontWeight: 600, color: 'grey.800', fontSize: '0.85rem' }}>
                        NILAI AKHIR SUPERVISI:
                      </TableCell>
                      <TableCell sx={{ textAlign: 'center' }}>
                        <Stack direction="row" spacing={0.5} justifyContent="center" alignItems="baseline">
                          <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'primary.dark', fontSize: '1.25rem', lineHeight: 1 }}>
                            {item.finalScore != null ? item.finalScore : '—'}
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 600 }}>
                            / 100
                          </Typography>
                        </Stack>
                      </TableCell>
                      <TableCell sx={{ textAlign: 'center' }}>
                        <Chip
                          label={item.predicate || 'Baik'}
                          size="small"
                          sx={{
                            fontWeight: 600,
                            height: 24,
                            fontSize: '0.75rem',
                            bgcolor: isCompleted ? '#e8f5e9' : 'primary.light',
                            color: isCompleted ? '#2e7d32' : 'primary.dark',
                            borderRadius: '6px'
                          }}
                        />
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}

          {/* ================= TAB 1: BERKAS & BUKTI OTENTIK KBM (CREATIVE PHOTO GALLERY & VAULT) ================= */}
          {activeTab === 1 && (
            <Stack spacing={3}>
              {/* 1. Creative Photo Gallery Section */}
              <Box>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.9375rem' }}>
                      Galeri Foto Nyata Dokumentasi KBM
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', fontSize: '0.75rem' }}>
                      Klik pada foto untuk memperbesar pratinjau bukti interaksi belajar siswa di kelas.
                    </Typography>
                  </Box>
                  <Chip
                    icon={<IconPhoto size="13px" />}
                    label={`${evidence?.photos?.length || 0} Dokumentasi Foto`}
                    size="small"
                    sx={{
                      fontWeight: 600,
                      fontSize: '0.7rem',
                      bgcolor: 'primary.light',
                      color: 'primary.main',
                      borderRadius: '6px',
                      height: '24px'
                    }}
                  />
                </Stack>

                <Grid container spacing={2}>
                  {evidence?.photos?.map((photo) => (
                    <Grid size={{ xs: 12, sm: 6, md: 4 }} key={photo.id}>
                      <Card
                        elevation={0}
                        onClick={() => setLightboxPhoto(photo)}
                        sx={{
                          cursor: 'pointer',
                          borderRadius: '8px',
                          border: `1px solid ${theme.palette.grey[200]}`,
                          overflow: 'hidden',
                          bgcolor: 'background.paper',
                          transition: 'all 0.25s ease',
                          '&:hover': {
                            borderColor: 'primary.main',
                            boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
                            '& .gallery-img': {
                              transform: 'scale(1.05)'
                            },
                            '& .gallery-overlay': {
                              opacity: 1
                            }
                          }
                        }}
                      >
                        <Box sx={{ position: 'relative', width: '100%', pt: '62%', overflow: 'hidden', bgcolor: 'grey.900' }}>
                          <CardMedia
                            component="img"
                            image={photo.src}
                            alt={photo.title}
                            className="gallery-img"
                            sx={{
                              position: 'absolute',
                              top: 0,
                              left: 0,
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                              transition: 'transform 0.4s ease'
                            }}
                          />
                          <Chip
                            label={photo.phase}
                            size="small"
                            sx={{
                              position: 'absolute',
                              top: 10,
                              left: 10,
                              fontWeight: 600,
                              fontSize: '0.6875rem',
                              height: 22,
                              bgcolor: 'rgba(0, 0, 0, 0.6)',
                              backdropFilter: 'blur(4px)',
                              color: '#ffffff',
                              border: '1px solid rgba(255,255,255,0.2)'
                            }}
                          />
                          <Box
                            className="gallery-overlay"
                            sx={{
                              position: 'absolute',
                              top: 0,
                              left: 0,
                              right: 0,
                              bottom: 0,
                              bgcolor: 'rgba(0, 0, 0, 0.4)',
                              backdropFilter: 'blur(2px)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              opacity: 0,
                              transition: 'opacity 0.2s ease',
                              color: '#ffffff'
                            }}
                          >
                            <Stack direction="row" spacing={0.75} alignItems="center">
                              <IconZoomIn size="20px" />
                              <Typography variant="caption" sx={{ color: '#ffffff', fontWeight: 600, fontSize: '0.8rem' }}>
                                Perbesar Foto
                              </Typography>
                            </Stack>
                          </Box>
                        </Box>
                        <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.8125rem', mb: 0.25 }}>
                            {photo.title}
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', lineHeight: 1.4, fontSize: '0.72rem' }}>
                            {photo.caption}
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </Box>

              <Divider sx={{ borderColor: 'grey.200' }} />

              {/* 2. Downloadable Curriculum Documents */}
              <Box>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.9375rem' }}>
                      Perangkat Ajar & Modul Kurikulum
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', fontSize: '0.75rem' }}>
                      Dokumen Modul Ajar (RPP) dan bahan ajar yang diunggah oleh guru pendidik.
                    </Typography>
                  </Box>
                  <Chip
                    label={`${evidence?.documents?.length || 0} Berkas`}
                    size="small"
                    variant="outlined"
                    sx={{
                      fontWeight: 600,
                      fontSize: '0.7rem',
                      borderColor: theme.palette.grey[300],
                      color: 'text.secondary',
                      borderRadius: '6px',
                      height: '24px'
                    }}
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
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 1.5
                          }}
                        >
                          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0, flex: 1 }}>
                            <Avatar
                              variant="rounded"
                              sx={{
                                width: 36,
                                height: 36,
                                borderRadius: '6px',
                                bgcolor: isPdf ? '#fbe9e7' : 'primary.light',
                                color: isPdf ? '#d84315' : 'primary.main',
                                fontWeight: 700,
                                fontSize: '0.72rem'
                              }}
                            >
                              {doc.type}
                            </Avatar>
                            <Box sx={{ minWidth: 0, flex: 1 }}>
                              <Typography
                                variant="subtitle2"
                                sx={{
                                  fontWeight: 600,
                                  color: 'text.primary',
                                  fontSize: '0.8125rem',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap'
                                }}
                                title={doc.title}
                              >
                                {doc.title}
                              </Typography>
                              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', fontSize: '0.7rem' }}>
                                {doc.size} • Diunggah {doc.uploadDate}
                              </Typography>
                            </Box>
                          </Stack>

                          <Stack direction="row" spacing={0.75} flexShrink={0}>
                            <Button
                              size="small"
                              variant="text"
                              onClick={() => setPreviewDoc(doc)}
                              sx={{ fontSize: '0.72rem', minHeight: 28, px: 1, color: 'text.secondary' }}
                            >
                              Pratinjau
                            </Button>
                            <Button
                              size="small"
                              variant="outlined"
                              color="primary"
                              startIcon={<IconDownload size="13px" />}
                              onClick={() => handleDownloadDoc(doc)}
                              sx={{ fontSize: '0.72rem', minHeight: 28, borderRadius: '6px', px: 1 }}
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

              {/* 3. Video Recording Card */}
              {evidence?.video && (
                <>
                  <Divider sx={{ borderColor: 'grey.200' }} />
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.9375rem', mb: 1.5 }}>
                      Rekaman Video Pembelajaran (Microteaching)
                    </Typography>

                    <Paper
                      elevation={0}
                      sx={{
                        p: 2,
                        borderRadius: '8px',
                        border: `1px solid ${theme.palette.grey[200]}`,
                        bgcolor: 'background.paper'
                      }}
                    >
                      <Grid container spacing={2} alignItems="center">
                        <Grid size={{ xs: 12, sm: 4, md: 3 }}>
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
                              alt="Thumbnail"
                              sx={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.85 }}
                            />
                            <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <Avatar className="play-btn" sx={{ width: 38, height: 38, bgcolor: 'primary.main', color: '#ffffff', transition: 'transform 0.2s ease' }}>
                                <IconPlayerPlay size="18px" />
                              </Avatar>
                            </Box>
                            <Chip
                              label={evidence.video.duration}
                              size="small"
                              sx={{ position: 'absolute', bottom: 6, right: 6, fontWeight: 600, fontSize: '0.625rem', height: 18, bgcolor: 'rgba(0,0,0,0.75)', color: '#ffffff' }}
                            />
                          </Box>
                        </Grid>

                        <Grid size={{ xs: 12, sm: 8, md: 9 }}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.875rem', mb: 0.25 }}>
                            {evidence.video.title}
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1.5, fontSize: '0.72rem' }}>
                            Sumber: {evidence.video.platform} • Direkam pada: {evidence.video.recordedDate}
                          </Typography>
                          <Button
                            variant="contained"
                            color="primary"
                            size="small"
                            startIcon={<IconPlayerPlay size="14px" />}
                            onClick={() => setIsVideoModalOpen(true)}
                            sx={{ borderRadius: '6px', fontSize: '0.75rem', boxShadow: 'none' }}
                          >
                            Tonton Rekaman Mengajar
                          </Button>
                        </Grid>
                      </Grid>
                    </Paper>
                  </Box>
                </>
              )}
            </Stack>
          )}

          {/* ================= TAB 2: REKAM JEJAK COACHING & RIWAYAT (TRUE VISUAL TIMELINE) ================= */}
          {activeTab === 2 && (
            <Box sx={{ maxWidth: 640 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.9375rem', mb: 2 }}>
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
                          width: 12,
                          height: 12,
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
                        <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.8125rem' }}>
                          {tl.title}
                        </Typography>
                        <Chip
                          label={tl.status}
                          size="small"
                          color={tl.statusColor === 'default' ? undefined : tl.statusColor}
                          sx={{ height: 18, fontSize: '0.625rem', fontWeight: 600 }}
                        />
                      </Stack>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 0.5, fontSize: '0.7rem' }}>
                        {tl.date}
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.8125rem', lineHeight: 1.5 }}>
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

// ==============================|| SIVARA LMS — ADMIN MONITORING KBM (SESSION DETAIL VIEW) ||============================== //

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Avatar from '@mui/material/Avatar';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import Divider from '@mui/material/Divider';
import CircularProgress from '@mui/material/CircularProgress';
import TableContainer from '@mui/material/TableContainer';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import TableBody from '@mui/material/TableBody';
import TablePagination from '@mui/material/TablePagination';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Tooltip from '@mui/material/Tooltip';
import Alert from '@mui/material/Alert';

// assets & icons
import {
  IconArrowLeft,
  IconCalendarTime,
  IconBook,
  IconUsers,
  IconVideo,
  IconFileText,
  IconDownload,
  IconExternalLink,
  IconSearch,
  IconCheck,
  IconClock,
  IconSchool,
  IconNotes,
  IconTarget,
  IconMapPin,
  IconUserCheck,
  IconAlertCircle,
  IconPlayerPlay
} from '@tabler/icons-react';

// project components
import DetailBreadcrumb from 'ui-component/extended/DetailBreadcrumb';
import useConfig from 'hooks/useConfig';
import {
  getSessionDetailApi,
  getCourseSessionDirectApi,
  getCourseSessionAttendanceApi
} from 'api/adminMonitoring';

export default function AdminMonitoringSessionDetailView() {
  const theme = useTheme();
  const navigate = useNavigate();
  const { sessionId } = useParams();
  const [searchParams] = useSearchParams();
  const queryCourseId = searchParams.get('courseId');

  const {
    state: { borderRadius }
  } = useConfig();

  // State
  const [sessionData, setSessionData] = useState(null);
  const [attendances, setAttendances] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);

  // Table filters & pagination for attendances
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Active YouTube video in player modal/view
  const [activeVideoUrl, setActiveVideoUrl] = useState(null);

  // 1. Fetch Session Detail and Attendances
  const loadSessionData = useCallback(async () => {
    if (!sessionId) return;
    setIsLoading(true);
    setErrorMessage(null);

    try {
      let data = null;
      try {
        const res = await getSessionDetailApi(queryCourseId, sessionId);
        data = res?.data || res;
      } catch (errFirst) {
        console.warn('Initial session fetch fallback to direct endpoint:', errFirst);
        const resDirect = await getCourseSessionDirectApi(sessionId);
        data = resDirect?.data || resDirect;
      }

      setSessionData(data);

      // Handle Attendances
      let attList = data?.attendances || [];
      if ((!attList || attList.length === 0) && (queryCourseId || data?.courseId)) {
        try {
          const cId = queryCourseId || data?.courseId;
          const attRes = await getCourseSessionAttendanceApi(cId, sessionId);
          const attRaw = attRes?.data || attRes || [];
          if (Array.isArray(attRaw) && attRaw.length > 0) {
            attList = attRaw.map((a) => ({
              id: a.id || a.studentId,
              studentId: a.studentId,
              studentName: a.studentName || a.student?.fullName || 'Siswa',
              idNumber: a.idNumber || a.student?.IDNumber || '-',
              avatarUrl: a.avatarUrl || a.student?.avatarUrl || null,
              status: a.status || (a.isMarked ? 'PRESENT' : 'ABSENT'),
              notes: a.notes || null,
              markedAt: a.markedAt || null
            }));
          }
        } catch (attErr) {
          console.warn('Failed to fetch separate attendance roster:', attErr);
        }
      }

      setAttendances(Array.isArray(attList) ? attList : []);
    } catch (err) {
      console.error('Error loading session detail:', err);
      setErrorMessage(err?.message || 'Gagal memuat detail sesi pertemuan KBM.');
    } finally {
      setIsLoading(false);
    }
  }, [sessionId, queryCourseId]);

  useEffect(() => {
    loadSessionData();
  }, [loadSessionData]);

  // Back Navigation Handler
  const handleBack = () => {
    const courseParam = queryCourseId || sessionData?.courseId;
    if (courseParam) {
      navigate(`/admin/monitoring-kbm?courseId=${courseParam}`);
    } else {
      navigate('/admin/monitoring-kbm');
    }
  };

  // Helper: Status label and styling
  const isCompleted =
    sessionData?.status?.toLowerCase() === 'completed' ||
    sessionData?.status?.toLowerCase() === 'selesai';
  const isInProgress = sessionData?.status === 'IN_PROGRESS';

  // Compute attendance stats
  const totalStudents = attendances.length;
  const hadirCount = attendances.filter(
    (a) => a.status === 'PRESENT' || a.status === 'HADIR' || a.status === 'LATE'
  ).length;
  const izinCount = attendances.filter((a) => a.status === 'EXCUSED' || a.status === 'IZIN').length;
  const sakitCount = attendances.filter((a) => a.status === 'SICK' || a.status === 'SAKIT').length;
  const alpaCount = attendances.filter((a) => a.status === 'ABSENT' || a.status === 'ALPA').length;
  const presencePercentage =
    totalStudents > 0 ? Math.round((hadirCount / totalStudents) * 100) : 0;

  // Filtered Attendances for Table
  const filteredAttendances = useMemo(() => {
    return attendances.filter((att) => {
      // Status match
      if (statusFilter !== 'ALL') {
        const s = (att.status || '').toUpperCase();
        if (statusFilter === 'PRESENT' && !(s === 'PRESENT' || s === 'HADIR' || s === 'LATE')) return false;
        if (statusFilter === 'EXCUSED' && !(s === 'EXCUSED' || s === 'IZIN')) return false;
        if (statusFilter === 'SICK' && !(s === 'SICK' || s === 'SAKIT')) return false;
        if (statusFilter === 'ABSENT' && !(s === 'ABSENT' || s === 'ALPA')) return false;
      }
      // Search match
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const name = (att.studentName || '').toLowerCase();
        const nis = String(att.idNumber || '').toLowerCase();
        return name.includes(q) || nis.includes(q);
      }
      return true;
    });
  }, [attendances, statusFilter, searchQuery]);

  // Paginated Attendances
  const paginatedAttendances = useMemo(() => {
    const start = page * rowsPerPage;
    return filteredAttendances.slice(start, start + rowsPerPage);
  }, [filteredAttendances, page, rowsPerPage]);

  // Extract all materials with their details
  const materialsList = useMemo(() => {
    return sessionData?.materials || [];
  }, [sessionData]);

  const totalUploadedMaterials = useMemo(() => {
    return materialsList.reduce((acc, m) => acc + (m.details?.length || 1), 0);
  }, [materialsList]);

  // Helper: Open / Download PDF or Cloudflare R2 file
  const handleOpenPdfFile = (detail) => {
    if (detail.downloadUrl) {
      window.open(detail.downloadUrl, '_blank', 'noopener,noreferrer');
    } else if (detail.filePath) {
      window.open(`/api/material-details/${detail.id}/download`, '_blank', 'noopener,noreferrer');
    } else if (detail.externalUrl) {
      window.open(detail.externalUrl, '_blank', 'noopener,noreferrer');
    }
  };

  // Helper: Format date
  const formatDisplayDate = (dStr) => {
    if (!dStr) return '-';
    try {
      const d = new Date(dStr);
      return d.toLocaleDateString('id-ID', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return String(dStr);
    }
  };

  return (
    <Box sx={{ width: '100%', pb: 4 }}>
      {/* ─── Standard Slim Detail Header ─── */}
      <DetailBreadcrumb
        backText="Kembali ke Monitoring KBM"
        title={
          sessionData
            ? `Sesi ${sessionData.sessionNumber || ''}: ${sessionData.title || 'Detail Sesi KBM'}`
            : 'Detail Sesi Pertemuan KBM'
        }
        onBack={handleBack}
        rightContent={
          sessionData && (
            <Chip
              label={isCompleted ? 'Selesai' : isInProgress ? 'Sedang Berlangsung' : 'Terjadwal'}
              size="medium"
              sx={{
                fontWeight: 600,
                fontSize: '0.8125rem',
                bgcolor: isCompleted ? '#e8f5e9' : isInProgress ? '#fff8e1' : 'grey.100',
                color: isCompleted ? '#2e7d32' : isInProgress ? '#b78103' : 'grey.700',
                border: `1px solid ${
                  isCompleted ? '#a5d6a7' : isInProgress ? '#ffe082' : theme.palette.grey[300]
                }`
              }}
            />
          )
        }
      />

      {isLoading ? (
        <Paper
          elevation={0}
          sx={{
            p: 6,
            mt: 2.5,
            textAlign: 'center',
            borderRadius: `${borderRadius}px`,
            border: `1px solid ${theme.palette.grey[200]}`
          }}
        >
          <CircularProgress size={36} color="primary" />
          <Typography variant="body2" sx={{ mt: 2, color: 'text.secondary', fontWeight: 500 }}>
            Memuat rincian sesi KBM, bahan ajar, dan data presensi siswa...
          </Typography>
        </Paper>
      ) : errorMessage ? (
        <Paper
          elevation={0}
          sx={{
            p: 4,
            mt: 2.5,
            textAlign: 'center',
            borderRadius: `${borderRadius}px`,
            border: `1px solid ${theme.palette.grey[200]}`
          }}
        >
          <Alert severity="error" sx={{ mb: 2 }}>
            {errorMessage}
          </Alert>
          <Button variant="outlined" startIcon={<IconArrowLeft size={16} />} onClick={handleBack}>
            Kembali ke Daftar KBM
          </Button>
        </Paper>
      ) : (
        <Stack spacing={3} sx={{ mt: 2.5 }}>
          {/* ─── Hero Overview Card: Info Pertemuan & Rombel ─── */}
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2.5, sm: 3 },
              borderRadius: `${borderRadius}px`,
              border: `1px solid ${theme.palette.grey[200]}`,
              bgcolor: 'background.paper'
            }}
          >
            <Grid container spacing={2.5} alignItems="center">
              <Grid item xs={12} md={7}>
                <Stack spacing={1}>
                  <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                    <Chip
                      icon={<IconSchool size={14} />}
                      label={sessionData?.course?.class?.name || 'Rombel Kelas'}
                      size="small"
                      color="primary"
                      variant="outlined"
                      sx={{ fontWeight: 600, fontSize: '0.75rem' }}
                    />
                    <Chip
                      icon={<IconBook size={14} />}
                      label={sessionData?.course?.subject?.name || sessionData?.course?.name || 'Mata Pelajaran'}
                      size="small"
                      sx={{ fontWeight: 600, fontSize: '0.75rem', bgcolor: 'grey.100' }}
                    />
                    <Chip
                      icon={<IconUsers size={14} />}
                      label={sessionData?.course?.teacher?.fullName || 'Guru Pengampu'}
                      size="small"
                      sx={{ fontWeight: 600, fontSize: '0.75rem', bgcolor: 'grey.100' }}
                    />
                  </Stack>

                  <Typography variant="h2" sx={{ fontWeight: 700, color: 'grey.900', pt: 0.5 }}>
                    {sessionData?.title || `Pertemuan Sesi ${sessionData?.sessionNumber}`}
                  </Typography>

                  <Typography variant="body1" sx={{ color: 'text.secondary', fontWeight: 500 }}>
                    <strong>Topik:</strong> {sessionData?.topic || sessionData?.title || '-'}
                  </Typography>
                </Stack>
              </Grid>

              <Grid item xs={12} md={5}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 2,
                    bgcolor: 'grey.50',
                    borderRadius: `${borderRadius}px`,
                    border: `1px solid ${theme.palette.grey[200]}`
                  }}
                >
                  <Grid container spacing={1.5}>
                    <Grid item xs={6}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <IconCalendarTime size={18} color={theme.palette.primary.main} />
                        <Box>
                          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                            Tanggal KBM
                          </Typography>
                          <Typography variant="body2" sx={{ fontWeight: 600, color: 'grey.900' }}>
                            {formatDisplayDate(sessionData?.date)}
                          </Typography>
                        </Box>
                      </Stack>
                    </Grid>

                    <Grid item xs={6}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <IconClock size={18} color={theme.palette.secondary.main} />
                        <Box>
                          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                            Waktu Sesi
                          </Typography>
                          <Typography variant="body2" sx={{ fontWeight: 600, color: 'grey.900' }}>
                            {sessionData?.startTime || '07:30'} - {sessionData?.endTime || '09:00'} WITA
                          </Typography>
                        </Box>
                      </Stack>
                    </Grid>

                    <Grid item xs={6}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <IconMapPin size={18} color={theme.palette.warning.main} />
                        <Box>
                          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                            Ruang / Tempat
                          </Typography>
                          <Typography variant="body2" sx={{ fontWeight: 600, color: 'grey.900' }}>
                            {sessionData?.room || 'Lapangan / Kelas'}
                          </Typography>
                        </Box>
                      </Stack>
                    </Grid>

                    <Grid item xs={6}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <IconUserCheck size={18} color={theme.palette.success.main} />
                        <Box>
                          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                            Tingkat Kehadiran
                          </Typography>
                          <Typography variant="body2" sx={{ fontWeight: 700, color: 'success.main' }}>
                            {presencePercentage}% ({hadirCount}/{totalStudents} Siswa)
                          </Typography>
                        </Box>
                      </Stack>
                    </Grid>
                  </Grid>
                </Paper>
              </Grid>
            </Grid>
          </Paper>

          {/* ─── Section 1: Jurnal Guru & Capaian Pembelajaran (CP) ─── */}
          <Grid container spacing={3}>
            {/* Jurnal KBM Guru */}
            <Grid item xs={12} md={7}>
              <Paper
                elevation={0}
                sx={{
                  p: { xs: 2.5, sm: 3 },
                  height: '100%',
                  borderRadius: `${borderRadius}px`,
                  border: `1px solid ${theme.palette.grey[200]}`,
                  bgcolor: 'background.paper'
                }}
              >
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                  <Avatar sx={{ bgcolor: 'success.lighter', color: 'success.main', width: 34, height: 34 }}>
                    <IconNotes size={18} />
                  </Avatar>
                  <Box>
                    <Typography variant="h4" sx={{ fontWeight: 600, color: 'grey.900' }}>
                      Jurnal Pelaksanaan KBM (Catatan Guru)
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      Catatan faktual keterlaksanaan proses pembelajaran oleh guru pengampu
                    </Typography>
                  </Box>
                </Stack>

                {sessionData?.journalNotes ? (
                  <Box
                    sx={{
                      p: 2.5,
                      bgcolor: '#f1f8e9',
                      borderRadius: `${borderRadius}px`,
                      border: '1px solid #c8e6c9',
                      position: 'relative'
                    }}
                  >
                    <Typography
                      variant="body1"
                      sx={{
                        color: 'grey.900',
                        lineHeight: 1.7,
                        fontSize: '0.9375rem',
                        fontStyle: 'italic'
                      }}
                    >
                      &ldquo;{sessionData.journalNotes}&rdquo;
                    </Typography>

                    <Divider sx={{ my: 1.5, borderColor: '#dcedc8' }} />

                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Typography variant="caption" sx={{ color: 'success.dark', fontWeight: 600 }}>
                        ✓ Diverifikasi Resmi oleh: {sessionData?.course?.teacher?.fullName || 'Guru Pengampu'}
                      </Typography>
                      {sessionData?.completedAt && (
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                          Dicatat: {new Date(sessionData.completedAt).toLocaleString('id-ID')}
                        </Typography>
                      )}
                    </Stack>
                  </Box>
                ) : (
                  <Box
                    sx={{
                      p: 3,
                      textAlign: 'center',
                      bgcolor: 'grey.50',
                      borderRadius: `${borderRadius}px`,
                      border: `1px dashed ${theme.palette.grey[300]}`
                    }}
                  >
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      Guru belum mengisi catatan jurnal untuk sesi KBM ini.
                    </Typography>
                  </Box>
                )}
              </Paper>
            </Grid>

            {/* Capaian Pembelajaran (CP) & Deskripsi */}
            <Grid item xs={12} md={5}>
              <Paper
                elevation={0}
                sx={{
                  p: { xs: 2.5, sm: 3 },
                  height: '100%',
                  borderRadius: `${borderRadius}px`,
                  border: `1px solid ${theme.palette.grey[200]}`,
                  bgcolor: 'background.paper'
                }}
              >
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                  <Avatar sx={{ bgcolor: 'primary.lighter', color: 'primary.main', width: 34, height: 34 }}>
                    <IconTarget size={18} />
                  </Avatar>
                  <Box>
                    <Typography variant="h4" sx={{ fontWeight: 600, color: 'grey.900' }}>
                      Capaian Pembelajaran (CP)
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      Tujuan instruksional Kurikulum Merdeka Fase D
                    </Typography>
                  </Box>
                </Stack>

                <Stack spacing={2}>
                  {sessionData?.description && (
                    <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: `${borderRadius}px`, border: `1px solid ${theme.palette.grey[200]}` }}>
                      <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, display: 'block', mb: 0.5 }}>
                        DESKRIPSI AKTIVITAS KBM
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'grey.800', lineHeight: 1.6 }}>
                        {sessionData.description}
                      </Typography>
                    </Box>
                  )}

                  {sessionData?.learningObjectives && (
                    <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: `${borderRadius}px`, border: `1px solid ${theme.palette.grey[200]}` }}>
                      <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, display: 'block', mb: 0.5 }}>
                        TUJUAN / INDIKATOR KEBERHASILAN
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{ color: 'grey.800', lineHeight: 1.6, whiteSpace: 'pre-line' }}
                      >
                        {sessionData.learningObjectives}
                      </Typography>
                    </Box>
                  )}

                  {!sessionData?.description && !sessionData?.learningObjectives && (
                    <Box sx={{ p: 3, textAlign: 'center', bgcolor: 'grey.50', borderRadius: `${borderRadius}px` }}>
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                        Tidak ada catatan deskripsi atau CP khusus untuk sesi ini.
                      </Typography>
                    </Box>
                  )}
                </Stack>
              </Paper>
            </Grid>
          </Grid>

          {/* ─── Section 2: Kelengkapan Bahan Ajar Guru (Materi Terkait Sesi) ─── */}
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2.5, sm: 3 },
              borderRadius: `${borderRadius}px`,
              border: `1px solid ${theme.palette.grey[200]}`,
              bgcolor: 'background.paper'
            }}
          >
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              alignItems={{ xs: 'flex-start', sm: 'center' }}
              spacing={2}
              sx={{ mb: 2.5 }}
            >
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Avatar sx={{ bgcolor: 'secondary.lighter', color: 'secondary.main', width: 38, height: 38 }}>
                  <IconBook size={20} />
                </Avatar>
                <Box>
                  <Typography variant="h3" sx={{ fontWeight: 600, color: 'grey.900' }}>
                    Kelengkapan Bahan Ajar & Modul Sesi
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    Bahan ajar digital yang diunggah guru untuk sesi KBM ini (PDF Modul, Video Pembelajaran, Tautan Referensi)
                  </Typography>
                </Box>
              </Stack>

              <Chip
                label={
                  materialsList.length > 0
                    ? `✓ Guru Aktif (${totalUploadedMaterials} Materi Terlampir)`
                    : 'Belum Ada Materi Terlampir'
                }
                color={materialsList.length > 0 ? 'success' : 'default'}
                size="small"
                sx={{ fontWeight: 600, height: 26, fontSize: '0.75rem' }}
              />
            </Stack>

            {materialsList.length === 0 ? (
              <Box
                sx={{
                  p: 4,
                  textAlign: 'center',
                  bgcolor: 'grey.50',
                  borderRadius: `${borderRadius}px`,
                  border: `1px dashed ${theme.palette.grey[300]}`
                }}
              >
                <Avatar sx={{ width: 44, height: 44, mx: 'auto', mb: 1.5, bgcolor: 'grey.200', color: 'grey.600' }}>
                  <IconBook size={22} />
                </Avatar>
                <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'grey.800' }}>
                  Belum Ada Bahan Ajar Terkait
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.8125rem', mt: 0.5 }}>
                  Guru pengampu belum menautkan dokumen modul atau video YouTube ke sesi pertemuan ini.
                </Typography>
              </Box>
            ) : (
              <Stack spacing={2.5}>
                {materialsList.map((material, mIdx) => (
                  <Card
                    key={material.id || mIdx}
                    elevation={0}
                    sx={{
                      borderRadius: `${borderRadius}px`,
                      border: `1px solid ${theme.palette.grey[200]}`,
                      bgcolor: 'grey.50',
                      overflow: 'hidden'
                    }}
                  >
                    <Box sx={{ p: 2, bgcolor: '#ffffff', borderBottom: `1px solid ${theme.palette.grey[200]}` }}>
                      <Typography variant="h4" sx={{ fontWeight: 700, color: 'grey.900' }}>
                        {material.title}
                      </Typography>
                      {material.description && (
                        <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5, fontSize: '0.8125rem' }}>
                          {material.description}
                        </Typography>
                      )}
                    </Box>

                    <CardContent sx={{ p: 2.5 }}>
                      {material.details && material.details.length > 0 ? (
                        <Grid container spacing={2}>
                          {material.details.map((detail, dIdx) => {
                            const isPdf =
                              detail.contentType === 'pdf' ||
                              Boolean(detail.filePath && detail.filePath.match(/\.(pdf|doc|docx)$/i));
                            const isYoutube =
                              detail.contentType === 'youtube' ||
                              Boolean(detail.youtubeVideoId || detail.youtubeUrl);
                            const isExternal =
                              detail.contentType === 'external_link' || (!isPdf && !isYoutube);

                            return (
                              <Grid item xs={12} md={isYoutube ? 12 : 6} key={detail.id || dIdx}>
                                <Paper
                                  elevation={0}
                                  sx={{
                                    p: 2,
                                    borderRadius: `${borderRadius}px`,
                                    border: `1px solid ${theme.palette.grey[200]}`,
                                    bgcolor: '#ffffff'
                                  }}
                                >
                                  {/* YOUTUBE EMBED PLAYER CARD */}
                                  {isYoutube && (
                                    <Box>
                                      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                                        <Avatar sx={{ width: 28, height: 28, bgcolor: '#ffebee', color: '#d32f2f' }}>
                                          <IconVideo size={16} />
                                        </Avatar>
                                        <Box sx={{ flex: 1 }}>
                                          <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'grey.900' }}>
                                            {detail.title || 'Video Pembelajaran YouTube'}
                                          </Typography>
                                          {detail.description && (
                                            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                                              {detail.description}
                                            </Typography>
                                          )}
                                        </Box>
                                        <Chip label="YouTube Video" size="small" color="error" variant="outlined" sx={{ fontWeight: 600, fontSize: '0.7rem' }} />
                                      </Stack>

                                      {/* Responsive 16:9 Iframe */}
                                      {detail.youtubeVideoId ? (
                                        <Box
                                          sx={{
                                            position: 'relative',
                                            width: '100%',
                                            pt: { xs: '56.25%', sm: '42%' },
                                            borderRadius: '8px',
                                            overflow: 'hidden',
                                            bgcolor: '#000000',
                                            mb: 1.5
                                          }}
                                        >
                                          <iframe
                                            src={`https://www.youtube.com/embed/${detail.youtubeVideoId}?rel=0`}
                                            title={detail.title}
                                            style={{
                                              position: 'absolute',
                                              top: 0,
                                              left: 0,
                                              width: '100%',
                                              height: '100%',
                                              border: 0
                                            }}
                                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                            allowFullScreen
                                          />
                                        </Box>
                                      ) : null}

                                      <Button
                                        variant="outlined"
                                        size="small"
                                        startIcon={<IconExternalLink size={15} />}
                                        onClick={() => window.open(detail.youtubeUrl, '_blank', 'noopener,noreferrer')}
                                        sx={{ textTransform: 'none', borderRadius: '6px', fontSize: '0.75rem' }}
                                      >
                                        Buka di Tab YouTube
                                      </Button>
                                    </Box>
                                  )}

                                  {/* PDF / R2 DOCUMENT CARD */}
                                  {isPdf && (
                                    <Stack direction="row" spacing={2} alignItems="center">
                                      <Avatar sx={{ width: 42, height: 42, bgcolor: '#e3f2fd', color: '#1565c0' }}>
                                        <IconFileText size={22} />
                                      </Avatar>
                                      <Box sx={{ flex: 1, minWidth: 0 }}>
                                        <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.900' }} noWrap>
                                          {detail.title}
                                        </Typography>
                                        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                                          Dokumen Modul Ajar • {detail.fileSize ? `${Math.round(detail.fileSize / 1024)} KB` : 'Cloudflare R2'}
                                        </Typography>
                                      </Box>
                                      <Stack direction="row" spacing={1}>
                                        <Button
                                          variant="contained"
                                          size="small"
                                          startIcon={<IconDownload size={15} />}
                                          onClick={() => handleOpenPdfFile(detail)}
                                          sx={{ textTransform: 'none', borderRadius: '6px', fontSize: '0.75rem' }}
                                        >
                                          Unduh
                                        </Button>
                                      </Stack>
                                    </Stack>
                                  )}

                                  {/* EXTERNAL REFERENCE LINK */}
                                  {isExternal && (
                                    <Stack direction="row" spacing={2} alignItems="center">
                                      <Avatar sx={{ width: 42, height: 42, bgcolor: 'grey.100', color: 'grey.700' }}>
                                        <IconExternalLink size={20} />
                                      </Avatar>
                                      <Box sx={{ flex: 1, minWidth: 0 }}>
                                        <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.900' }} noWrap>
                                          {detail.title}
                                        </Typography>
                                        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }} noWrap>
                                          {detail.externalUrl || 'Tautan web eksternal'}
                                        </Typography>
                                      </Box>
                                      <Button
                                        variant="outlined"
                                        size="small"
                                        onClick={() => window.open(detail.externalUrl, '_blank', 'noopener,noreferrer')}
                                        sx={{ textTransform: 'none', borderRadius: '6px', fontSize: '0.75rem' }}
                                      >
                                        Buka
                                      </Button>
                                    </Stack>
                                  )}
                                </Paper>
                              </Grid>
                            );
                          })}
                        </Grid>
                      ) : (
                        <Typography variant="body2" sx={{ color: 'text.secondary', fontStyle: 'italic' }}>
                          Tidak ada berkas spesifik di dalam materi ini.
                        </Typography>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </Stack>
            )}
          </Paper>

          {/* ─── Section 3: Rekapitulasi & Daftar Presensi Riil Siswa (Read-Only) ─── */}
          <Paper
            elevation={0}
            sx={{
              borderRadius: `${borderRadius}px`,
              border: `1px solid ${theme.palette.grey[200]}`,
              overflow: 'hidden',
              bgcolor: 'background.paper'
            }}
          >
            {/* Header & KPI Summary */}
            <Box sx={{ p: { xs: 2.5, sm: 3 }, borderBottom: `1px solid ${theme.palette.grey[200]}` }}>
              <Stack
                direction={{ xs: 'column', md: 'row' }}
                justifyContent="space-between"
                alignItems={{ xs: 'flex-start', md: 'center' }}
                spacing={2}
                sx={{ mb: 2.5 }}
              >
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <Avatar sx={{ bgcolor: 'primary.lighter', color: 'primary.main', width: 38, height: 38 }}>
                    <IconUserCheck size={20} />
                  </Avatar>
                  <Box>
                    <Typography variant="h3" sx={{ fontWeight: 600, color: 'grey.900' }}>
                      Daftar Presensi Riil Siswa (Buku Kendali Sesi)
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      Rekapitulasi kehadiran peserta didik Kelas {sessionData?.course?.class?.name || '7-J'} yang tercatat langsung pada sesi ini
                    </Typography>
                  </Box>
                </Stack>

                <Chip
                  label="Status: Read-Only Audit"
                  size="small"
                  variant="outlined"
                  sx={{ fontWeight: 600, fontSize: '0.75rem', borderColor: theme.palette.grey[300] }}
                />
              </Stack>

              {/* 4 Attendance Metric Badges */}
              <Grid container spacing={1.5}>
                <Grid item xs={6} sm={3}>
                  <Box sx={{ p: 1.5, textAlign: 'center', bgcolor: '#e8f5e9', borderRadius: '8px', border: '1px solid #c8e6c9' }}>
                    <Typography variant="caption" sx={{ color: '#2e7d32', fontWeight: 600, display: 'block' }}>
                      HADIR (H)
                    </Typography>
                    <Typography variant="h3" sx={{ color: '#1b5e20', fontWeight: 700, mt: 0.5 }}>
                      {hadirCount} <Typography component="span" variant="caption" sx={{ color: '#2e7d32' }}>({presencePercentage}%)</Typography>
                    </Typography>
                  </Box>
                </Grid>

                <Grid item xs={6} sm={3}>
                  <Box sx={{ p: 1.5, textAlign: 'center', bgcolor: '#e3f2fd', borderRadius: '8px', border: '1px solid #bbdefb' }}>
                    <Typography variant="caption" sx={{ color: '#1565c0', fontWeight: 600, display: 'block' }}>
                      IZIN (I)
                    </Typography>
                    <Typography variant="h3" sx={{ color: '#0d47a1', fontWeight: 700, mt: 0.5 }}>
                      {izinCount}
                    </Typography>
                  </Box>
                </Grid>

                <Grid item xs={6} sm={3}>
                  <Box sx={{ p: 1.5, textAlign: 'center', bgcolor: '#fff8e1', borderRadius: '8px', border: '1px solid #ffe082' }}>
                    <Typography variant="caption" sx={{ color: '#b78103', fontWeight: 600, display: 'block' }}>
                      SAKIT (S)
                    </Typography>
                    <Typography variant="h3" sx={{ color: '#e65100', fontWeight: 700, mt: 0.5 }}>
                      {sakitCount}
                    </Typography>
                  </Box>
                </Grid>

                <Grid item xs={6} sm={3}>
                  <Box sx={{ p: 1.5, textAlign: 'center', bgcolor: '#ffebee', borderRadius: '8px', border: '1px solid #ffcdd2' }}>
                    <Typography variant="caption" sx={{ color: '#c62828', fontWeight: 600, display: 'block' }}>
                      ALPA (A)
                    </Typography>
                    <Typography variant="h3" sx={{ color: '#b71c1c', fontWeight: 700, mt: 0.5 }}>
                      {alpaCount}
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </Box>

            {/* Filter Tabs & Search Bar */}
            <Box sx={{ p: 2, borderBottom: `1px solid ${theme.palette.grey[200]}`, bgcolor: 'grey.50' }}>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
                justifyContent="space-between"
                alignItems={{ xs: 'stretch', sm: 'center' }}
              >
                {/* Status Chips Filter */}
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  {[
                    { label: `Semua (${totalStudents})`, value: 'ALL' },
                    { label: `Hadir (${hadirCount})`, value: 'PRESENT' },
                    { label: `Izin (${izinCount})`, value: 'EXCUSED' },
                    { label: `Sakit (${sakitCount})`, value: 'SICK' },
                    { label: `Alpa (${alpaCount})`, value: 'ABSENT' }
                  ].map((filterTab) => (
                    <Chip
                      key={filterTab.value}
                      label={filterTab.label}
                      onClick={() => {
                        setStatusFilter(filterTab.value);
                        setPage(0);
                      }}
                      variant={statusFilter === filterTab.value ? 'filled' : 'outlined'}
                      color={statusFilter === filterTab.value ? 'primary' : 'default'}
                      size="small"
                      sx={{ fontWeight: 600, fontSize: '0.75rem', cursor: 'pointer' }}
                    />
                  ))}
                </Stack>

                {/* Search Field */}
                <TextField
                  size="small"
                  placeholder="Cari nama atau NIS..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(0);
                  }}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <IconSearch size={16} color={theme.palette.text.secondary} />
                        </InputAdornment>
                      )
                    }
                  }}
                  sx={{ width: { xs: '100%', sm: 240 } }}
                />
              </Stack>
            </Box>

            {/* Attendance Table */}
            <TableContainer>
              <Table sx={{ minWidth: 650 }}>
                <TableHead sx={{ bgcolor: 'grey.50' }}>
                  <TableRow
                    sx={{
                      '& th': {
                        borderBottom: `1px solid ${theme.palette.grey[300]}`,
                        py: 1.5,
                        fontWeight: 600,
                        color: 'grey.700',
                        fontSize: '0.8125rem'
                      },
                      '& th:not(:last-of-type)': {
                        borderRight: `1px solid ${theme.palette.grey[200]}`
                      }
                    }}
                  >
                    <TableCell align="center" sx={{ width: '6%' }}>No</TableCell>
                    <TableCell sx={{ width: '12%' }}>NIS</TableCell>
                    <TableCell sx={{ width: '32%' }}>Nama Siswa</TableCell>
                    <TableCell align="center" sx={{ width: '15%' }}>Status Presensi</TableCell>
                    <TableCell sx={{ width: '15%' }}>Waktu Catat</TableCell>
                    <TableCell sx={{ width: '20%' }}>Keterangan / Catatan</TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {paginatedAttendances.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} sx={{ py: 5, textAlign: 'center' }}>
                        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                          Tidak ada siswa yang sesuai dengan kriteria pencarian / filter.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedAttendances.map((studentItem, index) => {
                      const rowNum = page * rowsPerPage + index + 1;
                      const s = (studentItem.status || '').toUpperCase();
                      const isHadir = s === 'PRESENT' || s === 'HADIR' || s === 'LATE';
                      const isIzin = s === 'EXCUSED' || s === 'IZIN';
                      const isSakit = s === 'SICK' || s === 'SAKIT';
                      const isAlpa = s === 'ABSENT' || s === 'ALPA';

                      return (
                        <TableRow
                          key={studentItem.id || studentItem.studentId || index}
                          hover
                          sx={{
                            '& td, & th': {
                              borderBottom: `1px solid ${theme.palette.grey[200]}`,
                              py: 1.25
                            },
                            '& td:not(:last-of-type), & th:not(:last-of-type)': {
                              borderRight: `1px solid ${theme.palette.grey[200]}`
                            },
                            '&:last-child td, &:last-child th': {
                              borderBottom: 0
                            }
                          }}
                        >
                          {/* Row Number */}
                          <TableCell align="center">
                            <Typography variant="body2" sx={{ color: 'grey.600', fontWeight: 500, fontSize: '0.8125rem' }}>
                              {rowNum}
                            </Typography>
                          </TableCell>

                          {/* NIS */}
                          <TableCell>
                            <Typography variant="body2" sx={{ fontWeight: 600, color: 'grey.800', fontSize: '0.8125rem' }}>
                              {studentItem.idNumber || '-'}
                            </Typography>
                          </TableCell>

                          {/* Nama Siswa */}
                          <TableCell>
                            <Stack direction="row" spacing={1.5} alignItems="center">
                              <Avatar
                                src={studentItem.avatarUrl}
                                sx={{
                                  width: 32,
                                  height: 32,
                                  bgcolor: isHadir
                                    ? 'success.lighter'
                                    : isIzin
                                    ? 'primary.lighter'
                                    : isSakit
                                    ? 'warning.lighter'
                                    : 'error.lighter',
                                  color: isHadir
                                    ? 'success.dark'
                                    : isIzin
                                    ? 'primary.dark'
                                    : isSakit
                                    ? 'warning.dark'
                                    : 'error.dark',
                                  fontSize: '0.75rem',
                                  fontWeight: 700
                                }}
                              >
                                {studentItem.studentName ? studentItem.studentName.charAt(0).toUpperCase() : 'S'}
                              </Avatar>
                              <Box>
                                <Typography variant="body2" sx={{ fontWeight: 600, color: 'grey.900' }}>
                                  {studentItem.studentName}
                                </Typography>
                              </Box>
                            </Stack>
                          </TableCell>

                          {/* Status Presensi */}
                          <TableCell align="center">
                            <Chip
                              label={
                                isHadir
                                  ? 'Hadir'
                                  : isIzin
                                  ? 'Izin'
                                  : isSakit
                                  ? 'Sakit'
                                  : isAlpa
                                  ? 'Alpa'
                                  : 'Belum Dicatat'
                              }
                              size="small"
                              sx={{
                                height: 24,
                                fontSize: '0.75rem',
                                fontWeight: 700,
                                bgcolor: isHadir
                                  ? '#e8f5e9'
                                  : isIzin
                                  ? '#e3f2fd'
                                  : isSakit
                                  ? '#fff8e1'
                                  : '#ffebee',
                                color: isHadir
                                  ? '#2e7d32'
                                  : isIzin
                                  ? '#1565c0'
                                  : isSakit
                                  ? '#b78103'
                                  : '#c62828',
                                border: `1px solid ${
                                  isHadir
                                    ? '#a5d6a7'
                                    : isIzin
                                    ? '#90caf9'
                                    : isSakit
                                    ? '#ffe082'
                                    : '#ef9a9a'
                                }`
                              }}
                            />
                          </TableCell>

                          {/* Waktu Presensi */}
                          <TableCell>
                            <Typography variant="body2" sx={{ color: 'grey.700', fontSize: '0.8125rem' }}>
                              {studentItem.markedAt
                                ? new Date(studentItem.markedAt).toLocaleTimeString('id-ID', {
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  }) + ' WITA'
                                : '-'}
                            </Typography>
                          </TableCell>

                          {/* Keterangan / Notes */}
                          <TableCell>
                            {studentItem.notes ? (
                              <Typography variant="body2" sx={{ color: 'grey.900', fontWeight: 500, fontSize: '0.8125rem' }}>
                                {studentItem.notes}
                              </Typography>
                            ) : (
                              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                                -
                              </Typography>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Pagination */}
            <TablePagination
              rowsPerPageOptions={[10, 25, 50]}
              component="div"
              count={filteredAttendances.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={(e, newPage) => setPage(newPage)}
              onRowsPerPageChange={(e) => {
                setRowsPerPage(parseInt(e.target.value, 10));
                setPage(0);
              }}
              labelRowsPerPage="Baris per halaman:"
              labelDisplayedRows={({ from, to, count }) => `${from}-${to} dari ${count}`}
            />
          </Paper>
        </Stack>
      )}
    </Box>
  );
}

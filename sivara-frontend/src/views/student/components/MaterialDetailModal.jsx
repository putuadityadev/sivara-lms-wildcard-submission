import PropTypes from 'prop-types';
import { forwardRef, useState, useEffect } from 'react';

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
import Slide from '@mui/material/Slide';

// assets
import {
  IconX,
  IconDownload,
  IconEye,
  IconCheck,
  IconPlayerPlay,
  IconPresentation,
  IconFileText,
  IconExternalLink,
  IconBrandYoutube,
  IconClockPlay
} from '@tabler/icons-react';

import { downloadMaterialFile } from 'api/materials';

const Transition = forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

function extractYouTubeId(url, explicitId) {
  if (explicitId) return explicitId;
  if (!url) return null;
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
  return match ? match[1] : null;
}

// ==============================|| SIVARA STUDENT MOBILE — MATERIAL DETAIL MODAL ||============================== //

export default function MaterialDetailModal({ open, onClose, material, onToggleCompleted, onProgressUpdate }) {
  const [activeVideoId, setActiveVideoId] = useState(null);

  // Extract primary video ID if available
  useEffect(() => {
    if (!material) {
      setActiveVideoId(null);
      return;
    }
    const ytDetail = material.materialDetails?.find(
      (d) => d.content_type === 'youtube' || d.youtube_video_id || d.youtube_url
    );
    const initialVidId = extractYouTubeId(ytDetail?.youtube_url || material.downloadUrl, ytDetail?.youtube_video_id);
    setActiveVideoId(initialVidId);
  }, [material]);

  if (!material) return null;

  const isPdf = material.type === 'pdf';
  const isVideo = material.type === 'video' || Boolean(activeVideoId);

  const isCompleted = material.learningStatus === 'COMPLETED' || material.isCompleted;
  const isInProgress = material.learningStatus === 'IN_PROGRESS';

  const handleStartPlayback = (vidId) => {
    const targetId = vidId || activeVideoId;
    if (targetId) {
      setActiveVideoId(targetId);
      if (!isCompleted && onProgressUpdate) {
        onProgressUpdate(material.id, 'IN_PROGRESS');
      }
    } else if (material.downloadUrl && material.downloadUrl !== '#') {
      window.open(material.downloadUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const handleDownloadMainFile = async () => {
    try {
      await downloadMaterialFile(material);
    } catch (err) {
      console.warn('Direct authenticated download fallback:', err);
      if (material.downloadUrl && material.downloadUrl !== '#') {
        window.open(material.downloadUrl, '_blank', 'noopener,noreferrer');
      }
    }
  };

  const handleOpenDetailItem = async (detail) => {
    const vidId = extractYouTubeId(detail.youtube_url, detail.youtube_video_id);
    if (vidId) {
      // In-play directly inside modal player
      setActiveVideoId(vidId);
      if (!isCompleted && onProgressUpdate) {
        onProgressUpdate(material.id, 'IN_PROGRESS');
      }
      return;
    }

    if (detail.content_type === 'external_link' || detail.external_url) {
      window.open(detail.external_url, '_blank', 'noopener,noreferrer');
      return;
    }

    if (detail.file_path || detail.file_url) {
      try {
        await downloadMaterialFile({
          ...material,
          detailId: detail.id,
          fileUrl: detail.file_url || detail.file_path,
          title: detail.title
        });
      } catch {
        window.open(detail.file_url || detail.file_path, '_blank', 'noopener,noreferrer');
      }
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
      {/* 1. Header Bar with Drag Handle */}
      <Box sx={{ p: 2, pb: 1.5, borderBottom: '1px solid', borderColor: 'grey.200', bgcolor: 'grey.50' }}>
        <Box
          sx={{
            width: 38,
            height: 4,
            borderRadius: 2,
            bgcolor: 'grey.300',
            mx: 'auto',
            mb: 1.5
          }}
        />

        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Stack direction="row" spacing={1} alignItems="center">
            <Chip
              label={material.shortCode || 'KBM'}
              size="small"
              sx={{
                fontWeight: 700,
                fontSize: '0.68rem',
                bgcolor: 'primary.light',
                color: 'primary.main',
                borderRadius: '6px'
              }}
            />
            <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 500 }}>
              {material.session?.split('•')[0] || 'Modul Pembelajaran'}
            </Typography>
          </Stack>

          <IconButton onClick={onClose} size="small" sx={{ color: 'grey.500', bgcolor: 'background.paper' }}>
            <IconX size="18px" />
          </IconButton>
        </Stack>
      </Box>

      {/* 2. Scrollable Body */}
      <Box
        sx={{
          p: 2.25,
          maxHeight: 'calc(90vh - 75px)',
          overflowY: 'auto',
          WebkitOverflowScrolling: 'touch'
        }}
      >
        <Stack spacing={2.25}>
          {/* Title, Subject & Status Pill */}
          <Box>
            <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 0.5 }}>
              <Typography variant="h3" sx={{ fontWeight: 700, fontSize: '1.08rem', color: 'grey.900', lineHeight: 1.35, flex: 1, pr: 1 }}>
                {material.title}
              </Typography>

              {/* Real-time Learning Status Badge */}
              {isCompleted ? (
                <Chip
                  icon={<IconCheck size="12px" color="#2e7d32" />}
                  label="Selesai Dipelajari"
                  size="small"
                  sx={{
                    bgcolor: 'success.light',
                    color: 'success.dark',
                    fontWeight: 600,
                    fontSize: '0.68rem',
                    borderRadius: '6px',
                    flexShrink: 0
                  }}
                />
              ) : isInProgress ? (
                <Chip
                  icon={<IconClockPlay size="12px" color="#e65100" />}
                  label="Sedang Ditonton"
                  size="small"
                  sx={{
                    bgcolor: '#fff3e0',
                    color: '#e65100',
                    fontWeight: 600,
                    fontSize: '0.68rem',
                    borderRadius: '6px',
                    flexShrink: 0
                  }}
                />
              ) : (
                <Chip
                  label="Belum Ditonton"
                  size="small"
                  sx={{
                    bgcolor: 'grey.100',
                    color: 'grey.600',
                    fontWeight: 500,
                    fontSize: '0.68rem',
                    borderRadius: '6px',
                    flexShrink: 0
                  }}
                />
              )}
            </Stack>

            <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 500, fontSize: '0.75rem' }}>
              {material.subject} • {material.session}
            </Typography>
          </Box>

          {/* Teacher Card Strip */}
          <Card
            elevation={0}
            sx={{
              p: 1.25,
              borderRadius: '12px',
              bgcolor: 'grey.50',
              border: '1px solid',
              borderColor: 'grey.200'
            }}
          >
            <Stack direction="row" spacing={1.25} alignItems="center">
              <Avatar
                sx={{
                  bgcolor: 'primary.light',
                  color: 'primary.main',
                  width: 32,
                  height: 32,
                  fontSize: '0.8rem',
                  fontWeight: 700
                }}
              >
                {material.teacherAvatar || 'G'}
              </Avatar>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 500, display: 'block', fontSize: '0.68rem' }}>
                  Guru Pengampu
                </Typography>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.900', fontSize: '0.82rem' }}>
                  {material.teacher}
                </Typography>
              </Box>
            </Stack>
          </Card>

          {/* 3. In-App Media Showcase: Embedded YouTube Player or Document Card */}
          {isVideo && activeVideoId ? (
            <Box>
              <Box
                sx={{
                  width: '100%',
                  borderRadius: '16px',
                  overflow: 'hidden',
                  bgcolor: '#000000',
                  position: 'relative',
                  paddingTop: '56.25%', // 16:9 Aspect Ratio
                  boxShadow: '0 6px 24px rgba(0, 0, 0, 0.22)',
                  border: '1px solid',
                  borderColor: 'grey.300'
                }}
              >
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${activeVideoId}?autoplay=1&rel=0&modestbranding=1`}
                  title={material.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    border: 0
                  }}
                />
              </Box>
              <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', mt: 0.75, textAlign: 'center', fontSize: '0.72rem' }}>
                Video diputar langsung di dalam aplikasi Sivara. Tonton hingga selesai untuk menyelesaikan materi.
              </Typography>
            </Box>
          ) : isVideo ? (
            <Card
              elevation={0}
              onClick={() => handleStartPlayback()}
              sx={{
                borderRadius: '16px',
                border: '1px solid',
                borderColor: 'grey.200',
                overflow: 'hidden',
                bgcolor: '#1a1a2e',
                color: '#ffffff',
                textAlign: 'center',
                p: 3,
                position: 'relative',
                cursor: 'pointer',
                transition: 'transform 0.16s ease',
                '&:hover': { transform: 'scale(1.01)' }
              }}
            >
              <Box
                sx={{
                  width: 56,
                  height: 56,
                  borderRadius: '50%',
                  bgcolor: 'rgba(255, 255, 255, 0.2)',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mx: 'auto',
                  mb: 1.5,
                  backdropFilter: 'blur(6px)'
                }}
              >
                <IconPlayerPlay size="28px" />
              </Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#ffffff', fontSize: '0.88rem', mb: 0.5 }}>
                Putar Video Pembelajaran
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.72rem', display: 'block', mb: 1.5 }}>
                {material.fileSize || 'Video Ajar Interaktif'} • Resolusi HD 1080p
              </Typography>
              <Button
                variant="contained"
                size="small"
                startIcon={<IconPlayerPlay size="15px" />}
                onClick={() => handleStartPlayback()}
                sx={{
                  borderRadius: '10px',
                  textTransform: 'none',
                  fontWeight: 600,
                  fontSize: '0.76rem',
                  bgcolor: 'primary.main',
                  '&:hover': { bgcolor: 'primary.dark' }
                }}
              >
                Tonton Video Sekarang
              </Button>
            </Card>
          ) : (
            <Card
              elevation={0}
              sx={{
                p: 1.75,
                borderRadius: '14px',
                border: '1px solid',
                borderColor: 'grey.200',
                bgcolor: 'grey.50'
              }}
            >
              <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1.5 }}>
                <Box
                  sx={{
                    width: 44,
                    height: 44,
                    borderRadius: '12px',
                    bgcolor: isPdf ? '#ffebee' : '#fff3e0',
                    color: isPdf ? '#d32f2f' : '#e65100',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  {isPdf ? <IconFileText size="24px" /> : <IconPresentation size="24px" />}
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography
                    variant="subtitle2"
                    sx={{
                      fontWeight: 600,
                      fontSize: '0.84rem',
                      color: 'grey.900',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {material.fileName || material.title}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'grey.500', fontSize: '0.72rem' }}>
                    {material.fileSize || 'Berkas Modul'} • {material.pages || 'Materi Pokok'} • {material.typeLabel}
                  </Typography>
                </Box>
              </Stack>

              <Stack direction="row" spacing={1}>
                <Button
                  fullWidth
                  variant="outlined"
                  size="small"
                  startIcon={<IconEye size="15px" />}
                  onClick={() => {
                    if (material.downloadUrl && material.downloadUrl !== '#') {
                      window.open(material.downloadUrl, '_blank', 'noopener,noreferrer');
                    }
                  }}
                  sx={{
                    borderRadius: '10px',
                    textTransform: 'none',
                    fontWeight: 600,
                    fontSize: '0.76rem',
                    py: 0.7,
                    borderColor: 'grey.300',
                    color: 'grey.800',
                    bgcolor: 'background.paper'
                  }}
                >
                  Baca Online
                </Button>
                <Button
                  fullWidth
                  variant="contained"
                  size="small"
                  startIcon={<IconDownload size="15px" />}
                  onClick={handleDownloadMainFile}
                  sx={{
                    borderRadius: '10px',
                    textTransform: 'none',
                    fontWeight: 600,
                    fontSize: '0.76rem',
                    py: 0.7,
                    bgcolor: 'primary.main',
                    '&:hover': { bgcolor: 'primary.dark' }
                  }}
                >
                  Unduh Berkas
                </Button>
              </Stack>
            </Card>
          )}

          {/* Ringkasan & Capaian Pembelajaran */}
          <Box>
            <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.900', fontSize: '0.86rem', mb: 0.75 }}>
              Ringkasan Materi & Capaian Pembelajaran
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: 'grey.700',
                fontSize: '0.82rem',
                lineHeight: 1.6
              }}
            >
              {material.description || 'Pelajari seluruh materi ajar berikut dengan seksama sesuai arahan guru mata pelajaran.'}
            </Typography>
          </Box>

          {/* Daftar Sub-media & Konten Belajar */}
          {material.materialDetails && material.materialDetails.length > 0 && (
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.900', fontSize: '0.86rem', mb: 1 }}>
                Media Pembelajaran ({material.materialDetails.length})
              </Typography>
              <Stack spacing={1}>
                {material.materialDetails.map((detail, idx) => {
                  const vidId = extractYouTubeId(detail.youtube_url, detail.youtube_video_id);
                  const isYt = Boolean(vidId);
                  const isLink = detail.content_type === 'external_link' || detail.external_url;
                  const isCurrentlyPlaying = isYt && activeVideoId === vidId;

                  return (
                    <Card
                      key={detail.id || idx}
                      elevation={0}
                      sx={{
                        p: 1.25,
                        borderRadius: '12px',
                        border: '1px solid',
                        borderColor: isCurrentlyPlaying ? 'primary.main' : 'grey.200',
                        bgcolor: isCurrentlyPlaying ? 'primary.light' : 'grey.50',
                        transition: 'all 0.15s ease',
                        '&:hover': { borderColor: 'primary.main', bgcolor: 'background.paper' }
                      }}
                    >
                      <Stack direction="row" spacing={1.25} alignItems="flex-start">
                        <Box
                          sx={{
                            width: 34,
                            height: 34,
                            borderRadius: '8px',
                            bgcolor: isYt ? '#fee2e2' : isLink ? '#e0f2fe' : '#ede7f6',
                            color: isYt ? '#dc2626' : isLink ? '#0284c7' : '#673ab7',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                            mt: 0.25
                          }}
                        >
                          {isYt ? (
                            <IconBrandYoutube size="18px" />
                          ) : isLink ? (
                            <IconExternalLink size="18px" />
                          ) : (
                            <IconFileText size="18px" />
                          )}
                        </Box>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 600, fontSize: '0.8rem', color: 'grey.900', mb: 0.25 }}>
                            {detail.title}
                          </Typography>
                          {detail.description && (
                            <Typography
                              variant="caption"
                              sx={{
                                color: 'grey.600',
                                fontSize: '0.72rem',
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                                mb: 0.75,
                                lineHeight: 1.4
                              }}
                            >
                              {detail.description}
                            </Typography>
                          )}
                          <Button
                            variant={isCurrentlyPlaying ? 'contained' : 'outlined'}
                            size="small"
                            onClick={() => handleOpenDetailItem(detail)}
                            startIcon={isYt ? <IconPlayerPlay size="13px" /> : isLink ? <IconExternalLink size="13px" /> : <IconDownload size="13px" />}
                            sx={{
                              borderRadius: '7px',
                              textTransform: 'none',
                              fontSize: '0.7rem',
                              fontWeight: 600,
                              py: 0.25,
                              px: 1,
                              borderColor: 'grey.300',
                              bgcolor: isCurrentlyPlaying ? 'primary.main' : 'background.paper',
                              color: isCurrentlyPlaying ? '#ffffff' : 'grey.800'
                            }}
                          >
                            {isYt
                              ? isCurrentlyPlaying
                                ? 'Sedang Diputar'
                                : 'Tonton Video'
                              : isLink
                              ? 'Buka Modul Kemdikbud'
                              : 'Unduh Dokumen'}
                          </Button>
                        </Box>
                      </Stack>
                    </Card>
                  );
                })}
              </Stack>
            </Box>
          )}

          {/* Action: Mark as Completed Toggle */}
          <Box sx={{ pt: 1 }}>
            <Button
              fullWidth
              variant={isCompleted ? 'outlined' : 'contained'}
              color={isCompleted ? 'success' : 'primary'}
              startIcon={<IconCheck size="18px" />}
              onClick={() => onToggleCompleted && onToggleCompleted(material.id)}
              sx={{
                borderRadius: '12px',
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '0.86rem',
                py: 1.1,
                boxShadow: isCompleted ? 'none' : '0 4px 14px rgba(103, 58, 183, 0.22)'
              }}
            >
              {isCompleted ? 'Batalkan Status Selesai' : 'Tandai Telah Selesai Dipelajari'}
            </Button>
          </Box>
        </Stack>
      </Box>
    </Dialog>
  );
}

MaterialDetailModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  material: PropTypes.object,
  onToggleCompleted: PropTypes.func,
  onProgressUpdate: PropTypes.func
};

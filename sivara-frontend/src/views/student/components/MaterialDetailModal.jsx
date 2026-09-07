import PropTypes from 'prop-types';
import { forwardRef } from 'react';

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
import Divider from '@mui/material/Divider';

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
  IconBookmark
} from '@tabler/icons-react';

const Transition = forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

// ==============================|| SIVARA STUDENT MOBILE — MATERIAL DETAIL BOTTOM SHEET ||============================== //

export default function MaterialDetailModal({ open, onClose, material, onToggleCompleted }) {
  if (!material) return null;

  const isPdf = material.type === 'pdf';
  const isVideo = material.type === 'video';
  const isSlides = material.type === 'slides';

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
      {/* 1. Header Bar with iOS Drag Handle */}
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
              label={material.shortCode}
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
              {material.session?.split('•')[0] || 'Modul Belajar'}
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
          {/* Title & Subject */}
          <Box>
            <Typography variant="h3" sx={{ fontWeight: 700, fontSize: '1.08rem', color: 'grey.900', lineHeight: 1.35, mb: 0.5 }}>
              {material.title}
            </Typography>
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

              {material.isCompleted && (
                <Chip
                  icon={<IconCheck size="12px" color="#2e7d32" />}
                  label="Telah Dipelajari"
                  size="small"
                  sx={{
                    bgcolor: 'success.light',
                    color: 'success.dark',
                    fontWeight: 600,
                    fontSize: '0.68rem',
                    height: '24px',
                    borderRadius: '6px'
                  }}
                />
              )}
            </Stack>
          </Card>

          {/* Resource Feature Showcase (Video Player or Download Card) */}
          {isVideo ? (
            <Card
              elevation={0}
              sx={{
                borderRadius: '16px',
                border: '1px solid',
                borderColor: 'grey.200',
                overflow: 'hidden',
                bgcolor: '#1a1a2e',
                color: '#ffffff',
                textAlign: 'center',
                p: 3,
                position: 'relative'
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
                  cursor: 'pointer',
                  backdropFilter: 'blur(6px)',
                  transition: 'transform 0.16s ease',
                  '&:hover': { transform: 'scale(1.08)', bgcolor: 'rgba(255, 255, 255, 0.3)' }
                }}
                onClick={() => alert(`Memutar video ajar: ${material.title}`)}
              >
                <IconPlayerPlay size="28px" />
              </Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#ffffff', fontSize: '0.88rem', mb: 0.5 }}>
                Putar Video Pembelajaran
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.72rem' }}>
                Durasi: {material.fileSize} • Resolusi HD 1080p
              </Typography>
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
                    {material.fileName}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'grey.500', fontSize: '0.72rem' }}>
                    {material.fileSize} • {material.pages} • {material.typeLabel}
                  </Typography>
                </Box>
              </Stack>

              <Stack direction="row" spacing={1}>
                <Button
                  fullWidth
                  variant="outlined"
                  size="small"
                  startIcon={<IconEye size="15px" />}
                  onClick={() => alert(`Membuka preview dokumen: ${material.fileName}`)}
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
                  onClick={() => alert(`Mengunduh berkas materi: ${material.fileName}`)}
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

          {/* Ringkasan & Petunjuk Guru */}
          <Box>
            <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.900', fontSize: '0.86rem', mb: 0.75 }}>
              Ringkasan Materi
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: 'grey.700',
                fontSize: '0.82rem',
                lineHeight: 1.6
              }}
            >
              {material.description}
            </Typography>
          </Box>

          {/* Poin-Poin Pembahasan */}
          {material.keyPoints && material.keyPoints.length > 0 && (
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.900', fontSize: '0.86rem', mb: 1 }}>
                Fokus Kompetensi & Pokok Bahasan
              </Typography>
              <Stack spacing={0.75}>
                {material.keyPoints.map((point, idx) => (
                  <Stack
                    key={idx}
                    direction="row"
                    spacing={1}
                    alignItems="flex-start"
                    sx={{
                      p: 1,
                      borderRadius: '10px',
                      bgcolor: 'grey.50',
                      border: '1px solid',
                      borderColor: 'grey.100'
                    }}
                  >
                    <Box
                      sx={{
                        width: 18,
                        height: 18,
                        borderRadius: '50%',
                        bgcolor: 'primary.light',
                        color: 'primary.main',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        mt: 0.15,
                        fontSize: '0.65rem',
                        fontWeight: 700
                      }}
                    >
                      {idx + 1}
                    </Box>
                    <Typography variant="body2" sx={{ color: 'grey.800', fontSize: '0.8rem', lineHeight: 1.4 }}>
                      {point}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </Box>
          )}

          {/* Action: Mark as Completed Toggle */}
          <Box sx={{ pt: 1 }}>
            <Button
              fullWidth
              variant={material.isCompleted ? 'outlined' : 'contained'}
              color={material.isCompleted ? 'success' : 'primary'}
              startIcon={<IconCheck size="18px" />}
              onClick={() => onToggleCompleted && onToggleCompleted(material.id)}
              sx={{
                borderRadius: '12px',
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '0.86rem',
                py: 1.1,
                boxShadow: material.isCompleted ? 'none' : '0 4px 14px rgba(103, 58, 183, 0.22)'
              }}
            >
              {material.isCompleted ? 'Batalkan Status Selesai' : 'Tandai Telah Dipelajari'}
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
  onToggleCompleted: PropTypes.func
};

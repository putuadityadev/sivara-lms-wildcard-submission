// ==============================|| MATERIAL SESSION CARD COMPONENT ||============================== //

import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Divider from '@mui/material/Divider';

// assets & icons
import {
  IconFileText,
  IconMovie,
  IconPresentation,
  IconLink,
  IconFileDescription,
  IconPlus,
  IconEye,
  IconEdit,
  IconTrash,
  IconCalendarEvent,
  IconDownload,
  IconAlertCircle,
  IconCheck,
  IconClock
} from '@tabler/icons-react';

import useConfig from 'hooks/useConfig';
import AnimateButton from 'ui-component/extended/AnimateButton';
import { isDateToday } from 'utils/courseScheduleUtils';

// Helper to determine icon and color based on material type
export const getMaterialTypeConfig = (type = '', theme) => {
  const t = type.toLowerCase();
  if (t.includes('pdf')) {
    return {
      icon: <IconFileText size="18px" />,
      bg: '#ffebee',
      color: '#d32f2f',
      label: 'PDF'
    };
  }
  if (t.includes('video') || t.includes('mp4') || t.includes('youtube')) {
    return {
      icon: <IconMovie size="18px" />,
      bg: theme.palette.primary.light || '#ede7f6',
      color: theme.palette.primary.main,
      label: 'Video'
    };
  }
  if (t.includes('slide') || t.includes('ppt') || t.includes('presentation')) {
    return {
      icon: <IconPresentation size="18px" />,
      bg: '#fff8e1',
      color: '#f57c00',
      label: 'Slide PPT'
    };
  }
  if (t.includes('link') || t.includes('url') || t.includes('web')) {
    return {
      icon: <IconLink size="18px" />,
      bg: '#e3f2fd',
      color: '#1976d2',
      label: 'Tautan'
    };
  }
  return {
    icon: <IconFileDescription size="18px" />,
    bg: '#e8f5e9',
    color: '#2e7d32',
    label: 'Dokumen'
  };
};

export default function MaterialSessionCard({
  session,
  onSetupMaterial,
  onEditMaterial,
  onDeleteMaterial,
  onPreviewMaterial
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  const hasMaterials = session.materials && session.materials.length > 0;

  // Session status chip
  const getSessionStatusBadge = () => {
    if (session.status === 'completed') {
      return (
        <Chip
          size="small"
          label="Selesai Diajarkan"
          sx={{
            bgcolor: 'grey.100',
            color: 'grey.700',
            fontWeight: 500,
            fontSize: '0.72rem',
            height: '22px'
          }}
        />
      );
    }
    if (session.status === 'active') {
      const isToday = isDateToday(session.date);
      return (
        <Chip
          size="small"
          label={isToday ? "Sesi Hari Ini" : "Sesi Berjalan"}
          sx={{
            bgcolor: isToday ? 'primary.light' : '#fff3e0',
            color: isToday ? 'primary.main' : '#e65100',
            fontWeight: 600,
            fontSize: '0.72rem',
            height: '22px'
          }}
        />
      );
    }
    return (
      <Chip
        size="small"
        label="Mendatang"
        sx={{
          bgcolor: 'grey.50',
          color: 'grey.500',
          fontWeight: 500,
          fontSize: '0.72rem',
          height: '22px'
        }}
      />
    );
  };

  return (
    <Card
      elevation={0}
      sx={{
        mb: 2.5,
        bgcolor: 'background.paper',
        borderRadius: `${borderRadius}px`,
        border: `1px solid ${hasMaterials ? theme.palette.grey[200] : theme.palette.orange?.light || '#ffe0b2'}`,
        boxShadow: hasMaterials ? 'none' : '0 2px 10px rgba(255,107,53,0.04)',
        overflow: 'hidden',
        transition: 'all 0.2s ease-in-out',
        '&:hover': {
          borderColor: hasMaterials ? 'grey.300' : 'orange.main',
          boxShadow: '0 4px 16px rgba(0,0,0,0.04)'
        }
      }}
    >
      {/* 1. Header Sesi */}
      <Box
        sx={{
          px: { xs: 2, sm: 2.5 },
          py: 1.75,
          bgcolor: hasMaterials ? 'grey.50' : '#fff8f5',
          borderBottom: `1px solid ${theme.palette.grey[200]}`,
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          gap: 1.5
        }}
      >
        {/* Left: Pertemuan # & Title */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, flexWrap: 'wrap' }}>
          <Chip
            label={`Pertemuan ${session.sessionNumber || session.number || 1}`}
            size="small"
            sx={{
              bgcolor: 'primary.main',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: '0.75rem',
              height: '24px'
            }}
          />

          <Typography
            variant="h4"
            sx={{
              fontWeight: 700,
              color: 'grey.900',
              fontSize: { xs: '0.92rem', sm: '1rem' }
            }}
          >
            {session.title}
          </Typography>

          {getSessionStatusBadge()}
        </Box>

        {/* Right: Date & Readiness Tag */}
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Typography
            variant="body2"
            sx={{
              color: 'text.secondary',
              fontSize: '0.8rem',
              display: 'flex',
              alignItems: 'center',
              gap: 0.5
            }}
          >
            <IconCalendarEvent size="15px" color={theme.palette.grey[500]} />
            {session.date}
          </Typography>

          {hasMaterials ? (
            <Chip
              icon={<IconCheck size="13px" />}
              label={`${session.materials.length} Materi Siap`}
              size="small"
              sx={{
                bgcolor: 'success.light',
                color: 'success.dark',
                fontWeight: 600,
                fontSize: '0.75rem',
                height: '22px'
              }}
            />
          ) : (
            <Chip
              icon={<IconAlertCircle size="13px" />}
              label="Belum Disiapkan"
              size="small"
              sx={{
                bgcolor: 'orange.light',
                color: 'orange.dark',
                fontWeight: 600,
                fontSize: '0.75rem',
                height: '22px'
              }}
            />
          )}
        </Stack>
      </Box>

      {/* 2. Body Materi: List atau CTA Setup */}
      <Box sx={{ p: { xs: 2, sm: 2.5 } }}>
        {hasMaterials ? (
          <Stack spacing={1.5}>
            {session.materials.map((mat, index) => {
              const typeConfig = getMaterialTypeConfig(mat.type, theme);

              return (
                <Box
                  key={mat.id || index}
                  sx={{
                    p: 1.75,
                    bgcolor: 'background.paper',
                    border: `1px solid ${theme.palette.grey[200]}`,
                    borderRadius: '8px',
                    display: 'flex',
                    flexDirection: { xs: 'column', sm: 'row' },
                    alignItems: { xs: 'flex-start', sm: 'center' },
                    justifyContent: 'space-between',
                    gap: 1.5,
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      bgcolor: 'grey.50',
                      borderColor: 'primary.light'
                    }
                  }}
                >
                  {/* Left: Icon & Material Details */}
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, minWidth: 0, flex: 1 }}>
                    <Box
                      sx={{
                        width: 38,
                        height: 38,
                        borderRadius: '8px',
                        bgcolor: typeConfig.bg,
                        color: typeConfig.color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        mt: 0.25
                      }}
                    >
                      {typeConfig.icon}
                    </Box>

                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 0.5 }}>
                        <Typography
                          variant="subtitle2"
                          sx={{
                            fontWeight: 700,
                            color: 'grey.900',
                            fontSize: '0.88rem',
                            lineHeight: 1.4
                          }}
                        >
                          {mat.title}
                        </Typography>

                        <Chip
                          label={typeConfig.label}
                          size="small"
                          sx={{
                            bgcolor: typeConfig.bg,
                            color: typeConfig.color,
                            fontWeight: 700,
                            fontSize: '0.7rem',
                            height: '18px',
                            px: 0.5
                          }}
                        />
                      </Box>

                      {mat.description && (
                        <Typography
                          variant="body2"
                          sx={{
                            color: 'text.secondary',
                            fontSize: '0.82rem',
                            lineHeight: 1.45,
                            mb: 0.75,
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden'
                          }}
                        >
                          {mat.description}
                        </Typography>
                      )}

                      {/* Metadata */}
                      <Stack direction="row" spacing={2} sx={{ color: 'grey.500', fontSize: '0.76rem', flexWrap: 'wrap' }}>
                        {mat.size && <span>Ukuran: {mat.size}</span>}
                        {mat.uploadedAt && <span>Diunggah: {mat.uploadedAt}</span>}
                        {mat.viewsCount !== undefined && <span>Dilihat: {mat.viewsCount}x</span>}
                      </Stack>
                    </Box>
                  </Box>

                  {/* Right: Actions */}
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ flexShrink: 0, alignSelf: { xs: 'flex-end', sm: 'center' } }}>
                    <Tooltip title="Pratinjau / Baca Materi">
                      <Button
                        variant="outlined"
                        size="small"
                        color="primary"
                        startIcon={<IconEye size="15px" />}
                        onClick={() => onPreviewMaterial(mat, session)}
                        sx={{
                          fontWeight: 600,
                          fontSize: '0.8rem',
                          px: 1.5,
                          py: 0.4
                        }}
                      >
                        Lihat
                      </Button>
                    </Tooltip>

                    <Tooltip title="Ubah Materi">
                      <IconButton
                        size="small"
                        color="inherit"
                        onClick={() => onEditMaterial(mat, session)}
                        sx={{
                          color: 'grey.600',
                          border: `1px solid ${theme.palette.grey[300]}`,
                          borderRadius: '6px',
                          p: 0.6,
                          '&:hover': { color: 'primary.main', bgcolor: 'primary.light', borderColor: 'primary.main' }
                        }}
                      >
                        <IconEdit size="16px" />
                      </IconButton>
                    </Tooltip>

                    <Tooltip title="Hapus Materi">
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => onDeleteMaterial(mat, session)}
                        sx={{
                          color: 'error.main',
                          border: `1px solid ${theme.palette.grey[300]}`,
                          borderRadius: '6px',
                          p: 0.6,
                          '&:hover': { bgcolor: 'error.light', borderColor: 'error.main' }
                        }}
                      >
                        <IconTrash size="16px" />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </Box>
              );
            })}

            {/* Quick Add Additional Material */}
            <Box sx={{ pt: 1, display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                variant="text"
                size="small"
                startIcon={<IconPlus size="16px" />}
                onClick={() => onSetupMaterial(session)}
                sx={{
                  color: 'primary.main',
                  fontWeight: 600,
                  fontSize: '0.82rem',
                  '&:hover': { bgcolor: 'primary.light' }
                }}
              >
                + Tambah Berkas / Tautan Tambahan
              </Button>
            </Box>
          </Stack>
        ) : (
          /* Case B: Empty State & Setup CTA (Flowchart Intent) */
          <Box
            sx={{
              p: { xs: 2.5, sm: 3 },
              textAlign: 'center',
              border: `1.5px dashed ${theme.palette.grey[300]}`,
              borderRadius: '8px',
              bgcolor: 'grey.50'
            }}
          >
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                bgcolor: 'orange.light',
                color: 'orange.dark',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mx: 'auto',
                mb: 1.5
              }}
            >
              <IconAlertCircle size="22px" />
            </Box>

            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'grey.900', mb: 0.5 }}>
              Materi Belum Disiapkan
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.84rem', maxWidth: 460, mx: 'auto', mb: 2 }}>
              Pertemuan ini belum memiliki modul ajar, slide presentasi, atau video materi untuk dipelajari siswa.
            </Typography>

            <AnimateButton>
              <Button
                variant="contained"
                color="primary"
                startIcon={<IconPlus size="18px" />}
                onClick={() => onSetupMaterial(session)}
                sx={{
                  px: 3,
                  py: 0.8,
                  fontWeight: 600,
                  fontSize: '0.85rem'
                }}
              >
                Setup Materi Pertemuan {session.sessionNumber || session.number || 1}
              </Button>
            </AnimateButton>
          </Box>
        )}
      </Box>
    </Card>
  );
}

MaterialSessionCard.propTypes = {
  session: PropTypes.object.isRequired,
  onSetupMaterial: PropTypes.func.isRequired,
  onEditMaterial: PropTypes.func.isRequired,
  onDeleteMaterial: PropTypes.func.isRequired,
  onPreviewMaterial: PropTypes.func.isRequired
};

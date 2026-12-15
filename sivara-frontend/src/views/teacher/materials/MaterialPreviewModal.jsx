// ==============================|| MATERIAL PREVIEW MODAL ||============================== //

import { useState } from 'react';
import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';

// assets & icons
import {
  IconDownload,
  IconExternalLink,
  IconFileText,
  IconMovie,
  IconPresentation,
  IconLink,
  IconCalendarEvent,
  IconEye,
  IconBook2
} from '@tabler/icons-react';

import Modal from 'ui-component/extended/Modal';
import { FormActions } from 'ui-component/extended/Form';
import useConfig from 'hooks/useConfig';
import { getMaterialTypeConfig } from './MaterialSessionCard';
import { downloadMaterialFile } from 'api/materials';

export default function MaterialPreviewModal({
  open,
  onClose,
  material,
  session,
  className
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();
  const [downloading, setDownloading] = useState(false);

  if (!material) return null;

  const rawType = (material.type || material.rawType || '').toLowerCase();
  const isVideo = rawType === 'youtube' || rawType === 'video' || Boolean(material.youtubeUrl);
  const isLink = rawType === 'external_link' || rawType === 'link';
  const targetUrl = material.youtubeUrl || material.externalUrl || material.fileUrl || material.url || '';

  const getYoutubeVideoId = (url) => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return match && match[2].length === 11 ? match[2] : null;
  };

  const ytId = isVideo ? getYoutubeVideoId(targetUrl) : null;
  const typeConfig = getMaterialTypeConfig(material.type, theme);

  const handleDownload = async () => {
    try {
      setDownloading(true);
      await downloadMaterialFile(material);
    } catch (err) {
      console.error('Download error:', err);
      alert('Gagal mengunduh berkas: ' + (err.message || 'File tidak tersedia'));
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={material.title}
      subtitle={`${className || 'Kelas'} • Pertemuan ${session?.sessionNumber || 1}: ${session?.title || 'Sesi Pembelajaran'}`}
      maxWidth="md"
      sx={{ borderRadius: `${borderRadius}px` }}
    >
      <Box sx={{ pt: 1, pb: 1 }}>
        <Stack spacing={2.5}>
          {/* Main Visual Preview Frame */}
          <Box
            sx={{
              minHeight: '280px',
              bgcolor: 'grey.900',
              borderRadius: '8px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              p: isVideo && ytId ? 0 : 3,
              color: '#ffffff',
              textAlign: 'center',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            {isVideo ? (
              ytId ? (
                <Box sx={{ width: '100%', height: '320px', overflow: 'hidden', borderRadius: '8px' }}>
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${ytId}`}
                    title={material.title}
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </Box>
              ) : (
                <Box>
                  <Box
                    sx={{
                      width: 64,
                      height: 64,
                      borderRadius: '50%',
                      bgcolor: 'primary.main',
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mx: 'auto',
                      mb: 2,
                      cursor: 'pointer',
                      boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
                      '&:hover': { transform: 'scale(1.08)' },
                      transition: 'all 0.2s ease'
                    }}
                    onClick={() => targetUrl && window.open(targetUrl, '_blank', 'noopener,noreferrer')}
                  >
                    <IconMovie size="32px" />
                  </Box>
                  <Typography variant="h4" sx={{ color: '#ffffff', fontWeight: 600, mb: 0.5 }}>
                    Video Pembelajaran YouTube
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'grey.400' }}>
                    {targetUrl || 'Video ajar terintegrasi Sivara'}
                  </Typography>
                </Box>
              )
            ) : isLink ? (
              <Box>
                <Box
                  sx={{
                    width: 64,
                    height: 64,
                    borderRadius: '50%',
                    bgcolor: 'info.main',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mx: 'auto',
                    mb: 2
                  }}
                >
                  <IconLink size="32px" />
                </Box>
                <Typography variant="h4" sx={{ color: '#ffffff', fontWeight: 600, mb: 0.5 }}>
                  Tautan Sumber Belajar Eksternal
                </Typography>
                <Typography variant="caption" sx={{ color: 'grey.400', display: 'block', mb: 2 }}>
                  {targetUrl}
                </Typography>
                <Button
                  variant="contained"
                  color="primary"
                  size="small"
                  endIcon={<IconExternalLink size="16px" />}
                  component="a"
                  href={targetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Buka Tautan Web
                </Button>
              </Box>
            ) : (
              <Box>
                <Box
                  sx={{
                    width: 64,
                    height: 64,
                    borderRadius: '50%',
                    bgcolor: typeConfig.color || '#d32f2f',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mx: 'auto',
                    mb: 2
                  }}
                >
                  {rawType.includes('ppt') || rawType.includes('slide') ? (
                    <IconPresentation size="32px" />
                  ) : (
                    <IconFileText size="32px" />
                  )}
                </Box>
                <Typography variant="h4" sx={{ color: '#ffffff', fontWeight: 600, mb: 0.5 }}>
                  Berkas Modul Pembelajaran ({material.size || 'Tersedia'})
                </Typography>
                <Typography variant="caption" sx={{ color: 'grey.400' }}>
                  Tersimpan dengan aman • Siap diunduh dan dipelajari siswa
                </Typography>
              </Box>
            )}
          </Box>

          {/* Description / Instructions */}
          {material.description && (
            <Box
              sx={{
                p: 2,
                bgcolor: 'grey.50',
                borderRadius: '8px',
                border: `1px solid ${theme.palette.grey[200]}`
              }}
            >
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
                Catatan / Petunjuk Ajar Guru:
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6, fontSize: '0.86rem' }}>
                {material.description}
              </Typography>
            </Box>
          )}

          {/* Metadata Grid */}
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ pt: 1, color: 'text.secondary', fontSize: '0.84rem' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <IconCalendarEvent size="16px" color={theme.palette.grey[500]} />
              <span>Diunggah: <strong>{material.uploadedAt || material.date || 'Tersedia'}</strong></span>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <IconBook2 size="16px" color={theme.palette.grey[500]} />
              <span>Ukuran: <strong>{material.size}</strong></span>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <IconEye size="16px" color={theme.palette.grey[500]} />
              <span>Akses Siswa: <strong>{material.viewsCount || material.views || 0} kali dilihat</strong></span>
            </Box>
          </Stack>
        </Stack>

        {/* Modal Footer */}
        <FormActions onCancel={onClose} cancelLabel="Tutup">
          <Button variant="outlined" color="inherit" onClick={onClose} sx={{ fontWeight: 600 }}>
            Tutup
          </Button>

          {isVideo ? (
            <Button
              variant="contained"
              color="primary"
              startIcon={<IconMovie size="16px" />}
              onClick={() => targetUrl && window.open(targetUrl, '_blank', 'noopener,noreferrer')}
              sx={{ fontWeight: 600, px: 2.5 }}
            >
              Tonton di YouTube
            </Button>
          ) : isLink ? (
            <Button
              variant="contained"
              color="primary"
              startIcon={<IconExternalLink size="16px" />}
              onClick={() => targetUrl && window.open(targetUrl, '_blank', 'noopener,noreferrer')}
              sx={{ fontWeight: 600, px: 2.5 }}
            >
              Kunjungi Tautan
            </Button>
          ) : (
            <Button
              variant="contained"
              color="primary"
              disabled={downloading}
              startIcon={<IconDownload size="16px" />}
              onClick={handleDownload}
              sx={{ fontWeight: 600, px: 2.5 }}
            >
              {downloading ? 'Mengunduh...' : `Unduh Berkas (${material.size || 'File'})`}
            </Button>
          )}
        </FormActions>
      </Box>
    </Modal>
  );
}

MaterialPreviewModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  material: PropTypes.object,
  session: PropTypes.object,
  className: PropTypes.string
};

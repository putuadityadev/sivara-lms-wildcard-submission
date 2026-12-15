// ==============================|| QUESTION IMAGE UPLOAD COMPONENT ||============================== //
// Clean, user-friendly image upload for teacher exams (Pilih Berkas & Tempel Screenshot)

import { useState, useRef, useCallback } from 'react';
import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';

// assets & icons
import {
  IconPhoto,
  IconTrash,
  IconUpload,
  IconExternalLink,
  IconClipboardCheck
} from '@tabler/icons-react';

import httpClient from 'api/httpClient';

export default function QuestionImageUpload({
  imageUrl,
  onImageChange,
  disabled = false
}) {
  const theme = useTheme();
  const fileInputRef = useRef(null);

  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState(null);

  const handleUploadFile = useCallback(async (file) => {
    if (!file) return;

    // Validate mime type
    if (!file.type.match(/^image\/(jpeg|jpg|png|webp|gif|svg\+xml)$/i)) {
      setError('Format berkas tidak didukung. Gunakan format JPG, PNG, atau WebP.');
      return;
    }

    // Validate size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('Ukuran gambar maksimal adalah 5MB.');
      return;
    }

    setError(null);
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await httpClient.post('/teacher/exams/upload-image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      const uploadedUrl = res?.url || res?.data?.url;
      if (uploadedUrl) {
        onImageChange(uploadedUrl);
      } else {
        throw new Error('Gagal memproses gambar.');
      }
    } catch (err) {
      console.error('Upload failed:', err);
      const errMsg =
        err?.response?.data?.message ||
        err?.message ||
        'Gagal mengunggah gambar. Silakan coba kembali.';
      setError(errMsg);
    } finally {
      setIsUploading(false);
    }
  }, [onImageChange]);

  // Click handler to paste directly from browser clipboard (Win+Shift+S screenshot)
  const handlePasteFromClipboard = async () => {
    if (disabled || isUploading) return;
    setError(null);

    try {
      if (navigator.clipboard && typeof navigator.clipboard.read === 'function') {
        const clipboardItems = await navigator.clipboard.read();
        for (const item of clipboardItems) {
          const imageType = item.types.find((type) => type.startsWith('image/'));
          if (imageType) {
            const blob = await item.getType(imageType);
            const file = new File(
              [blob],
              `screenshot_${Date.now()}.${imageType.split('/')[1] || 'png'}`,
              { type: imageType }
            );
            await handleUploadFile(file);
            return;
          }
        }
        setError('Tidak ada gambar di clipboard. Ambil screenshot terlebih dahulu (misal: Win + Shift + S), lalu klik Tempel.');
      } else {
        setError('Browser tidak mengizinkan akses clipboard otomatis. Silakan tekan Ctrl + V pada keyboard.');
      }
    } catch (err) {
      console.warn('Clipboard read error:', err);
      setError('Silakan klik pada area soal lalu tekan tombol keyboard Ctrl + V.');
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    if (disabled || isUploading) return;
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled || isUploading) return;
    if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
      handleUploadFile(e.dataTransfer.files[0]);
    }
  };

  const handlePaste = (e) => {
    if (disabled || isUploading) return;
    const items = e.clipboardData?.items;
    if (!items) return;

    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        const file = items[i].getAsFile();
        if (file) {
          e.preventDefault();
          e.stopPropagation();
          handleUploadFile(file);
          break;
        }
      }
    }
  };

  const handleFileInputChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleUploadFile(e.target.files[0]);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <Box sx={{ mt: 1, mb: 1.5 }}>
      {/* Hidden file input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileInputChange}
        accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
        style={{ display: 'none' }}
        disabled={disabled || isUploading}
      />

      {error && (
        <Alert
          severity="info"
          onClose={() => setError(null)}
          sx={{ mb: 1.25, py: 0.25, fontSize: '0.8rem', borderRadius: '8px' }}
        >
          {error}
        </Alert>
      )}

      {imageUrl ? (
        // STATE 1: GAMBAR SUDAH TERPASANG — CLEAN CARD PREVIEW
        <Box
          sx={{
            p: 1.25,
            borderRadius: '8px',
            border: '1px solid #e2e8f0',
            bgcolor: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1.5,
            boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
          }}
        >
          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0, flex: 1 }}>
            <Box
              component="img"
              src={imageUrl}
              alt="Gambar Soal"
              sx={{
                width: 72,
                height: 52,
                objectFit: 'contain',
                borderRadius: '6px',
                border: '1px solid #edf2f7',
                bgcolor: '#f8fafc',
                p: 0.5,
                flexShrink: 0
              }}
            />
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="body2" sx={{ fontWeight: 600, color: 'grey.800', fontSize: '0.82rem' }}>
                Gambar Soal Terpasang
              </Typography>
              <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', fontSize: '0.74rem' }}>
                Gambar ini akan ditampilkan pada lembar ujian siswa.
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={0.75} alignItems="center">
            <Button
              variant="text"
              size="small"
              color="primary"
              startIcon={<IconExternalLink size="14px" />}
              onClick={() => window.open(imageUrl, '_blank')}
              sx={{ fontSize: '0.75rem', textTransform: 'none', fontWeight: 600, py: 0.3, px: 1 }}
            >
              Lihat
            </Button>
            <Button
              variant="text"
              size="small"
              color="secondary"
              startIcon={<IconClipboardCheck size="14px" />}
              onClick={handlePasteFromClipboard}
              disabled={disabled || isUploading}
              sx={{ fontSize: '0.75rem', textTransform: 'none', fontWeight: 600, py: 0.3, px: 1 }}
            >
              Tempel Baru
            </Button>
            <Button
              variant="text"
              size="small"
              color="secondary"
              startIcon={<IconUpload size="14px" />}
              onClick={() => fileInputRef.current?.click()}
              disabled={disabled || isUploading}
              sx={{ fontSize: '0.75rem', textTransform: 'none', fontWeight: 600, py: 0.3, px: 1 }}
            >
              Pilih Berkas
            </Button>
            <Button
              variant="text"
              size="small"
              color="error"
              startIcon={<IconTrash size="14px" />}
              onClick={() => onImageChange(null)}
              disabled={disabled}
              sx={{ fontSize: '0.75rem', textTransform: 'none', fontWeight: 600, py: 0.3, px: 1 }}
            >
              Hapus
            </Button>
          </Stack>
        </Box>
      ) : (
        // STATE 2: BELUM ADA GAMBAR — PILIHAN DUA OPSI: PILIH BERKAS & TEMPEL GAMBAR
        <Box
          tabIndex={0}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onPaste={handlePaste}
          sx={{
            py: 1.25,
            px: 2,
            borderRadius: '8px',
            border: `1.5px dashed ${isDragging ? theme.palette.primary.main : theme.palette.grey[300]}`,
            bgcolor: isDragging ? 'rgba(103, 58, 183, 0.04)' : '#fafafa',
            transition: 'all 0.15s ease-in-out',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1.5,
            outline: 'none',
            '&:hover': {
              borderColor: isDragging ? theme.palette.primary.main : theme.palette.grey[400]
            },
            '&:focus-within': {
              borderColor: theme.palette.primary.main
            }
          }}
        >
          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ flex: 1, minWidth: 200 }}>
            <Box
              sx={{
                width: 32,
                height: 32,
                borderRadius: '6px',
                bgcolor: isDragging ? 'primary.light' : '#f0ecfc',
                color: 'primary.main',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              {isUploading ? (
                <CircularProgress size={16} color="primary" />
              ) : (
                <IconPhoto size="18px" />
              )}
            </Box>

            <Box sx={{ minWidth: 0 }}>
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 600,
                  color: isDragging ? 'primary.main' : 'grey.800',
                  fontSize: '0.82rem',
                  lineHeight: 1.3
                }}
              >
                {isUploading ? (
                  'Mengunggah gambar...'
                ) : isDragging ? (
                  'Lepaskan gambar di sini'
                ) : (
                  'Gambar Pendukung (Opsional)'
                )}
              </Typography>
              <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', fontSize: '0.74rem' }}>
                Tempel screenshot dari clipboard atau pilih berkas gambar.
              </Typography>
            </Box>
          </Stack>

          {/* DUA PILIHAN UTAMA: TEMPEL SCREENSHOT & PILIH BERKAS */}
          <Stack direction="row" spacing={1} alignItems="center">
            <Button
              variant="outlined"
              size="small"
              color="secondary"
              startIcon={<IconClipboardCheck size="14px" />}
              disabled={disabled || isUploading}
              onClick={handlePasteFromClipboard}
              sx={{
                fontSize: '0.74rem',
                py: 0.35,
                px: 1.25,
                borderRadius: '6px',
                textTransform: 'none',
                fontWeight: 600
              }}
            >
              Tempel Gambar
            </Button>
            <Button
              variant="outlined"
              size="small"
              color="primary"
              startIcon={<IconUpload size="14px" />}
              disabled={disabled || isUploading}
              onClick={() => fileInputRef.current?.click()}
              sx={{
                fontSize: '0.74rem',
                py: 0.35,
                px: 1.25,
                borderRadius: '6px',
                textTransform: 'none',
                fontWeight: 600
              }}
            >
              Pilih Berkas
            </Button>
          </Stack>
        </Box>
      )}
    </Box>
  );
}

QuestionImageUpload.propTypes = {
  imageUrl: PropTypes.string,
  onImageChange: PropTypes.func.isRequired,
  disabled: PropTypes.bool
};

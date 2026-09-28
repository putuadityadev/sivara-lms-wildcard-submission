import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Alert from '@mui/material/Alert';

// assets & icons
import {
  IconFileText,
  IconMovie,
  IconLink
} from '@tabler/icons-react';

// project imports
import Modal from 'ui-component/extended/Modal';
import { Form, FormRow, FormField, FormFileUpload, FormActions } from 'ui-component/extended/Form';
import useConfig from 'hooks/useConfig';
import { getErrorMessage } from 'utils/errorMessage';

export default function MaterialFormModal({
  open,
  onClose,
  onSave,
  materialToEdit,
  targetSession,
  allSessions = [],
  currentClassName = ''
}) {
  const {
    state: { borderRadius }
  } = useConfig();

  // Form State
  const [sessionId, setSessionId] = useState('');
  const [title, setTitle] = useState('');
  const [materialType, setMaterialType] = useState('pdf'); // 'pdf' (File Modul), 'youtube' (Video YouTube), 'external_link' (Tautan Web)
  const [description, setDescription] = useState('');
  const [externalUrl, setExternalUrl] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [apiError, setApiError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Validation State
  const [errors, setErrors] = useState({});

  // Sync state on open/props change
  useEffect(() => {
    if (open) {
      if (materialToEdit) {
        const initSession = materialToEdit.sessionId || targetSession?.id || (allSessions.length > 0 ? allSessions[0].id : 'general');
        setSessionId(initSession);
        setTitle(materialToEdit.title || '');
        const rawType = (materialToEdit.type || '').toLowerCase();
        const isYt = rawType === 'youtube' || rawType === 'video' || (materialToEdit.url && (materialToEdit.url.includes('youtube.com') || materialToEdit.url.includes('youtu.be')));
        const isLink = rawType === 'external_link' || rawType === 'link';
        
        if (isYt) {
          setMaterialType('youtube');
          setExternalUrl(materialToEdit.youtubeUrl || materialToEdit.url || '');
        } else if (isLink) {
          setMaterialType('external_link');
          setExternalUrl(materialToEdit.url || materialToEdit.externalUrl || '');
        } else {
          setMaterialType('pdf');
          setExternalUrl('');
        }
        
        setDescription(materialToEdit.description || '');
        setSelectedFile(materialToEdit.file ? { name: materialToEdit.title, size: materialToEdit.size } : (materialToEdit.size ? { name: materialToEdit.title, size: materialToEdit.size } : null));
      } else {
        const defaultSession = targetSession?.id || (allSessions.length > 0 ? allSessions[0].id : 'general');
        setSessionId(defaultSession);
        setTitle('');
        setMaterialType('pdf');
        setDescription('');
        setExternalUrl('');
        setSelectedFile(null);
      }
      setErrors({});
      setIsSubmitting(false);
    }
  }, [open, materialToEdit, targetSession, allSessions]);

  useEffect(() => {
    if (open && !sessionId && allSessions.length > 0 && !materialToEdit) {
      setSessionId(targetSession?.id || allSessions[0].id);
    }
  }, [open, allSessions, targetSession, sessionId, materialToEdit]);

  // Handle file selection
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile({
        rawFile: file,
        name: file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`
      });
      if (!title) {
        setTitle(file.name.replace(/\.[^/.]+$/, ''));
      }
      setErrors((prev) => ({ ...prev, file: null }));
    }
  };

  // Validation & Submit
  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();

    const newErrors = {};
    if (!sessionId) newErrors.sessionId = 'Pilih sesi pertemuan atau Umum';
    if (!title.trim()) newErrors.title = 'Judul materi wajib diisi';

    if (materialType === 'youtube') {
      if (!externalUrl.trim()) {
        newErrors.externalUrl = 'Tautan video YouTube wajib diisi';
      } else if (!externalUrl.includes('youtube.com') && !externalUrl.includes('youtu.be')) {
        newErrors.externalUrl = 'Format tautan harus berupa URL YouTube (misal: https://www.youtube.com/watch?v=...)';
      }
    } else if (materialType === 'external_link') {
      if (!externalUrl.trim()) {
        newErrors.externalUrl = 'Tautan web eksternal wajib diisi';
      }
    } else {
      if (!selectedFile && !materialToEdit) {
        newErrors.file = 'Silakan pilih berkas modul / dokumen untuk diunggah';
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      const isFile = materialType === 'pdf';
      const isYt = materialType === 'youtube';
      const savedData = {
        id: materialToEdit ? materialToEdit.id : undefined,
        title: title.trim(),
        type: materialType,
        size: isFile ? (selectedFile?.size || 'Dokumen') : (isYt ? 'Video YouTube' : 'Tautan Eksternal'),
        uploadedAt: 'Hari ini',
        description: description.trim(),
        url: isFile ? (selectedFile?.name || '#') : externalUrl.trim(),
        rawFile: isFile ? (selectedFile?.rawFile || null) : null,
        externalUrl: externalUrl.trim(),
        youtubeUrl: isYt ? externalUrl.trim() : null
      };

      const targetSessionId = sessionId === 'general' ? null : sessionId;
      await onSave(savedData, targetSessionId, Boolean(materialToEdit));
      onClose();
    } catch (err) {
      console.error('Error submitting material:', err);
      setApiError(getErrorMessage(err, 'Gagal menyimpan materi pembelajaran. Silakan coba kembali.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const sessionOptions = [
    { value: 'general', label: 'Umum / Seluruh Sesi (Materi Tambahan)' },
    ...(allSessions.length > 0
      ? allSessions.map((s, idx) => {
          const sNum = s.sessionNumber ?? s.number ?? s.session_number ?? (idx + 1);
          const rawTitle = s.title || s.topic || `Sesi ${sNum}`;
          const cleanTitle = rawTitle.startsWith(`Pertemuan ${sNum}`)
            ? rawTitle
            : `Pertemuan ${sNum}: ${rawTitle}`;
          const dateSuffix = s.date ? ` (${s.date})` : '';
          return {
            value: s.id,
            label: `${cleanTitle}${dateSuffix}`
          };
        })
      : [])
  ];

  const acceptDocTypes = '.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt';

  return (
    <Modal
      open={open}
      onClose={isSubmitting ? undefined : onClose}
      title={materialToEdit ? 'Ubah Materi Pembelajaran' : 'Buat & Unggah Materi Baru'}
      subtitle={`${currentClassName || 'Kelas'} • Standardisasi modul dokumen, video YouTube, dan tautan eksternal.`}
      maxWidth="md"
      sx={{ borderRadius: `${borderRadius}px` }}
    >
      <Box sx={{ pt: 1, pb: 1 }}>
        {/* Material Format Type Selector Tabs (3 Standardized Formats) */}
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2.5 }}>
          <Tabs
            value={materialType}
            onChange={(e, val) => {
              setMaterialType(val);
              setErrors((prev) => ({ ...prev, file: null, externalUrl: null }));
            }}
            indicatorColor="primary"
            textColor="primary"
            sx={{
              '& .MuiTab-root': {
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '0.9rem',
                minHeight: '44px',
                cursor: 'pointer',
                '&.Mui-selected': { fontWeight: 700 }
              }
            }}
          >
            <Tab icon={<IconFileText size="18px" />} iconPosition="start" label="File Modul / Dokumen" value="pdf" />
            <Tab icon={<IconMovie size="18px" />} iconPosition="start" label="Video Pembelajaran (YouTube)" value="youtube" />
            <Tab icon={<IconLink size="18px" />} iconPosition="start" label="Tautan Eksternal (Web)" value="external_link" />
          </Tabs>
        </Box>

        {apiError && (
          <Alert severity="error" onClose={() => setApiError('')} sx={{ mb: 2.5, borderRadius: '8px' }}>
            {apiError}
          </Alert>
        )}

        {/* Form Body */}
        <Form onSubmit={handleSubmit} spacing={2.5}>
          {/* Row 1: Session & Title */}
          <FormRow spacing={2}>
            <FormField
              select
              label="Sesi Pertemuan"
              required
              value={sessionId}
              onChange={(e) => {
                setSessionId(e.target.value);
                setErrors((prev) => ({ ...prev, sessionId: null }));
              }}
              options={sessionOptions}
              error={Boolean(errors.sessionId)}
              helperText={errors.sessionId}
            />

            <FormField
              label="Judul Materi Pembelajaran"
              placeholder="Contoh: Modul Ajar Bab 2 - Klasifikasi Makhluk Hidup"
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setErrors((prev) => ({ ...prev, title: null }));
              }}
              error={Boolean(errors.title)}
              helperText={errors.title}
            />
          </FormRow>

          {/* Row 2: File Upload Dropzone or URL Link */}
          {materialType === 'youtube' ? (
            <FormField
              label="Tautan Video YouTube Pembelajaran"
              placeholder="https://www.youtube.com/watch?v=... atau https://youtu.be/..."
              required
              fullWidth
              value={externalUrl}
              onChange={(e) => {
                setExternalUrl(e.target.value);
                setErrors((prev) => ({ ...prev, externalUrl: null }));
              }}
              error={Boolean(errors.externalUrl)}
              helperText={errors.externalUrl || 'Tempelkan URL video YouTube yang dapat ditonton oleh siswa.'}
            />
          ) : materialType === 'external_link' ? (
            <FormField
              label="Tautan Sumber Belajar Eksternal"
              placeholder="https://guru.kemdikbud.go.id/... atau tautan artikel web pembelajaran"
              required
              fullWidth
              value={externalUrl}
              onChange={(e) => {
                setExternalUrl(e.target.value);
                setErrors((prev) => ({ ...prev, externalUrl: null }));
              }}
              error={Boolean(errors.externalUrl)}
              helperText={errors.externalUrl || 'Tautan web eksternal yang dapat diakses oleh siswa.'}
            />
          ) : (
            <FormFileUpload
              label="Unggah Berkas Modul / Dokumen (PDF, Word, PPT, Excel)"
              file={selectedFile}
              onFileChange={handleFileChange}
              onRemove={() => setSelectedFile(null)}
              accept={acceptDocTypes}
              title="Klik atau seret berkas modul untuk diunggah"
              maxSizeText="Maksimal ukuran berkas 50 MB (.pdf, .doc, .docx, .ppt, .pptx, .xls, .xlsx)"
              error={errors.file}
              id="material-file-input"
            />
          )}

          {/* Row 3: Description */}
          <FormField
            label="Catatan / Petunjuk untuk Siswa (Opsional)"
            placeholder="Tuliskan ringkasan pokok bahasan, instruksi membaca, atau poin penting materi..."
            multiline
            rows={3}
            fullWidth
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          {/* Footer Actions */}
          <FormActions
            onCancel={onClose}
            loading={isSubmitting}
            loadingLabel="Menyimpan..."
            submitLabel={materialToEdit ? 'Perbarui Materi' : 'Terbitkan Materi'}
          />
        </Form>
      </Box>
    </Modal>
  );
}

MaterialFormModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSave: PropTypes.func.isRequired,
  materialToEdit: PropTypes.object,
  targetSession: PropTypes.object,
  allSessions: PropTypes.array,
  currentClassName: PropTypes.string
};

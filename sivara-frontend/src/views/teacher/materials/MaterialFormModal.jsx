// ==============================|| MATERIAL SETUP & EDIT FORM MODAL ||============================== //

import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';

// assets & icons
import {
  IconFileText,
  IconPresentation,
  IconMovie,
  IconLink
} from '@tabler/icons-react';

// project imports
import Modal from 'ui-component/extended/Modal';
import { Form, FormRow, FormField, FormFileUpload, FormActions } from 'ui-component/extended/Form';
import useConfig from 'hooks/useConfig';

export default function MaterialFormModal({
  open,
  onClose,
  onSave,
  materialToEdit,
  targetSession,
  allSessions = [],
  currentClassName = ''
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  // Form State
  const [sessionId, setSessionId] = useState('');
  const [title, setTitle] = useState('');
  const [materialType, setMaterialType] = useState('pdf'); // 'pdf', 'slide', 'video', 'link'
  const [description, setDescription] = useState('');
  const [externalUrl, setExternalUrl] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Validation State
  const [errors, setErrors] = useState({});

  // Sync state on open/props change
  useEffect(() => {
    if (open) {
      if (materialToEdit) {
        setSessionId(targetSession?.id || allSessions[0]?.id || '');
        setTitle(materialToEdit.title || '');
        setMaterialType(materialToEdit.type || 'pdf');
        setDescription(materialToEdit.description || '');
        setExternalUrl(materialToEdit.url && materialToEdit.url.startsWith('http') ? materialToEdit.url : '');
        setSelectedFile(materialToEdit.file ? { name: materialToEdit.title, size: materialToEdit.size } : (materialToEdit.size ? { name: materialToEdit.title, size: materialToEdit.size } : null));
      } else {
        setSessionId(targetSession?.id || (allSessions.length > 0 ? allSessions[0].id : ''));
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

  // Handle mock file selection
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile({
        name: file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`
      });
      if (!title) {
        setTitle(file.name.replace(/\.[^/.]+$/, ''));
      }
      setErrors((prev) => ({ ...prev, file: null }));
    }
  };

  const handleSimulateDefaultFile = () => {
    const ext = materialType === 'pdf' ? '.pdf' : materialType === 'slide' ? '.pptx' : '.mp4';
    const sampleName = `Materi_Bab_${title || 'Pembelajaran'}${ext}`;
    setSelectedFile({
      name: sampleName,
      size: '2.5 MB'
    });
    setErrors((prev) => ({ ...prev, file: null }));
  };

  // Validation & Submit
  const handleSubmit = (e) => {
    if (e && e.preventDefault) e.preventDefault();

    const newErrors = {};
    if (!sessionId) newErrors.sessionId = 'Pilih sesi pertemuan';
    if (!title.trim()) newErrors.title = 'Judul materi wajib diisi';

    if (materialType === 'link') {
      if (!externalUrl.trim()) newErrors.externalUrl = 'Tautan URL web/video wajib diisi';
    } else {
      if (!selectedFile && !materialToEdit) {
        newErrors.file = 'Silakan unggah atau pilih berkas materi';
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      const savedData = {
        id: materialToEdit ? materialToEdit.id : `mat-${Date.now()}`,
        title: title.trim(),
        type: materialType,
        size: materialType === 'link' ? 'Tautan Web' : (selectedFile?.size || '2.0 MB'),
        uploadedAt: materialToEdit ? materialToEdit.uploadedAt : 'Hari ini, Baru saja',
        description: description.trim(),
        url: materialType === 'link' ? externalUrl : '#',
        viewsCount: materialToEdit ? materialToEdit.viewsCount : 0,
        downloadsCount: materialToEdit ? materialToEdit.downloadsCount : 0
      };

      onSave(savedData, sessionId, Boolean(materialToEdit));
      setIsSubmitting(false);
      onClose();
    }, 400);
  };

  const sessionOptions = allSessions.map((s) => ({
    value: s.id,
    label: `Pertemuan ${s.sessionNumber}: ${s.title} (${s.date})`
  }));

  const acceptMap = {
    pdf: '.pdf,.doc,.docx',
    slide: '.ppt,.pptx',
    video: 'video/*,.mp4'
  };

  return (
    <Modal
      open={open}
      onClose={isSubmitting ? undefined : onClose}
      title={materialToEdit ? 'Ubah Materi Pembelajaran' : 'Buat & Unggah Materi Baru'}
      subtitle={`${currentClassName || 'Kelas'} • Pengelolaan modul, slide, video ajar, dan sumber belajar.`}
      maxWidth="md"
      sx={{ borderRadius: `${borderRadius}px` }}
    >
      <Box sx={{ pt: 1, pb: 1 }}>
        {/* Material Format Type Selector Tabs */}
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
            <Tab icon={<IconFileText size="17px" />} iconPosition="start" label="Dokumen PDF / Modul" value="pdf" />
            <Tab icon={<IconPresentation size="17px" />} iconPosition="start" label="Slide Presentasi (PPT)" value="slide" />
            <Tab icon={<IconMovie size="17px" />} iconPosition="start" label="Video Pembelajaran" value="video" />
            <Tab icon={<IconLink size="17px" />} iconPosition="start" label="Tautan / Web Link" value="link" />
          </Tabs>
        </Box>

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
              disabled={Boolean(materialToEdit)}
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
          {materialType === 'link' ? (
            <FormField
              label="Tautan / URL Materi (Web atau Video)"
              placeholder="https://youtube.com/watch?v=... atau tautan sumber belajar eksternal"
              required
              fullWidth
              value={externalUrl}
              onChange={(e) => {
                setExternalUrl(e.target.value);
                setErrors((prev) => ({ ...prev, externalUrl: null }));
              }}
              error={Boolean(errors.externalUrl)}
              helperText={errors.externalUrl}
            />
          ) : (
            <FormFileUpload
              label={`Unggah Berkas Materi (${materialType.toUpperCase()})`}
              file={selectedFile}
              onFileChange={handleFileChange}
              onRemove={() => setSelectedFile(null)}
              onSimulateSample={handleSimulateDefaultFile}
              accept={acceptMap[materialType] || '.pdf,.ppt,.pptx,.mp4'}
              title="Klik untuk memilih berkas dari perangkat"
              maxSizeText={`Maksimal ukuran 50 MB (${materialType.toUpperCase()})`}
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

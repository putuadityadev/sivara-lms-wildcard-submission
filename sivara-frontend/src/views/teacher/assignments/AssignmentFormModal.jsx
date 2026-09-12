// ==============================|| ASSIGNMENT FORM MODAL (BUAT & UBAH TUGAS) ||============================== //

import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';

// material-ui
import Box from '@mui/material/Box';

// project imports
import Modal from 'ui-component/extended/Modal';
import { Form, FormRow, FormField, FormFileUpload, FormActions } from 'ui-component/extended/Form';
import useConfig from 'hooks/useConfig';

export default function AssignmentFormModal({
  open,
  onClose,
  assignmentToEdit,
  courses = [],
  onSave
}) {
  const {
    state: { borderRadius }
  } = useConfig();

  const isEdit = Boolean(assignmentToEdit);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    classId: '7a-ipa',
    sessionId: 6,
    deadlineDate: '2026-09-10',
    deadlineTime: '23:59',
    maxScore: 100,
    format: 'Dokumen (PDF / Foto)',
    instructions: '',
    attachment: null
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    if (assignmentToEdit) {
      setFormData({
        title: assignmentToEdit.title || '',
        classId: assignmentToEdit.classId || (courses[0]?.id || ''),
        sessionId: assignmentToEdit.sessionId || '',
        deadlineDate: assignmentToEdit.deadline ? assignmentToEdit.deadline.split('T')[0] : todayStr,
        deadlineTime: assignmentToEdit.deadline ? assignmentToEdit.deadline.split('T')[1]?.substring(0, 5) || '23:59' : '23:59',
        maxScore: assignmentToEdit.maxScore || 100,
        format: assignmentToEdit.format || 'Dokumen (PDF / Foto)',
        instructions: assignmentToEdit.instructions || '',
        attachment: assignmentToEdit.attachment || null
      });
    } else {
      setFormData({
        title: '',
        classId: courses[0]?.id || '',
        sessionId: '',
        deadlineDate: todayStr,
        deadlineTime: '23:59',
        maxScore: 100,
        format: 'Dokumen (PDF / Foto)',
        instructions: '',
        attachment: null
      });
    }
    setErrors({});
  }, [assignmentToEdit, open, courses]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleNativeFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData((prev) => ({
        ...prev,
        attachment: {
          name: file.name,
          size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        }
      }));
    }
  };

  const handleSimulatedFileUpload = () => {
    setFormData((prev) => ({
      ...prev,
      attachment: {
        name: 'Lembar_Panduan_Tugas_Siswa.pdf',
        size: '1.2 MB'
      }
    }));
  };

  const handleRemoveAttachment = () => {
    setFormData((prev) => ({ ...prev, attachment: null }));
  };

  const handleSubmit = (e) => {
    if (e && e.preventDefault) e.preventDefault();

    // Validation
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = 'Judul tugas wajib diisi';
    if (!formData.instructions.trim()) newErrors.instructions = 'Instruksi pengerjaan wajib diisi';
    if (!formData.deadlineDate) newErrors.deadlineDate = 'Tanggal batas pengumpulan wajib diisi';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const classList = courses || [];
    const selectedClass = classList.find((c) => c.id === formData.classId) || classList[0] || {};

    const payload = {
      ...(assignmentToEdit || {}),
      id: assignmentToEdit ? assignmentToEdit.id : `asg-${Date.now()}`,
      title: formData.title,
      classId: formData.classId,
      className: selectedClass.name || 'Kelas',
      subject: selectedClass.subject || 'Mata Pelajaran',
      sessionId: formData.sessionId,
      sessionTitle: `Pertemuan ${formData.sessionId}`,
      instructions: formData.instructions,
      description: formData.instructions.substring(0, 120),
      deadline: `${formData.deadlineDate}T${formData.deadlineTime}:00`,
      deadlineFormatted: `${formData.deadlineDate}, ${formData.deadlineTime} WIB`,
      maxScore: Number(formData.maxScore) || 100,
      format: formData.format,
      attachment: formData.attachment,
      status: assignmentToEdit ? assignmentToEdit.status : 'active',
      submittedCount: assignmentToEdit ? assignmentToEdit.submittedCount : 0,
      totalCount: selectedClass.totalStudents || 30,
      gradedCount: assignmentToEdit ? assignmentToEdit.gradedCount : 0,
      submissions: assignmentToEdit ? assignmentToEdit.submissions : []
    };

    onSave(payload, isEdit);
    onClose();
  };

  const formatOptions = [
    { value: 'Dokumen (PDF / Foto)', label: 'Dokumen (PDF / Foto)' },
    { value: 'Dokumen Word / PDF', label: 'Dokumen Word / PDF' },
    { value: 'Foto Catatan Buku', label: 'Foto Catatan Buku' },
    { value: 'Teks Bebas Langsung', label: 'Teks Bebas Langsung' },
    { value: 'Link Presentasi / Video', label: 'Link Presentasi / Video' }
  ];

  const sessionOptions = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((num) => ({
    value: num,
    label: `Pertemuan ${num} (Sesi Pembelajaran)`
  }));

  const classList = courses || [];
  const availableClassOptions = classList
    .filter((c) => c.id !== 'all')
    .map((c) => {
      const count = c.totalStudents || c.studentsCount;
      return {
        value: c.id,
        label: count ? `${c.name} (${count} Siswa)` : c.name
      };
    });

  const currentClassInfo = classList.find((c) => c.id === formData.classId)?.name || 'Kelas';

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Ubah Informasi Tugas' : 'Buat Tugas / Penugasan Baru'}
      subtitle={`Pengelolaan tugas kelas dan lembar evaluasi untuk ${currentClassInfo}.`}
      maxWidth="md"
      sx={{ borderRadius: `${borderRadius}px` }}
    >
      <Box sx={{ pt: 1, pb: 1 }}>
        <Form onSubmit={handleSubmit} spacing={2.5}>
          {/* Row 1: Target Class & Session */}
          <FormRow spacing={2}>
            <FormField
              select
              label="Kelas Tujuan"
              required
              value={formData.classId}
              onChange={(e) => handleChange('classId', e.target.value)}
              options={availableClassOptions}
            />

            <FormField
              select
              label="Hubungkan ke Sesi Pertemuan"
              value={formData.sessionId}
              onChange={(e) => handleChange('sessionId', e.target.value)}
              options={sessionOptions}
            />
          </FormRow>

          {/* Row 2: Assignment Title */}
          <FormField
            label="Judul Tugas / Penugasan"
            placeholder="Contoh: Tugas 2: Membuat Kunci Determinasi Makhluk Hidup"
            required
            fullWidth
            value={formData.title}
            onChange={(e) => handleChange('title', e.target.value)}
            error={Boolean(errors.title)}
            helperText={errors.title}
          />

          {/* Row 3: Deadline Date & Time */}
          <FormRow spacing={2}>
            <FormField
              label="Batas Tanggal Pengumpulan"
              type="date"
              required
              value={formData.deadlineDate}
              onChange={(e) => handleChange('deadlineDate', e.target.value)}
              InputLabelProps={{ shrink: true }}
              error={Boolean(errors.deadlineDate)}
              helperText={errors.deadlineDate}
            />

            <FormField
              label="Jam Batas Pengumpulan"
              type="time"
              value={formData.deadlineTime}
              InputLabelProps={{ shrink: true }}
              onChange={(e) => handleChange('deadlineTime', e.target.value)}
            />
          </FormRow>

          {/* Row 4: Submission Format & Max Score */}
          <FormRow spacing={2}>
            <FormField
              select
              label="Format Pengumpulan Siswa"
              value={formData.format}
              onChange={(e) => handleChange('format', e.target.value)}
              options={formatOptions}
            />

            <FormField
              label="Nilai Maksimal"
              type="number"
              value={formData.maxScore}
              onChange={(e) => handleChange('maxScore', e.target.value)}
              endAdornment="Poin"
            />
          </FormRow>

          {/* Row 5: Instructions */}
          <FormField
            label="Instruksi & Petunjuk Pengerjaan"
            placeholder="Tuliskan petunjuk langkah demi langkah, kriteria penilaian, dan catatan penting untuk siswa..."
            multiline
            rows={3}
            required
            fullWidth
            value={formData.instructions}
            onChange={(e) => handleChange('instructions', e.target.value)}
            error={Boolean(errors.instructions)}
            helperText={errors.instructions}
          />

          {/* Row 6: File Upload Attachment */}
          <FormFileUpload
            label="Lampiran Berkas / Lembar Panduan Tugas (Opsional)"
            file={formData.attachment}
            onFileChange={handleNativeFileChange}
            onRemove={handleRemoveAttachment}
            onSimulateSample={handleSimulatedFileUpload}
            accept=".pdf,.doc,.docx,image/*"
            title="Klik untuk unggah berkas lembar tugas / panduan"
            maxSizeText="Format PDF, DOCX, atau Gambar JPG/PNG (Maksimal 10 MB)"
          />

          {/* Form Actions Footer */}
          <FormActions
            onCancel={onClose}
            submitLabel={isEdit ? 'Simpan Perubahan' : 'Terbitkan Tugas'}
          />
        </Form>
      </Box>
    </Modal>
  );
}

AssignmentFormModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  assignmentToEdit: PropTypes.object,
  onSave: PropTypes.func.isRequired
};

import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';

// material-ui
import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';

// project imports
import Modal from 'ui-component/extended/Modal';
import { Form, FormRow, FormField, FormActions } from 'ui-component/extended/Form';
import useConfig from 'hooks/useConfig';
import { getErrorMessage } from 'utils/errorMessage';

const GRADE_LEVEL_OPTIONS = [
  { value: 7, label: 'Tingkat 7 (Fase D)' },
  { value: 8, label: 'Tingkat 8 (Fase D)' },
  { value: 9, label: 'Tingkat 9 (Fase D)' }
];

export default function ClassFormModal({
  open,
  onClose,
  classToEdit = null,
  teachers = [],
  onSaveClass
}) {
  const {
    state: { borderRadius }
  } = useConfig();
  const isEdit = Boolean(classToEdit);

  const [formData, setFormData] = useState({
    grade: 7,
    suffix: 'A',
    room: 'Ruang Teori 101',
    homeroomTeacherId: '',
    maxCapacity: 34
  });

  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (classToEdit) {
      // Parse suffix from name if needed, e.g. "Kelas 7-A" or "7A"
      const nameParts = (classToEdit.name || '').split('-');
      const suffixCandidate = nameParts.length > 1 ? nameParts[1] : (classToEdit.name || '').replace(/[^A-Za-z]/g, '');

      setFormData({
        grade: classToEdit.grade || Number(classToEdit.level) || 7,
        suffix: classToEdit.suffix || suffixCandidate || 'A',
        room: classToEdit.room || '',
        homeroomTeacherId: classToEdit.homeroomTeacherId || classToEdit.homeroom_teacher_id || '',
        maxCapacity: classToEdit.maxCapacity || classToEdit.max_students || 34
      });
    } else {
      setFormData({
        grade: 7,
        suffix: 'A',
        room: 'Ruang Teori 101',
        homeroomTeacherId: '',
        maxCapacity: 34
      });
    }
    setErrors({});
    setApiError('');
  }, [classToEdit, open]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (apiError) setApiError('');
  };

  const validate = () => {
    const newErrors = {};
    const suffixTrimmed = String(formData.suffix || '').trim();
    if (!suffixTrimmed) {
      newErrors.suffix = 'Huruf/Kode rombel wajib diisi (contoh: A, B, atau C)';
    }

    const capacityNum = Number(formData.maxCapacity);
    if (!capacityNum || capacityNum < 1) {
      newErrors.maxCapacity = 'Kapasitas maksimal minimal 1 siswa';
    } else if (capacityNum > 60) {
      newErrors.maxCapacity = 'Kapasitas maksimal maksimal 60 siswa per kelas';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setApiError('');
    try {
      const generatedName = `Kelas ${formData.grade}-${formData.suffix.toUpperCase()}`;
      const selectedTeacher = teachers.find((t) => t.id === formData.homeroomTeacherId);

      const payload = {
        name: generatedName,
        level: String(formData.grade),
        room: formData.room,
        max_students: Number(formData.maxCapacity) || 34,
        homeroom_teacher_id: formData.homeroomTeacherId || null,
        // UI helper properties
        grade: Number(formData.grade),
        suffix: formData.suffix.toUpperCase(),
        homeroomTeacher: selectedTeacher?.name || 'Belum Ditugaskan',
        maxCapacity: Number(formData.maxCapacity) || 34
      };

      await onSaveClass(payload);
      onClose();
    } catch (err) {
      console.error('Error in ClassFormModal submit:', err);
      setApiError(getErrorMessage(err, 'Gagal menyimpan data rombel/kelas. Silakan coba kembali.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const teacherOptions = [
    { value: '', label: 'Belum Ditugaskan' },
    ...teachers.map((t) => ({
      value: t.id,
      label: `${t.name}${t.subject ? ` (${t.subject})` : ''}`
    }))
  ];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Ubah Rombongan Belajar' : 'Tambah Rombongan Belajar (Kelas)'}
      subtitle="Atur pembagian kelas siswa, alokasi ruang, dan penunjukan guru wali kelas."
      maxWidth="sm"
      sx={{ borderRadius: `${borderRadius}px` }}
    >
      <Box sx={{ pt: 1, pb: 1 }}>
        {apiError && (
          <Alert severity="error" onClose={() => setApiError('')} sx={{ mb: 2, borderRadius: '8px' }}>
            {apiError}
          </Alert>
        )}
        <Form onSubmit={handleSubmit} spacing={2.5}>
          <FormRow spacing={2}>
            <FormField
              select
              label="Tingkat Jenjang"
              required
              value={formData.grade}
              onChange={(e) => handleChange('grade', Number(e.target.value))}
              options={GRADE_LEVEL_OPTIONS}
            />

            <FormField
              label="Huruf / Nama Rombel"
              placeholder="Contoh: A, B, atau C"
              required
              value={formData.suffix}
              onChange={(e) => handleChange('suffix', e.target.value)}
              error={Boolean(errors.suffix)}
              helperText={errors.suffix || `Akan menjadi: Kelas ${formData.grade}-${(formData.suffix || '').toUpperCase()}`}
            />
          </FormRow>

          <FormRow spacing={2}>
            <FormField
              label="Ruang Kelas / Gedung"
              placeholder="Contoh: Ruang Teori 101"
              value={formData.room}
              onChange={(e) => handleChange('room', e.target.value)}
            />

            <FormField
              label="Kapasitas Maksimal Siswa"
              type="number"
              value={formData.maxCapacity}
              onChange={(e) => handleChange('maxCapacity', Number(e.target.value))}
            />
          </FormRow>

          <FormField
            select
            label="Guru Wali Kelas"
            value={formData.homeroomTeacherId}
            onChange={(e) => handleChange('homeroomTeacherId', e.target.value)}
            options={teacherOptions}
          />

          <FormActions
            onCancel={onClose}
            cancelLabel="Batal"
            submitLabel={isEdit ? 'Perbarui Rombel' : 'Simpan Rombel'}
            submitColor="secondary"
            loading={isSubmitting}
          />
        </Form>
      </Box>
    </Modal>
  );
}

ClassFormModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  classToEdit: PropTypes.object,
  teachers: PropTypes.array,
  onSaveClass: PropTypes.func.isRequired
};

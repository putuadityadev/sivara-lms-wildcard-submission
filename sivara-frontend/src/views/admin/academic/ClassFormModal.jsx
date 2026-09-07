// ==============================|| CLASS / ROMBEL FORM MODAL ||============================== //

import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';

// material-ui
import Box from '@mui/material/Box';

// project imports
import Modal from 'ui-component/extended/Modal';
import { Form, FormRow, FormField, FormActions } from 'ui-component/extended/Form';
import useConfig from 'hooks/useConfig';
import { GRADE_LEVEL_OPTIONS } from './mockAcademicData';
import { INITIAL_TEACHERS } from '../users/mockUsersData';

export default function ClassFormModal({
  open,
  onClose,
  classToEdit = null,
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
    homeroomTeacher: '',
    maxCapacity: 34
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (classToEdit) {
      setFormData({
        grade: classToEdit.grade || 7,
        suffix: classToEdit.suffix || 'A',
        room: classToEdit.room || '',
        homeroomTeacher: classToEdit.homeroomTeacher || '',
        maxCapacity: classToEdit.maxCapacity || 34
      });
    } else {
      setFormData({
        grade: 7,
        suffix: 'A',
        room: 'Ruang Teori 101',
        homeroomTeacher: '',
        maxCapacity: 34
      });
    }
    setErrors({});
  }, [classToEdit, open]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!String(formData.suffix).trim()) newErrors.suffix = 'Huruf/Kode rombel wajib diisi';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);

    setTimeout(() => {
      const generatedName = `Kelas ${formData.grade}-${formData.suffix.toUpperCase()}`;
      const payload = {
        ...formData,
        id: classToEdit ? classToEdit.id : `cls-${formData.grade}${formData.suffix.toLowerCase()}`,
        name: generatedName,
        suffix: formData.suffix.toUpperCase(),
        studentCount: classToEdit?.studentCount || 0
      };

      onSaveClass(payload);
      setIsSubmitting(false);
      onClose();
    }, 300);
  };

  const teacherOptions = [
    { value: '', label: 'Belum Ditugaskan' },
    ...INITIAL_TEACHERS.map((t) => ({
      value: t.name,
      label: `${t.name} (${t.subject})`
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
            value={formData.homeroomTeacher}
            onChange={(e) => handleChange('homeroomTeacher', e.target.value)}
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
  onSaveClass: PropTypes.func.isRequired
};

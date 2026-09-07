// ==============================|| PLOTTING GURU PENGAMPU FORM MODAL ||============================== //

import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';

// material-ui
import Box from '@mui/material/Box';

// project imports
import Modal from 'ui-component/extended/Modal';
import { Form, FormRow, FormField, FormActions } from 'ui-component/extended/Form';
import useConfig from 'hooks/useConfig';

export default function PlottingFormModal({
  open,
  onClose,
  plottingToEdit = null,
  teachers = [],
  subjects = [],
  classes = [],
  onSavePlotting
}) {
  const {
    state: { borderRadius }
  } = useConfig();
  const isEdit = Boolean(plottingToEdit);

  const [formData, setFormData] = useState({
    teacherId: '',
    subjectId: '',
    classId: '',
    weeklyHours: 4
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (plottingToEdit) {
      setFormData({
        teacherId: plottingToEdit.teacherId || '',
        subjectId: plottingToEdit.subjectId || '',
        classId: plottingToEdit.classId || '',
        weeklyHours: plottingToEdit.weeklyHours || 4
      });
    } else {
      setFormData({
        teacherId: teachers[0]?.id || '',
        subjectId: subjects[0]?.id || '',
        classId: classes[0]?.id || '',
        weeklyHours: 4
      });
    }
    setErrors({});
  }, [plottingToEdit, open, teachers, subjects, classes]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.teacherId) newErrors.teacherId = 'Guru pengampu wajib dipilih';
    if (!formData.subjectId) newErrors.subjectId = 'Mata pelajaran wajib dipilih';
    if (!formData.classId) newErrors.classId = 'Rombel tujuan wajib dipilih';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);

    setTimeout(() => {
      const teacherObj = teachers.find((t) => t.id === formData.teacherId);
      const subjectObj = subjects.find((s) => s.id === formData.subjectId);
      const classObj = classes.find((c) => c.id === formData.classId);

      const payload = {
        id: plottingToEdit ? plottingToEdit.id : `plt-${Date.now().toString().slice(-4)}`,
        teacherId: formData.teacherId,
        teacherName: teacherObj ? teacherObj.name : 'Guru Pengampu',
        subjectId: formData.subjectId,
        subjectName: subjectObj ? subjectObj.name : 'Mata Pelajaran',
        classId: formData.classId,
        className: classObj ? classObj.name : 'Rombel',
        weeklyHours: Number(formData.weeklyHours) || 4
      };

      onSavePlotting(payload);
      setIsSubmitting(false);
      onClose();
    }, 300);
  };

  const teacherOptions = teachers.map((t) => ({
    value: t.id,
    label: `${t.name} (${t.subject})`
  }));

  const subjectOptions = subjects.map((s) => ({
    value: s.id,
    label: s.name
  }));

  const classOptions = classes.map((c) => ({
    value: c.id,
    label: `${c.name} (Tingkat ${c.grade})`
  }));

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Ubah Penugasan Guru' : 'Petakan Guru Pengampu ke Rombel'}
      subtitle="Hubungkan guru pengampu mata pelajaran dengan rombongan belajar kelas tujuan."
      maxWidth="sm"
      sx={{ borderRadius: `${borderRadius}px` }}
    >
      <Box sx={{ pt: 1, pb: 1 }}>
        <Form onSubmit={handleSubmit} spacing={2.5}>
          <FormField
            select
            label="Pilih Guru Pengampu"
            required
            value={formData.teacherId}
            onChange={(e) => handleChange('teacherId', e.target.value)}
            options={teacherOptions}
            error={Boolean(errors.teacherId)}
            helperText={errors.teacherId}
          />

          <FormField
            select
            label="Pilih Mata Pelajaran"
            required
            value={formData.subjectId}
            onChange={(e) => handleChange('subjectId', e.target.value)}
            options={subjectOptions}
            error={Boolean(errors.subjectId)}
            helperText={errors.subjectId}
          />

          <FormRow spacing={2}>
            <FormField
              select
              label="Rombongan Belajar (Kelas)"
              required
              value={formData.classId}
              onChange={(e) => handleChange('classId', e.target.value)}
              options={classOptions}
              error={Boolean(errors.classId)}
              helperText={errors.classId}
            />

            <FormField
              label="Alokasi Jam Tatap Muka (JP)"
              type="number"
              value={formData.weeklyHours}
              onChange={(e) => handleChange('weeklyHours', Number(e.target.value))}
              helperText="Jam per minggu di rombel ini"
            />
          </FormRow>

          <FormActions
            onCancel={onClose}
            cancelLabel="Batal"
            submitLabel={isEdit ? 'Perbarui Penugasan' : 'Simpan Pemetaan'}
            submitColor="secondary"
            loading={isSubmitting}
          />
        </Form>
      </Box>
    </Modal>
  );
}

PlottingFormModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  plottingToEdit: PropTypes.object,
  teachers: PropTypes.array.isRequired,
  subjects: PropTypes.array.isRequired,
  classes: PropTypes.array.isRequired,
  onSavePlotting: PropTypes.func.isRequired
};

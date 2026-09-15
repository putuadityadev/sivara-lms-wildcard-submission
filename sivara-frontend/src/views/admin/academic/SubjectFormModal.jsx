// ==============================|| SUBJECT FORM MODAL ||============================== //

import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';

// material-ui
import Box from '@mui/material/Box';

// project imports
import Modal from 'ui-component/extended/Modal';
import { Form, FormRow, FormField, FormActions } from 'ui-component/extended/Form';
import useConfig from 'hooks/useConfig';

const SUBJECT_CATEGORIES = [
  'Wajib Nasional',
  'Muatan Lokal',
  'Pilihan / Peminatan'
];

export default function SubjectFormModal({
  open,
  onClose,
  subjectToEdit = null,
  onSaveSubject
}) {
  const {
    state: { borderRadius }
  } = useConfig();
  const isEdit = Boolean(subjectToEdit);

  const [formData, setFormData] = useState({
    code: '',
    name: '',
    category: 'Wajib Nasional',
    weeklyHours: 4,
    kktp: 75,
    curriculum: 'Kurikulum Merdeka'
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (subjectToEdit) {
      setFormData({
        code: subjectToEdit.code || '',
        name: subjectToEdit.name || '',
        category: subjectToEdit.category || 'Wajib Nasional',
        weeklyHours: subjectToEdit.weeklyHours || 4,
        kktp: subjectToEdit.kktp || 75,
        curriculum: subjectToEdit.curriculum || 'Kurikulum Merdeka'
      });
    } else {
      setFormData({
        code: '',
        name: '',
        category: 'Wajib Nasional',
        weeklyHours: 4,
        kktp: 75,
        curriculum: 'Kurikulum Merdeka'
      });
    }
    setErrors({});
  }, [subjectToEdit, open]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.code.trim()) newErrors.code = 'Kode mata pelajaran wajib diisi';
    if (!formData.name.trim()) newErrors.name = 'Nama mata pelajaran wajib diisi';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const type =
        formData.category === 'Muatan Lokal'
          ? 'ELECTIVE'
          : formData.category === 'Pilihan / Peminatan'
            ? 'PRACTICAL'
            : 'CORE';

      const payload = {
        name: formData.name.trim(),
        code: formData.code.trim().toUpperCase(),
        description: `${formData.category} - ${formData.curriculum}`,
        type,
        weeklyHours: Number(formData.weeklyHours) || 4,
        kktp: Number(formData.kktp) || 75,
        category: formData.category,
        curriculum: formData.curriculum
      };

      await onSaveSubject(payload);
      onClose();
    } catch (err) {
      console.error('Error submitting subject form:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const categoryOptions = SUBJECT_CATEGORIES.map((cat) => ({
    value: cat,
    label: cat
  }));

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Ubah Mata Pelajaran' : 'Tambah Mata Pelajaran Baru'}
      subtitle="Definisikan mata pelajaran kurikulum dan standar kriteria ketercapaian tujuan pembelajaran."
      maxWidth="sm"
      sx={{ borderRadius: `${borderRadius}px` }}
    >
      <Box sx={{ pt: 1, pb: 1 }}>
        <Form onSubmit={handleSubmit} spacing={2.5}>
          <FormRow spacing={2}>
            <FormField
              label="Kode Mata Pelajaran"
              placeholder="Contoh: IPA-07 atau MTK-07"
              required
              value={formData.code}
              onChange={(e) => handleChange('code', e.target.value)}
              error={Boolean(errors.code)}
              helperText={errors.code}
            />

            <FormField
              select
              label="Kategori Mapel"
              value={formData.category}
              onChange={(e) => handleChange('category', e.target.value)}
              options={categoryOptions}
            />
          </FormRow>

          <FormField
            label="Nama Lengkap Mata Pelajaran"
            placeholder="Contoh: Ilmu Pengetahuan Alam (IPA)"
            required
            value={formData.name}
            onChange={(e) => handleChange('name', e.target.value)}
            error={Boolean(errors.name)}
            helperText={errors.name}
          />

          <FormRow spacing={2}>
            <FormField
              label="Beban Belajar (JP/Minggu)"
              type="number"
              value={formData.weeklyHours}
              onChange={(e) => handleChange('weeklyHours', Number(e.target.value))}
              helperText="Jumlah jam pelajaran tatap muka per rombel"
            />

            <FormField
              label="Target KKTP / KKM (Skala 100)"
              type="number"
              value={formData.kktp}
              onChange={(e) => handleChange('kktp', Number(e.target.value))}
              helperText="Kriteria Ketercapaian Pembelajaran"
            />
          </FormRow>

          <FormActions
            onCancel={onClose}
            cancelLabel="Batal"
            submitLabel={isEdit ? 'Perbarui Mapel' : 'Simpan Mapel'}
            submitColor="secondary"
            loading={isSubmitting}
          />
        </Form>
      </Box>
    </Modal>
  );
}

SubjectFormModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  subjectToEdit: PropTypes.object,
  onSaveSubject: PropTypes.func.isRequired
};

// ==============================|| ACADEMIC PERIOD MODAL (ATUR TAHUN AJARAN & SEMESTER) ||============================== //

import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';

// material-ui
import Box from '@mui/material/Box';

// project imports
import Modal from 'ui-component/extended/Modal';
import { Form, FormRow, FormField, FormActions } from 'ui-component/extended/Form';
import useConfig from 'hooks/useConfig';

export default function AcademicPeriodModal({ open, onClose, period, onSavePeriod }) {
  const {
    state: { borderRadius }
  } = useConfig();

  const [formData, setFormData] = useState({
    year: '2026/2027',
    semester: 'Ganjil',
    startDate: '2026-07-13',
    endDate: '2026-12-19',
    curriculumName: 'Kurikulum Merdeka (Fase D)'
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (period) {
      setFormData({
        year: period.year || '2026/2027',
        semester: period.semester || 'Ganjil',
        startDate: period.startDate || '2026-07-13',
        endDate: period.endDate || '2026-12-19',
        curriculumName: period.curriculumName || 'Kurikulum Merdeka (Fase D)'
      });
    }
  }, [period, open]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSavePeriod({
        ...period,
        ...formData
      });
      onClose();
    } catch (err) {
      console.error('Error saving academic period:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const yearOptions = [
    { value: '2025/2026', label: 'Tahun Ajaran 2025/2026' },
    { value: '2026/2027', label: 'Tahun Ajaran 2026/2027 (Aktif)' },
    { value: '2027/2028', label: 'Tahun Ajaran 2027/2028' }
  ];

  const semesterOptions = [
    { value: 'Ganjil', label: 'Semester Ganjil' },
    { value: 'Genap', label: 'Semester Genap' }
  ];

  const curriculumOptions = [
    { value: 'Kurikulum Merdeka (Fase D)', label: 'Kurikulum Merdeka (Fase D - SMP)' },
    { value: 'Kurikulum Merdeka (Fase E/F)', label: 'Kurikulum Merdeka (Fase E/F - SMA/SMK)' },
    { value: 'Kurikulum 2013 (K-13)', label: 'Kurikulum 2013 Revisi' }
  ];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Atur Periode Tahun Ajaran & Semester"
      subtitle="Perubahan periode akademik akan menjadi rujukan aktif bagi seluruh modul KBM dan rapor sekolah."
      maxWidth="sm"
      sx={{ borderRadius: `${borderRadius}px` }}
    >
      <Box sx={{ pt: 1, pb: 1 }}>
        <Form onSubmit={handleSubmit} spacing={2.5}>
          <FormRow spacing={2}>
            <FormField
              select
              label="Tahun Ajaran"
              required
              value={formData.year}
              onChange={(e) => handleChange('year', e.target.value)}
              options={yearOptions}
            />

            <FormField
              select
              label="Semester"
              required
              value={formData.semester}
              onChange={(e) => handleChange('semester', e.target.value)}
              options={semesterOptions}
            />
          </FormRow>

          <FormField
            select
            label="Standar Kurikulum Sekolah"
            value={formData.curriculumName}
            onChange={(e) => handleChange('curriculumName', e.target.value)}
            options={curriculumOptions}
          />

          <FormRow spacing={2}>
            <FormField
              label="Tanggal Mulai KBM"
              type="date"
              required
              value={formData.startDate}
              onChange={(e) => handleChange('startDate', e.target.value)}
            />

            <FormField
              label="Tanggal Selesai Semester"
              type="date"
              required
              value={formData.endDate}
              onChange={(e) => handleChange('endDate', e.target.value)}
            />
          </FormRow>

          <FormActions
            onCancel={onClose}
            cancelLabel="Batal"
            submitLabel="Simpan Periode"
            submitColor="secondary"
            loading={isSubmitting}
          />
        </Form>
      </Box>
    </Modal>
  );
}

AcademicPeriodModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  period: PropTypes.object,
  onSavePeriod: PropTypes.func.isRequired
};

// ==============================|| SIVARA LMS — SCHEDULE SUPERVISION MODAL ||============================== //

import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';

// material-ui
import Box from '@mui/material/Box';
import MenuItem from '@mui/material/MenuItem';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';

// project imports
import Modal from 'ui-component/extended/Modal';
import { Form, FormRow, FormField, FormActions } from 'ui-component/extended/Form';
import useConfig from 'hooks/useConfig';
import { getTeachersApi } from 'api/adminUsers';
import { getActiveAcademicYearApi } from 'api/adminAcademic';
import { createSupervisionApi } from 'api/supervision';
import { getErrorMessage } from 'utils/errorMessage';

export default function ScheduleSupervisionModal({
  open,
  onClose,
  onSaveSchedule,
  teachers = []
}) {
  const {
    state: { borderRadius }
  } = useConfig();

  const [teacherList, setTeacherList] = useState(teachers || []);
  const [academicYearId, setAcademicYearId] = useState(null);
  const [loadingData, setLoadingData] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  const [formData, setFormData] = useState({
    teacherId: '',
    subject: 'Ilmu Pengetahuan Alam (IPA)',
    classId: '7-A',
    className: 'Kelas 7-A',
    topic: '',
    scheduledDate: new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10),
    scheduledTime: '08:00 - 09:20 WITA (2 JP)',
    fokusPerilaku: 'Penerapan Pembelajaran Berdiferensiasi & Keterlibatan Siswa'
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch teachers and active academic year when modal opens
  useEffect(() => {
    if (!open) return;

    let isMounted = true;
    async function loadPrerequisites() {
      try {
        setLoadingData(true);
        setErrorMessage(null);

        const [teachersRes, activeYearRes] = await Promise.allSettled([
          getTeachersApi(),
          getActiveAcademicYearApi()
        ]);

        if (!isMounted) return;

        if (activeYearRes.status === 'fulfilled' && activeYearRes.value) {
          const raw = activeYearRes.value;
          const year = raw?.data && typeof raw.data === 'object' && raw.data.id ? raw.data : raw;
          if (year?.id) {
            setAcademicYearId(year.id);
          }
        }

        if (teachersRes.status === 'fulfilled' && Array.isArray(teachersRes.value) && teachersRes.value.length > 0) {
          const formatted = teachersRes.value.map((t) => ({
            id: t.id,
            name: t.fullName || t.name || 'Guru SIVARA',
            subject: t.teacherProfile?.specialization || t.subjects?.[0]?.name || 'Mata Pelajaran Umum',
            nip: t.teacherProfile?.employeeNumber || t.IDNumber || '-'
          }));
          setTeacherList(formatted);
          if (formatted.length > 0 && !formData.teacherId) {
            setFormData((prev) => ({
              ...prev,
              teacherId: formatted[0].id,
              subject: formatted[0].subject || 'Ilmu Pengetahuan Alam (IPA)'
            }));
          }
        }
      } catch (err) {
        console.error('Failed to load supervision prerequisites:', err);
      } finally {
        if (isMounted) setLoadingData(false);
      }
    }

    loadPrerequisites();
  }, [open]);

  if (!open) return null;

  const handleTeacherChange = (tchId) => {
    const found = teacherList.find((t) => t.id === tchId);
    if (found) {
      setFormData((prev) => ({
        ...prev,
        teacherId: found.id,
        subject: found.subject || 'Mata Pelajaran Umum'
      }));
    }
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!formData.teacherId) {
      setErrorMessage('Silakan pilih guru sasaran terlebih dahulu.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const teacherObj = teacherList.find((t) => t.id === formData.teacherId);
      const payload = {
        title: `Supervisi: ${formData.subject} (${formData.className}) - ${formData.topic || 'Kunjungan Observasi'}`,
        description: formData.topic ? `${formData.topic}. Fokus: ${formData.fokusPerilaku}` : formData.fokusPerilaku,
        type: 'FORMAL_SUPERVISION',
        scheduledDate: formData.scheduledDate,
        teacherId: formData.teacherId,
        academicYearId: academicYearId || '11111111-1111-1111-1111-111111111111'
      };

      const created = await createSupervisionApi(payload);
      onSaveSchedule({
        ...created,
        teacherName: teacherObj ? teacherObj.name : 'Guru',
        nip: teacherObj ? teacherObj.nip : '-',
        subject: formData.subject,
        className: formData.className,
        scheduledTime: formData.scheduledTime,
        status: 'scheduled'
      });
      onClose();
    } catch (err) {
      console.error('Failed to create supervision schedule:', err);
      setErrorMessage(getErrorMessage(err, 'Gagal menyimpan jadwal supervisi. Silakan periksa kembali data yang dimasukkan.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Jadwalkan Kunjungan Supervisi Baru"
      subtitle="Tetapkan dewan guru, mata pelajaran, rombel sasaran, dan tanggal kunjungan observasi kelas."
      maxWidth="sm"
      sx={{ borderRadius: `${borderRadius}px` }}
    >
      <Box sx={{ pt: 1 }}>
        {errorMessage && (
          <Alert severity="error" sx={{ mb: 2, borderRadius: '8px' }}>
            {errorMessage}
          </Alert>
        )}

        {loadingData ? (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', py: 4, gap: 1.5 }}>
            <CircularProgress size={24} />
            <Box component="span" sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>
              Memuat data dewan guru...
            </Box>
          </Box>
        ) : (
          <Form onSubmit={handleSubmit} spacing={2.5}>
            <FormField
              select
              label="Pilih Guru Sasaran"
              value={formData.teacherId}
              onChange={(e) => handleTeacherChange(e.target.value)}
              required
            >
              {teacherList.map((t) => (
                <MenuItem key={t.id} value={t.id}>
                  {t.name} — {t.subject}
                </MenuItem>
              ))}
            </FormField>

            <FormRow spacing={2}>
              <FormField
                label="Mata Pelajaran"
                value={formData.subject}
                onChange={(e) => handleChange('subject', e.target.value)}
                required
              />

              <FormField
                select
                label="Rombel Sasaran"
                value={formData.className}
                onChange={(e) => handleChange('className', e.target.value)}
              >
                <MenuItem value="Kelas 7-A">Kelas 7-A</MenuItem>
                <MenuItem value="Kelas 7-B">Kelas 7-B</MenuItem>
                <MenuItem value="Kelas 7-C">Kelas 7-C</MenuItem>
                <MenuItem value="Kelas 8-A">Kelas 8-A</MenuItem>
                <MenuItem value="Kelas 8-B">Kelas 8-B</MenuItem>
                <MenuItem value="Kelas 8-C">Kelas 8-C</MenuItem>
                <MenuItem value="Kelas 9-A">Kelas 9-A</MenuItem>
                <MenuItem value="Kelas 9-B">Kelas 9-B</MenuItem>
              </FormField>
            </FormRow>

            <FormField
              label="Materi / Topik KBM yang Diobservasi"
              value={formData.topic}
              onChange={(e) => handleChange('topic', e.target.value)}
              placeholder="Contoh: Klasifikasi Makhluk Hidup / Aljabar Berbasis Masalah"
              required
            />

            <FormRow spacing={2}>
              <FormField
                type="date"
                label="Tanggal Kunjungan Kelas"
                value={formData.scheduledDate}
                onChange={(e) => handleChange('scheduledDate', e.target.value)}
                required
              />

              <FormField
                label="Alokasi Waktu KBM"
                value={formData.scheduledTime}
                onChange={(e) => handleChange('scheduledTime', e.target.value)}
                placeholder="08:00 - 09:20 WITA (2 JP)"
              />
            </FormRow>

            <FormField
              multiline
              rows={2}
              label="Kesepakatan Fokus Perilaku Pra-Observasi"
              value={formData.fokusPerilaku}
              onChange={(e) => handleChange('fokusPerilaku', e.target.value)}
              placeholder="Fokus yang disepakati untuk diobservasi..."
              helperText="Catatan kesepakatan awal target perilaku sebelum pelaksanaan observasi kelas (Formulir A)"
            />

            <FormActions
              onCancel={onClose}
              cancelText="Batal"
              submitText="Jadwalkan Kunjungan"
              isSubmitting={isSubmitting}
            />
          </Form>
        )}
      </Box>
    </Modal>
  );
}

ScheduleSupervisionModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSaveSchedule: PropTypes.func.isRequired,
  teachers: PropTypes.array
};

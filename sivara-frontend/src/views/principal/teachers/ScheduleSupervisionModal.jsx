// ==============================|| SIVARA LMS — SCHEDULE SUPERVISION MODAL ||============================== //

import { useState } from 'react';
import PropTypes from 'prop-types';

// material-ui
import Box from '@mui/material/Box';
import MenuItem from '@mui/material/MenuItem';

// project imports
import Modal from 'ui-component/extended/Modal';
import { Form, FormRow, FormField, FormActions } from 'ui-component/extended/Form';
import useConfig from 'hooks/useConfig';

const DEFAULT_TEACHERS = [
  { id: 'tch-01', name: 'Ni Made Candrawati, S.Pd.', subject: 'Ilmu Pengetahuan Alam (IPA)', nip: '198403152009022003' },
  { id: 'tch-02', name: 'Dra. Ni Putu Suartini, M.Pd.', subject: 'Matematika', nip: '197605122000032001' },
  { id: 'tch-03', name: 'I Wayan Sudarma, S.Pd.', subject: 'Bahasa Indonesia', nip: '198907202015051002' }
];

export default function ScheduleSupervisionModal({
  open,
  onClose,
  onSaveSchedule,
  teachers = DEFAULT_TEACHERS
}) {
  const {
    state: { borderRadius }
  } = useConfig();

  const teacherList = teachers && teachers.length > 0 ? teachers : DEFAULT_TEACHERS;

  const [formData, setFormData] = useState({
    teacherId: teacherList[0]?.id || '',
    subject: teacherList[0]?.subject || 'Ilmu Pengetahuan Alam (IPA)',
    classId: '7-A',
    className: 'Kelas 7-A',
    topic: '',
    scheduledDate: '2026-09-28',
    scheduledTime: '08:00 - 09:20 WITA (2 JP)',
    fokusPerilaku: 'Penerapan Pembelajaran Berdiferensiasi & Keterlibatan Siswa'
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Hook return check AFTER state
  if (!open) return null;

  const handleTeacherChange = (tchId) => {
    const found = teacherList.find((t) => t.id === tchId);
    if (found) {
      setFormData((prev) => ({
        ...prev,
        teacherId: found.id,
        subject: found.subject || found.subjects?.[0] || 'Umum',
        className: found.classesTaught?.[0] || 'Kelas 7-A'
      }));
    }
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setIsSubmitting(true);

    const teacherObj = teacherList.find((t) => t.id === formData.teacherId);

    setTimeout(() => {
      onSaveSchedule({
        id: `sup-${Date.now()}`,
        teacherId: formData.teacherId,
        teacherName: teacherObj ? teacherObj.name : 'Guru',
        nip: teacherObj ? teacherObj.nip : '-',
        avatar: teacherObj ? teacherObj.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase() : 'GR',
        subject: formData.subject,
        classId: formData.className.replace('Kelas ', ''),
        className: formData.className,
        topic: formData.topic || 'Pembelajaran Tematik Terpadu',
        scheduledDate: formData.scheduledDate,
        scheduledTime: formData.scheduledTime,
        status: 'scheduled',
        planningScore: 88,
        observationScore: null,
        finalScore: null,
        predicate: 'Menunggu Observasi',
        aspects: {
          planning: {
            modulAjar: 'Tersedia Lengkap',
            atp: 'Sesuai Fase D',
            kktp: 'Tersedia dengan Rubrik',
            asesmenDiagnostik: 'Tes kesiapan awal'
          },
          observation: {
            fokusPerilaku: formData.fokusPerilaku,
            apersepsiScore: null,
            diferensiasiScore: null,
            interaksiScore: null,
            refleksiScore: null,
            catatanFaktual: ''
          },
          feedback: {
            kekuatan: '',
            areaPengembangan: '',
            rencanaTindakLanjut: '',
            targetPenyelesaian: ''
          }
        }
      });
      setIsSubmitting(false);
      onClose();
    }, 250);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Jadwalkan Kunjungan Supervisi Baru"
      subtitle="Tetapkan guru, mata pelajaran, rombel sasaran, dan tanggal kunjungan observasi kelas."
      maxWidth="sm"
      sx={{ borderRadius: `${borderRadius}px` }}
    >
      <Box sx={{ pt: 1 }}>
        <Form onSubmit={handleSubmit} spacing={2.5}>
          <FormField
            select
            label="Pilih Guru Sasaran"
            value={formData.teacherId}
            onChange={(e) => handleTeacherChange(e.target.value)}
          >
            {teacherList.map((t) => (
              <MenuItem key={t.id} value={t.id}>
                {t.name} — {t.subject || t.subjects?.[0]}
              </MenuItem>
            ))}
          </FormField>

          <FormRow spacing={2}>
            <FormField
              label="Mata Pelajaran"
              value={formData.subject}
              onChange={(e) => handleChange('subject', e.target.value)}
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
            placeholder="Contoh: Eksplorasi Ekosistem / Aljabar Berbasis Masalah"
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
            helperText="Catatan kesepakatan awal target perilaku sebelum pelaksanaan observasi kelas"
          />

          <FormActions
            onCancel={onClose}
            cancelText="Batal"
            submitText="Jadwalkan Kunjungan"
            isSubmitting={isSubmitting}
          />
        </Form>
      </Box>
    </Modal>
  );
}

ScheduleSupervisionModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSaveSchedule: PropTypes.func.isRequired
};

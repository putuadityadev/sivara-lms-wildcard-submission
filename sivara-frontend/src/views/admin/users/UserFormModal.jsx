// ==============================|| USER CREATE / EDIT MODAL (CLEAN & STANDARDIZED WITH TEACHER FORM PATTERN) ||============================== //

import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';

// project imports
import Modal from 'ui-component/extended/Modal';
import { Form, FormRow, FormField, FormActions } from 'ui-component/extended/Form';
import useConfig from 'hooks/useConfig';
import { AVAILABLE_CLASSES, AVAILABLE_SUBJECTS, AVAILABLE_DEPARTMENTS } from './mockUsersData';

export default function UserFormModal({
  open,
  onClose,
  onSaveUser,
  userToEdit = null,
  userType = 'student' // 'student' | 'teacher' | 'staff'
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();
  const isEdit = Boolean(userToEdit);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    gender: 'L',
    email: '',
    phone: '',
    // Student
    nis: '',
    nisn: '',
    rombelId: '7-A',
    parentName: '',
    parentPhone: '',
    address: '',
    // Teacher
    nip: '',
    nuptk: '',
    subject: 'Ilmu Pengetahuan Alam (IPA)',
    employmentType: 'PNS',
    teachingHours: 24,
    homeroomClass: '',
    // Staff
    roleTitle: '',
    department: 'Tata Usaha & Kepegawaian',
    accessLevel: 'Staff Admin'
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync state on open/edit
  useEffect(() => {
    if (userToEdit) {
      setFormData({
        name: userToEdit.name || '',
        gender: userToEdit.gender || 'L',
        email: userToEdit.email || '',
        phone: userToEdit.phone || '',
        nis: userToEdit.nis || '',
        nisn: userToEdit.nisn || '',
        rombelId: userToEdit.rombelId || '7-A',
        parentName: userToEdit.parentName || '',
        parentPhone: userToEdit.parentPhone || '',
        address: userToEdit.address || '',
        nip: userToEdit.nip || '',
        nuptk: userToEdit.nuptk || '',
        subject: userToEdit.subject || 'Ilmu Pengetahuan Alam (IPA)',
        employmentType: userToEdit.employmentType || 'PNS',
        teachingHours: userToEdit.teachingHours || 24,
        homeroomClass: userToEdit.homeroomClass ? userToEdit.homeroomClass.replace('Kelas ', '') : '',
        roleTitle: userToEdit.roleTitle || '',
        department: userToEdit.department || 'Tata Usaha & Kepegawaian',
        accessLevel: userToEdit.accessLevel || 'Staff Admin'
      });
    } else {
      setFormData({
        name: '',
        gender: 'L',
        email: '',
        phone: '',
        nis: '',
        nisn: '',
        rombelId: '7-A',
        parentName: '',
        parentPhone: '',
        address: '',
        nip: '',
        nuptk: '',
        subject: 'Ilmu Pengetahuan Alam (IPA)',
        employmentType: 'PNS',
        teachingHours: 24,
        homeroomClass: '',
        roleTitle: '',
        department: 'Tata Usaha & Kepegawaian',
        accessLevel: 'Staff Admin'
      });
    }
    setErrors({});
  }, [userToEdit, open, userType]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Nama lengkap wajib diisi';
    if (!formData.email.trim()) {
      newErrors.email = 'Email resmi sekolah wajib diisi';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Format email tidak valid';
    }

    if (userType === 'student') {
      if (!formData.nis.trim()) newErrors.nis = 'NIS wajib diisi';
    } else if (userType === 'teacher') {
      if (!formData.subject.trim()) newErrors.subject = 'Mata pelajaran wajib dipilih';
    } else if (userType === 'staff') {
      if (!formData.roleTitle.trim()) newErrors.roleTitle = 'Jabatan staf wajib diisi';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);

    setTimeout(() => {
      let className = '';
      let homeroomTeacher = '';
      if (userType === 'student') {
        const found = AVAILABLE_CLASSES.find((c) => c.id === formData.rombelId);
        className = found ? found.label : `Kelas ${formData.rombelId}`;
        homeroomTeacher = formData.rombelId === '7-A' ? 'Aditya Pratama, S.Pd.' : 'Siti Rahmawati, M.Pd.';
      }

      const payload = {
        ...formData,
        id: userToEdit ? userToEdit.id : `usr_${userType}_${Date.now().toString().slice(-4)}`,
        className: userType === 'student' ? className : undefined,
        homeroomTeacher: userType === 'student' ? homeroomTeacher : undefined,
        homeroomClass:
          userType === 'teacher' && formData.homeroomClass ? `Kelas ${formData.homeroomClass}` : null,
        subjects: userType === 'teacher' ? [formData.subject] : undefined,
        classesTaught:
          userType === 'teacher' ? userToEdit?.classesTaught || ['Kelas 7-A', 'Kelas 7-B'] : undefined,
        attendanceRate: userToEdit?.attendanceRate || 100,
        avgScore: userToEdit?.avgScore || 85.0
      };

      onSaveUser(payload);
      setIsSubmitting(false);
      onClose();
    }, 300);
  };

  const roleLabel =
    userType === 'student' ? 'Siswa' : userType === 'teacher' ? 'Guru' : 'Tenaga Kependidikan';

  // Select Option Lists
  const genderOptions = [
    { value: 'L', label: 'Laki-laki' },
    { value: 'P', label: 'Perempuan' }
  ];

  const classOptions = AVAILABLE_CLASSES.map((c) => ({
    value: c.id,
    label: c.label
  }));

  const subjectOptions = AVAILABLE_SUBJECTS.map((sub) => ({
    value: sub,
    label: sub
  }));

  const employmentOptions = [
    { value: 'PNS', label: 'PNS (Aparatur Sipil Negara)' },
    { value: 'PPPK', label: 'PPPK' },
    { value: 'GTT / Honorer', label: 'GTT / Guru Honorer' }
  ];

  const homeroomOptions = [
    { value: '', label: 'Bukan Wali Kelas' },
    ...AVAILABLE_CLASSES.map((c) => ({
      value: c.id,
      label: `Wali ${c.label}`
    }))
  ];

  const departmentOptions = AVAILABLE_DEPARTMENTS.map((dept) => ({
    value: dept,
    label: dept
  }));

  const accessLevelOptions = [
    { value: 'Super Admin', label: 'Super Admin' },
    { value: 'Staff Admin', label: 'Staff Admin' },
    { value: 'Operator', label: 'Operator' }
  ];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? `Ubah Data ${roleLabel}` : `Tambah ${roleLabel} Baru`}
      subtitle={`Kelola data akun dan informasi direktori ${roleLabel.toLowerCase()} sekolah.`}
      maxWidth="md"
      sx={{ borderRadius: `${borderRadius}px` }}
    >
      <Box sx={{ pt: 1, pb: 1 }}>
        <Form onSubmit={handleSubmit} spacing={2.5}>
          {/* Row 1: Nama & Gender */}
          <FormRow spacing={2}>
            <FormField
              label="Nama Lengkap"
              required
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              error={Boolean(errors.name)}
              helperText={errors.name}
            />

            <FormField
              select
              label="Jenis Kelamin"
              value={formData.gender}
              onChange={(e) => handleChange('gender', e.target.value)}
              options={genderOptions}
            />
          </FormRow>

          {/* Row 2: Email & No Telpon */}
          <FormRow spacing={2}>
            <FormField
              label="Email Resmi Sekolah"
              type="email"
              required
              value={formData.email}
              onChange={(e) => handleChange('email', e.target.value)}
              error={Boolean(errors.email)}
              helperText={errors.email}
            />

            <FormField
              label="Nomor Telepon / WhatsApp"
              value={formData.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
            />
          </FormRow>

          {/* ================= FIELDS: SISWA ================= */}
          {userType === 'student' && (
            <>
              <FormRow spacing={2}>
                <FormField
                  label="Nomor Induk Siswa (NIS)"
                  required
                  value={formData.nis}
                  onChange={(e) => handleChange('nis', e.target.value)}
                  error={Boolean(errors.nis)}
                  helperText={errors.nis}
                />

                <FormField
                  label="NISN (10 Digit)"
                  value={formData.nisn}
                  onChange={(e) => handleChange('nisn', e.target.value)}
                />

                <FormField
                  select
                  label="Kelas / Rombel"
                  required
                  value={formData.rombelId}
                  onChange={(e) => handleChange('rombelId', e.target.value)}
                  options={classOptions}
                />
              </FormRow>

              <FormRow spacing={2}>
                <FormField
                  label="Nama Orang Tua / Wali"
                  value={formData.parentName}
                  onChange={(e) => handleChange('parentName', e.target.value)}
                />

                <FormField
                  label="No. WhatsApp Orang Tua"
                  value={formData.parentPhone}
                  onChange={(e) => handleChange('parentPhone', e.target.value)}
                />
              </FormRow>

              <FormField
                label="Alamat Domisili"
                multiline
                rows={2}
                value={formData.address}
                onChange={(e) => handleChange('address', e.target.value)}
              />
            </>
          )}

          {/* ================= FIELDS: GURU ================= */}
          {userType === 'teacher' && (
            <>
              <FormRow spacing={2}>
                <FormField
                  label="NIP (PNS/PPPK)"
                  value={formData.nip}
                  onChange={(e) => handleChange('nip', e.target.value)}
                />

                <FormField
                  select
                  label="Status Kepegawaian"
                  value={formData.employmentType}
                  onChange={(e) => handleChange('employmentType', e.target.value)}
                  options={employmentOptions}
                />
              </FormRow>

              <FormRow spacing={2}>
                <FormField
                  select
                  label="Mata Pelajaran Utama"
                  required
                  value={formData.subject}
                  onChange={(e) => handleChange('subject', e.target.value)}
                  options={subjectOptions}
                  error={Boolean(errors.subject)}
                  helperText={errors.subject}
                />

                <FormField
                  select
                  label="Tugas Wali Kelas"
                  value={formData.homeroomClass}
                  onChange={(e) => handleChange('homeroomClass', e.target.value)}
                  options={homeroomOptions}
                />

                <FormField
                  label="Beban Jam (Jam/Minggu)"
                  type="number"
                  value={formData.teachingHours}
                  onChange={(e) => handleChange('teachingHours', Number(e.target.value))}
                />
              </FormRow>
            </>
          )}

          {/* ================= FIELDS: TENDIK ================= */}
          {userType === 'staff' && (
            <>
              <FormRow spacing={2}>
                <FormField
                  label="Jabatan / Posisi Kerja"
                  required
                  value={formData.roleTitle}
                  onChange={(e) => handleChange('roleTitle', e.target.value)}
                  error={Boolean(errors.roleTitle)}
                  helperText={errors.roleTitle}
                />

                <FormField
                  label="NIP Staf (Opsional)"
                  value={formData.nip}
                  onChange={(e) => handleChange('nip', e.target.value)}
                />
              </FormRow>

              <FormRow spacing={2}>
                <FormField
                  select
                  label="Unit Kerja / Departemen"
                  value={formData.department}
                  onChange={(e) => handleChange('department', e.target.value)}
                  options={departmentOptions}
                />

                <FormField
                  select
                  label="Level Hak Akses"
                  value={formData.accessLevel}
                  onChange={(e) => handleChange('accessLevel', e.target.value)}
                  options={accessLevelOptions}
                />
              </FormRow>
            </>
          )}

          {/* Form Action Footer */}
          <FormActions
            onCancel={onClose}
            cancelLabel="Batal"
            submitLabel={isEdit ? 'Perbarui Data' : `Simpan ${roleLabel}`}
            submitColor="secondary"
            loading={isSubmitting}
          />
        </Form>
      </Box>
    </Modal>
  );
}

UserFormModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSaveUser: PropTypes.func.isRequired,
  userToEdit: PropTypes.object,
  userType: PropTypes.oneOf(['student', 'teacher', 'staff'])
};

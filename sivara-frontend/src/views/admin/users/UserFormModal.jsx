import { useState, useEffect, useMemo } from 'react';
import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';

// project imports
import Modal from 'ui-component/extended/Modal';
import { Form, FormRow, FormField, FormActions } from 'ui-component/extended/Form';
import useConfig from 'hooks/useConfig';
import { getErrorMessage } from 'utils/errorMessage';

const DEFAULT_CLASSES = [
  { id: '7-A', label: 'Kelas 7-A' },
  { id: '7-B', label: 'Kelas 7-B' },
  { id: '7-C', label: 'Kelas 7-C' },
  { id: '8-A', label: 'Kelas 8-A' },
  { id: '8-B', label: 'Kelas 8-B' },
  { id: '8-C', label: 'Kelas 8-C' },
  { id: '9-A', label: 'Kelas 9-A' },
  { id: '9-B', label: 'Kelas 9-B' }
];

const DEFAULT_SUBJECTS = [
  'Ilmu Pengetahuan Alam (IPA)',
  'Matematika',
  'Bahasa Indonesia',
  'Bahasa Inggris',
  'Informatika',
  'Pendidikan Jasmani & Olahraga (PJOK)',
  'Pendidikan Pancasila (PPKn)',
  'Seni Budaya',
  'Prakarya & Kewirausahaan',
  'Pendidikan Agama & Budi Pekerti'
];

const DEFAULT_DEPARTMENTS = [
  'Tata Usaha & Kepegawaian',
  'IT & Operator Dapodik',
  'Perpustakaan Sekolah',
  'Keuangan & Administrasi BOS',
  'Laboratorium & Sarpras'
];

export default function UserFormModal({
  open,
  onClose,
  onSaveUser,
  userToEdit = null,
  userType = 'student', // 'student' | 'teacher' | 'staff'
  classes = [],
  subjects = [],
  departments = []
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();
  const isEdit = Boolean(userToEdit);

  const classList = classes && classes.length > 0 
    ? classes.map((c) => ({ id: c.id, label: c.name || c.label || `Kelas ${c.id}` }))
    : DEFAULT_CLASSES;

  const subjectList = subjects && subjects.length > 0
    ? subjects.map((s) => (typeof s === 'string' ? s : s.name || s.code))
    : DEFAULT_SUBJECTS;

  const departmentList = departments && departments.length > 0
    ? departments
    : DEFAULT_DEPARTMENTS;

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    gender: 'L',
    email: '',
    phone: '',
    // Student
    nis: '',
    nisn: '',
    rombelId: '',
    parentName: '',
    parentPhone: '',
    address: '',
    // Teacher
    nip: '',
    nuptk: '',
    subject: subjectList[0] || 'Ilmu Pengetahuan Alam (IPA)',
    employmentType: 'PNS',
    teachingHours: 24,
    homeroomClass: '',
    // Staff
    roleTitle: '',
    department: departmentList[0] || 'Tata Usaha & Kepegawaian',
    accessLevel: 'Staff Admin'
  });

  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync state on open/edit
  useEffect(() => {
    const cleanValue = (val) => (!val || val === '-' ? '' : val);

    if (userToEdit) {
      setFormData({
        name: cleanValue(userToEdit.name || userToEdit.fullName),
        gender: userToEdit.gender || 'L',
        email: cleanValue(userToEdit.email),
        phone: cleanValue(userToEdit.phone || userToEdit.phoneNumber),
        nis: cleanValue(userToEdit.nis || userToEdit.IDNumber),
        nisn: cleanValue(userToEdit.nisn),
        rombelId: userToEdit.rombelId || userToEdit.classId || '',
        parentName: cleanValue(userToEdit.parentName),
        parentPhone: cleanValue(userToEdit.parentPhone),
        address: cleanValue(userToEdit.address),
        nip: cleanValue(userToEdit.nip || userToEdit.IDNumber),
        nuptk: cleanValue(userToEdit.nuptk),
        subject: userToEdit.subject || (userToEdit.subjects?.[0]) || subjectList[0] || 'Ilmu Pengetahuan Alam (IPA)',
        employmentType: userToEdit.employmentType || 'PNS',
        teachingHours: userToEdit.teachingHours || 24,
        homeroomClass: userToEdit.homeroomClass ? userToEdit.homeroomClass.replace('Kelas ', '') : '',
        roleTitle: cleanValue(userToEdit.roleTitle),
        department: userToEdit.department || departmentList[0] || 'Tata Usaha & Kepegawaian',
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
        rombelId: '',
        parentName: '',
        parentPhone: '',
        address: '',
        nip: '',
        nuptk: '',
        subject: subjectList[0] || 'Ilmu Pengetahuan Alam (IPA)',
        employmentType: 'PNS',
        teachingHours: 24,
        homeroomClass: '',
        roleTitle: '',
        department: departmentList[0] || 'Tata Usaha & Kepegawaian',
        accessLevel: 'Staff Admin'
      });
    }
    setErrors({});
    setApiError('');
  }, [userToEdit, open, userType]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    const trimmedName = (formData.name || '').trim();
    const trimmedEmail = (formData.email || '').trim();

    if (!trimmedName) {
      newErrors.name = 'Nama lengkap wajib diisi minimal 2 karakter';
    } else if (trimmedName.length < 2) {
      newErrors.name = 'Nama lengkap terlalu pendek (minimal 2 karakter)';
    }

    if (!trimmedEmail) {
      newErrors.email = 'Email resmi sekolah wajib diisi';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      newErrors.email = 'Format alamat email tidak valid (contoh: guru@sekolah.sch.id)';
    }

    if (userType === 'student') {
      if (!String(formData.nis || '').trim()) {
        newErrors.nis = 'Nomor Induk Siswa (NIS) wajib diisi';
      }
    } else if (userType === 'teacher') {
      if (!String(formData.subject || '').trim()) {
        newErrors.subject = 'Mata pelajaran utama wajib dipilih';
      }
    } else if (userType === 'principal') {
      if (!String(formData.nip || '').trim()) {
        newErrors.nip = 'NIP Kepala Sekolah wajib diisi';
      }
    } else if (userType === 'staff') {
      if (!String(formData.roleTitle || '').trim()) {
        newErrors.roleTitle = 'Nama jabatan staf wajib diisi';
      }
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
      let className = '';
      if (userType === 'student') {
        const found = classList.find((c) => c.id === formData.rombelId);
        className = found ? found.label : `Kelas ${formData.rombelId}`;
      }

      const payload = {
        ...formData,
        fullName: formData.name.trim(),
        email: formData.email.trim(),
        department: userType === 'staff' ? formData.department : undefined,
        className: userType === 'student' ? className : undefined,
        homeroomClass:
          userType === 'teacher' && formData.homeroomClass ? `Kelas ${formData.homeroomClass}` : null,
        subjects: userType === 'teacher' ? [formData.subject] : undefined,
        classesTaught:
          userType === 'teacher' ? userToEdit?.classesTaught || [] : undefined,
        attendanceRate: userToEdit?.attendanceRate ?? 100,
        avgScore: userToEdit?.avgScore ?? 85.0
      };

      await onSaveUser(payload, userToEdit?.id);
      onClose();
    } catch (err) {
      setApiError(getErrorMessage(err, 'Gagal menyimpan data pengguna. Silakan periksa kembali formulir Anda.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const roleLabel =
    userType === 'student'
      ? 'Siswa'
      : userType === 'teacher'
        ? 'Guru'
        : userType === 'principal'
          ? 'Kepala Sekolah'
          : 'Tenaga Kependidikan';

  // Select Option Lists
  const genderOptions = [
    { value: 'L', label: 'Laki-laki' },
    { value: 'P', label: 'Perempuan' }
  ];

  const classOptions = [
    { value: '', label: '-- Belum Ditentukan (Atur Nanti) --' },
    ...classList.map((c) => ({
      value: c.id,
      label: c.label
    }))
  ];

  const subjectOptions = useMemo(() => {
    const list = [...subjectList];
    if (formData.subject && !list.includes(formData.subject)) {
      list.unshift(formData.subject);
    }
    return list.map((sub) => ({
      value: sub,
      label: sub
    }));
  }, [subjectList, formData.subject]);

  const employmentOptions = [
    { value: 'PNS', label: 'PNS (Aparatur Sipil Negara)' },
    { value: 'PPPK', label: 'PPPK' },
    { value: 'GTT / Honorer', label: 'GTT / Guru Honorer' }
  ];

  const homeroomOptions = [
    { value: '', label: 'Bukan Wali Kelas' },
    ...classList.map((c) => ({
      value: c.id,
      label: `Wali ${c.label}`
    }))
  ];

  const departmentOptions = departmentList.map((dept) => ({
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
        {apiError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {apiError}
          </Alert>
        )}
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
                  value={formData.rombelId}
                  onChange={(e) => handleChange('rombelId', e.target.value)}
                  options={classOptions}
                  helperText="Opsional: dapat ditentukan saat ini atau diatur nanti di detail rombel."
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

          {/* ================= FIELDS: KEPALA SEKOLAH ================= */}
          {userType === 'principal' && (
            <FormRow spacing={2}>
              <FormField
                label="NIP Kepala Sekolah"
                required
                value={formData.nip}
                onChange={(e) => handleChange('nip', e.target.value)}
                error={Boolean(errors.nip)}
                helperText={errors.nip || 'Nomor Induk Pegawai Kepala Sekolah'}
              />

              <FormField
                label="Jabatan Struktural"
                disabled
                value="Kepala Satuan Pendidikan (Pimpinan Sekolah)"
              />
            </FormRow>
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
  userType: PropTypes.oneOf(['student', 'teacher', 'staff', 'principal'])
};

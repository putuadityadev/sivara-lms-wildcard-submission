// ==============================|| SIVARA LMS — ENROLL STUDENT MODAL (ADMIN) ||============================== //

import { useState, useEffect, useMemo } from 'react';
import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Autocomplete from '@mui/material/Autocomplete';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import Chip from '@mui/material/Chip';
import Avatar from '@mui/material/Avatar';

// icons
import { IconUserPlus, IconUserCheck, IconSchool, IconId } from '@tabler/icons-react';

// project imports
import Modal from 'ui-component/extended/Modal';
import { getEligibleStudentsForClassApi, createClassEnrollmentApi } from 'api/adminAcademic';
import useConfig from 'hooks/useConfig';

export default function EnrollStudentModal({
  open,
  onClose,
  classData,
  existingEnrollments = [],
  onSuccess
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  // State
  const [eligibleStudents, setEligibleStudents] = useState([]);
  const [isLoadingEligible, setIsLoadingEligible] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentNumber, setStudentNumber] = useState('');
  const [enrollmentDate, setEnrollmentDate] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Calculate next recommended student number
  const nextStudentNumber = useMemo(() => {
    if (!existingEnrollments || existingEnrollments.length === 0) return '01';
    const numbers = existingEnrollments
      .map((e) => parseInt(e.studentNumber, 10))
      .filter((n) => !isNaN(n));
    if (numbers.length === 0) return String(existingEnrollments.length + 1).padStart(2, '0');
    const max = Math.max(...numbers);
    return String(max + 1).padStart(2, '0');
  }, [existingEnrollments]);

  // Load eligible students when modal opens
  useEffect(() => {
    if (!open || !classData?.id) return;

    // Reset Form
    setSelectedStudent(null);
    setStudentNumber(nextStudentNumber);
    setEnrollmentDate(new Date().toISOString().split('T')[0]);
    setNotes('');
    setErrorMsg('');

    const fetchEligible = async () => {
      setIsLoadingEligible(true);
      try {
        const students = await getEligibleStudentsForClassApi(classData.id);
        setEligibleStudents(Array.isArray(students) ? students : []);
      } catch (err) {
        console.error('Error fetching eligible students:', err);
        setErrorMsg(err?.message || 'Gagal memuat kandidat siswa yang memenuhi syarat.');
      } finally {
        setIsLoadingEligible(false);
      }
    };

    fetchEligible();
  }, [open, classData?.id, nextStudentNumber]);

  const maxCap = classData?.maxCapacity || classData?.max_students || 34;
  const currentCount = existingEnrollments.length;
  const isClassFull = currentCount >= maxCap;

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!selectedStudent) {
      setErrorMsg('Silakan pilih salah satu siswa dari daftar.');
      return;
    }
    if (!studentNumber.trim()) {
      setErrorMsg('Nomor urut / absen siswa wajib diisi.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    try {
      const payload = {
        student_id: selectedStudent.id,
        class_id: classData.id,
        student_number: studentNumber.trim(),
        status: 'ACTIVE',
        enrollment_date: enrollmentDate
          ? new Date(enrollmentDate).toISOString()
          : new Date().toISOString(),
        notes: notes.trim() || undefined
      };

      await createClassEnrollmentApi(payload);
      onSuccess(selectedStudent.fullName || selectedStudent.name || 'Siswa');
      onClose();
    } catch (err) {
      console.error('Error enrolling student:', err);
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        'Gagal mendaftarkan siswa ke rombongan belajar.';
      setErrorMsg(Array.isArray(msg) ? msg.join(', ') : msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Tambah Siswa ke Rombel ${classData?.name || ''}`}
      subtitle={`Daftarkan peserta didik tingkat ${classData?.level || ''} yang berstatus belum memiliki rombel.`}
      maxWidth="sm"
    >
      <Box component="form" onSubmit={handleSubmit} sx={{ pt: 1 }}>
        {/* Class Context Banner */}
        <Stack
          direction="row"
          spacing={1}
          sx={{
            mb: 2.5,
            p: 1.5,
            bgcolor: 'grey.50',
            borderRadius: `${borderRadius}px`,
            border: `1px solid ${theme.palette.grey[200]}`,
            flexWrap: 'wrap',
            gap: 1
          }}
        >
          <Chip
            icon={<IconSchool size="15px" color={theme.palette.secondary.dark} />}
            label={`Rombel: ${classData?.name || '-'}`}
            size="small"
            sx={{ fontWeight: 600, bgcolor: 'secondary.light', color: 'secondary.dark' }}
          />
          <Chip
            label={`Tingkat: ${classData?.level || '-'}`}
            size="small"
            sx={{ fontWeight: 500, bgcolor: 'grey.100', color: 'grey.800' }}
          />
          <Chip
            label={`Kapasitas: ${currentCount} / ${maxCap} Siswa`}
            size="small"
            color={isClassFull ? 'error' : 'default'}
            sx={{ fontWeight: 500 }}
          />
        </Stack>

        {/* Alerts */}
        {isClassFull && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            Kapasitas rombel telah mencapai batas maksimum ({maxCap} siswa). Anda mungkin perlu menambah kapasitas rombel terlebih dahulu.
          </Alert>
        )}

        {errorMsg && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {errorMsg}
          </Alert>
        )}

        {/* Loading state for eligible students */}
        {isLoadingEligible ? (
          <Box sx={{ py: 5, textAlign: 'center' }}>
            <CircularProgress size={28} color="secondary" />
            <Typography variant="body2" sx={{ mt: 1.5, color: 'text.secondary' }}>
              Memuat daftar siswa tingkat {classData?.level} yang belum terdaftar...
            </Typography>
          </Box>
        ) : eligibleStudents.length === 0 ? (
          <Alert severity="info" sx={{ mb: 2 }}>
            Tidak ada siswa tingkat {classData?.level} yang berstatus bebas rombel. Seluruh siswa telah terdaftar pada rombel aktif atau belum ada akun siswa baru untuk tingkat ini.
          </Alert>
        ) : (
          <Stack spacing={2.5}>
            {/* Student Selector */}
            <Autocomplete
              options={eligibleStudents}
              getOptionLabel={(option) =>
                `${option.fullName || option.name} (${option.IDNumber || option.id_number || option.profile?.nisn || '-'})`
              }
              value={selectedStudent}
              onChange={(event, newValue) => {
                setSelectedStudent(newValue);
                if (errorMsg) setErrorMsg('');
              }}
              renderOption={(props, option) => {
                const { key, ...otherProps } = props;
                const nis = option.IDNumber || option.id_number || option.profile?.nisn || '-';
                return (
                  <Box
                    component="li"
                    key={key || option.id}
                    {...otherProps}
                    sx={{
                      py: 1,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.5
                    }}
                  >
                    <Avatar
                      sx={{
                        width: 32,
                        height: 32,
                        fontSize: '0.75rem',
                        bgcolor: 'secondary.light',
                        color: 'secondary.dark',
                        fontWeight: 600
                      }}
                    >
                      {(option.fullName || 'S').slice(0, 2).toUpperCase()}
                    </Avatar>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                        {option.fullName || option.name}
                      </Typography>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Typography variant="caption" sx={{ color: 'text.secondary', fontFamily: 'monospace' }}>
                          NIS: {nis}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                          • {option.email}
                        </Typography>
                      </Stack>
                    </Box>
                  </Box>
                );
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Pilih Siswa"
                  placeholder="Ketik nama atau NIS siswa..."
                  required
                  helperText="Hanya menampilkan siswa yang belum terdaftar di rombel aktif manapun."
                />
              )}
            />

            {/* Student Number & Enrollment Date */}
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label="Nomor Urut / Absen"
                required
                value={studentNumber}
                onChange={(e) => setStudentNumber(e.target.value)}
                placeholder="Contoh: 01, 02"
                helperText="Nomor urut siswa di dalam rombel"
                sx={{ flex: 1 }}
                slotProps={{
                  input: {
                    startAdornment: (
                      <Box sx={{ mr: 1, display: 'flex', alignItems: 'center', color: 'text.secondary' }}>
                        <IconId size="18px" />
                      </Box>
                    )
                  }
                }}
              />

              <TextField
                label="Tanggal Masuk Rombel"
                type="date"
                required
                value={enrollmentDate}
                onChange={(e) => setEnrollmentDate(e.target.value)}
                sx={{ flex: 1 }}
                slotProps={{
                  inputLabel: { shrink: true }
                }}
              />
            </Stack>

            {/* Additional Notes */}
            <TextField
              label="Catatan Tambahan (Opsional)"
              placeholder="Contoh: Pendaftaran tahun ajaran baru / mutasi masuk..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              multiline
              rows={2}
            />
          </Stack>
        )}

        {/* Modal Actions */}
        <Stack direction="row" spacing={1.5} justifyContent="flex-end" sx={{ mt: 3, pt: 2, borderTop: `1px solid ${theme.palette.grey[200]}` }}>
          <Button
            variant="outlined"
            color="inherit"
            onClick={onClose}
            disabled={isSubmitting}
            sx={{ borderRadius: '8px', color: 'grey.700', borderColor: 'grey.300' }}
          >
            Batal
          </Button>

          <Button
            type="submit"
            variant="contained"
            color="secondary"
            disabled={isSubmitting || !selectedStudent || isClassFull || eligibleStudents.length === 0}
            startIcon={
              isSubmitting ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <IconUserCheck size="18px" />
              )
            }
            sx={{
              borderRadius: '8px',
              minWidth: 140,
              boxShadow: 'none',
              fontWeight: 500
            }}
          >
            {isSubmitting ? 'Mendaftarkan...' : 'Daftarkan Siswa'}
          </Button>
        </Stack>
      </Box>
    </Modal>
  );
}

EnrollStudentModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  classData: PropTypes.object.isRequired,
  existingEnrollments: PropTypes.array,
  onSuccess: PropTypes.func.isRequired
};

// ==============================|| USER DETAIL VIEW (TWO-COLUMN UX WITH DATA RELATIONS) ||============================== //

import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import LinearProgress from '@mui/material/LinearProgress';

// assets & icons
import {
  IconEdit,
  IconKey,
  IconTrash,
  IconMail,
  IconPhone,
  IconMapPin,
  IconPrinter
} from '@tabler/icons-react';

import DetailBreadcrumb from 'ui-component/extended/DetailBreadcrumb';
import AnimateButton from 'ui-component/extended/AnimateButton';
import useConfig from 'hooks/useConfig';

export default function UserDetailView({
  user,
  userType = 'student', // 'student' | 'teacher' | 'staff'
  onBack,
  onEditUser,
  onResetPassword,
  onDeleteUser
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  if (!user) return null;

  const getInitials = (name = '') => {
    const parts = name.trim().split(' ');
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  const roleLabel =
    userType === 'student'
      ? 'Siswa'
      : userType === 'teacher'
        ? 'Guru'
        : userType === 'principal'
          ? 'Kepala Sekolah'
          : 'Tenaga Kependidikan';

  const teacherSubjects = user.subjects || (user.subject ? [user.subject] : []);

  return (
    <Box>
      {/* 1. TOP DETAIL BREADCRUMB STANDARD */}
      <DetailBreadcrumb
        backText={`Kembali ke Direktori ${roleLabel}`}
        title={`Detail ${roleLabel}: ${user.name}`}
        onBack={onBack}
        rightContent={
          <Stack direction="row" spacing={1}>
            <Button
              variant="outlined"
              size="small"
              startIcon={<IconPrinter size="16px" />}
              onClick={() => window.print()}
              sx={{
                borderRadius: '8px',
                borderColor: theme.palette.grey[300],
                color: 'text.primary',
                minHeight: '36px',
                px: 1.5,
                fontSize: '0.8125rem'
              }}
            >
              Cetak Profil
            </Button>
            <AnimateButton>
              <Button
                variant="contained"
                color="secondary"
                size="small"
                startIcon={<IconEdit size="16px" />}
                onClick={() => onEditUser && onEditUser(user)}
                sx={{
                  borderRadius: '8px',
                  minHeight: '36px',
                  px: 2,
                  fontSize: '0.8125rem',
                  fontWeight: 600
                }}
              >
                Edit Data
              </Button>
            </AnimateButton>
          </Stack>
        }
      />

      {/* 2. TWO-COLUMN LAYOUT */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', lg: 'row' },
          gap: 3,
          alignItems: 'flex-start'
        }}
      >
        {/* ==================== LEFT COLUMN: MAIN PROFILE & RELATIONAL DATA ==================== */}
        <Box sx={{ flex: 1, width: { xs: '100%', lg: 'calc(100% - 360px)' } }}>
          {/* Main Profile Header Card */}
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2.5, md: 3 },
              mb: 3,
              bgcolor: 'background.paper',
              borderRadius: `${borderRadius}px`,
              border: `1px solid ${theme.palette.grey[200]}`
            }}
          >
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2.5} alignItems={{ xs: 'flex-start', sm: 'center' }}>
              <Avatar
                sx={{
                  width: { xs: 60, sm: 76 },
                  height: { xs: 60, sm: 76 },
                  fontSize: { xs: '1.2rem', sm: '1.5rem' },
                  fontWeight: 600,
                  bgcolor:
                    userType === 'student'
                      ? theme.palette.success.light
                      : userType === 'teacher'
                        ? theme.palette.primary.light
                        : userType === 'principal'
                          ? theme.palette.secondary.light
                          : theme.palette.warning.light,
                  color:
                    userType === 'student'
                      ? theme.palette.success.dark
                      : userType === 'teacher'
                        ? theme.palette.primary.dark
                        : userType === 'principal'
                          ? theme.palette.secondary.dark
                          : theme.palette.warning.dark
                }}
              >
                {getInitials(user.name)}
              </Avatar>

              <Box sx={{ flex: 1 }}>
                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" sx={{ mb: 0.75, gap: 0.75 }}>
                  <Typography variant="h3" sx={{ fontWeight: 600, color: 'text.primary' }}>
                    {user.name}
                  </Typography>
                  {userType === 'student' && (
                    <Chip
                      label={user.className}
                      size="small"
                      sx={{
                        bgcolor: 'primary.light',
                        color: 'primary.dark',
                        fontWeight: 500,
                        height: '24px',
                        fontSize: '0.75rem'
                      }}
                    />
                  )}
                  {userType === 'teacher' && (
                    <Chip
                      label={user.employmentType}
                      size="small"
                      sx={{
                        bgcolor: 'warning.light',
                        color: 'warning.dark',
                        fontWeight: 600,
                        height: '24px',
                        fontSize: '0.75rem'
                      }}
                    />
                  )}
                  {userType === 'principal' && (
                    <Chip
                      label="Pimpinan Satuan Pendidikan"
                      size="small"
                      sx={{
                        bgcolor: 'secondary.light',
                        color: 'secondary.dark',
                        fontWeight: 600,
                        height: '24px',
                        fontSize: '0.75rem'
                      }}
                    />
                  )}
                  {userType === 'staff' && (
                    <Chip
                      label={user.accessLevel}
                      size="small"
                      sx={{
                        bgcolor: 'secondary.light',
                        color: 'secondary.dark',
                        fontWeight: 600,
                        height: '24px',
                        fontSize: '0.75rem'
                      }}
                    />
                  )}
                </Stack>

                <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1.5 }}>
                  {userType === 'student'
                    ? `NIS: ${user.nis} • NISN: ${user.nisn} • Angkatan ${user.joinedYear || '2026'}`
                    : userType === 'teacher'
                      ? `${user.nip !== '-' ? `NIP: ${user.nip}` : `NUPTK: ${user.nuptk || '-'}`} • Guru ${user.subject}`
                      : userType === 'principal'
                        ? `${user.nip !== '-' ? `NIP: ${user.nip}` : 'Pimpinan Satuan Pendidikan'} • Kepala Sekolah`
                        : `${user.nip !== '-' ? `NIP: ${user.nip}` : 'Staf Operasional'} • ${user.roleTitle}`}
                </Typography>

                <Stack direction="row" spacing={3} flexWrap="wrap" sx={{ gap: 1.5 }}>
                  <Stack direction="row" spacing={0.75} alignItems="center">
                    <IconMail size="16px" color={theme.palette.text.secondary} />
                    <Typography variant="caption" sx={{ color: 'text.primary', fontWeight: 500 }}>
                      {user.email}
                    </Typography>
                  </Stack>
                  <Stack direction="row" spacing={0.75} alignItems="center">
                    <IconPhone size="16px" color={theme.palette.text.secondary} />
                    <Typography variant="caption" sx={{ color: 'text.primary', fontWeight: 500 }}>
                      {user.phone}
                    </Typography>
                  </Stack>
                  {user.address && (
                    <Stack direction="row" spacing={0.75} alignItems="center">
                      <IconMapPin size="16px" color={theme.palette.text.secondary} />
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        {user.address}
                      </Typography>
                    </Stack>
                  )}
                </Stack>
              </Box>
            </Stack>
          </Paper>

          {/* ================= RELATIONAL DATA: SISWA ================= */}
          {userType === 'student' && (
            <Stack spacing={3}>
              {/* Relasi Kelas & KBM */}
              <Paper
                elevation={0}
                sx={{
                  p: { xs: 2.5, md: 3 },
                  bgcolor: 'background.paper',
                  borderRadius: `${borderRadius}px`,
                  border: `1px solid ${theme.palette.grey[200]}`
                }}
              >
                <Typography variant="h4" sx={{ fontWeight: 600, color: 'text.primary', mb: 2 }}>
                  Informasi Akademik & Rombel
                </Typography>
                <Grid container spacing={2.5}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: '8px', border: `1px solid ${theme.palette.grey[200]}` }}>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 0.5 }}>
                        Rombongan Belajar (Rombel)
                      </Typography>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary' }}>
                        {user.className}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        Wali Kelas: <strong>{user.homeroomTeacher || 'Belum Ditugaskan'}</strong>
                      </Typography>
                    </Box>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: '8px', border: `1px solid ${theme.palette.grey[200]}` }}>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 0.5 }}>
                        Tingkat Presensi Semester Ini
                      </Typography>
                      <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 0.5 }}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'success.dark' }}>
                          {user.attendanceRate}%
                        </Typography>
                        <Box sx={{ flex: 1 }}>
                          <LinearProgress
                            variant="determinate"
                            value={user.attendanceRate}
                            color="success"
                            sx={{ height: 6, borderRadius: 3 }}
                          />
                        </Box>
                      </Stack>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        Rata-rata Nilai Formatif & Sumatif: <strong>{user.avgScore}</strong>
                      </Typography>
                    </Box>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                      NIS (Nomor Induk Siswa)
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary', mt: 0.25 }}>
                      {user.nis || '-'}
                    </Typography>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                      NISN (Nasional)
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary', mt: 0.25 }}>
                      {user.nisn || '-'}
                    </Typography>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                      Jenis Kelamin
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.primary', mt: 0.25 }}>
                      {user.gender === 'L' ? 'Laki-laki' : 'Perempuan'}
                    </Typography>
                  </Grid>
                </Grid>
              </Paper>

              {/* Relasi Orang Tua / Wali */}
              <Paper
                elevation={0}
                sx={{
                  p: { xs: 2.5, md: 3 },
                  bgcolor: 'background.paper',
                  borderRadius: `${borderRadius}px`,
                  border: `1px solid ${theme.palette.grey[200]}`
                }}
              >
                <Typography variant="h4" sx={{ fontWeight: 600, color: 'text.primary', mb: 2 }}>
                  Data Orang Tua / Wali Siswa
                </Typography>
                <Grid container spacing={2.5}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                      Nama Orang Tua / Wali
                    </Typography>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary', mt: 0.25 }}>
                      {user.parentName || '-'}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      Pekerjaan: {user.parentJob || 'Wiraswasta / Karyawan'}
                    </Typography>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                      Nomor WhatsApp Orang Tua
                    </Typography>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary', mt: 0.25 }}>
                      {user.parentPhone || '-'}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      Saluran pengiriman notifikasi kehadiran & laporan nilai
                    </Typography>
                  </Grid>

                  <Grid size={{ xs: 12 }}>
                    <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                      Alamat Domisili
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.primary', mt: 0.25 }}>
                      {user.address || '-'}
                    </Typography>
                  </Grid>
                </Grid>
              </Paper>
            </Stack>
          )}

          {/* ================= RELATIONAL DATA: GURU ================= */}
          {userType === 'teacher' && (
            <Stack spacing={3}>
              <Paper
                elevation={0}
                sx={{
                  p: { xs: 2.5, md: 3 },
                  bgcolor: 'background.paper',
                  borderRadius: `${borderRadius}px`,
                  border: `1px solid ${theme.palette.grey[200]}`
                }}
              >
                <Typography variant="h4" sx={{ fontWeight: 600, color: 'text.primary', mb: 2 }}>
                  Penugasan Mengajar & Rombel
                </Typography>
                <Grid container spacing={2.5}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: '8px', border: `1px solid ${theme.palette.grey[200]}` }}>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 0.5 }}>
                        Mata Pelajaran Diampu
                      </Typography>
                      {teacherSubjects.length > 0 ? (
                        <Stack direction="row" spacing={0.75} flexWrap="wrap" sx={{ gap: 0.75 }}>
                          {teacherSubjects.map((sub) => (
                            <Chip
                              key={sub}
                              label={sub}
                              size="small"
                              sx={{
                                bgcolor: 'primary.light',
                                color: 'primary.dark',
                                fontWeight: 600,
                                fontSize: '0.75rem'
                              }}
                            />
                          ))}
                        </Stack>
                      ) : (
                        <Typography variant="body2" sx={{ color: 'text.secondary', fontStyle: 'italic', fontSize: '0.8125rem' }}>
                          Belum ada mata pelajaran diampu
                        </Typography>
                      )}
                    </Box>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: '8px', border: `1px solid ${theme.palette.grey[200]}` }}>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 0.5 }}>
                        Penugasan Wali Kelas & Beban KBM
                      </Typography>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary' }}>
                        {user.homeroomClass ? `Wali ${user.homeroomClass}` : 'Bukan Wali Kelas'}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        Beban Jam: <strong>{user.teachingHours || 24} Jam Tatap Muka / Minggu</strong>
                      </Typography>
                    </Box>
                  </Grid>

                  <Grid size={{ xs: 12 }}>
                    <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1 }}>
                      Daftar Rombel yang Diampu:
                    </Typography>
                    <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ gap: 1 }}>
                      {user.classesTaught && user.classesTaught.length > 0 ? (
                        user.classesTaught.map((cls) => (
                          <Chip
                            key={cls}
                            label={cls}
                            variant="outlined"
                            sx={{
                              borderColor: theme.palette.grey[300],
                              color: 'text.primary',
                              fontWeight: 500
                            }}
                          />
                        ))
                      ) : (
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                          Belum ada plotting kelas
                        </Typography>
                      )}
                    </Stack>
                  </Grid>

                  <Grid size={{ xs: 12 }}>
                    <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                      Pendidikan Terakhir
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.primary', mt: 0.25 }}>
                      {user.education || '-'}
                    </Typography>
                  </Grid>
                </Grid>
              </Paper>
            </Stack>
          )}

          {/* ================= RELATIONAL DATA: TENDIK ================= */}
          {userType === 'staff' && (
            <Stack spacing={3}>
              <Paper
                elevation={0}
                sx={{
                  p: { xs: 2.5, md: 3 },
                  bgcolor: 'background.paper',
                  borderRadius: `${borderRadius}px`,
                  border: `1px solid ${theme.palette.grey[200]}`
                }}
              >
                <Typography variant="h4" sx={{ fontWeight: 600, color: 'text.primary', mb: 2 }}>
                  Tanggung Jawab & Wewenang Kerja
                </Typography>
                <Grid container spacing={2.5}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: '8px', border: `1px solid ${theme.palette.grey[200]}` }}>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 0.5 }}>
                        Unit Kerja / Bagian
                      </Typography>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary' }}>
                        {user.department}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        Jabatan: {user.roleTitle}
                      </Typography>
                    </Box>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: '8px', border: `1px solid ${theme.palette.grey[200]}` }}>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 0.5 }}>
                        Level Hak Akses LMS
                      </Typography>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'secondary.dark' }}>
                        {user.accessLevel}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        Hak operasional modul sekolah
                      </Typography>
                    </Box>
                  </Grid>

                  <Grid size={{ xs: 12 }}>
                    <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                      Rincian Tugas & Wewenang
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.primary', mt: 0.5 }}>
                      {user.duties || '-'}
                    </Typography>
                  </Grid>
                </Grid>
              </Paper>
            </Stack>
          )}

          {/* ================= RELATIONAL DATA: KEPALA SEKOLAH ================= */}
          {userType === 'principal' && (
            <Stack spacing={3}>
              <Paper
                elevation={0}
                sx={{
                  p: { xs: 2.5, md: 3 },
                  bgcolor: 'background.paper',
                  borderRadius: `${borderRadius}px`,
                  border: `1px solid ${theme.palette.grey[200]}`
                }}
              >
                <Typography variant="h4" sx={{ fontWeight: 600, color: 'text.primary', mb: 2 }}>
                  Informasi Jabatan & Kewenangan Supervisi
                </Typography>
                <Grid container spacing={2.5}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: '8px', border: `1px solid ${theme.palette.grey[200]}` }}>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 0.5 }}>
                        Jabatan Struktural
                      </Typography>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary' }}>
                        Kepala Satuan Pendidikan
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        Pimpinan Eksekutif Sekolah
                      </Typography>
                    </Box>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: '8px', border: `1px solid ${theme.palette.grey[200]}` }}>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 0.5 }}>
                        Hak Akses & Kewenangan LMS
                      </Typography>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'primary.dark' }}>
                        Supervisi Akademik & Manajerial
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        Akses pantau dan supervisi seluruh modul sekolah
                      </Typography>
                    </Box>
                  </Grid>

                  <Grid size={{ xs: 12 }}>
                    <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                      Unit Kerja & Lembaga
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.primary', mt: 0.5 }}>
                      {user.department || 'Pimpinan & Manajemen Satuan Pendidikan'}
                    </Typography>
                  </Grid>
                </Grid>
              </Paper>
            </Stack>
          )}
        </Box>

        {/* ==================== RIGHT COLUMN: ACCOUNT SECURITY & ACTIONS ==================== */}
        <Box sx={{ width: { xs: '100%', lg: 360 } }}>
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              mb: 3,
              bgcolor: 'background.paper',
              borderRadius: `${borderRadius}px`,
              border: `1px solid ${theme.palette.grey[200]}`
            }}
          >
            <Typography variant="h4" sx={{ fontWeight: 600, color: 'text.primary', mb: 2 }}>
              Akun Pengguna
            </Typography>

            <Stack spacing={2}>
              <Box>
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                  Email Resmi Login
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary', mt: 0.25 }}>
                  {user.email}
                </Typography>
              </Box>

              <Box>
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                  Tahun Pendaftaran
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.primary', mt: 0.25 }}>
                  {user.joinedYear ? `Angkatan ${user.joinedYear}` : user.joinedDate || '2026'}
                </Typography>
              </Box>
            </Stack>

            <Divider sx={{ my: 2.5 }} />

            {/* Quick Actions */}
            <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary', mb: 1.5 }}>
              Tindakan Administrator
            </Typography>

            <Stack spacing={1.25}>
              <Button
                variant="outlined"
                color="secondary"
                fullWidth
                startIcon={<IconKey size="16px" />}
                onClick={() => onResetPassword && onResetPassword(user)}
                sx={{
                  borderRadius: '8px',
                  minHeight: '38px',
                  justifyContent: 'flex-start',
                  px: 2,
                  fontSize: '0.8125rem'
                }}
              >
                Reset Kata Sandi
              </Button>

              <Button
                variant="outlined"
                fullWidth
                startIcon={<IconEdit size="16px" />}
                onClick={() => onEditUser && onEditUser(user)}
                sx={{
                  borderRadius: '8px',
                  minHeight: '38px',
                  justifyContent: 'flex-start',
                  px: 2,
                  borderColor: theme.palette.grey[300],
                  color: 'text.primary',
                  fontSize: '0.8125rem'
                }}
              >
                Ubah Informasi Profil
              </Button>

              <Button
                variant="outlined"
                color="error"
                fullWidth
                startIcon={<IconTrash size="16px" />}
                onClick={() => onDeleteUser && onDeleteUser(user)}
                sx={{
                  borderRadius: '8px',
                  minHeight: '38px',
                  justifyContent: 'flex-start',
                  px: 2,
                  fontSize: '0.8125rem'
                }}
              >
                Hapus Akun Pengguna
              </Button>
            </Stack>
          </Paper>
        </Box>
      </Box>
    </Box>
  );
}

UserDetailView.propTypes = {
  user: PropTypes.object,
  userType: PropTypes.oneOf(['student', 'teacher', 'staff', 'principal']),
  onBack: PropTypes.func,
  onEditUser: PropTypes.func,
  onResetPassword: PropTypes.func,
  onDeleteUser: PropTypes.func
};

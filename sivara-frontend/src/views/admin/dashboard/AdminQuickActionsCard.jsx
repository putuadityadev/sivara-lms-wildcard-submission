import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Grid from '@mui/material/Grid';

// assets & icons
import { IconArrowRight } from '@tabler/icons-react';

// Sivara official SVG illustrations (matching teacher dashboard & classes)
import {
  TaskIllustration,
  StudentIllustration,
  AttendanceIllustration,
  BookIllustration,
  ExamIllustration,
  PassRateIllustration
} from 'ui-component/illustrations/MetricIllustrations';

import useConfig from 'hooks/useConfig';

export default function AdminQuickActionsCard({ onOpenAddStudent, onOpenAddTeacher }) {
  const theme = useTheme();
  const navigate = useNavigate();
  const {
    state: { borderRadius }
  } = useConfig();

  const orangeColor = theme.palette.orange?.dark || '#ff6b35';

  const actions = [
    {
      title: 'Matriks Penugasan Guru',
      description: 'Plotting guru mata pelajaran per rombel dalam grid spreadsheet interaktif.',
      illustration: <TaskIllustration color={theme.palette.secondary} orangeColor={orangeColor} />,
      onClick: () => navigate('/admin/academic')
    },
    {
      title: 'Daftarkan Siswa Baru',
      description: 'Input data siswa baru lengkap dengan NISN, rombel kelas, dan kontak wali.',
      illustration: <StudentIllustration color={theme.palette.primary} orangeColor={orangeColor} />,
      onClick: onOpenAddStudent || (() => navigate('/admin/users'))
    },
    {
      title: 'Tambah Akun Guru & Tendik',
      description: 'Daftarkan pendidik baru dengan NIP, mata pelajaran yang diampu, dan beban JP.',
      illustration: <AttendanceIllustration color={theme.palette.secondary} orangeColor={orangeColor} />,
      onClick: onOpenAddTeacher || (() => navigate('/admin/users'))
    },
    {
      title: 'Kelola Rombel & Kelas',
      description: 'Atur rombongan belajar tingkat 7, 8, 9 beserta penetapan wali kelas definitif.',
      illustration: <BookIllustration color={theme.palette.primary} orangeColor={orangeColor} />,
      onClick: () => navigate('/admin/academic')
    },
    {
      title: 'Cetak Rekap KBM Semester',
      description: 'Pratinjau dan unduh berkas rekapitulasi beban mengajar guru resmi sekolah.',
      illustration: <PassRateIllustration color={theme.palette.secondary} orangeColor={orangeColor} />,
      onClick: () => navigate('/admin/academic')
    },
    {
      title: 'Pengaturan Sekolah & Media',
      description: 'Kustomisasi identitas sekolah, logo LMS, dan gambar latar belakang login.',
      illustration: <ExamIllustration color={theme.palette.secondary} orangeColor={orangeColor} />,
      onClick: () => navigate('/admin/settings')
    }
  ];

  return (
    <Card
      elevation={0}
      sx={{
        p: { xs: 2.5, sm: 3 },
        borderRadius: `${borderRadius}px`,
        border: '1px solid',
        borderColor: 'grey.200',
        bgcolor: 'background.paper'
      }}
    >
      {/* Clean Header Typography (Strictly NO AI slop mini-icon) */}
      <Box sx={{ mb: 2.5 }}>
        <Typography variant="h3" sx={{ fontWeight: 700, color: 'text.primary', fontSize: '1.1rem' }}>
          Aksi Cepat Administrator
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.25 }}>
          Pintasan langsung ke modul operasional utama sekolah tanpa navigasi berbelit.
        </Typography>
      </Box>

      <Grid container spacing={2}>
        {actions.map((act) => (
          <Grid size={{ xs: 12, sm: 6 }} key={act.title}>
            <Box
              onClick={act.onClick}
              sx={{
                p: 2,
                height: '100%',
                borderRadius: '10px',
                border: '1px solid',
                borderColor: theme.palette.grey[200],
                bgcolor: 'background.paper',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'all 0.2s ease-in-out',
                '&:hover': {
                  borderColor: 'secondary.main',
                  bgcolor: 'grey.50',
                  transform: 'translateY(-2px)',
                  boxShadow: '0 4px 14px rgba(103, 58, 183, 0.08)',
                  '& .arrow-icon': {
                    transform: 'translateX(4px)',
                    color: 'secondary.main'
                  }
                }
              }}
            >
              <Stack direction="row" spacing={1.5} alignItems="flex-start" sx={{ mb: 1.5 }}>
                <Box sx={{ flexShrink: 0 }}>
                  {act.illustration}
                </Box>
                <Box sx={{ flex: 1, minWidth: 0, pt: 0.5 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'text.primary', fontSize: '0.875rem' }}>
                    {act.title}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.25, lineHeight: 1.5 }}>
                    {act.description}
                  </Typography>
                </Box>
              </Stack>

              <Stack direction="row" justifyContent="flex-end" alignItems="center">
                <Stack direction="row" spacing={0.5} alignItems="center">
                  <Typography
                    variant="caption"
                    sx={{ fontWeight: 600, color: 'text.secondary', fontSize: '0.72rem' }}
                  >
                    Buka
                  </Typography>
                  <IconArrowRight
                    size="14px"
                    className="arrow-icon"
                    style={{ transition: 'transform 0.15s ease-in-out', color: theme.palette.text.secondary }}
                  />
                </Stack>
              </Stack>
            </Box>
          </Grid>
        ))}
      </Grid>
    </Card>
  );
}

AdminQuickActionsCard.propTypes = {
  onOpenAddStudent: PropTypes.func,
  onOpenAddTeacher: PropTypes.func
};

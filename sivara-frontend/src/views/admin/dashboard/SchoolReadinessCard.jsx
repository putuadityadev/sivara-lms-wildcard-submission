import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';
import Divider from '@mui/material/Divider';

// assets & icons
import { IconArrowRight } from '@tabler/icons-react';

// Sivara official SVG illustrations
import {
  TaskIllustration,
  BookIllustration,
  StudentIllustration,
  AttendanceIllustration
} from 'ui-component/illustrations/MetricIllustrations';

import useConfig from 'hooks/useConfig';

export default function SchoolReadinessCard({ stats = {} }) {
  const theme = useTheme();
  const navigate = useNavigate();
  const {
    state: { borderRadius }
  } = useConfig();

  const orangeColor = theme.palette.orange?.dark || '#ff6b35';

  const s = stats || {};
  const totalAllocations = s.totalAllocations || 0;
  const mappedAllocations = s.mappedAllocations || 0;
  const percentAllocated = s.percentAllocated || 0;
  const totalClasses = s.totalClasses || 0;
  const classesWithoutHomeroom = s.classesWithoutHomeroom || 0;
  const totalStudents = s.totalStudents || 0;
  const totalTeachers = s.totalTeachers || 0;
  const totalStaff = s.totalStaff || 0;
  const activePeriod = s.activePeriod || 'Tahun Ajaran Aktif • Semester Aktif';
  const curriculum = s.curriculum || 'Kurikulum Merdeka (Fase D)';

  const readinessItems = [
    {
      title: 'Pemetaan Guru Pengampu KBM',
      description: `${mappedAllocations} dari ${totalAllocations} alokasi terpetakan (${percentAllocated}%)`,
      status: totalAllocations > 0 && mappedAllocations === totalAllocations ? 'Lengkap' : `${totalAllocations - mappedAllocations} Belum Diisi`,
      statusSeverity: totalAllocations > 0 && mappedAllocations === totalAllocations ? 'success' : 'secondary',
      illustration: <TaskIllustration color={theme.palette.secondary} orangeColor={orangeColor} />,
      showProgress: true,
      progressValue: percentAllocated,
      actionLabel: 'Buka Matriks',
      onAction: () => navigate('/admin/academic')
    },
    {
      title: 'Penetapan Wali Kelas Rombel',
      description: `${Math.max(0, totalClasses - classesWithoutHomeroom)} dari ${totalClasses} rombel telah memiliki wali kelas definitif`,
      status: totalClasses > 0 && classesWithoutHomeroom === 0 ? 'Lengkap' : `${classesWithoutHomeroom} Rombel Perlu Wali`,
      statusSeverity: totalClasses > 0 && classesWithoutHomeroom === 0 ? 'success' : 'warning',
      illustration: <BookIllustration color={theme.palette.primary} orangeColor={orangeColor} />,
      showProgress: false,
      actionLabel: 'Atur Rombel',
      onAction: () => navigate('/admin/academic')
    },
    {
      title: 'Direktori Civitas Sekolah',
      description: `${totalStudents} Siswa • ${totalTeachers} Guru • ${totalStaff} Tenaga Kependidikan`,
      status: 'Terverifikasi',
      statusSeverity: 'info',
      illustration: <StudentIllustration color={theme.palette.secondary} orangeColor={orangeColor} />,
      showProgress: false,
      actionLabel: 'Lihat Pengguna',
      onAction: () => navigate('/admin/users')
    },
    {
      title: 'Kalender & Periode Akademik',
      description: `${activePeriod} • ${curriculum}`,
      status: 'Periode Aktif',
      statusSeverity: 'success',
      illustration: <AttendanceIllustration color={theme.palette.primary} orangeColor={orangeColor} />,
      showProgress: false,
      actionLabel: 'Pengaturan KBM',
      onAction: () => navigate('/admin/academic')
    }
  ];

  const getStatusColor = (sev) => {
    switch (sev) {
      case 'success':
        return { bg: 'success.light', color: 'success.dark' };
      case 'warning':
        return { bg: 'orange.light', color: 'orange.dark' };
      case 'secondary':
        return { bg: 'secondary.light', color: 'secondary.dark' };
      case 'info':
      default:
        return { bg: 'primary.light', color: 'primary.dark' };
    }
  };

  return (
    <Card
      elevation={0}
      sx={{
        mt: 3,
        borderRadius: `${borderRadius}px`,
        border: '1px solid',
        borderColor: 'grey.200',
        bgcolor: 'background.paper',
        overflow: 'hidden'
      }}
    >
      {/* Clean Header Typography (Strictly NO AI slop mini-icon) */}
      <Box sx={{ p: 2.5, pb: 1.5 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography variant="h3" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '1.1rem' }}>
              Status Kesiapan Operasional Sekolah
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.25 }}>
              Indikator kelengkapan data akademik dan civitas semester berjalan.
            </Typography>
          </Box>

          <Button
            variant="text"
            color="secondary"
            size="small"
            endIcon={<IconArrowRight size="14px" />}
            onClick={() => navigate('/admin/academic')}
            sx={{ fontWeight: 500, fontSize: '0.8125rem' }}
          >
            Pusat Akademik
          </Button>
        </Stack>
      </Box>

      <Divider />

      <Box sx={{ p: 1 }}>
        <Stack spacing={1}>
          {readinessItems.map((item) => {
            const badgeStyle = getStatusColor(item.statusSeverity);

            return (
              <Box
                key={item.title}
                sx={{
                  p: 1.5,
                  borderRadius: '8px',
                  transition: 'background-color 0.15s ease',
                  '&:hover': { bgcolor: 'grey.50' }
                }}
              >
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  spacing={2}
                  alignItems={{ xs: 'flex-start', sm: 'center' }}
                  justifyContent="space-between"
                >
                  <Stack direction="row" spacing={2} alignItems="center" sx={{ minWidth: 0, flex: 1 }}>
                    <Box sx={{ flexShrink: 0 }}>
                      {item.illustration}
                    </Box>
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                        <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.86rem' }}>
                          {item.title}
                        </Typography>
                        <Chip
                          label={item.status}
                          size="small"
                          sx={{
                            height: 20,
                            fontSize: '0.68rem',
                            fontWeight: 500,
                            bgcolor: badgeStyle.bg,
                            color: badgeStyle.color
                          }}
                        />
                      </Stack>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.25 }}>
                        {item.description}
                      </Typography>

                      {item.showProgress && (
                        <Box sx={{ mt: 1, maxWidth: 300 }}>
                          <LinearProgress
                            variant="determinate"
                            value={item.progressValue}
                            color="secondary"
                            sx={{ height: 5, borderRadius: 3, bgcolor: 'grey.100' }}
                          />
                        </Box>
                      )}
                    </Box>
                  </Stack>

                  <Button
                    variant="outlined"
                    size="small"
                    onClick={item.onAction}
                    sx={{
                      borderRadius: '6px',
                      minHeight: 32,
                      px: 1.75,
                      fontSize: '0.75rem',
                      fontWeight: 500,
                      borderColor: theme.palette.grey[300],
                      color: 'text.primary',
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                      alignSelf: { xs: 'flex-end', sm: 'center' },
                      '&:hover': {
                        borderColor: 'secondary.main',
                        color: 'secondary.dark',
                        bgcolor: 'secondary.light'
                      }
                    }}
                  >
                    {item.actionLabel}
                  </Button>
                </Stack>
              </Box>
            );
          })}
        </Stack>
      </Box>
    </Card>
  );
}

SchoolReadinessCard.propTypes = {
  stats: PropTypes.object.isRequired
};

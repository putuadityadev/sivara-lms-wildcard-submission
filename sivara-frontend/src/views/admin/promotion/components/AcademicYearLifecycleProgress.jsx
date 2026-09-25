// ==============================|| SIVARA LMS — ACADEMIC YEAR LIFECYCLE & SEMESTER PROGRESS BAR ||============================== //

import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';
import Button from '@mui/material/Button';
import Popover from '@mui/material/Popover';
import Paper from '@mui/material/Paper';
import Divider from '@mui/material/Divider';
import Alert from '@mui/material/Alert';

// icons
import {
  IconCalendarEvent,
  IconClock,
  IconChevronDown,
  IconLock,
  IconRocket,
  IconSchool,
  IconFileCheck
} from '@tabler/icons-react';
import useConfig from 'hooks/useConfig';

export default function AcademicYearLifecycleProgress({ activeYear }) {
  const theme = useTheme();
  const config = useConfig();
  const borderRadius = config?.state?.borderRadius ?? 8;

  const primaryColor = theme.palette.primary.main || '#673ab7';
  const secondaryColor = theme.palette.secondary.main || '#2196f3';

  // Popover state
  const [anchorEl, setAnchorEl] = useState(null);
  const handleOpenPopover = (event) => setAnchorEl(event.currentTarget);
  const handleClosePopover = () => setAnchorEl(null);
  const isPopoverOpen = Boolean(anchorEl);

  const semester = activeYear?.semester ?? 1;
  const isLocked = activeYear?.status === 'GRADING_LOCKED' || activeYear?.status === 'ARCHIVED';
  const isArchived = activeYear?.status === 'ARCHIVED';

  // Determine stage and progress percentage
  let currentCheckpoint = {
    name: 'KBM Semester 1 (Ganjil)',
    desc: 'Pembelajaran & Asesmen Berjalan',
    period: 'Juli - November'
  };
  let progressPercentage = 35;
  let upcomingCheckpoints = [
    {
      name: 'Penilaian Rapor Ganjil',
      desc: 'Evaluasi capaian tengah tahun',
      period: 'Desember'
    },
    {
      name: 'KBM Semester 2 (Genap)',
      desc: 'Pembelajaran & asesmen sumatif',
      period: 'Januari - Mei'
    },
    {
      name: 'Kunci Nilai (Freeze)',
      desc: 'Audit KKTP & pembekuan nilai rapor',
      period: 'Mei - Juni'
    },
    {
      name: 'Kenaikan Kelas & Rollover Resmi',
      desc: 'Penetapan rombel baru & kelulusan',
      period: 'Akhir Juni'
    }
  ];

  if (isArchived) {
    currentCheckpoint = {
      name: 'Tahun Ajaran Diarsipkan',
      desc: 'Periode telah selesai & ditutup',
      period: 'Selesai'
    };
    progressPercentage = 100;
    upcomingCheckpoints = [];
  } else if (isLocked) {
    currentCheckpoint = {
      name: 'Kunci Nilai (Freeze)',
      desc: 'Nilai rapor terkunci permanen',
      period: 'Mei - Juni'
    };
    progressPercentage = 90;
    upcomingCheckpoints = [
      {
        name: 'Kenaikan Kelas & Rollover Resmi',
        desc: 'Penetapan rombel baru & kelulusan ke tahun ajaran baru',
        period: 'Akhir Juni'
      }
    ];
  } else if (semester === 2) {
    currentCheckpoint = {
      name: 'KBM Semester 2 (Genap)',
      desc: 'Pembelajaran & Sumatif Akhir',
      period: 'Januari - Mei'
    };
    progressPercentage = 70;
    upcomingCheckpoints = [
      {
        name: 'Kunci Nilai (Freeze)',
        desc: 'Audit KKTP & pembekuan nilai rapor di Buku Induk',
        period: 'Mei - Juni'
      },
      {
        name: 'Kenaikan Kelas & Rollover Resmi',
        desc: 'Penetapan rombel baru & kelulusan ke tahun ajaran baru',
        period: 'Akhir Juni'
      }
    ];
  }

  return (
    <Card
      elevation={0}
      sx={{
        mb: 2.5,
        p: { xs: 1.75, sm: 2 },
        borderRadius: `${borderRadius}px`,
        border: `1px solid ${theme.palette.grey[200]}`,
        bgcolor: 'background.paper',
        boxShadow: '0 1px 4px 0 rgba(32, 40, 45, 0.04)'
      }}
    >
      <Stack spacing={1.5}>
        {/* Main Status Row */}
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          spacing={1.5}
        >
          {/* Left: Icon & Stage Info */}
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Box
              sx={{
                width: 38,
                height: 38,
                borderRadius: '8px',
                bgcolor: isLocked ? 'warning.light' : 'primary.light',
                color: isLocked ? 'warning.dark' : 'primary.main',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              {isLocked ? <IconLock size={20} /> : <IconCalendarEvent size={20} />}
            </Box>

            <Box>
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'text.primary', fontSize: '0.9375rem' }}>
                  Tahun Ajaran {activeYear?.year || '-'} • Semester {semester === 1 ? '1 (Ganjil)' : '2 (Genap)'}
                </Typography>
                <Chip
                  label={currentCheckpoint.name}
                  size="small"
                  color={isLocked ? 'warning' : 'primary'}
                  sx={{ fontWeight: 600, height: 22, fontSize: '0.75rem' }}
                />
              </Stack>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.25 }}>
                Tahap saat ini: <strong>{currentCheckpoint.desc}</strong> ({currentCheckpoint.period})
              </Typography>
            </Box>
          </Stack>

          {/* Right: Trigger Popover Checkpoints & Progress Percentage */}
          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ alignSelf: { xs: 'flex-end', sm: 'center' } }}>
            <Button
              size="small"
              variant="outlined"
              color="primary"
              endIcon={<IconChevronDown size={15} />}
              onClick={handleOpenPopover}
              sx={{
                borderRadius: `${borderRadius}px`,
                fontSize: '0.75rem',
                fontWeight: 600,
                textTransform: 'none',
                py: 0.4,
                px: 1.5,
                borderColor: theme.palette.grey[300]
              }}
            >
              Linimasa & Checkpoint
            </Button>

            <Box
              sx={{
                px: 1.25,
                py: 0.4,
                borderRadius: '16px',
                bgcolor: `${primaryColor}14`,
                display: 'flex',
                alignItems: 'center',
                gap: 0.5
              }}
            >
              <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>
                Progres:
              </Typography>
              <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'primary.main' }}>
                {progressPercentage}%
              </Typography>
            </Box>
          </Stack>
        </Stack>

        {/* Clean Linear Progress Bar */}
        <Box>
          <LinearProgress
            variant="determinate"
            value={progressPercentage}
            sx={{
              height: 6,
              borderRadius: 3,
              bgcolor: 'grey.200',
              '& .MuiLinearProgress-bar': {
                borderRadius: 3,
                background: `linear-gradient(90deg, ${primaryColor} 0%, ${secondaryColor} 100%)`
              }
            }}
          />
        </Box>
      </Stack>

      {/* ==================== POPUP CHECKPOINT KE DEPANNYA ==================== */}
      <Popover
        open={isPopoverOpen}
        anchorEl={anchorEl}
        onClose={handleClosePopover}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right'
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right'
        }}
        slotProps={{
          paper: {
            sx: {
              mt: 1,
              p: 2.25,
              width: 360,
              maxWidth: '92vw',
              borderRadius: `${borderRadius}px`,
              boxShadow: '0 10px 30px 0 rgba(32, 40, 45, 0.12)',
              border: `1px solid ${theme.palette.grey[200]}`
            }
          }
        }}
      >
        <Stack spacing={1.75}>
          {/* Popover Header */}
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              Linimasa Siklus Akademik
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Tahun Ajaran {activeYear?.year || '-'} • Semester {semester === 1 ? '1 (Ganjil)' : '2 (Genap)'}
            </Typography>
          </Box>

          <Divider />

          {/* Sekarang Ada di Mana */}
          <Box>
            <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 0.5 }}>
              Sekarang Ada di Mana:
            </Typography>
            <Paper
              elevation={0}
              sx={{
                mt: 0.75,
                p: 1.25,
                borderRadius: '8px',
                bgcolor: `${primaryColor}12`,
                border: `1px solid ${primaryColor}35`,
                display: 'flex',
                alignItems: 'center',
                gap: 1.25
              }}
            >
              <Box
                sx={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  bgcolor: 'primary.main',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                <IconClock size={16} />
              </Box>
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.dark' }}>
                  {currentCheckpoint.name}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                  {currentCheckpoint.desc} ({currentCheckpoint.period})
                </Typography>
              </Box>
            </Paper>
          </Box>

          {/* Checkpoint Kedepannya */}
          {upcomingCheckpoints.length > 0 && (
            <Box>
              <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                Checkpoint Kedepannya:
              </Typography>
              <Stack spacing={1} sx={{ mt: 0.75 }}>
                {upcomingCheckpoints.map((cp, idx) => (
                  <Stack
                    key={idx}
                    direction="row"
                    spacing={1.25}
                    alignItems="center"
                    sx={{
                      p: 1,
                      borderRadius: '6px',
                      bgcolor: 'grey.50',
                      border: `1px solid ${theme.palette.grey[200]}`
                    }}
                  >
                    <Box
                      sx={{
                        width: 22,
                        height: 22,
                        borderRadius: '50%',
                        bgcolor: 'grey.200',
                        color: 'text.secondary',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}
                    >
                      {idx + 1}
                    </Box>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.8125rem' }}>
                        {cp.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {cp.period} • {cp.desc}
                      </Typography>
                    </Box>
                  </Stack>
                ))}
              </Stack>
            </Box>
          )}

          <Alert severity="info" icon={false} sx={{ py: 0.5, px: 1.25, borderRadius: '6px', fontSize: '0.75rem' }}>
            ℹ️ Sesuai standar Dapodik & Kurikulum Merdeka, kenaikan kelas dan kelulusan resmi dieksekusi pada akhir Semester Genap setelah nilai rapor dibekukan (freeze).
          </Alert>
        </Stack>
      </Popover>
    </Card>
  );
}

AcademicYearLifecycleProgress.propTypes = {
  activeYear: PropTypes.object
};

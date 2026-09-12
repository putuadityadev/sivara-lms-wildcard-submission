// ==============================|| CLASS SESSION AGENDA COMPONENT ||============================== //

import PropTypes from 'prop-types';
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import { IconCheck, IconCalendarEvent, IconPlayerPlay } from '@tabler/icons-react';
import EmptyState from 'ui-component/cards/EmptyState';

export default function SessionAgenda({ sessions = [], classId, onShowSummary, navigate }) {
  const theme = useTheme();
  const borderRadius = theme.shape?.borderRadius || 12;

  if (!sessions || sessions.length === 0) {
    return (
      <Box
        sx={{
          border: `1px solid ${theme.palette.grey[200]}`,
          borderRadius: `${borderRadius}px`,
          bgcolor: 'background.paper',
          p: 2
        }}
      >
        <EmptyState
          type="sessions"
          title="Belum Ada Sesi Pertemuan"
          description="Jadwal atau sesi KBM untuk kelas ini belum disusun pada semester ini."
        />
      </Box>
    );
  }

  return (
    <Box>
      {/* Clean minimalist grid wrapper */}
      <Box
        sx={{
          border: `1px solid ${theme.palette.grey[200]}`,
          borderRadius: `${borderRadius}px`,
          bgcolor: 'background.paper',
          overflow: 'hidden'
        }}
      >
        {sessions.map((session, i) => {
          const isCompleted = session.status === 'completed';
          const isActive = session.status === 'active';
          const isToday = Boolean(session.isToday);
          const isLast = i === sessions.length - 1;

          return (
            <Stack
              key={session.id}
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              sx={{
                p: { xs: 2, sm: 2.25 },
                borderBottom: isLast ? 'none' : `1px solid ${theme.palette.grey[200]}`,
                bgcolor: isToday && isActive ? 'rgba(103, 58, 183, 0.04)' : 'transparent',
                transition: 'background-color 0.2s',
                '&:hover': {
                  bgcolor: isToday && isActive ? 'rgba(103, 58, 183, 0.07)' : 'grey.50'
                }
              }}
            >
              <Stack direction="row" spacing={2} alignItems="center" sx={{ flex: 1, minWidth: 0, pr: 2 }}>
                <Avatar
                  sx={{
                    bgcolor: isCompleted ? '#e8f5e9' : isToday ? 'primary.main' : isActive ? '#fff3e0' : 'grey.100',
                    color: isCompleted ? '#2e7d32' : isToday ? 'white' : isActive ? '#e65100' : 'grey.500',
                    fontWeight: 600,
                    width: 38,
                    height: 38,
                    fontSize: '0.9rem'
                  }}
                >
                  {isCompleted ? <IconCheck size="18px" /> : session.number}
                </Avatar>
                
                <Box sx={{ minWidth: 0 }}>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.25, flexWrap: 'wrap', gap: 0.5 }}>
                    <Typography
                      variant="subtitle1"
                      sx={{
                        fontWeight: 600,
                        color: isToday ? 'primary.main' : 'grey.900',
                        fontSize: '0.925rem'
                      }}
                    >
                      Pertemuan {session.number}: {session.title}
                    </Typography>
                    {isToday && isActive && (
                      <Chip
                        label="Hari Ini • Berlangsung"
                        size="small"
                        sx={{
                          bgcolor: 'orange.light',
                          color: 'orange.dark',
                          fontWeight: 700,
                          fontSize: '0.675rem',
                          height: '20px'
                        }}
                      />
                    )}
                    {isToday && !isActive && !isCompleted && (
                      <Chip
                        label="Hari Ini"
                        size="small"
                        sx={{
                          bgcolor: 'primary.light',
                          color: 'primary.main',
                          fontWeight: 700,
                          fontSize: '0.675rem',
                          height: '20px'
                        }}
                      />
                    )}
                    {!isToday && isActive && (
                      <Chip
                        label="Sesi Berjalan"
                        size="small"
                        sx={{
                          bgcolor: '#fff3e0',
                          color: '#e65100',
                          fontWeight: 700,
                          fontSize: '0.675rem',
                          height: '20px'
                        }}
                      />
                    )}
                  </Stack>
                  <Typography
                    variant="caption"
                    sx={{
                      color: 'grey.500',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.5,
                      fontWeight: 500
                    }}
                  >
                    <IconCalendarEvent size="14px" style={{ color: theme.palette.grey[400] }} />
                    <span>{session.date}</span>
                  </Typography>
                </Box>
              </Stack>

              <Box sx={{ flexShrink: 0 }}>
                {isCompleted ? (
                  <Button
                    variant="outlined"
                    color="primary"
                    size="small"
                    onClick={() => onShowSummary(session)}
                  >
                    Rangkuman
                  </Button>
                ) : isToday ? (
                  <Button
                    variant="contained"
                    color="primary"
                    size="small"
                    startIcon={<IconPlayerPlay size="14px" />}
                    onClick={() => navigate(`/attendance?class=${classId}&session=${session.id}`)}
                  >
                    {isActive ? 'Lanjutkan Sesi' : 'Mulai Sesi'}
                  </Button>
                ) : isActive ? (
                  <Button
                    variant="contained"
                    color="warning"
                    size="small"
                    startIcon={<IconPlayerPlay size="14px" />}
                    onClick={() => navigate(`/attendance?class=${classId}&session=${session.id}`)}
                  >
                    Lanjutkan Sesi
                  </Button>
                ) : (
                  <Chip
                    label="Terjadwal"
                    size="small"
                    variant="outlined"
                    icon={<IconCalendarEvent size="13px" />}
                    sx={{
                      color: 'grey.500',
                      borderColor: 'grey.300',
                      fontWeight: 500,
                      fontSize: '0.75rem',
                      py: 0.5
                    }}
                  />
                )}
              </Box>
            </Stack>
          );
        })}
      </Box>
    </Box>
  );
}

SessionAgenda.propTypes = {
  sessions: PropTypes.array.isRequired,
  classId: PropTypes.string.isRequired,
  onShowSummary: PropTypes.func.isRequired,
  navigate: PropTypes.func.isRequired
};

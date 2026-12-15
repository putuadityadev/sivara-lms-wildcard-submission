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
import Avatar from '@mui/material/Avatar';
import TableContainer from '@mui/material/TableContainer';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import TableBody from '@mui/material/TableBody';
import Paper from '@mui/material/Paper';

// assets
import {
  IconUsers,
  IconArrowRight,
  IconCheck,
  IconClock
} from '@tabler/icons-react';
import useConfig from 'hooks/useConfig';

// ==============================|| SIVARA LMS — TEACHER MONITORING TABLE ||============================== //

export default function TeacherMonitoringTable({ monitoringList = [] }) {
  const theme = useTheme();
  const navigate = useNavigate();
  const {
    state: { borderRadius }
  } = useConfig();

  return (
    <Card
      elevation={0}
      sx={{
        borderRadius: `${borderRadius}px`,
        border: '1px solid',
        borderColor: 'grey.200',
        bgcolor: 'background.paper',
        overflow: 'hidden'
      }}
    >
      {/* 1. Header */}
      <Box sx={{ p: 2, pb: 1.5 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography variant="h3" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '1rem' }}>
              Pantauan Pendidik & Mutu Pembelajaran
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.25, fontSize: '0.75rem' }}>
              Monitoring beban mengajar, kepatuhan modul ajar, dan status supervisi akademik.
            </Typography>
          </Box>

          <Chip
            icon={<IconUsers size="13px" color={theme.palette.primary.main} />}
            label={`${monitoringList.length} Guru`}
            size="small"
            sx={{
              fontWeight: 600,
              fontSize: '0.7rem',
              bgcolor: 'primary.light',
              color: 'primary.main',
              height: '24px',
              borderRadius: '6px'
            }}
          />
        </Stack>
      </Box>

      {/* 2. Table with Sekat-Sekat (Explicit Cell Borders) */}
      <Box sx={{ px: 2.5, pb: 2.5 }}>
        <TableContainer
          component={Paper}
          sx={{
            borderRadius: '8px',
            boxShadow: 'none',
            border: '1px solid',
            borderColor: 'grey.200',
            overflow: 'hidden'
          }}
        >
          <Table sx={{ minWidth: 700 }}>
            <TableHead sx={{ bgcolor: 'grey.50' }}>
              <TableRow
                sx={{
                  '& th': {
                    borderBottom: `1px solid ${theme.palette.grey[300]}`,
                    fontWeight: 600,
                    color: 'grey.700',
                    py: 1.5,
                    fontSize: '0.8rem'
                  },
                  '& th:not(:last-of-type)': {
                    borderRight: `1px solid ${theme.palette.grey[200]}`
                  }
                }}
              >
                <TableCell sx={{ pl: 2.5, width: '32%' }}>Guru & NIP</TableCell>
                <TableCell sx={{ width: '24%' }}>Beban KBM</TableCell>
                <TableCell sx={{ width: '20%' }}>Modul Ajar (RPP)</TableCell>
                <TableCell sx={{ width: '14%' }}>Supervisi</TableCell>
                <TableCell align="right" sx={{ pr: 2.5, width: '10%' }}>Aksi</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {monitoringList.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 6 }}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 4,
                        maxWidth: 380,
                        mx: 'auto',
                        bgcolor: 'grey.50',
                        borderRadius: '8px',
                        border: `1px dashed ${theme.palette.grey[300]}`
                      }}
                    >
                      <Avatar
                        sx={{
                          width: 44,
                          height: 44,
                          mx: 'auto',
                          mb: 1.5,
                          bgcolor: 'primary.light',
                          color: 'primary.main'
                        }}
                      >
                        <IconUsers size="22px" />
                      </Avatar>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                        Belum Ada Data Guru Terdaftar
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                        Data alokasi beban mengajar dan progres pembelajaran akan tampil saat tahun ajaran aktif berjalan.
                      </Typography>
                    </Paper>
                  </TableCell>
                </TableRow>
              ) : (
                monitoringList.map((item) => {
                  const initials = (item.teacherName || 'Guru')
                    .replace(/^(Drs\.|Dr\.|H\.|Hj\.|I\s*Made|Ni\s*Made)\s*/i, '')
                    .split(' ')
                    .map((n) => n[0])
                    .filter(Boolean)
                    .slice(0, 2)
                    .join('');

                  const isRppVerified = item.rppStatus === 'verified' || item.rppStatus === 'approved';

                  return (
                    <TableRow
                      key={item.id || item.teacherId}
                      hover
                      sx={{
                        transition: 'background-color 0.12s ease',
                        '& td': {
                          py: 1.5,
                          borderBottom: `1px solid ${theme.palette.grey[200]}`
                        },
                        '& td:not(:last-of-type)': {
                          borderRight: `1px solid ${theme.palette.grey[200]}`
                        },
                        '&:last-child td': {
                          borderBottom: 0
                        }
                      }}
                    >
                      {/* 1. Guru & NIP */}
                      <TableCell sx={{ pl: 2.5 }}>
                        <Stack direction="row" spacing={1.5} alignItems="center">
                          <Avatar
                            sx={{
                              width: 32,
                              height: 32,
                              bgcolor: 'primary.light',
                              color: 'primary.dark',
                              fontWeight: 600,
                              fontSize: '0.75rem'
                            }}
                          >
                            {initials || 'GR'}
                          </Avatar>
                          <Box sx={{ minWidth: 0 }}>
                            <Typography
                              variant="subtitle2"
                              sx={{
                                fontWeight: 600,
                                color: 'text.primary',
                                fontSize: '0.8125rem'
                              }}
                            >
                              {item.teacherName}
                            </Typography>
                            {item.nip && item.nip !== '-' && (
                              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', fontSize: '0.7rem' }}>
                                NIP. {item.nip}
                              </Typography>
                            )}
                          </Box>
                        </Stack>
                      </TableCell>

                      {/* 2. Beban KBM */}
                      <TableCell>
                        <Typography variant="body2" sx={{ color: 'text.primary', fontSize: '0.8125rem' }}>
                          <Box component="span" sx={{ fontWeight: 600 }}>{item.coursesCount || 0}</Box> Rombel
                          <Box component="span" sx={{ color: 'text.secondary', mx: 0.75 }}>•</Box>
                          <Box component="span" sx={{ color: 'text.secondary' }}>{item.sessionsCompleted || 0} Sesi</Box>
                        </Typography>
                      </TableCell>

                      {/* 3. Modul Ajar (RPP) */}
                      <TableCell>
                        {isRppVerified ? (
                          <Chip
                            icon={<IconCheck size="12px" />}
                            label="Terverifikasi"
                            size="small"
                            sx={{
                              fontWeight: 500,
                              fontSize: '0.7rem',
                              bgcolor: 'success.light',
                              color: 'success.dark',
                              borderRadius: '4px',
                              height: '22px'
                            }}
                          />
                        ) : (
                          <Chip
                            icon={<IconClock size="12px" />}
                            label="Menunggu"
                            size="small"
                            variant="outlined"
                            sx={{
                              fontWeight: 500,
                              fontSize: '0.7rem',
                              borderColor: theme.palette.grey[300],
                              color: 'text.secondary',
                              borderRadius: '4px',
                              height: '22px'
                            }}
                          />
                        )}
                      </TableCell>

                      {/* 4. Status Supervisi */}
                      <TableCell>
                        <Chip
                          label={item.supervisionLabel || (item.supervisionScore ? `Skor ${item.supervisionScore}` : 'Belum')}
                          size="small"
                          variant={item.supervisionStatus === 'none' ? 'outlined' : 'filled'}
                          sx={{
                            fontWeight: 500,
                            fontSize: '0.7rem',
                            height: '22px',
                            borderRadius: '4px',
                            ...(item.supervisionStatus === 'good' && {
                              bgcolor: 'primary.light',
                              color: 'primary.dark'
                            }),
                            ...(item.supervisionStatus === 'warning' && {
                              bgcolor: 'orange.light',
                              color: 'orange.dark'
                            }),
                            ...(item.supervisionStatus === 'none' && {
                              borderColor: theme.palette.grey[300],
                              color: 'text.secondary'
                            })
                          }}
                        />
                      </TableCell>

                      {/* 5. Aksi */}
                      <TableCell align="right" sx={{ pr: 2.5 }}>
                        <Button
                          size="small"
                          variant="text"
                          endIcon={<IconArrowRight size="13px" />}
                          onClick={() => navigate('/principal/teachers')}
                          sx={{
                            minHeight: 26,
                            px: 1,
                            fontSize: '0.75rem',
                            fontWeight: 500,
                            color: 'primary.main',
                            '&:hover': {
                              bgcolor: 'primary.light'
                            }
                          }}
                        >
                          Supervisi
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </Card>
  );
}

TeacherMonitoringTable.propTypes = {
  monitoringList: PropTypes.array.isRequired
};


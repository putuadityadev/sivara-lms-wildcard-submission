import { useState, useMemo } from 'react';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';

// material-ui
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Avatar from '@mui/material/Avatar';

// assets & icons
import {
  IconClipboardCheck,
  IconCalendarCheck,
  IconFileCheck,
  IconAward,
  IconArrowRight,
  IconCheck,
  IconSparkles
} from '@tabler/icons-react';

import useConfig from 'hooks/useConfig';

// ==============================|| TEACHER AGENDA / TO-DO CARD ||============================== //

export default function TeacherAgendaCard({ todos = [] }) {
  const navigate = useNavigate();
  const {
    state: { borderRadius }
  } = useConfig();

  // Filter: 'all' | 'grade' | 'attendance' | 'supervision' | 'exam'
  const [filterType, setFilterType] = useState('all');

  const counts = useMemo(
    () => ({
      all: todos.length,
      grade: todos.filter((t) => t.category === 'grade').length,
      attendance: todos.filter((t) => t.category === 'attendance').length,
      supervision: todos.filter((t) => t.category === 'supervision').length,
      exam: todos.filter((t) => t.category === 'exam').length
    }),
    [todos]
  );

  const filteredTodos = useMemo(() => {
    if (filterType === 'all') return todos;
    return todos.filter((t) => t.category === filterType);
  }, [todos, filterType]);

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'grade':
        return <IconClipboardCheck size="16px" />;
      case 'attendance':
        return <IconCalendarCheck size="16px" />;
      case 'supervision':
        return <IconAward size="16px" />;
      case 'exam':
        return <IconFileCheck size="16px" />;
      default:
        return <IconClipboardCheck size="16px" />;
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'grade':
        return {
          bg: '#fff3e0',
          color: '#e65100',
          border: '#ffe0b2'
        };
      case 'attendance':
        return {
          bg: '#e3f2fd',
          color: '#1565c0',
          border: '#bbdefb'
        };
      case 'supervision':
        return {
          bg: '#ede7f6',
          color: '#5e35b1',
          border: '#d1c4e9'
        };
      case 'exam':
        return {
          bg: '#e8f5e9',
          color: '#2e7d32',
          border: '#c8e6c9'
        };
      default:
        return {
          bg: 'grey.100',
          color: 'grey.700',
          border: 'grey.300'
        };
    }
  };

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
      <Box sx={{ p: 2.5, pb: 1.75 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
          <Typography variant="h3" sx={{ fontWeight: 700, color: 'grey.900', fontSize: '1.05rem' }}>
            Agenda Kerja Guru
          </Typography>
          <Chip
            label={todos.length > 0 ? `${todos.length} Agenda Aktif` : 'Selesai'}
            size="small"
            sx={{
              fontWeight: 700,
              fontSize: '0.725rem',
              bgcolor: todos.length > 0 ? 'primary.light' : '#e8f5e9',
              color: todos.length > 0 ? 'primary.main' : '#2e7d32',
              height: '22px'
            }}
          />
        </Stack>
        <Typography variant="caption" sx={{ color: 'grey.500', display: 'block' }}>
          Daftar tugas nyata, penilaian siswa & presensi KBM hari ini.
        </Typography>

        {/* 2. Dynamic Filter Pills */}
        <Stack direction="row" spacing={0.75} sx={{ mt: 1.75, flexWrap: 'wrap', gap: 0.5 }}>
          <Button
            size="small"
            variant={filterType === 'all' ? 'contained' : 'outlined'}
            color="primary"
            onClick={() => setFilterType('all')}
            sx={{
              fontWeight: filterType === 'all' ? 700 : 600,
              fontSize: '0.725rem',
              py: 0.25,
              px: 1,
              borderRadius: '6px'
            }}
          >
            Semua ({counts.all})
          </Button>

          <Button
            size="small"
            variant={filterType === 'grade' ? 'contained' : 'outlined'}
            color="warning"
            onClick={() => setFilterType('grade')}
            sx={{
              fontWeight: filterType === 'grade' ? 700 : 600,
              fontSize: '0.725rem',
              py: 0.25,
              px: 1,
              borderRadius: '6px'
            }}
          >
            Penilaian ({counts.grade})
          </Button>

          <Button
            size="small"
            variant={filterType === 'attendance' ? 'contained' : 'outlined'}
            color="info"
            onClick={() => setFilterType('attendance')}
            sx={{
              fontWeight: filterType === 'attendance' ? 700 : 600,
              fontSize: '0.725rem',
              py: 0.25,
              px: 1,
              borderRadius: '6px'
            }}
          >
            Presensi ({counts.attendance})
          </Button>

          {counts.supervision > 0 && (
            <Button
              size="small"
              variant={filterType === 'supervision' ? 'contained' : 'outlined'}
              color="secondary"
              onClick={() => setFilterType('supervision')}
              sx={{
                fontWeight: filterType === 'supervision' ? 700 : 600,
                fontSize: '0.725rem',
                py: 0.25,
                px: 1,
                borderRadius: '6px'
              }}
            >
              Supervisi ({counts.supervision})
            </Button>
          )}

          {counts.exam > 0 && (
            <Button
              size="small"
              variant={filterType === 'exam' ? 'contained' : 'outlined'}
              color="success"
              onClick={() => setFilterType('exam')}
              sx={{
                fontWeight: filterType === 'exam' ? 700 : 600,
                fontSize: '0.725rem',
                py: 0.25,
                px: 1,
                borderRadius: '6px'
              }}
            >
              Ujian ({counts.exam})
            </Button>
          )}
        </Stack>
      </Box>

      <Divider />

      {/* 3. Actionable Items List */}
      <Box sx={{ p: 2, pt: 1 }}>
        <Stack spacing={0}>
          {filteredTodos.length > 0 ? (
            filteredTodos.map((todo, idx) => {
              const colorInfo = getCategoryColor(todo.category);
              const isUrgent = todo.priority === 'urgent';
              return (
                <Box
                  key={todo.id}
                  sx={{
                    py: 1.5,
                    borderBottom: idx === filteredTodos.length - 1 ? 'none' : '1px solid',
                    borderColor: 'grey.200'
                  }}
                >
                  <Stack direction="row" spacing={1.25} alignItems="flex-start">
                    <Avatar
                      sx={{
                        width: 32,
                        height: 32,
                        bgcolor: colorInfo.bg,
                        color: colorInfo.color,
                        borderRadius: '6px',
                        mt: 0.25,
                        flexShrink: 0
                      }}
                    >
                      {getCategoryIcon(todo.category)}
                    </Avatar>

                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 0.35, flexWrap: 'wrap' }}>
                        <Typography
                          variant="caption"
                          sx={{
                            fontWeight: 600,
                            color: 'grey.700',
                            maxWidth: '160px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {todo.className}
                        </Typography>
                        <Chip
                          label={todo.badge}
                          size="small"
                          sx={{
                            fontWeight: 600,
                            fontSize: '0.65rem',
                            height: '18px',
                            bgcolor: isUrgent ? '#ffebee' : colorInfo.bg,
                            color: isUrgent ? '#c62828' : colorInfo.color
                          }}
                        />
                      </Stack>

                      <Typography
                        variant="subtitle2"
                        sx={{
                          fontWeight: 600,
                          color: 'grey.900',
                          fontSize: '0.825rem',
                          lineHeight: 1.35,
                          mb: 0.5
                        }}
                      >
                        {todo.title}
                      </Typography>

                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Typography
                          variant="caption"
                          sx={{
                            color: 'grey.500',
                            fontSize: '0.7rem',
                            maxWidth: '180px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {todo.info}
                        </Typography>
                        <Button
                          variant="text"
                          color="primary"
                          size="small"
                          endIcon={<IconArrowRight size="13px" />}
                          onClick={() => {
                            let targetUrl = todo.link || '/teacher/dashboard';
                            if (todo.category === 'grade' && todo.assignmentId) {
                              targetUrl = `/teacher/assignments/${todo.assignmentId}`;
                            } else if (todo.classId && !targetUrl.includes('class=')) {
                              targetUrl += targetUrl.includes('?') ? `&class=${todo.classId}` : `?class=${todo.classId}`;
                            }
                            navigate(targetUrl);
                          }}
                          sx={{
                            fontWeight: 700,
                            fontSize: '0.75rem',
                            py: 0.2,
                            px: 0.75,
                            borderRadius: '4px',
                            flexShrink: 0
                          }}
                        >
                          {todo.actionText}
                        </Button>
                      </Stack>
                    </Box>
                  </Stack>
                </Box>
              );
            })
          ) : todos.length === 0 ? (
            /* ZERO-INBOX CELEBRATION (When all duties are 100% complete) */
            <Box sx={{ py: 3.5, px: 1.5, textAlign: 'center' }}>
              <Avatar
                sx={{
                  bgcolor: '#e8f5e9',
                  color: '#2e7d32',
                  width: 44,
                  height: 44,
                  mx: 'auto',
                  mb: 1.5
                }}
              >
                <IconCheck size="24px" />
              </Avatar>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'grey.900', mb: 0.5 }}>
                Semua Agenda Selesai 🎉
              </Typography>
              <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', mb: 2, lineHeight: 1.4 }}>
                Tidak ada antrian koreksi tugas atau presensi yang tertunda. KBM Anda berjalan dengan sangat baik!
              </Typography>
              <Stack direction="row" spacing={0.75} justifyContent="center" flexWrap="wrap">
                <Chip
                  size="small"
                  icon={<IconCheck size="12px" />}
                  label="Penilaian Tuntas"
                  sx={{ bgcolor: '#e8f5e9', color: '#2e7d32', fontWeight: 600, fontSize: '0.675rem' }}
                />
                <Chip
                  size="small"
                  icon={<IconCheck size="12px" />}
                  label="Presensi Tertib"
                  sx={{ bgcolor: '#e3f2fd', color: '#1565c0', fontWeight: 600, fontSize: '0.675rem' }}
                />
              </Stack>
            </Box>
          ) : (
            /* EMPTY CATEGORY FILTER */
            <Box sx={{ py: 3, textAlign: 'center' }}>
              <Avatar
                sx={{
                  bgcolor: 'grey.100',
                  color: 'grey.500',
                  width: 36,
                  height: 36,
                  mx: 'auto',
                  mb: 1
                }}
              >
                <IconSparkles size="18px" />
              </Avatar>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.800' }}>
                Kategori Ini Bersih
              </Typography>
              <Typography variant="caption" sx={{ color: 'grey.500', display: 'block' }}>
                Tidak ada antrian pekerjaan pada kategori ini.
              </Typography>
            </Box>
          )}
        </Stack>
      </Box>
    </Card>
  );
}

TeacherAgendaCard.propTypes = {
  todos: PropTypes.array
};

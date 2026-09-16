import { useState, useMemo } from 'react';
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
import Divider from '@mui/material/Divider';
import Avatar from '@mui/material/Avatar';

// assets & icons
import {
  IconClipboardCheck,
  IconArrowRight,
  IconClock,
  IconCheck,
  IconSchool,
  IconSettings,
  IconUsers,
  IconSparkles
} from '@tabler/icons-react';

import useConfig from 'hooks/useConfig';

// ==============================|| ADMIN AGENDA & TUGAS TU CARD ||============================== //

export default function AdminAgendaCard({ todos = [] }) {
  const theme = useTheme();
  const navigate = useNavigate();
  const {
    state: { borderRadius }
  } = useConfig();

  // Filter: 'all' | 'high' | 'academic' | 'settings' | 'users'
  const [filterType, setFilterType] = useState('all');

  const counts = useMemo(
    () => ({
      all: todos.length,
      high: todos.filter((t) => t.priority === 'high').length,
      academic: todos.filter((t) => t.category === 'academic').length,
      settings: todos.filter((t) => t.category === 'settings').length,
      users: todos.filter((t) => t.category === 'users').length
    }),
    [todos]
  );

  const filteredTodos = useMemo(() => {
    if (filterType === 'all') return todos;
    if (filterType === 'high') return todos.filter((t) => t.priority === 'high');
    return todos.filter((t) => t.category === filterType);
  }, [todos, filterType]);

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'academic':
        return <IconSchool size="18px" />;
      case 'settings':
        return <IconSettings size="18px" />;
      case 'users':
        return <IconUsers size="18px" />;
      default:
        return <IconClipboardCheck size="18px" />;
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'academic':
        return {
          bg: '#ede7f6',
          color: '#5e35b1',
          border: '#d1c4e9'
        };
      case 'settings':
        return {
          bg: '#fff3e0',
          color: '#e65100',
          border: '#ffe0b2'
        };
      case 'users':
        return {
          bg: '#e3f2fd',
          color: '#1565c0',
          border: '#bbdefb'
        };
      default:
        return {
          bg: '#f5f5f5',
          color: '#616161',
          border: '#e0e0e0'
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
      <Box sx={{ p: 2.5, pb: 1.5 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography variant="h3" sx={{ fontWeight: 600, color: 'grey.900', fontSize: '1.05rem' }}>
              Agenda & Tugas TU
            </Typography>
            <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', mt: 0.25 }}>
              Pemenuhan administrasi & kesiapan KBM sekolah
            </Typography>
          </Box>

          <Chip
            label={todos.length > 0 ? `${todos.length} Tertunda` : 'Tuntas'}
            size="small"
            sx={{
              fontWeight: 500,
              fontSize: '0.72rem',
              bgcolor: todos.length > 0 ? 'secondary.light' : '#e8f5e9',
              color: todos.length > 0 ? 'secondary.dark' : '#2e7d32',
              height: '24px'
            }}
          />
        </Stack>

        {/* 2. Filter Pills */}
        <Stack direction="row" spacing={0.75} sx={{ mt: 2, flexWrap: 'wrap', gap: 0.75 }}>
          <Button
            size="small"
            variant={filterType === 'all' ? 'contained' : 'outlined'}
            color="secondary"
            onClick={() => setFilterType('all')}
            sx={{
              fontWeight: 500,
              fontSize: '0.72rem',
              py: 0.25,
              px: 1,
              minWidth: 0,
              borderRadius: '6px'
            }}
          >
            Semua ({counts.all})
          </Button>

          {counts.high > 0 && (
            <Button
              size="small"
              variant={filterType === 'high' ? 'contained' : 'outlined'}
              color="warning"
              onClick={() => setFilterType('high')}
              sx={{
                fontWeight: 500,
                fontSize: '0.72rem',
                py: 0.25,
                px: 1,
                minWidth: 0,
                borderRadius: '6px'
              }}
            >
              Prioritas ({counts.high})
            </Button>
          )}

          {counts.academic > 0 && (
            <Button
              size="small"
              variant={filterType === 'academic' ? 'contained' : 'outlined'}
              color="primary"
              onClick={() => setFilterType('academic')}
              sx={{
                fontWeight: 500,
                fontSize: '0.72rem',
                py: 0.25,
                px: 1,
                minWidth: 0,
                borderRadius: '6px'
              }}
            >
              Akademik ({counts.academic})
            </Button>
          )}

          {counts.settings > 0 && (
            <Button
              size="small"
              variant={filterType === 'settings' ? 'contained' : 'outlined'}
              color="warning"
              onClick={() => setFilterType('settings')}
              sx={{
                fontWeight: 500,
                fontSize: '0.72rem',
                py: 0.25,
                px: 1,
                minWidth: 0,
                borderRadius: '6px'
              }}
            >
              Pengaturan ({counts.settings})
            </Button>
          )}

          {counts.users > 0 && (
            <Button
              size="small"
              variant={filterType === 'users' ? 'contained' : 'outlined'}
              color="info"
              onClick={() => setFilterType('users')}
              sx={{
                fontWeight: 500,
                fontSize: '0.72rem',
                py: 0.25,
                px: 1,
                minWidth: 0,
                borderRadius: '6px'
              }}
            >
              Pengguna ({counts.users})
            </Button>
          )}
        </Stack>
      </Box>

      <Divider />

      {/* 3. Actionable Items List */}
      <Box sx={{ p: 2, pt: 1, maxHeight: 420, overflowY: 'auto' }}>
        <Stack spacing={0}>
          {filteredTodos.length > 0 ? (
            filteredTodos.map((todo, idx) => {
              const colorInfo = getCategoryColor(todo.category);
              return (
                <Box
                  key={todo.id}
                  sx={{
                    py: 1.75,
                    borderBottom: idx === filteredTodos.length - 1 ? 'none' : '1px solid',
                    borderColor: 'grey.200'
                  }}
                >
                  <Stack direction="row" spacing={1.5} alignItems="flex-start">
                    <Avatar
                      sx={{
                        width: 34,
                        height: 34,
                        bgcolor: colorInfo.bg,
                        color: colorInfo.color,
                        borderRadius: '8px',
                        mt: 0.25,
                        flexShrink: 0
                      }}
                    >
                      {getCategoryIcon(todo.category)}
                    </Avatar>

                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                        sx={{ mb: 0.5, flexWrap: 'wrap', gap: 0.5 }}
                      >
                        <Chip
                          label={
                            todo.category === 'academic'
                              ? 'Akademik'
                              : todo.category === 'settings'
                              ? 'Identitas Sekolah'
                              : todo.category === 'users'
                              ? 'Pengguna'
                              : 'Administrasi'
                          }
                          size="small"
                          sx={{
                            fontWeight: 500,
                            fontSize: '0.65rem',
                            height: '18px',
                            bgcolor: colorInfo.bg,
                            color: colorInfo.color
                          }}
                        />

                        {todo.priority === 'high' && (
                          <Chip
                            label="Penting"
                            size="small"
                            sx={{
                              fontWeight: 500,
                              fontSize: '0.65rem',
                              height: '18px',
                              bgcolor: 'orange.light',
                              color: 'orange.dark'
                            }}
                          />
                        )}
                      </Stack>

                      <Typography
                        variant="subtitle2"
                        sx={{
                          fontWeight: 600,
                          color: 'grey.900',
                          fontSize: '0.825rem',
                          lineHeight: 1.35,
                          mb: 0.4
                        }}
                      >
                        {todo.title}
                      </Typography>

                      <Typography
                        variant="caption"
                        sx={{
                          color: 'grey.600',
                          display: 'block',
                          lineHeight: 1.4,
                          fontSize: '0.72rem',
                          mb: 1
                        }}
                      >
                        {todo.description}
                      </Typography>

                      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ pt: 0.25 }}>
                        <Stack direction="row" spacing={0.5} alignItems="center">
                          <IconClock size="12px" color={theme.palette.grey[500]} />
                          <Typography variant="caption" sx={{ color: 'grey.500', fontSize: '0.68rem', fontWeight: 500 }}>
                            Tenggat: {todo.dueDate || 'Segera'}
                          </Typography>
                        </Stack>

                        {todo.actionUrl && (
                          <Button
                            variant="text"
                            color="secondary"
                            size="small"
                            endIcon={<IconArrowRight size="13px" />}
                            onClick={() => navigate(todo.actionUrl)}
                            sx={{
                              fontWeight: 500,
                              fontSize: '0.75rem',
                              p: 0,
                              minWidth: 0,
                              borderRadius: '4px',
                              '&:hover': { bgcolor: 'transparent', textDecoration: 'underline' }
                            }}
                          >
                            {todo.actionLabel || 'Selesaikan'}
                          </Button>
                        )}
                      </Stack>
                    </Box>
                  </Stack>
                </Box>
              );
            })
          ) : todos.length === 0 ? (
            /* ZERO-INBOX CELEBRATION (When all admin duties are 100% complete) */
            <Box sx={{ py: 3.5, px: 1.5, textAlign: 'center' }}>
              <Avatar
                sx={{
                  bgcolor: '#e8f5e9',
                  color: '#2e7d32',
                  width: 46,
                  height: 46,
                  mx: 'auto',
                  mb: 1.5
                }}
              >
                <IconCheck size="26px" />
              </Avatar>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'grey.900', mb: 0.5 }}>
                Semua Agenda Selesai 🎉
              </Typography>
              <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', mb: 2, lineHeight: 1.45, px: 1 }}>
                Seluruh plotting KBM, wali kelas, dan identitas sekolah telah lengkap 100%. Sistem operasional sekolah siap berjalan prima!
              </Typography>
              <Stack direction="row" spacing={0.75} justifyContent="center" flexWrap="wrap" sx={{ gap: 0.5 }}>
                <Chip
                  size="small"
                  icon={<IconCheck size="12px" />}
                  label="Plotting KBM Lengkap"
                  sx={{ bgcolor: '#e8f5e9', color: '#2e7d32', fontWeight: 500, fontSize: '0.675rem' }}
                />
                <Chip
                  size="small"
                  icon={<IconCheck size="12px" />}
                  label="Wali Kelas Terisi"
                  sx={{ bgcolor: '#ede7f6', color: '#5e35b1', fontWeight: 500, fontSize: '0.675rem' }}
                />
                <Chip
                  size="small"
                  icon={<IconCheck size="12px" />}
                  label="Identitas Siap"
                  sx={{ bgcolor: '#e3f2fd', color: '#1565c0', fontWeight: 500, fontSize: '0.675rem' }}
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
                Tidak ada antrian agenda administrasi pada kategori ini.
              </Typography>
            </Box>
          )}
        </Stack>
      </Box>
    </Card>
  );
}

AdminAgendaCard.propTypes = {
  todos: PropTypes.array
};

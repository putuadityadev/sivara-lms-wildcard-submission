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
  IconBookUpload,
  IconFileCheck,
  IconArrowRight,
  IconCheck
} from '@tabler/icons-react';

import useConfig from 'hooks/useConfig';

// ==============================|| TEACHER AGENDA / TO-DO CARD ||============================== //

export default function TeacherAgendaCard({ todos = [] }) {
  const theme = useTheme();
  const navigate = useNavigate();
  const {
    state: { borderRadius }
  } = useConfig();

  // Filter: 'all', 'grade', 'material'
  const [filterType, setFilterType] = useState('all');

  const filteredTodos = useMemo(() => {
    if (filterType === 'all') return todos;
    return todos.filter((t) => t.category === filterType);
  }, [todos, filterType]);

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'grade':
        return <IconClipboardCheck size="16px" />;
      case 'material':
        return <IconBookUpload size="16px" />;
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
          bg: 'orange.light',
          color: 'orange.dark'
        };
      case 'material':
        return {
          bg: 'primary.light',
          color: 'primary.main'
        };
      case 'exam':
        return {
          bg: '#e8f5e9',
          color: '#2e7d32'
        };
      default:
        return {
          bg: 'grey.100',
          color: 'grey.700'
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
          <Typography variant="h3" sx={{ fontWeight: 700, color: 'grey.900', fontSize: '1.1rem' }}>
            Agenda Kerja Guru
          </Typography>
          <Chip
            label={`${todos.length} Tugas`}
            size="small"
            sx={{
              fontWeight: 700,
              fontSize: '0.725rem',
              bgcolor: 'primary.light',
              color: 'primary.main',
              height: '22px'
            }}
          />
        </Stack>
        <Typography variant="caption" sx={{ color: 'grey.500', display: 'block' }}>
          Daftar pekerjaan & koreksi yang perlu diselesaikan.
        </Typography>

        {/* 2. Filter Pills */}
        <Stack direction="row" spacing={0.75} sx={{ mt: 1.75 }}>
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
            Semua ({todos.length})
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
              borderRadius: '6px',
              color: filterType === 'grade' ? 'white' : 'orange.dark',
              bgcolor: filterType === 'grade' ? 'orange.main' : 'transparent',
              borderColor: 'orange.main',
              '&:hover': {
                bgcolor: filterType === 'grade' ? 'orange.dark' : 'orange.light',
                borderColor: 'orange.dark'
              }
            }}
          >
            Penilaian ({todos.filter((t) => t.category === 'grade').length})
          </Button>

          <Button
            size="small"
            variant={filterType === 'material' ? 'contained' : 'outlined'}
            color="primary"
            onClick={() => setFilterType('material')}
            sx={{
              fontWeight: filterType === 'material' ? 700 : 600,
              fontSize: '0.725rem',
              py: 0.25,
              px: 1,
              borderRadius: '6px'
            }}
          >
            Materi ({todos.filter((t) => t.category === 'material').length})
          </Button>
        </Stack>
      </Box>

      <Divider />

      {/* 3. Flat Item List (Calm & Minimalist) */}
      <Box sx={{ p: 2, pt: 1 }}>
        <Stack spacing={0}>
          {filteredTodos.length > 0 ? (
            filteredTodos.map((todo, idx) => {
              const colorInfo = getCategoryColor(todo.category);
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
                      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.25 }}>
                        <Typography variant="caption" sx={{ fontWeight: 600, color: 'grey.600' }}>
                          {todo.className}
                        </Typography>
                        <Chip
                          label={todo.badge}
                          size="small"
                          sx={{
                            fontWeight: 600,
                            fontSize: '0.65rem',
                            height: '18px',
                            bgcolor: colorInfo.bg,
                            color: colorInfo.color
                          }}
                        />
                      </Stack>

                      <Typography
                        variant="subtitle2"
                        sx={{
                          fontWeight: 600,
                          color: 'grey.900',
                          fontSize: '0.825rem',
                          lineHeight: 1.3,
                          mb: 0.5
                        }}
                      >
                        {todo.title}
                      </Typography>

                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Typography variant="caption" sx={{ color: 'grey.500', fontSize: '0.7rem' }}>
                          {todo.info}
                        </Typography>
                        <Button
                          variant="text"
                          color="primary"
                          size="small"
                          endIcon={<IconArrowRight size="13px" />}
                          onClick={() => navigate(todo.link)}
                          sx={{
                            fontWeight: 600,
                            fontSize: '0.75rem',
                            py: 0.2,
                            px: 0.75,
                            borderRadius: '4px'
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
          ) : (
            <Box sx={{ py: 3, textAlign: 'center' }}>
              <Avatar
                sx={{
                  bgcolor: '#e8f5e9',
                  color: '#2e7d32',
                  width: 36,
                  height: 36,
                  mx: 'auto',
                  mb: 1
                }}
              >
                <IconCheck size="20px" />
              </Avatar>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.800' }}>
                Semua Agenda Selesai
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

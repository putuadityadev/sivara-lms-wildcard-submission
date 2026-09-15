import { useState, useMemo, useEffect } from 'react';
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
import Checkbox from '@mui/material/Checkbox';

// assets & icons
import {
  IconClipboardCheck,
  IconArrowRight,
  IconClock,
  IconCheck,
  IconAlertCircle
} from '@tabler/icons-react';

import useConfig from 'hooks/useConfig';

export default function AdminAgendaCard({ todos: initialTodos = [] }) {
  const theme = useTheme();
  const navigate = useNavigate();
  const {
    state: { borderRadius }
  } = useConfig();

  const [todos, setTodos] = useState(initialTodos);
  const [filterType, setFilterType] = useState('all'); // 'all' | 'high' | 'academic' | 'users'

  useEffect(() => {
    setTodos(initialTodos || []);
  }, [initialTodos]);

  const handleToggleTodo = (id) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, isCompleted: !t.isCompleted } : t))
    );
  };

  const filteredTodos = useMemo(() => {
    if (filterType === 'all') return todos;
    if (filterType === 'high') return todos.filter((t) => t.priority === 'high');
    return todos.filter((t) => t.category === filterType);
  }, [todos, filterType]);

  const completedCount = todos.filter((t) => t.isCompleted).length;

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
      {/* Header */}
      <Box sx={{ p: 2.5, pb: 1.5 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography variant="h3" sx={{ fontWeight: 700, color: 'text.primary', fontSize: '1.05rem' }}>
              Agenda & Tugas TU
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.25 }}>
              {completedCount} dari {todos.length} tugas selesai
            </Typography>
          </Box>

          <Chip
            label={`${todos.length - completedCount} Tertunda`}
            size="small"
            sx={{
              fontWeight: 700,
              fontSize: '0.72rem',
              bgcolor: 'secondary.light',
              color: 'secondary.dark',
              height: '24px'
            }}
          />
        </Stack>

        {/* Filter Pills */}
        <Stack direction="row" spacing={0.75} sx={{ mt: 2, flexWrap: 'wrap', gap: 0.75 }}>
          {[
            { key: 'all', label: 'Semua' },
            { key: 'high', label: 'Prioritas' },
            { key: 'academic', label: 'Akademik' },
            { key: 'users', label: 'Pengguna' }
          ].map((f) => (
            <Chip
              key={f.key}
              label={f.label}
              size="small"
              onClick={() => setFilterType(f.key)}
              sx={{
                fontSize: '0.72rem',
                fontWeight: 600,
                cursor: 'pointer',
                bgcolor: filterType === f.key ? 'secondary.main' : 'grey.100',
                color: filterType === f.key ? '#ffffff' : 'text.primary',
                '&:hover': {
                  bgcolor: filterType === f.key ? 'secondary.dark' : 'grey.200'
                }
              }}
            />
          ))}
        </Stack>
      </Box>

      <Divider />

      {/* Todo List */}
      <Box sx={{ p: 1.5, maxHeight: 420, overflowY: 'auto' }}>
        {filteredTodos.length === 0 ? (
          <Box sx={{ py: 4, px: 2, textAlign: 'center' }}>
            <IconClipboardCheck size="32px" color={theme.palette.grey[400]} />
            <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.secondary', mt: 1 }}>
              Tidak Ada Agenda
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
              Semua tugas administrasi pada kategori ini telah selesai atau belum ada agenda baru.
            </Typography>
          </Box>
        ) : (
          <Stack spacing={1}>
            {filteredTodos.map((todo) => {
            const isDone = todo.isCompleted;

            return (
              <Box
                key={todo.id}
                sx={{
                  p: 1.5,
                  borderRadius: '8px',
                  bgcolor: isDone ? 'grey.50' : 'background.paper',
                  border: '1px solid',
                  borderColor: isDone ? 'grey.200' : 'grey.200',
                  transition: 'all 0.15s ease',
                  opacity: isDone ? 0.7 : 1,
                  '&:hover': {
                    borderColor: 'secondary.main',
                    bgcolor: isDone ? 'grey.50' : 'grey.50'
                  }
                }}
              >
                <Stack direction="row" spacing={1} alignItems="flex-start">
                  <Checkbox
                    checked={isDone}
                    onChange={() => handleToggleTodo(todo.id)}
                    color="secondary"
                    size="small"
                    sx={{ p: 0.25, mt: 0.25 }}
                  />

                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.25 }}>
                      <Typography
                        variant="subtitle2"
                        sx={{
                          fontWeight: 700,
                          fontSize: '0.8125rem',
                          color: isDone ? 'text.secondary' : 'text.primary',
                          textDecoration: isDone ? 'line-through' : 'none'
                        }}
                      >
                        {todo.title}
                      </Typography>

                      {todo.priority === 'high' && !isDone && (
                        <Chip
                          label="Penting"
                          size="small"
                          sx={{
                            height: 18,
                            fontSize: '0.625rem',
                            fontWeight: 700,
                            bgcolor: 'orange.light',
                            color: 'orange.dark'
                          }}
                        />
                      )}
                    </Stack>

                    <Typography
                      variant="caption"
                      sx={{
                        color: 'text.secondary',
                        display: 'block',
                        lineHeight: 1.4,
                        fontSize: '0.72rem',
                        mb: 1
                      }}
                    >
                      {todo.description}
                    </Typography>

                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <IconClock size="12px" color={theme.palette.text.secondary} />
                        <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.68rem' }}>
                          Tenggat: {todo.dueDate}
                        </Typography>
                      </Stack>

                      {todo.actionUrl && !isDone && (
                        <Button
                          variant="text"
                          color="secondary"
                          size="small"
                          endIcon={<IconArrowRight size="12px" />}
                          onClick={() => navigate(todo.actionUrl)}
                          sx={{
                            p: 0,
                            minWidth: 0,
                            fontWeight: 600,
                            fontSize: '0.72rem',
                            '&:hover': { bgcolor: 'transparent', textDecoration: 'underline' }
                          }}
                        >
                          {todo.actionLabel}
                        </Button>
                      )}
                    </Stack>
                  </Box>
                </Stack>
              </Box>
            );
          })}
        </Stack>
      )}
    </Box>
  </Card>
  );
}

AdminAgendaCard.propTypes = {
  todos: PropTypes.array
};

import { useState, useEffect } from 'react';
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

// assets
import {
  IconCalendarPlus,
  IconUsers,
  IconPrinter,
  IconClock,
  IconChecklist
} from '@tabler/icons-react';
import useConfig from 'hooks/useConfig';

// ==============================|| SIVARA LMS — PRINCIPAL QUICK ACTIONS & AGENDA ||============================== //

export default function PrincipalQuickActions({
  agendas = [],
  onOpenSchedule,
  onOpenPrint
}) {
  const theme = useTheme();
  const navigate = useNavigate();
  const {
    state: { borderRadius }
  } = useConfig();

  const [agendaState, setAgendaState] = useState(
    agendas.map((item) => ({
      ...item,
      checked: item.status === 'done' || item.status === 'completed'
    }))
  );

  useEffect(() => {
    setAgendaState(
      agendas.map((item) => ({
        ...item,
        checked: item.status === 'done' || item.status === 'completed'
      }))
    );
  }, [agendas]);

  const handleToggle = (id) => {
    setAgendaState((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      )
    );
  };

  return (
    <Stack spacing={2.5}>
      {/* 1. Quick Action Card */}
      <Card
        elevation={0}
        sx={{
          p: 2,
          borderRadius: `${borderRadius}px`,
          border: `1px solid ${theme.palette.grey[200]}`,
          bgcolor: 'background.paper'
        }}
      >
        <Typography variant="h4" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.9375rem', mb: 0.25 }}>
          Aksi Cepat
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 2, fontSize: '0.75rem' }}>
          Pintasan operasional supervisi dan cetak laporan.
        </Typography>

        <Stack spacing={1}>
          <Button
            fullWidth
            variant="contained"
            color="primary"
            startIcon={<IconCalendarPlus size="15px" />}
            onClick={onOpenSchedule}
            sx={{
              borderRadius: '6px',
              py: 0.75,
              fontWeight: 500,
              fontSize: '0.8125rem',
              boxShadow: 'none'
            }}
          >
            Jadwalkan Supervisi Baru
          </Button>

          <Button
            fullWidth
            variant="outlined"
            startIcon={<IconUsers size="15px" />}
            onClick={() => navigate('/principal/teachers')}
            sx={{
              borderRadius: '6px',
              py: 0.75,
              fontWeight: 500,
              fontSize: '0.8125rem',
              borderColor: theme.palette.grey[300],
              color: 'text.primary',
              '&:hover': {
                borderColor: 'primary.main',
                bgcolor: 'primary.light'
              }
            }}
          >
            Kelola Supervisi Guru
          </Button>

          <Button
            fullWidth
            variant="text"
            startIcon={<IconPrinter size="15px" />}
            onClick={onOpenPrint}
            sx={{
              borderRadius: '6px',
              py: 0.75,
              fontWeight: 500,
              fontSize: '0.8125rem',
              color: 'text.secondary',
              '&:hover': {
                bgcolor: 'grey.100',
                color: 'text.primary'
              }
            }}
          >
            Cetak Rekap Akreditasi
          </Button>
        </Stack>
      </Card>

      {/* 2. Agenda Hari Ini */}
      <Card
        elevation={0}
        sx={{
          p: 2,
          borderRadius: `${borderRadius}px`,
          border: `1px solid ${theme.palette.grey[200]}`,
          bgcolor: 'background.paper'
        }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
          <Stack direction="row" spacing={0.75} alignItems="center">
            <IconChecklist size="16px" color={theme.palette.primary.main} />
            <Typography variant="h4" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.9375rem' }}>
              Agenda Supervisi
            </Typography>
          </Stack>
          <Chip
            label={`${agendaState.filter((a) => a.checked).length}/${agendaState.length}`}
            size="small"
            sx={{
              fontWeight: 600,
              fontSize: '0.6875rem',
              height: '20px',
              bgcolor: 'primary.light',
              color: 'primary.main',
              borderRadius: '4px'
            }}
          />
        </Stack>

        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1.5, fontSize: '0.75rem' }}>
          Daftar rencana evaluasi dan tindak lanjut.
        </Typography>

        {agendaState.length === 0 ? (
          <Box
            sx={{
              textAlign: 'center',
              py: 2.5,
              px: 2,
              bgcolor: 'grey.50',
              borderRadius: '6px',
              border: `1px solid ${theme.palette.grey[200]}`
            }}
          >
            <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.primary', fontSize: '0.8125rem' }}>
              Semua Agenda Tuntas
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.25, fontSize: '0.72rem' }}>
              Tidak ada tindak lanjut supervisi yang mendesak.
            </Typography>
          </Box>
        ) : (
          <Stack spacing={1.5} divider={<Divider sx={{ borderColor: 'grey.100' }} />}>
            {agendaState.map((agenda) => (
              <Stack
                key={agenda.id}
                direction="row"
                spacing={1}
                alignItems="flex-start"
                sx={{
                  opacity: agenda.checked ? 0.6 : 1,
                  transition: 'opacity 0.2s ease'
                }}
              >
                <Checkbox
                  checked={agenda.checked}
                  onChange={() => handleToggle(agenda.id)}
                  size="small"
                  sx={{
                    p: 0,
                    mt: 0.25,
                    color: 'grey.400',
                    '&.Mui-checked': { color: 'primary.main' }
                  }}
                />
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: 600,
                      fontSize: '0.82rem',
                      color: 'grey.900',
                      textDecoration: agenda.checked ? 'line-through' : 'none',
                      lineHeight: 1.3
                    }}
                  >
                    {agenda.title}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{
                      color: 'grey.500',
                      display: 'block',
                      mt: 0.25,
                      fontSize: '0.72rem'
                    }}
                  >
                    {agenda.detail}
                  </Typography>
                  <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mt: 0.5 }}>
                    <IconClock size="12px" color={theme.palette.grey[500]} />
                    <Typography variant="caption" sx={{ color: 'grey.600', fontWeight: 500, fontSize: '0.7rem' }}>
                      {agenda.time}
                    </Typography>
                  </Stack>
                </Box>
              </Stack>
            ))}
          </Stack>
        )}
      </Card>
    </Stack>
  );
}

PrincipalQuickActions.propTypes = {
  agendas: PropTypes.array.isRequired,
  onOpenSchedule: PropTypes.func.isRequired,
  onOpenPrint: PropTypes.func.isRequired
};

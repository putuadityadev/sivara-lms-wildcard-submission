import { useState } from 'react';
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
      checked: item.status === 'done'
    }))
  );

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
          p: 2.5,
          borderRadius: `${borderRadius}px`,
          border: '1px solid',
          borderColor: 'grey.200',
          bgcolor: 'background.paper'
        }}
      >
        <Typography variant="h3" sx={{ fontWeight: 600, color: 'grey.900', fontSize: '0.98rem', mb: 0.5 }}>
          Aksi Cepat Kepala Sekolah
        </Typography>
        <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', mb: 2 }}>
          Pintasan operasional supervisi dan pelaporan sekolah.
        </Typography>

        <Stack spacing={1.25}>
          <Button
            fullWidth
            variant="contained"
            color="primary"
            startIcon={<IconCalendarPlus size="16px" />}
            onClick={onOpenSchedule}
            sx={{
              borderRadius: '8px',
              py: 1,
              fontWeight: 600,
              fontSize: '0.8rem',
              boxShadow: 'none',
              '&:hover': {
                boxShadow: '0 2px 8px rgba(103, 58, 183, 0.25)'
              }
            }}
          >
            Jadwalkan Supervisi Baru
          </Button>

          <Button
            fullWidth
            variant="outlined"
            startIcon={<IconUsers size="16px" />}
            onClick={() => navigate('/principal/teachers')}
            sx={{
              borderRadius: '8px',
              py: 1,
              fontWeight: 600,
              fontSize: '0.8rem',
              borderColor: 'grey.300',
              color: 'grey.800',
              '&:hover': {
                borderColor: 'primary.main',
                bgcolor: 'primary.light',
                color: 'primary.main'
              }
            }}
          >
            Kelola Supervisi Guru
          </Button>

          <Button
            fullWidth
            variant="outlined"
            startIcon={<IconPrinter size="16px" />}
            onClick={onOpenPrint}
            sx={{
              borderRadius: '8px',
              py: 1,
              fontWeight: 500,
              fontSize: '0.8rem',
              borderColor: 'grey.300',
              color: 'grey.700',
              '&:hover': {
                borderColor: 'grey.400',
                bgcolor: 'grey.50'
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
          p: 2.5,
          borderRadius: `${borderRadius}px`,
          border: '1px solid',
          borderColor: 'grey.200',
          bgcolor: 'background.paper'
        }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
          <Stack direction="row" spacing={1} alignItems="center">
            <IconChecklist size="18px" color={theme.palette.primary.main} />
            <Typography variant="h3" sx={{ fontWeight: 600, color: 'grey.900', fontSize: '0.98rem' }}>
              Agenda Prioritas Hari Ini
            </Typography>
          </Stack>
          <Chip
            label={`${agendaState.filter((a) => a.checked).length}/${agendaState.length}`}
            size="small"
            sx={{
              fontWeight: 600,
              fontSize: '0.7rem',
              height: '22px',
              bgcolor: 'primary.light',
              color: 'primary.main',
              borderRadius: '6px'
            }}
          />
        </Stack>

        <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', mb: 2 }}>
          Daftar rencana kegiatan evaluasi dan pendampingan akademik hari ini.
        </Typography>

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
      </Card>
    </Stack>
  );
}

PrincipalQuickActions.propTypes = {
  agendas: PropTypes.array.isRequired,
  onOpenSchedule: PropTypes.func.isRequired,
  onOpenPrint: PropTypes.func.isRequired
};

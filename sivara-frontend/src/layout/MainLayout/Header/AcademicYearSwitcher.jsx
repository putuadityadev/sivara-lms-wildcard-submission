import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import CircularProgress from '@mui/material/CircularProgress';

// assets
import {
  IconCalendarEvent,
  IconChevronDown,
  IconCheck,
  IconArchive,
  IconLock,
  IconPlayerPlay,
  IconSettings,
} from '@tabler/icons-react';

import { useAcademicYear } from 'contexts/AcademicYearContext';
import { getAcademicYearsApi } from 'api/adminAcademic';
import useAuth from 'hooks/useAuth';

export default function AcademicYearSwitcher() {
  const theme = useTheme();
  const navigate = useNavigate();
  const { role } = useAuth();
  const { activeAcademicYear, switchAcademicYear } = useAcademicYear();

  const [anchorEl, setAnchorEl] = useState(null);
  const [academicYears, setAcademicYears] = useState([]);
  const [loading, setLoading] = useState(false);

  const open = Boolean(anchorEl);
  const isAdmin = role === 'admin';

  const handleClick = async (event) => {
    setAnchorEl(event.currentTarget);
    try {
      setLoading(true);
      const res = await getAcademicYearsApi();
      const list = Array.isArray(res) ? res : res?.data || [];
      // Sort by year DESC, then semester DESC
      list.sort((a, b) => {
        if (a.year !== b.year) return b.year.localeCompare(a.year);
        return b.semester - a.semester;
      });
      setAcademicYears(list);
    } catch (err) {
      console.warn('[AcademicYearSwitcher] Failed to fetch academic years:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleSelectYear = (year) => {
    switchAcademicYear(year);
    handleClose();
  };

  const getStatusConfig = (status, isActive) => {
    if (status === 'ACTIVE' || isActive) {
      return {
        label: 'Aktif',
        color: 'success',
        icon: <IconPlayerPlay size={12} />,
        bg: theme.palette.success.light,
        textColor: theme.palette.success.dark,
      };
    }
    if (status === 'GRADING_LOCKED') {
      return {
        label: 'Nilai Dikunci',
        color: 'warning',
        icon: <IconLock size={12} />,
        bg: theme.palette.warning.light,
        textColor: theme.palette.warning.dark,
      };
    }
    if (status === 'ARCHIVED') {
      return {
        label: 'Arsip',
        color: 'default',
        icon: <IconArchive size={12} />,
        bg: 'grey.200',
        textColor: 'grey.700',
      };
    }
    return {
      label: 'Rencana',
      color: 'info',
      icon: <IconCalendarEvent size={12} />,
      bg: theme.palette.primary.light,
      textColor: theme.palette.primary.dark,
    };
  };

  const currentStatus = activeAcademicYear
    ? getStatusConfig(
        activeAcademicYear?.status,
        activeAcademicYear?.is_active,
      )
    : {
        label: 'Belum Diatur',
        color: 'default',
        icon: null,
        bg: 'grey.200',
        textColor: 'grey.700',
      };

  return (
    <>
      <Button
        onClick={handleClick}
        variant="outlined"
        size="small"
        startIcon={<IconCalendarEvent size={16} />}
        endIcon={<IconChevronDown size={14} />}
        sx={{
          ml: { xs: 1, sm: 2 },
          height: 32,
          px: 1.5,
          borderRadius: '8px',
          borderColor: 'divider',
          bgcolor: 'background.paper',
          color: 'text.primary',
          textTransform: 'none',
          fontWeight: 600,
          fontSize: '0.8rem',
          boxShadow: 'none',
          display: 'flex',
          alignItems: 'center',
          '&:hover': {
            borderColor: 'primary.main',
            bgcolor: 'action.hover',
          },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.8rem' }}>
            {activeAcademicYear
              ? `${activeAcademicYear.year} (${activeAcademicYear.semester === 1 ? 'Ganjil' : 'Genap'})`
              : 'Pilih Periode'}
          </Typography>
          <Chip
            label={currentStatus.label}
            size="small"
            sx={{
              height: 20,
              fontSize: '0.65rem',
              fontWeight: 700,
              bgcolor: currentStatus.bg,
              color: currentStatus.textColor,
              borderRadius: '4px',
              px: 0.2,
            }}
          />
        </Box>
      </Button>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        transformOrigin={{ horizontal: 'left', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'left', vertical: 'bottom' }}
        PaperProps={{
          elevation: 4,
          sx: {
            mt: 1,
            minWidth: 280,
            borderRadius: '10px',
            border: '1px solid',
            borderColor: 'divider',
            p: 0.5,
          },
        }}
      >
        <Box sx={{ px: 2, py: 1.2 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary' }}>
            Ganti Periode Akademik
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
            Pilih tahun ajaran untuk melihat data transaksi KBM
          </Typography>
        </Box>

        <Divider sx={{ my: 0.5 }} />

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
            <CircularProgress size={24} />
          </Box>
        ) : academicYears.length === 0 ? (
          <Box sx={{ px: 2, py: 2, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              Belum ada tahun ajaran terdaftar
            </Typography>
          </Box>
        ) : (
          academicYears.map((ay) => {
            const isSelected = activeAcademicYear?.id === ay.id;
            const statusCfg = getStatusConfig(ay.status, ay.is_active);

            return (
              <MenuItem
                key={ay.id}
                onClick={() => handleSelectYear(ay)}
                selected={isSelected}
                sx={{
                  borderRadius: '6px',
                  my: 0.3,
                  py: 1,
                  px: 1.5,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.2 }}>
                  <Typography variant="body2" sx={{ fontWeight: isSelected ? 700 : 500 }}>
                    {ay.year} • Semester {ay.semester === 1 ? 'Ganjil' : 'Genap'}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    {ay.name}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Chip
                    label={statusCfg.label}
                    size="small"
                    sx={{
                      height: 20,
                      fontSize: '0.65rem',
                      fontWeight: 600,
                      bgcolor: statusCfg.bg,
                      color: statusCfg.textColor,
                    }}
                  />
                  {isSelected && (
                    <ListItemIcon sx={{ minWidth: 'auto', color: 'primary.main', ml: 0.5 }}>
                      <IconCheck size={16} />
                    </ListItemIcon>
                  )}
                </Box>
              </MenuItem>
            );
          })
        )}

        {isAdmin && (
          <>
            <Divider sx={{ my: 0.5 }} />
            <MenuItem
              onClick={() => {
                handleClose();
                navigate('/admin/academic');
              }}
              sx={{
                borderRadius: '6px',
                py: 1,
                px: 1.5,
                color: 'primary.main',
              }}
            >
              <ListItemIcon sx={{ minWidth: 28, color: 'primary.main' }}>
                <IconSettings size={16} />
              </ListItemIcon>
              <ListItemText
                primary="Kelola Periode & Rapor"
                primaryTypographyProps={{ variant: 'body2', fontWeight: 600 }}
              />
            </MenuItem>
          </>
        )}
      </Menu>
    </>
  );
}

// ==============================|| ASSIGNMENT LIST TABLE (GOOGLE UX STANDARD) ||============================== //

import { useState } from 'react';
import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import LinearProgress from '@mui/material/LinearProgress';
import TableContainer from '@mui/material/TableContainer';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import TableBody from '@mui/material/TableBody';
import Paper from '@mui/material/Paper';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Tooltip from '@mui/material/Tooltip';
import Avatar from '@mui/material/Avatar';

// assets & icons
import {
  IconFileText,
  IconDotsVertical,
  IconEdit,
  IconTrash,
  IconClipboardCheck,
  IconEye,
  IconPlus
} from '@tabler/icons-react';

import AnimateButton from 'ui-component/extended/AnimateButton';
import useConfig from 'hooks/useConfig';

export default function AssignmentListTable({
  assignments = [],
  onGrade,
  onViewDetail,
  onEdit,
  onDelete,
  onAddNew
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  // Action Menu State
  const [anchorEl, setAnchorEl] = useState(null);
  const [activeItem, setActiveItem] = useState(null);

  const handleOpenMenu = (event, item) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
    setActiveItem(item);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
    setActiveItem(null);
  };

  const handleAction = (actionCallback) => {
    const item = activeItem;
    handleCloseMenu();
    if (item && actionCallback) {
      actionCallback(item);
    }
  };

  if (assignments.length === 0) {
    return (
      <Paper
        elevation={0}
        sx={{
          p: 6,
          textAlign: 'center',
          bgcolor: 'background.paper',
          borderRadius: `${borderRadius}px`,
          border: `1px solid ${theme.palette.grey[200]}`
        }}
      >
        <Avatar
          sx={{
            bgcolor: 'grey.100',
            color: 'grey.400',
            width: 56,
            height: 56,
            mx: 'auto',
            mb: 2
          }}
        >
          <IconFileText size="28px" />
        </Avatar>
        <Typography variant="h4" sx={{ fontWeight: 600, color: 'text.primary', mb: 1 }}>
          Tidak Ada Tugas Ditemukan
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: 460, mx: 'auto', mb: 3 }}>
          Tidak ada data tugas yang sesuai dengan filter atau kata kunci pencarian Anda.
        </Typography>
        <AnimateButton>
          <Button
            variant="contained"
            color="primary"
            startIcon={<IconPlus size="18px" />}
            onClick={onAddNew}
          >
            Buat Tugas Baru
          </Button>
        </AnimateButton>
      </Paper>
    );
  }

  return (
    <Box>
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          border: `1px solid ${theme.palette.grey[200]}`,
          borderRadius: `${borderRadius}px`,
          bgcolor: 'background.paper',
          overflow: 'hidden'
        }}
      >
        <Table sx={{ minWidth: 700 }}>
          {/* Calm & Clean Table Header (Google Material Style) */}
          <TableHead sx={{ bgcolor: 'grey.50' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 600, color: 'text.secondary', py: 1.5, fontSize: '0.82rem', width: '36%' }}>
                Tugas
              </TableCell>
              <TableCell sx={{ fontWeight: 600, color: 'text.secondary', py: 1.5, fontSize: '0.82rem', width: '18%' }}>
                Kelas
              </TableCell>
              <TableCell sx={{ fontWeight: 600, color: 'text.secondary', py: 1.5, fontSize: '0.82rem', width: '16%' }}>
                Batas Waktu
              </TableCell>
              <TableCell sx={{ fontWeight: 600, color: 'text.secondary', py: 1.5, fontSize: '0.82rem', width: '12%' }}>
                Pengumpulan
              </TableCell>
              <TableCell sx={{ fontWeight: 600, color: 'text.secondary', py: 1.5, fontSize: '0.82rem', width: '12%' }}>
                Penilaian
              </TableCell>
              <TableCell align="right" sx={{ fontWeight: 600, color: 'text.secondary', py: 1.5, fontSize: '0.82rem', width: '6%' }}>
                Aksi
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {assignments.map((item) => {
              const submitted = item.submittedCount || 0;
              const total = item.totalCount || 30;
              const graded = item.gradedCount || 0;
              const submitPercent = total > 0 ? Math.round((submitted / total) * 100) : 0;
              const gradePercent = submitted > 0 ? Math.round((graded / submitted) * 100) : 0;
              const isGradedAll = submitted > 0 && graded >= submitted;
              const needGrading = Math.max(0, submitted - graded);

              return (
                <TableRow
                  key={item.id}
                  hover
                  sx={{
                    '&:last-child td, &:last-child th': { border: 0 },
                    cursor: 'pointer',
                    transition: 'background-color 0.15s ease',
                    '&:hover': { bgcolor: 'grey.50' }
                  }}
                  onClick={() => onViewDetail(item)}
                >
                  {/* Column 1: Tugas (Icon + Title with Ellipsis Truncation) */}
                  <TableCell sx={{ py: 1.75 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
                      {/* Calm Neutral Document Icon */}
                      <Box
                        sx={{
                          width: 34,
                          height: 34,
                          borderRadius: '8px',
                          bgcolor: 'grey.100',
                          color: 'grey.700',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0
                        }}
                      >
                        <IconFileText size="18px" />
                      </Box>

                      {/* Title with Ellipsis to prevent messy multiline overlap */}
                      <Tooltip title={item.title} placement="top-start" enterDelay={500}>
                        <Typography
                          variant="body1"
                          sx={{
                            fontWeight: 500,
                            color: 'text.primary',
                            fontSize: '0.875rem',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            maxWidth: { xs: '200px', sm: '320px', md: '440px' },
                            '&:hover': { color: 'primary.main' }
                          }}
                        >
                          {item.title}
                        </Typography>
                      </Tooltip>
                    </Box>
                  </TableCell>

                  {/* Column 2: Kelas (Clean Neutral Text, No Rainbow Badges) */}
                  <TableCell sx={{ py: 1.75 }}>
                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: 400,
                        color: 'text.primary',
                        fontSize: '0.84rem'
                      }}
                    >
                      {item.className}
                    </Typography>
                  </TableCell>

                  {/* Column 3: Batas Waktu (Calm Regular Typography) */}
                  <TableCell sx={{ py: 1.75 }}>
                    <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.84rem', fontWeight: 400 }}>
                      {item.deadlineFormatted || item.deadline}
                    </Typography>
                  </TableCell>

                  {/* Column 4: Pengumpulan (Clean Fraction + Slim Minimal Line) */}
                  <TableCell sx={{ py: 1.75 }}>
                    <Box sx={{ maxWidth: 110 }}>
                      <Typography variant="body2" sx={{ color: 'text.primary', fontSize: '0.82rem', fontWeight: 500, mb: 0.5 }}>
                        {submitted}/{total} Siswa
                      </Typography>
                      <LinearProgress
                        variant="determinate"
                        value={submitPercent}
                        sx={{
                          height: 4,
                          borderRadius: 2,
                          bgcolor: 'grey.200',
                          '& .MuiLinearProgress-bar': {
                            bgcolor: isGradedAll ? 'success.main' : 'primary.main',
                            borderRadius: 2
                          }
                        }}
                      />
                    </Box>
                  </TableCell>

                  {/* Column 5: Penilaian (Clean Fraction + Progress Bar) */}
                  <TableCell sx={{ py: 1.75 }}>
                    <Box sx={{ maxWidth: 110 }}>
                      <Typography variant="body2" sx={{ color: 'text.primary', fontSize: '0.82rem', fontWeight: 500, mb: 0.5 }}>
                        {graded}/{submitted} Dinilai
                      </Typography>
                      <LinearProgress
                        variant="determinate"
                        value={gradePercent}
                        sx={{
                          height: 4,
                          borderRadius: 2,
                          bgcolor: 'grey.200',
                          '& .MuiLinearProgress-bar': {
                            bgcolor: isGradedAll ? 'success.main' : needGrading > 0 ? '#ff9800' : 'grey.400',
                            borderRadius: 2
                          }
                        }}
                      />
                    </Box>
                  </TableCell>

                  {/* Column 5: Action 3-dots with Popping Style */}
                  <TableCell align="right" sx={{ py: 1.75 }}>
                    <Tooltip title="Opsi Aksi">
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenMenu(e, item);
                        }}
                        sx={{
                          width: 36,
                          height: 36,
                          borderRadius: '8px',
                          bgcolor: 'primary.light',
                          color: 'primary.main',
                          border: `1px solid ${theme.palette.primary.main}30`,
                          transition: 'all 0.2s ease-in-out',
                          '&:hover': {
                            bgcolor: 'primary.main',
                            color: '#ffffff',
                            boxShadow: `0 4px 12px ${theme.palette.primary.main}45`,
                            transform: 'translateY(-1px)'
                          }
                        }}
                      >
                        <IconDotsVertical size="19px" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      {/* 3-Dots Action Dropdown Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleCloseMenu}
        PaperProps={{
          elevation: 3,
          sx: {
            borderRadius: '10px',
            minWidth: 160,
            boxShadow: '0 6px 20px rgba(0,0,0,0.08)',
            border: `1px solid ${theme.palette.grey[200]}`
          }
        }}
      >
        {/* 1. Detail Tugas */}
        <MenuItem onClick={() => handleAction(onViewDetail)}>
          <ListItemIcon>
            <IconEye size="17px" color={theme.palette.text.secondary} />
          </ListItemIcon>
          <ListItemText primary="Detail Tugas" primaryTypographyProps={{ variant: 'body2', fontWeight: 500 }} />
        </MenuItem>

        {/* 2. Nilai Tugas / Edit Nilai */}
        {activeItem && activeItem.submittedCount > 0 && (
          <MenuItem onClick={() => handleAction(onGrade)}>
            <ListItemIcon>
              <IconClipboardCheck size="17px" color={theme.palette.primary.main} />
            </ListItemIcon>
            <ListItemText
              primary={
                activeItem.status === 'graded' || (activeItem.gradedCount >= activeItem.submittedCount)
                  ? 'Edit Nilai'
                  : 'Nilai Tugas'
              }
              primaryTypographyProps={{
                variant: 'body2',
                fontWeight: 600,
                color: 'primary.main'
              }}
            />
          </MenuItem>
        )}

        {/* 3. Ubah Tugas */}
        <MenuItem onClick={() => handleAction(onEdit)}>
          <ListItemIcon>
            <IconEdit size="17px" color={theme.palette.text.secondary} />
          </ListItemIcon>
          <ListItemText primary="Ubah Tugas" primaryTypographyProps={{ variant: 'body2', fontWeight: 500 }} />
        </MenuItem>

        {/* 4. Hapus Tugas */}
        <MenuItem
          onClick={() => handleAction(onDelete)}
          sx={{ color: 'error.main', '&:hover': { bgcolor: 'error.light' } }}
        >
          <ListItemIcon>
            <IconTrash size="17px" color={theme.palette.error.main} />
          </ListItemIcon>
          <ListItemText primary="Hapus Tugas" primaryTypographyProps={{ variant: 'body2', fontWeight: 500, color: 'error.main' }} />
        </MenuItem>
      </Menu>
    </Box>
  );
}

AssignmentListTable.propTypes = {
  assignments: PropTypes.array.isRequired,
  onGrade: PropTypes.func.isRequired,
  onViewDetail: PropTypes.func.isRequired,
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  onAddNew: PropTypes.func.isRequired
};

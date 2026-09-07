// ==============================|| TEACHER TO-DO FLOATING ACTION & POPUP ||============================== //

import React, { useState, useRef } from 'react';
import PropTypes from 'prop-types';
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Badge from '@mui/material/Badge';
import Tooltip from '@mui/material/Tooltip';
import Popper from '@mui/material/Popper';
import Paper from '@mui/material/Paper';
import ClickAwayListener from '@mui/material/ClickAwayListener';
import Fade from '@mui/material/Fade';
import Avatar from '@mui/material/Avatar';
import Divider from '@mui/material/Divider';

// assets
import {
  IconBell,
  IconX,
  IconCheck,
  IconChevronRight,
  IconClipboardCheck,
  IconBookUpload,
  IconCalendarEvent,
  IconSparkles,
  IconAlertCircle
} from '@tabler/icons-react';

export default function TeacherTodoFloating({ todos = [], onActionClick }) {
  const theme = useTheme();
  const borderRadius = theme.shape.borderRadius || 24;

  const [open, setOpen] = useState(false);
  const anchorRef = useRef(null);

  const handleToggle = () => {
    setOpen((prev) => !prev);
  };

  const handleClose = (event) => {
    if (anchorRef.current && anchorRef.current.contains(event?.target)) {
      return;
    }
    setOpen(false);
  };

  const handleItemClick = (todo) => {
    setOpen(false);
    if (onActionClick) {
      onActionClick(todo);
    }
  };

  // Helper for icons based on todo type
  const getTodoIcon = (type) => {
    switch (type) {
      case 'grade':
        return <IconClipboardCheck size="18px" />;
      case 'material':
        return <IconBookUpload size="18px" />;
      case 'attendance':
        return <IconCalendarEvent size="18px" />;
      default:
        return <IconAlertCircle size="18px" />;
    }
  };

  const getTodoColor = (type) => {
    switch (type) {
      case 'grade':
        return {
          bg: 'rgba(216, 67, 21, 0.08)',
          text: '#d84315',
          border: 'rgba(216, 67, 21, 0.2)'
        };
      case 'material':
        return {
          bg: 'rgba(103, 58, 183, 0.08)',
          text: theme.palette.primary.main,
          border: 'rgba(103, 58, 183, 0.2)'
        };
      case 'attendance':
        return {
          bg: 'rgba(46, 125, 50, 0.08)',
          text: '#2e7d32',
          border: 'rgba(46, 125, 50, 0.2)'
        };
      default:
        return {
          bg: 'grey.100',
          text: 'grey.700',
          border: 'grey.300'
        };
    }
  };

  return (
    <Box
      sx={{
        position: 'fixed',
        bottom: { xs: 20, sm: 28 },
        right: { xs: 20, sm: 28 },
        zIndex: 1250
      }}
    >
      <ClickAwayListener onClickAway={handleClose}>
        <Box sx={{ position: 'relative' }}>
          {/* Floating Action Button: Orange Circle with White Bell Icon */}
          <Tooltip title={open ? '' : `Agenda Kerja Guru (${todos.length} tugas)`} placement="left" arrow>
            <Box
              ref={anchorRef}
              component="button"
              onClick={handleToggle}
              aria-label="Agenda Kerja Guru"
              sx={{
                width: { xs: 52, sm: 58 },
                height: { xs: 52, sm: 58 },
                borderRadius: '50%',
                bgcolor: '#f57c00',
                background: 'linear-gradient(135deg, #FF9800 0%, #F57C00 100%)',
                color: '#ffffff',
                border: '3px solid #ffffff',
                outline: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 24px rgba(245, 124, 0, 0.45), 0 2px 6px rgba(0, 0, 0, 0.12)',
                transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
                transform: open ? 'scale(0.94)' : 'scale(1)',
                '&:hover': {
                  transform: 'scale(1.08) translateY(-2px)',
                  boxShadow: '0 12px 28px rgba(245, 124, 0, 0.55), 0 4px 10px rgba(0, 0, 0, 0.15)',
                  background: 'linear-gradient(135deg, #FFA726 0%, #FB8C00 100%)'
                },
                '&:active': {
                  transform: 'scale(0.95)'
                }
              }}
            >
              <Badge
                badgeContent={todos.length}
                color="error"
                overlap="circular"
                sx={{
                  '& .MuiBadge-badge': {
                    bgcolor: '#d32f2f',
                    color: 'white',
                    fontWeight: 800,
                    fontSize: '0.725rem',
                    minWidth: '20px',
                    height: '20px',
                    borderRadius: '10px',
                    border: '2px solid #ffffff',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.25)',
                    top: 2,
                    right: 2
                  }
                }}
              >
                <IconBell size={26} stroke={1.9} color="#FFFFFF" />
              </Badge>
            </Box>
          </Tooltip>

          {/* Popper / Popup Card */}
          <Popper
            open={open}
            anchorEl={anchorRef.current}
            placement="top-end"
            transition
            disablePortal={false}
            sx={{
              zIndex: 1300,
              mb: 2,
              mr: { xs: 0, sm: 0.5 }
            }}
          >
            {({ TransitionProps }) => (
              <Fade {...TransitionProps} timeout={250}>
                <Paper
                  elevation={8}
                  sx={{
                    width: { xs: 'calc(100vw - 32px)', sm: 380 },
                    maxWidth: '400px',
                    borderRadius: `${borderRadius}px`,
                    border: `1px solid ${theme.palette.grey[200]}`,
                    bgcolor: 'background.paper',
                    boxShadow: '0 16px 40px rgba(0,0,0,0.14)',
                    overflow: 'hidden'
                  }}
                >
                  {/* Header */}
                  <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    sx={{
                      p: 2.5,
                      pb: 2,
                      borderBottom: `1px solid ${theme.palette.grey[100]}`,
                      bgcolor: 'rgba(245, 124, 0, 0.04)'
                    }}
                  >
                    <Stack direction="row" spacing={1.5} alignItems="center">
                      <Avatar
                        sx={{
                          width: 36,
                          height: 36,
                          bgcolor: 'rgba(245, 124, 0, 0.12)',
                          color: '#f57c00'
                        }}
                      >
                        <IconBell size="20px" stroke={2} />
                      </Avatar>
                      <Box>
                        <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'grey.900', lineHeight: 1.2 }}>
                          Agenda Kerja Guru
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 500 }}>
                          Tugas & tindakan yang perlu diselesaikan
                        </Typography>
                      </Box>
                    </Stack>

                    <Stack direction="row" spacing={1} alignItems="center">
                      {todos.length > 0 && (
                        <Chip
                          label={`${todos.length} Tugas`}
                          size="small"
                          sx={{
                            bgcolor: 'orange.light',
                            color: 'orange.dark',
                            fontWeight: 800,
                            fontSize: '0.725rem',
                            height: '22px'
                          }}
                        />
                      )}
                      <IconButton
                        size="small"
                        onClick={handleClose}
                        sx={{
                          color: 'grey.400',
                          '&:hover': { color: 'grey.700', bgcolor: 'grey.100' }
                        }}
                      >
                        <IconX size="18px" />
                      </IconButton>
                    </Stack>
                  </Stack>

                  {/* Body List */}
                  <Box sx={{ maxHeight: '380px', overflowY: 'auto', p: 2 }}>
                    {todos.length === 0 ? (
                      <Box sx={{ textAlign: 'center', py: 4, px: 2 }}>
                        <Avatar
                          sx={{
                            width: 52,
                            height: 52,
                            bgcolor: '#e8f5e9',
                            color: '#2e7d32',
                            mx: 'auto',
                            mb: 1.5
                          }}
                        >
                          <IconCheck size="28px" stroke={2.5} />
                        </Avatar>
                        <Typography variant="h4" sx={{ fontWeight: 700, color: 'grey.900', mb: 0.5 }}>
                          Semua Beres! 🎉
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'grey.500', fontSize: '0.85rem' }}>
                          Tidak ada tugas atau tindakan administratif yang tertunda saat ini.
                        </Typography>
                      </Box>
                    ) : (
                      <Stack spacing={1.5}>
                        {todos.map((todo) => {
                          const style = getTodoColor(todo.type);
                          return (
                            <Box
                              key={todo.id}
                              sx={{
                                p: 2,
                                borderRadius: '16px',
                                border: `1px solid ${theme.palette.grey[200]}`,
                                bgcolor: 'background.paper',
                                transition: 'all 0.2s',
                                '&:hover': {
                                  bgcolor: 'grey.50',
                                  borderColor: theme.palette.grey[300],
                                  transform: 'translateY(-1px)',
                                  boxShadow: '0 4px 12px rgba(0,0,0,0.03)'
                                }
                              }}
                            >
                              <Stack direction="row" spacing={1.25} alignItems="flex-start" sx={{ mb: 1 }}>
                                <Avatar
                                  sx={{
                                    width: 30,
                                    height: 30,
                                    bgcolor: style.bg,
                                    color: style.text,
                                    mt: 0.25
                                  }}
                                >
                                  {getTodoIcon(todo.type)}
                                </Avatar>
                                <Box sx={{ flex: 1, minWidth: 0 }}>
                                  <Typography
                                    variant="subtitle2"
                                    sx={{
                                      fontWeight: 700,
                                      color: style.text,
                                      fontSize: '0.85rem'
                                    }}
                                  >
                                    {todo.title}
                                  </Typography>
                                  <Typography
                                    variant="body2"
                                    sx={{
                                      color: 'grey.700',
                                      fontSize: '0.825rem',
                                      mt: 0.25,
                                      lineHeight: 1.4
                                    }}
                                  >
                                    {todo.desc}
                                  </Typography>
                                </Box>
                              </Stack>

                              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
                                <Button
                                  variant="outlined"
                                  color="primary"
                                  size="small"
                                  endIcon={<IconChevronRight size="14px" />}
                                  onClick={() => handleItemClick(todo)}
                                >
                                  {todo.actionLabel}
                                </Button>
                              </Box>
                            </Box>
                          );
                        })}
                      </Stack>
                    )}
                  </Box>

                  {/* Footer */}
                  {todos.length > 0 && (
                    <Box
                      sx={{
                        p: 1.5,
                        px: 2.5,
                        bgcolor: 'grey.50',
                        borderTop: `1px solid ${theme.palette.grey[100]}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between'
                      }}
                    >
                      <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 500 }}>
                        Klik tombol untuk langsung menuju tindakan.
                      </Typography>
                      <Button
                        size="small"
                        onClick={handleClose}
                        sx={{
                          textTransform: 'none',
                          fontWeight: 600,
                          fontSize: '0.75rem',
                          color: 'grey.600'
                        }}
                      >
                        Tutup
                      </Button>
                    </Box>
                  )}
                </Paper>
              </Fade>
            )}
          </Popper>
        </Box>
      </ClickAwayListener>
    </Box>
  );
}

TeacherTodoFloating.propTypes = {
  todos: PropTypes.array.isRequired,
  onActionClick: PropTypes.func.isRequired
};

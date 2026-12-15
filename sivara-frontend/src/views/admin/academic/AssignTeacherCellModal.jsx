// ==============================|| SIVARA LMS — PENUGASAN GURU & JADWAL KBM MODAL ||============================== //

import { useState, useEffect, useMemo } from 'react';
import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import Divider from '@mui/material/Divider';
import Chip from '@mui/material/Chip';
import Avatar from '@mui/material/Avatar';
import Paper from '@mui/material/Paper';
import Grid from '@mui/material/Grid';
import MenuItem from '@mui/material/MenuItem';

// assets & icons
import {
  IconSearch,
  IconCheck,
  IconClock,
  IconUsers,
  IconCalendarTime,
  IconBuildingArch,
  IconBooks
} from '@tabler/icons-react';

// project imports
import Modal from 'ui-component/extended/Modal';
import useConfig from 'hooks/useConfig';

export default function AssignTeacherCellModal({
  open,
  onClose,
  subject,
  classItem,
  currentTeacherId = '',
  existingPlot = null,
  teachers = [],
  availableClassesInGrade = [],
  onSave,
  onUnassign
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  const [searchTeacherQuery, setSearchTeacherQuery] = useState('');
  const [selectedTeacherId, setSelectedTeacherId] = useState('');
  const [applyToAllInGrade, setApplyToAllInGrade] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Schedule states
  const [dayOfWeek, setDayOfWeek] = useState('');
  const [startTime, setStartTime] = useState('07:30');
  const [endTime, setEndTime] = useState('09:00');
  const [room, setRoom] = useState('');

  useEffect(() => {
    setSelectedTeacherId(currentTeacherId || '');
    setApplyToAllInGrade(false);
    setSearchTeacherQuery('');

    if (existingPlot) {
      setDayOfWeek(existingPlot.dayOfWeek || '');
      setStartTime(existingPlot.startTime || '07:30');
      setEndTime(existingPlot.endTime || '09:00');
      setRoom(existingPlot.room || classItem?.room || '');
    } else {
      setDayOfWeek('');
      setStartTime('07:30');
      setEndTime('09:00');
      setRoom(classItem?.room || '');
    }
  }, [currentTeacherId, existingPlot, classItem, open]);

  const subjectKeyword = subject?.name ? subject.name.toLowerCase().slice(0, 4) : '';

  // Filter and sort teachers
  const filteredTeachers = useMemo(() => {
    if (!teachers || !Array.isArray(teachers)) return [];
    let list = [...teachers];

    if (searchTeacherQuery.trim()) {
      const q = searchTeacherQuery.toLowerCase();
      list = list.filter(
        (t) =>
          (t.name && t.name.toLowerCase().includes(q)) ||
          (t.nip && t.nip.toLowerCase().includes(q)) ||
          (t.subject && t.subject.toLowerCase().includes(q)) ||
          (t.subjects && t.subjects.some((s) => s.toLowerCase().includes(q)))
      );
    }

    return list.sort((a, b) => {
      const aMatches =
        subjectKeyword &&
        ((a.subject && a.subject.toLowerCase().includes(subjectKeyword)) ||
          (a.subjects && a.subjects.some((s) => s.toLowerCase().includes(subjectKeyword))));
      const bMatches =
        subjectKeyword &&
        ((b.subject && b.subject.toLowerCase().includes(subjectKeyword)) ||
          (b.subjects && b.subjects.some((s) => s.toLowerCase().includes(subjectKeyword))));

      if (aMatches && !bMatches) return -1;
      if (!aMatches && bMatches) return 1;
      return (a.name || '').localeCompare(b.name || '');
    });
  }, [teachers, searchTeacherQuery, subjectKeyword]);

  const otherClassesInGrade = useMemo(() => {
    if (!classItem || !availableClassesInGrade) return [];
    return availableClassesInGrade.filter((c) => c.id !== classItem.id);
  }, [availableClassesInGrade, classItem]);

  if (!open || !subject || !classItem) return null;

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!selectedTeacherId || !subject || !classItem) return;

    setIsSubmitting(true);
    try {
      await onSave({
        subjectId: subject.id,
        classId: classItem.id,
        teacherId: selectedTeacherId,
        applyToAllInGrade,
        schedule: {
          dayOfWeek: dayOfWeek || null,
          startTime: dayOfWeek ? (startTime || '07:30') : null,
          endTime: dayOfWeek ? (endTime || '09:00') : null,
          room: room?.trim() || classItem.room || null
        }
      });
      onClose();
    } catch (err) {
      console.error('Error assigning teacher cell:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRemove = () => {
    if (!subject || !classItem) return;
    onUnassign({
      subjectId: subject.id,
      classId: classItem.id
    });
    onClose();
  };

  const getInitials = (name = '') => {
    const parts = (name || '').trim().split(' ');
    if (parts.length >= 2 && parts[0] && parts[1]) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return (name || '').slice(0, 2).toUpperCase();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Penugasan Guru & Jadwal KBM"
      subtitle={`Petakan guru pengampu dan jadwal tatap muka untuk rombel ${classItem?.name || ''}`}
      maxWidth="md"
      sx={{ borderRadius: `${borderRadius}px` }}
    >
      <Box sx={{ pt: 0.5, pb: 0.5 }}>
        {/* Top Info Banner */}
        <Box
          sx={{
            p: 1.5,
            mb: 2,
            bgcolor: 'grey.50',
            borderRadius: '8px',
            border: `1px solid ${theme.palette.grey[200]}`
          }}
        >
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Box
                sx={{
                  width: 38,
                  height: 38,
                  borderRadius: '8px',
                  bgcolor: 'secondary.light',
                  color: 'secondary.dark',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <IconBooks size={20} />
              </Box>
              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.9375rem', lineHeight: 1.2 }}>
                  {subject.name}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.25 }}>
                  Rombel: <strong>{classItem.name}</strong> • Beban Belajar:{' '}
                  <strong>{subject.weeklyHours || 4} JP / Minggu</strong>
                </Typography>
              </Box>
            </Stack>
            <Chip
              label={`Tingkat ${classItem.grade}`}
              size="small"
              sx={{
                bgcolor: 'secondary.light',
                color: 'secondary.dark',
                fontWeight: 600,
                fontSize: '0.75rem'
              }}
            />
          </Stack>
        </Box>

        {/* 2-Column Split: Left (Guru), Right (Jadwal) */}
        <Grid container spacing={2.5}>
          {/* LEFT: Guru Pengampu */}
          <Grid item xs={12} md={6}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.25 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary', fontSize: '0.85rem' }}>
                1. Pilih Guru Pengampu
              </Typography>
              {selectedTeacherId && (
                <Chip
                  label="Guru Terpilih"
                  size="small"
                  sx={{ height: 20, fontSize: '0.68rem', bgcolor: 'primary.light', color: 'primary.dark', fontWeight: 600 }}
                />
              )}
            </Stack>

            <TextField
              fullWidth
              size="small"
              placeholder="Cari nama guru atau NIP..."
              value={searchTeacherQuery}
              onChange={(e) => setSearchTeacherQuery(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <IconSearch size="16px" color={theme.palette.text.secondary} />
                    </InputAdornment>
                  )
                }
              }}
              sx={{
                mb: 1.25,
                '& .MuiOutlinedInput-root': { bgcolor: 'grey.50' }
              }}
            />

            <Box
              sx={{
                maxHeight: 255,
                overflowY: 'auto',
                pr: 0.5,
                display: 'flex',
                flexDirection: 'column',
                gap: 1
              }}
            >
              {filteredTeachers.length === 0 ? (
                <Paper
                  elevation={0}
                  sx={{
                    p: 3,
                    textAlign: 'center',
                    bgcolor: 'grey.50',
                    borderRadius: '8px',
                    border: `1px dashed ${theme.palette.grey[300]}`
                  }}
                >
                  <Avatar
                    sx={{
                      width: 36,
                      height: 36,
                      mx: 'auto',
                      mb: 1,
                      bgcolor: 'grey.100',
                      color: 'text.secondary'
                    }}
                  >
                    <IconUsers size={18} />
                  </Avatar>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.8rem' }}>
                    Guru Tidak Ditemukan
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.25, fontSize: '0.72rem' }}>
                    Tidak ada guru yang cocok dengan &ldquo;{searchTeacherQuery}&rdquo;.
                  </Typography>
                </Paper>
              ) : (
                filteredTeachers.map((t) => {
                  const isSelected = selectedTeacherId === t.id;
                  const isMatchSubject =
                    Boolean(subjectKeyword) &&
                    (t.subject?.toLowerCase().includes(subjectKeyword) ||
                      t.subjects?.some((s) => s.toLowerCase().includes(subjectKeyword)));

                  return (
                    <Box
                      key={t.id}
                      onClick={() => setSelectedTeacherId(t.id)}
                      sx={{
                        p: 1.15,
                        px: 1.25,
                        borderRadius: '8px',
                        border: '1.5px solid',
                        borderColor: isSelected ? 'secondary.main' : theme.palette.grey[200],
                        bgcolor: isSelected ? 'secondary.light' : 'background.paper',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease-in-out',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        '&:hover': {
                          borderColor: 'secondary.main',
                          bgcolor: isSelected ? 'secondary.light' : 'grey.50'
                        }
                      }}
                    >
                      <Stack direction="row" spacing={1.25} alignItems="center" sx={{ minWidth: 0 }}>
                        <Avatar
                          sx={{
                            width: 32,
                            height: 32,
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            bgcolor: isSelected ? 'secondary.main' : 'primary.light',
                            color: isSelected ? '#ffffff' : 'primary.dark'
                          }}
                        >
                          {getInitials(t.name)}
                        </Avatar>

                        <Box sx={{ minWidth: 0 }}>
                          <Stack direction="row" spacing={0.5} alignItems="center">
                            <Typography
                              variant="subtitle2"
                              sx={{
                                fontWeight: 600,
                                color: 'text.primary',
                                fontSize: '0.8125rem',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                maxWidth: 140
                              }}
                            >
                              {t.name}
                            </Typography>
                            {isMatchSubject && (
                              <Chip
                                label="Sesuai"
                                size="small"
                                sx={{
                                  height: 16,
                                  fontSize: '0.6rem',
                                  fontWeight: 600,
                                  bgcolor: 'success.light',
                                  color: 'success.dark',
                                  px: 0.25
                                }}
                              />
                            )}
                          </Stack>
                          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', fontSize: '0.7rem' }}>
                            NIP: {t.nip || '-'}
                          </Typography>
                        </Box>
                      </Stack>

                      <Stack direction="row" spacing={1} alignItems="center" sx={{ flexShrink: 0, ml: 1 }}>
                        <Chip
                          icon={<IconClock size={11} />}
                          label={`${t.teachingHours || 24} JP`}
                          size="small"
                          sx={{
                            height: 20,
                            fontSize: '0.65rem',
                            fontWeight: 600,
                            bgcolor: 'grey.100',
                            color: 'text.secondary'
                          }}
                        />

                        <Box
                          sx={{
                            width: 20,
                            height: 20,
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            border: '2px solid',
                            borderColor: isSelected ? 'secondary.main' : theme.palette.grey[300],
                            bgcolor: isSelected ? 'secondary.main' : 'transparent',
                            color: '#ffffff'
                          }}
                        >
                          {isSelected && <IconCheck size={12} stroke={3} />}
                        </Box>
                      </Stack>
                    </Box>
                  );
                })
              )}
            </Box>

            {/* Batch to whole grade */}
            {otherClassesInGrade.length > 0 && (
              <Box sx={{ mt: 1.5, p: 1.15, bgcolor: 'secondary.light', borderRadius: '8px' }}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={applyToAllInGrade}
                      onChange={(e) => setApplyToAllInGrade(e.target.checked)}
                      color="secondary"
                      size="small"
                    />
                  }
                  label={
                    <Typography variant="body2" sx={{ fontWeight: 600, color: 'secondary.dark', fontSize: '0.78rem' }}>
                      Tugaskan juga ke seluruh rombel Tingkat {classItem.grade}
                    </Typography>
                  }
                />
              </Box>
            )}
          </Grid>

          {/* RIGHT: Jadwal & Ruangan */}
          <Grid item xs={12} md={6}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.25 }}>
              <Stack direction="row" spacing={0.75} alignItems="center">
                <IconCalendarTime size={18} color={theme.palette.secondary.main} />
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary', fontSize: '0.85rem' }}>
                  2. Jadwal & Ruangan
                </Typography>
              </Stack>
              <Chip
                label={dayOfWeek ? 'Jadwal Ditentukan' : 'Belum Diatur'}
                size="small"
                sx={{
                  height: 20,
                  fontSize: '0.68rem',
                  fontWeight: 600,
                  bgcolor: dayOfWeek ? 'success.light' : 'grey.100',
                  color: dayOfWeek ? 'success.dark' : 'grey.600'
                }}
              />
            </Stack>

            <Box
              sx={{
                p: 2,
                borderRadius: '8px',
                border: `1px solid ${dayOfWeek ? theme.palette.secondary.main + '40' : theme.palette.grey[200]}`,
                bgcolor: dayOfWeek ? 'rgba(103, 58, 183, 0.02)' : 'grey.50',
                display: 'flex',
                flexDirection: 'column',
                gap: 1.75
              }}
            >
              {/* Hari Pelaksanaan */}
              <TextField
                select
                fullWidth
                size="small"
                label="Hari Pelaksanaan"
                value={dayOfWeek}
                onChange={(e) => setDayOfWeek(e.target.value)}
                sx={{
                  '& .MuiOutlinedInput-root': { bgcolor: 'background.paper' }
                }}
              >
                <MenuItem value="">
                  <em>-- Belum Ditentukan (Kosongkan) --</em>
                </MenuItem>
                <MenuItem value="MONDAY">Senin</MenuItem>
                <MenuItem value="TUESDAY">Selasa</MenuItem>
                <MenuItem value="WEDNESDAY">Rabu</MenuItem>
                <MenuItem value="THURSDAY">Kamis</MenuItem>
                <MenuItem value="FRIDAY">Jumat</MenuItem>
                <MenuItem value="SATURDAY">Sabtu</MenuItem>
              </TextField>

              {/* Ruang Kelas / Lokasi */}
              <TextField
                fullWidth
                size="small"
                label="Ruang Kelas / Lokasi"
                placeholder={classItem.room || 'Ruang Teori 101'}
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <IconBuildingArch size={16} color={theme.palette.text.secondary} />
                      </InputAdornment>
                    )
                  }
                }}
                sx={{
                  '& .MuiOutlinedInput-root': { bgcolor: 'background.paper' }
                }}
              />

              {/* Waktu Jam Mulai & Jam Selesai */}
              <Stack direction="row" spacing={1.5}>
                <TextField
                  fullWidth
                  size="small"
                  type="time"
                  label="Jam Mulai"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  disabled={!dayOfWeek}
                  slotProps={{
                    inputLabel: { shrink: true }
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': { bgcolor: 'background.paper' }
                  }}
                />
                <TextField
                  fullWidth
                  size="small"
                  type="time"
                  label="Jam Selesai"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  disabled={!dayOfWeek}
                  slotProps={{
                    inputLabel: { shrink: true }
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': { bgcolor: 'background.paper' }
                  }}
                />
              </Stack>

              {/* Quick Presets */}
              <Box>
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 0.75, fontSize: '0.7rem', fontWeight: 600 }}>
                  PRESET JAM KBM
                </Typography>
                <Grid container spacing={0.75}>
                  {[
                    { label: '07:30 - 09:00', note: 'Sesi 1', start: '07:30', end: '09:00' },
                    { label: '09:15 - 10:45', note: 'Sesi 2', start: '09:15', end: '10:45' },
                    { label: '10:45 - 12:15', note: 'Sesi 3', start: '10:45', end: '12:15' },
                    { label: '13:00 - 14:30', note: 'Sesi 4', start: '13:00', end: '14:30' }
                  ].map((p) => {
                    const isSelected = startTime === p.start && endTime === p.end;
                    return (
                      <Grid item xs={6} key={p.label}>
                        <Box
                          onClick={() => {
                            if (!dayOfWeek) setDayOfWeek('MONDAY');
                            setStartTime(p.start);
                            setEndTime(p.end);
                          }}
                          sx={{
                            p: 0.65,
                            px: 0.75,
                            borderRadius: '6px',
                            border: '1px solid',
                            borderColor: isSelected ? 'secondary.main' : theme.palette.grey[300],
                            bgcolor: isSelected ? 'secondary.main' : 'background.paper',
                            color: isSelected ? '#ffffff' : 'text.primary',
                            cursor: 'pointer',
                            textAlign: 'center',
                            transition: 'all 0.15s ease-in-out',
                            '&:hover': {
                              borderColor: 'secondary.main',
                              bgcolor: isSelected ? 'secondary.dark' : 'grey.100'
                            }
                          }}
                        >
                          <Typography variant="caption" sx={{ fontWeight: 600, fontSize: '0.72rem', display: 'block', color: 'inherit' }}>
                            {p.label}
                          </Typography>
                          <Typography variant="caption" sx={{ fontSize: '0.64rem', opacity: isSelected ? 0.9 : 0.7, color: 'inherit' }}>
                            {p.note}
                          </Typography>
                        </Box>
                      </Grid>
                    );
                  })}
                </Grid>
              </Box>
            </Box>
          </Grid>
        </Grid>

        <Divider sx={{ my: 2 }} />

        {/* Footer Actions */}
        <Stack direction="row" spacing={1} justifyContent="space-between" alignItems="center">
          {currentTeacherId ? (
            <Button
              variant="text"
              color="error"
              size="small"
              onClick={handleRemove}
              sx={{ fontWeight: 600, fontSize: '0.8125rem' }}
            >
              Lepaskan Penugasan
            </Button>
          ) : (
            <Box />
          )}

          <Stack direction="row" spacing={1}>
            <Button variant="outlined" onClick={onClose} sx={{ borderRadius: '8px', minHeight: 38, px: 2 }}>
              Batal
            </Button>
            <Button
              variant="contained"
              color="secondary"
              disabled={!selectedTeacherId || isSubmitting}
              onClick={handleSubmit}
              sx={{
                borderRadius: '8px',
                minHeight: 38,
                px: 2.5,
                fontWeight: 600,
                boxShadow: 'none'
              }}
            >
              Simpan Penugasan & Jadwal
            </Button>
          </Stack>
        </Stack>
      </Box>
    </Modal>
  );
}

AssignTeacherCellModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  subject: PropTypes.object,
  classItem: PropTypes.object,
  currentTeacherId: PropTypes.string,
  existingPlot: PropTypes.object,
  teachers: PropTypes.array.isRequired,
  availableClassesInGrade: PropTypes.array,
  onSave: PropTypes.func.isRequired,
  onUnassign: PropTypes.func.isRequired
};

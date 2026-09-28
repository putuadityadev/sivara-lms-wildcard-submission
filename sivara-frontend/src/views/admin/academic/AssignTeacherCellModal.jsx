// ==============================|| QUICK CELL TEACHER ASSIGNMENT MODAL (SEARCHABLE LIST) ||============================== //

import { useState, useEffect, useMemo } from 'react';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';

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

// assets & icons
import {
  IconSearch,
  IconCheck,
  IconUserCheck,
  IconClock,
  IconUsers,
  IconCalendarEvent,
  IconClipboardCheck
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
  teachers = [],
  availableClassesInGrade = [],
  onSave,
  onUnassign
}) {
  const theme = useTheme();
  const navigate = useNavigate();
  const {
    state: { borderRadius }
  } = useConfig();

  const [searchTeacherQuery, setSearchTeacherQuery] = useState('');
  const [selectedTeacherId, setSelectedTeacherId] = useState('');
  const [applyToAllInGrade, setApplyToAllInGrade] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setSelectedTeacherId(currentTeacherId || '');
    setApplyToAllInGrade(false);
    setSearchTeacherQuery('');
  }, [currentTeacherId, open]);

  const subjectKeyword = subject?.name ? subject.name.toLowerCase().slice(0, 4) : '';

  // Filter and sort teachers (Hook called unconditionally at top level)
  const filteredTeachers = useMemo(() => {
    if (!teachers || !Array.isArray(teachers)) return [];
    let list = [...teachers];

    // Search filter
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

    // Sort: Matching subject first, then by name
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

  // Early return only AFTER all hooks are called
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
        applyToAllInGrade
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
      title="Pilih Guru Pengampu"
      subtitle={`Petakan pengampu mata pelajaran untuk rombel ${classItem?.name || ''}`}
      maxWidth="sm"
      sx={{ borderRadius: `${borderRadius}px` }}
    >
      <Box sx={{ pt: 0.5, pb: 0.5 }}>
        {/* Target Info Banner */}
        <Box
          sx={{
            p: 1.75,
            mb: 2,
            bgcolor: 'grey.50',
            borderRadius: '8px',
            border: `1px solid ${theme.palette.grey[200]}`
          }}
        >
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.9375rem' }}>
                {subject.name}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.25 }}>
                Rombel Target: <strong>{classItem.name}</strong> • Alokasi:{' '}
                <strong>{subject.weeklyHours || 4} JP / Minggu</strong>
              </Typography>
            </Box>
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

        {/* Search Bar for Teachers */}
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
            mb: 1.5,
            '& .MuiOutlinedInput-root': { bgcolor: 'background.paper' }
          }}
        />

        {/* Teacher List View (Interactive Cards) */}
        <Box
          sx={{
            maxHeight: 280,
            overflowY: 'auto',
            pr: 0.5,
            mb: 2,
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
                  width: 40,
                  height: 40,
                  mx: 'auto',
                  mb: 1,
                  bgcolor: 'grey.100',
                  color: 'text.secondary'
                }}
              >
                <IconUsers size="20px" />
              </Avatar>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                Guru Tidak Ditemukan
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.25 }}>
                Tidak ada data guru yang cocok dengan kata kunci &ldquo;{searchTeacherQuery}&rdquo;.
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
                    p: 1.25,
                    px: 1.5,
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
                  <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0 }}>
                    <Avatar
                      sx={{
                        width: 36,
                        height: 36,
                        fontSize: '0.8125rem',
                        fontWeight: 600,
                        bgcolor: isSelected ? 'secondary.main' : 'primary.light',
                        color: isSelected ? '#ffffff' : 'primary.dark'
                      }}
                    >
                      {getInitials(t.name)}
                    </Avatar>

                    <Box sx={{ minWidth: 0 }}>
                      <Stack direction="row" spacing={0.75} alignItems="center">
                        <Typography
                          variant="subtitle2"
                          sx={{
                            fontWeight: 600,
                            color: 'text.primary',
                            fontSize: '0.84rem',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                          }}
                        >
                          {t.name}
                        </Typography>
                        {isMatchSubject && (
                          <Chip
                            label="Sesuai Mapel"
                            size="small"
                            sx={{
                              height: 18,
                              fontSize: '0.625rem',
                              fontWeight: 500,
                              bgcolor: 'success.light',
                              color: 'success.dark'
                            }}
                          />
                        )}
                      </Stack>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.15 }}>
                        NIP: {t.nip || '-'} • {t.subject || t.subjects?.join(', ') || 'Semua Mapel'}
                      </Typography>
                    </Box>
                  </Stack>

                  <Stack direction="row" spacing={1.25} alignItems="center" sx={{ flexShrink: 0, ml: 1 }}>
                    <Chip
                      icon={<IconClock size="12px" />}
                      label={`${t.teachingHours || 24} JP`}
                      size="small"
                      sx={{
                        height: 22,
                        fontSize: '0.68rem',
                        fontWeight: 600,
                        bgcolor: 'grey.100',
                        color: 'text.secondary'
                      }}
                    />

                    <Box
                      sx={{
                        width: 22,
                        height: 22,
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
                      {isSelected && <IconCheck size="14px" stroke={3} />}
                    </Box>
                  </Stack>
                </Box>
              );
            })
          )}
        </Box>

        {/* Batch Option: Apply to all classes in this grade */}
        {otherClassesInGrade.length > 0 && (
          <Box sx={{ bgcolor: 'secondary.light', p: 1.5, borderRadius: '8px', mb: 2 }}>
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
                <Typography variant="body2" sx={{ fontWeight: 600, color: 'secondary.dark', fontSize: '0.8125rem' }}>
                  Tugaskan juga ke seluruh kelas di Tingkat {classItem.grade}
                </Typography>
              }
            />
            <Typography variant="caption" sx={{ color: 'secondary.dark', display: 'block', pl: 3.5, opacity: 0.9 }}>
              Otomatis mendistribusikan guru terpilih ke {otherClassesInGrade.map((c) => c.name).join(', ')}.
            </Typography>
          </Box>
        )}

        {currentTeacherId && (
          <Box sx={{ mt: 1.5, p: 1.5, bgcolor: 'primary.light', borderRadius: 1.5, border: `1px solid ${theme.palette.primary.main}30` }}>
            <Typography variant="caption" fontWeight={700} color="primary.dark" sx={{ display: 'block', mb: 1 }}>
              AKSI PEMANTAUAN OPERASIONAL KBM
            </Typography>
            <Stack direction="row" spacing={1}>
              <Button
                size="small"
                variant="outlined"
                color="primary"
                startIcon={<IconCalendarEvent size={15} />}
                onClick={() => {
                  onClose();
                  navigate('/admin/monitoring-kbm');
                }}
                sx={{ fontSize: '0.75rem', fontWeight: 600, py: 0.5, bgcolor: '#fff' }}
              >
                Pantau 14 Sesi KBM
              </Button>
              <Button
                size="small"
                variant="outlined"
                color="secondary"
                startIcon={<IconClipboardCheck size={15} />}
                onClick={() => {
                  onClose();
                  navigate('/admin/attendance');
                }}
                sx={{ fontSize: '0.75rem', fontWeight: 600, py: 0.5, bgcolor: '#fff' }}
              >
                Rekap Presensi
              </Button>
            </Stack>
          </Box>
        )}

        <Divider sx={{ my: 1.5 }} />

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
            <Button variant="outlined" onClick={onClose} sx={{ borderRadius: '8px', minHeight: 36 }}>
              Batal
            </Button>
            <Button
              variant="contained"
              color="secondary"
              disabled={!selectedTeacherId || isSubmitting}
              onClick={handleSubmit}
              sx={{
                borderRadius: '8px',
                minHeight: 36,
                px: 2,
                fontWeight: 600,
                boxShadow: 'none'
              }}
            >
              Simpan Penugasan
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
  teachers: PropTypes.array.isRequired,
  availableClassesInGrade: PropTypes.array,
  onSave: PropTypes.func.isRequired,
  onUnassign: PropTypes.func.isRequired
};

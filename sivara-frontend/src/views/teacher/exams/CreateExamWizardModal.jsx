// ==============================|| CREATE EXAM WIZARD MODAL (CLEAN 3-STEP POPUP) ||============================== //

import { useState, useMemo, useEffect } from 'react';
import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Checkbox from '@mui/material/Checkbox';
import IconButton from '@mui/material/IconButton';
import Alert from '@mui/material/Alert';
import Switch from '@mui/material/Switch';

// tabler icons
import {
  IconNotebook,
  IconFileCertificate,
  IconAward,
  IconDeviceDesktopAnalytics,
  IconAdjustments,
  IconCalendar,
  IconClock,
  IconChevronLeft,
  IconChevronRight,
  IconChevronUp,
  IconChevronDown,
  IconCheck,
  IconUsers,
  IconSchool,
  IconArrowRight,
  IconArrowLeft,
  IconPlus,
  IconMinus,
  IconKey
} from '@tabler/icons-react';

// project imports
import Modal from 'ui-component/extended/Modal';
import AnimateButton from 'ui-component/extended/AnimateButton';
import useConfig from 'hooks/useConfig';
import { formatIndonesianDate } from './examAdapter';

// Preset Types Definition
const EXAM_TYPE_PRESETS = [
  {
    id: 'uh',
    name: 'Ulangan Harian',
    badge: 'Formatif',
    icon: IconNotebook,
    color: '#1e88e5',
    bgLight: 'rgba(30, 136, 229, 0.08)',
    titlePrefix: 'Ulangan Harian'
  },
  {
    id: 'uts',
    name: 'UTS / PTS',
    badge: 'Sumatif Tengah',
    icon: IconFileCertificate,
    color: '#673ab7',
    bgLight: 'rgba(103, 58, 183, 0.08)',
    titlePrefix: 'UTS Semester Ganjil'
  },
  {
    id: 'uas',
    name: 'UAS / PAS',
    badge: 'Sumatif Akhir',
    icon: IconAward,
    color: '#f57c00',
    bgLight: 'rgba(245, 124, 0, 0.08)',
    titlePrefix: 'UAS Semester Ganjil'
  },
  {
    id: 'simulation',
    name: 'Ujian Simulasi',
    badge: 'Simulasi CBT',
    icon: IconDeviceDesktopAnalytics,
    color: '#00897b',
    bgLight: 'rgba(0, 137, 123, 0.08)',
    titlePrefix: 'Simulasi Ujian CBT'
  },
  {
    id: 'custom',
    name: 'Format Kustom',
    badge: 'Kustom',
    icon: IconAdjustments,
    color: '#546e7a',
    bgLight: 'rgba(84, 110, 122, 0.08)',
    titlePrefix: ''
  }
];

const DEFAULT_INSTRUCTIONS =
  '1. Bacalah setiap butir pertanyaan dengan teliti sebelum menjawab.\n2. Pilihlah salah satu jawaban yang paling tepat pada lembar yang disediakan.\n3. Kerjakan secara mandiri dan jujur selama durasi waktu yang dialokasikan.';

export default function CreateExamWizardModal({
  open,
  onClose,
  currentClass,
  availableClasses = [],
  initialData = null,
  onProceedToBuilder
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  // Wizard Step: 0 = Informasi & Kriteria, 1 = Jadwal & Waktu, 2 = Target Rombel
  const [activeStep, setActiveStep] = useState(0);

  // Step 1 Form States
  const [selectedPreset, setSelectedPreset] = useState('uh');
  const [title, setTitle] = useState('');
  const [kkm, setKkm] = useState(75);
  const [instructions, setInstructions] = useState(DEFAULT_INSTRUCTIONS);
  const [errors, setErrors] = useState({});

  // Step 2 Form States: Date & 24H Time Steppers
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [calendarViewDate, setCalendarViewDate] = useState(new Date());

  const [startHour, setStartHour] = useState(8);
  const [startMinute, setStartMinute] = useState(0);
  const [durationMinutes, setDurationMinutes] = useState(90);

  // Automatically computed 24-hour start & end time strings (HH:mm)
  const formattedStartTime = useMemo(() => {
    return `${String(startHour).padStart(2, '0')}:${String(startMinute).padStart(2, '0')}`;
  }, [startHour, startMinute]);

  const formattedEndTime = useMemo(() => {
    const totalEndMin = startHour * 60 + startMinute + (Number(durationMinutes) || 90);
    const eh = Math.floor(totalEndMin / 60) % 24;
    const em = totalEndMin % 60;
    return `${String(eh).padStart(2, '0')}:${String(em).padStart(2, '0')}`;
  }, [startHour, startMinute, durationMinutes]);

  // Related courses (classes taught by the teacher for the same subject)
  const relatedCourses = useMemo(() => {
    if (!currentClass) return [];
    const subjectId = currentClass.subjectId;
    const subjectName = currentClass.subject;

    const matches = availableClasses.filter((c) => {
      if (subjectId && c.subjectId) {
        return c.subjectId === subjectId;
      }
      return c.subject?.toLowerCase() === subjectName?.toLowerCase();
    });

    return matches.length > 0 ? matches : [currentClass];
  }, [currentClass, availableClasses]);

  const totalRelatedStudents = useMemo(() => {
    return relatedCourses.reduce((sum, c) => sum + (Number(c.studentsCount) || 0), 0);
  }, [relatedCourses]);

  // Step 3 Form States: Rombel Mode ('current', 'all', 'custom')
  const [rombelMode, setRombelMode] = useState('current');
  const [selectedCourseIds, setSelectedCourseIds] = useState([]);
  const [shareToken, setShareToken] = useState(true);

  // Initialize and Reset on modal open (supports initialData for editing)
  useEffect(() => {
    if (open) {
      setActiveStep(0);
      setErrors({});

      if (initialData) {
        setSelectedPreset(initialData.presetType || 'custom');
        setTitle(initialData.title || '');
        setKkm(initialData.kkm || 75);
        setInstructions(initialData.instructions || DEFAULT_INSTRUCTIONS);
        setSelectedDate(initialData.date || todayStr);
        setCalendarViewDate(initialData.date ? new Date(initialData.date) : new Date());

        let sh = 8;
        let sm = 0;
        if (initialData.startTime) {
          const parts = String(initialData.startTime).split(':');
          sh = Number(parts[0]) || 8;
          sm = Number(parts[1]) || 0;
        }
        setStartHour(sh);
        setStartMinute(sm);
        setDurationMinutes(initialData.durationMinutes || 90);

        if (initialData.targetCourseIds && initialData.targetCourseIds.length > 0) {
          setSelectedCourseIds(initialData.targetCourseIds);
          if (relatedCourses.length > 1 && initialData.targetCourseIds.length === relatedCourses.length) {
            setRombelMode('all');
          } else if (initialData.targetCourseIds.length === 1 && initialData.targetCourseIds[0] === currentClass?.id) {
            setRombelMode('current');
          } else {
            setRombelMode('custom');
          }
        } else {
          setRombelMode('current');
          setSelectedCourseIds(currentClass?.id ? [currentClass.id] : []);
        }
        setShareToken(initialData.shareToken !== undefined ? initialData.shareToken : true);
      } else {
        setSelectedPreset('uh');
        const subjectName = currentClass?.subject || 'Mata Pelajaran';
        setTitle(`Ulangan Harian - ${subjectName}`);
        setKkm(75);
        setInstructions(DEFAULT_INSTRUCTIONS);

        setSelectedDate(todayStr);
        setCalendarViewDate(new Date());
        setStartHour(8);
        setStartMinute(0);
        setDurationMinutes(90);

        setRombelMode('current');
        if (currentClass?.id) {
          setSelectedCourseIds([currentClass.id]);
        }
        setShareToken(true);
      }
    }
  }, [open, currentClass, todayStr, initialData, relatedCourses]);

  // Handle Preset Card selection
  const handleSelectPreset = (preset) => {
    setSelectedPreset(preset.id);
    const subjectName = currentClass?.subject || 'Mata Pelajaran';

    if (preset.id === 'custom') {
      setTitle('');
    } else {
      setTitle(`${preset.titlePrefix} - ${subjectName}`);
    }

    if (errors.title) {
      setErrors((prev) => ({ ...prev, title: '' }));
    }
  };

  // 24H Stepper actions
  const handleHourUp = () => {
    setStartHour((prev) => (prev + 1) % 24);
  };

  const handleHourDown = () => {
    setStartHour((prev) => (prev - 1 + 24) % 24);
  };

  const handleMinuteUp = () => {
    setStartMinute((prev) => {
      const next = Math.floor(prev / 5) * 5 + 5;
      return next >= 60 ? 0 : next;
    });
  };

  const handleMinuteDown = () => {
    setStartMinute((prev) => {
      const next = Math.ceil(prev / 5) * 5 - 5;
      return next < 0 ? 55 : next;
    });
  };

  const handleQuickStartTime = (h, m) => {
    setStartHour(h);
    setStartMinute(m);
  };

  // Custom Duration Stepper (+ / - / input)
  const handleDurationMinus = () => {
    setDurationMinutes((prev) => Math.max(5, (Number(prev) || 60) - 5));
  };

  const handleDurationPlus = () => {
    setDurationMinutes((prev) => Math.min(360, (Number(prev) || 60) + 5));
  };

  const handleDurationInputChange = (val) => {
    const cleaned = val.replace(/[^0-9]/g, '');
    if (cleaned === '') {
      setDurationMinutes('');
    } else {
      setDurationMinutes(Number(cleaned));
    }
  };

  const handleDurationBlur = () => {
    const num = Number(durationMinutes);
    if (!num || num < 5) {
      setDurationMinutes(60);
    } else if (num > 360) {
      setDurationMinutes(360);
    }
  };

  // Handle Rombel Mode Switch
  const handleRombelModeChange = (mode) => {
    setRombelMode(mode);
    if (mode === 'current') {
      setSelectedCourseIds([currentClass?.id]);
    } else if (mode === 'all') {
      setSelectedCourseIds(relatedCourses.map((c) => c.id));
    }
  };

  const handleToggleCourse = (courseId) => {
    setSelectedCourseIds((prev) => {
      if (prev.includes(courseId)) {
        if (prev.length === 1) return prev; // Keep at least one
        return prev.filter((id) => id !== courseId);
      }
      return [...prev, courseId];
    });
  };

  // Step 1 Validation -> Next to Step 2
  const handleNextToStep2 = () => {
    const errs = {};
    if (!title.trim()) {
      errs.title = 'Judul ujian wajib diisi.';
    }
    if (!kkm || Number(kkm) < 1 || Number(kkm) > 100) {
      errs.kkm = 'KKM harus bernilai antara 1 sampai 100.';
    }

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setErrors({});
    setActiveStep(1);
  };

  // Step 2 Validation -> Next to Step 3
  const handleNextToStep3 = () => {
    const errs = {};
    if (!selectedDate) {
      errs.date = 'Tanggal pelaksanaan wajib ditentukan.';
    }

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setErrors({});
    setActiveStep(2);
  };

  // Step 3 Validation -> Proceed to Builder View
  const handleCompleteWizard = () => {
    const errs = {};
    const finalTargetIds =
      rombelMode === 'current' ? [currentClass?.id] : rombelMode === 'all' ? relatedCourses.map((c) => c.id) : selectedCourseIds;

    if (!finalTargetIds || finalTargetIds.length === 0) {
      errs.rombel = 'Pilih minimal satu rombel kelas target ujian.';
    }

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    const targetCourses = relatedCourses.filter((c) => finalTargetIds.includes(c.id));

    onProceedToBuilder({
      title: title.trim(),
      presetType: selectedPreset,
      subject: currentClass?.subject || 'Mata Pelajaran',
      kkm: Number(kkm) || 75,
      instructions: instructions.trim(),
      date: selectedDate,
      startTime: `${formattedStartTime}:00`,
      endTime: `${formattedEndTime}:00`,
      durationMinutes: Math.max(5, Number(durationMinutes) || 90),
      targetCourseIds: finalTargetIds,
      targetCourses,
      shareToken: finalTargetIds.length > 1 ? shareToken : false
    });

    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initialData ? 'Ubah Informasi & Jadwal Ujian' : 'Buat Ujian Baru'}
      subtitle={
        initialData
          ? 'Perbarui kriteria penilaian, jadwal waktu pelaksanaan, dan rombel target ujian.'
          : 'Pengaturan terstruktur 3 langkah: Kriteria, Jadwal Waktu, dan Target Kelas.'
      }
      maxWidth="lg"
      sx={{ borderRadius: `${borderRadius}px` }}
    >
      {/* 1. Sleek 3-Step Header Navigation */}
      <Box
        sx={{
          mb: 3,
          p: 0.75,
          bgcolor: 'grey.100',
          borderRadius: `${borderRadius}px`,
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 1
        }}
      >
        {[
          { step: 0, title: '1. Informasi & Kriteria', desc: 'Tipe & KKM' },
          { step: 1, title: '2. Jadwal & Waktu', desc: 'Kalender & Durasi' },
          { step: 2, title: '3. Target Rombel', desc: 'Distribusi Kelas' }
        ].map((item) => {
          const isCurrent = activeStep === item.step;
          const isDone = activeStep > item.step;
          const isClickable = item.step === 0 || (item.step === 1 && title.trim()) || (item.step === 2 && title.trim() && selectedDate);

          return (
            <Box
              key={item.step}
              onClick={() => {
                if (isClickable) setActiveStep(item.step);
              }}
              sx={{
                py: 1,
                px: 1.5,
                borderRadius: `${Math.max(borderRadius - 4, 6)}px`,
                bgcolor: isCurrent ? 'background.paper' : 'transparent',
                boxShadow: isCurrent ? '0 2px 6px rgba(0,0,0,0.06)' : 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 1.25,
                cursor: isClickable ? 'pointer' : 'default',
                opacity: isClickable ? 1 : 0.5,
                transition: 'all 0.2s'
              }}
            >
              <Box
                sx={{
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  bgcolor: isCurrent ? 'primary.main' : isDone ? 'success.main' : 'grey.400',
                  color: 'white',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                {isDone ? <IconCheck size="14px" /> : item.step + 1}
              </Box>
              <Box sx={{ textAlign: 'left', display: { xs: 'none', sm: 'block' } }}>
                <Typography
                  variant="subtitle2"
                  sx={{
                    fontWeight: 700,
                    color: isCurrent ? 'primary.main' : 'grey.700',
                    lineHeight: 1.2,
                    fontSize: '0.8rem'
                  }}
                >
                  {item.title}
                </Typography>
                <Typography variant="caption" sx={{ color: 'grey.500', fontSize: '0.68rem' }}>
                  {item.desc}
                </Typography>
              </Box>
            </Box>
          );
        })}
      </Box>

      {/* 2. STEP 1: INFORMASI & KRITERIA PENILAIAN */}
      {activeStep === 0 && (
        <Box sx={{ px: 0.5, pb: 1 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'grey.800', mb: 1.5 }}>
            Pilih Format Ujian:
          </Typography>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', md: 'repeat(5, 1fr)' },
              gap: 1.75,
              mb: 3
            }}
          >
            {EXAM_TYPE_PRESETS.map((preset) => {
              const isSelected = selectedPreset === preset.id;
              const IconComp = preset.icon;

              return (
                <Card
                  key={preset.id}
                  elevation={0}
                  onClick={() => handleSelectPreset(preset)}
                  sx={{
                    p: 2,
                    borderRadius: `${borderRadius}px`,
                    border: isSelected ? `2px solid ${preset.color}` : `1px solid ${theme.palette.grey[200]}`,
                    bgcolor: isSelected ? preset.bgLight : 'background.paper',
                    cursor: 'pointer',
                    transition: 'all 0.18s ease-in-out',
                    position: 'relative',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    gap: 1.25,
                    '&:hover': {
                      borderColor: preset.color,
                      transform: 'translateY(-2px)',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
                    }
                  }}
                >
                  {isSelected && (
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 8,
                        right: 8,
                        width: 18,
                        height: 18,
                        borderRadius: '50%',
                        bgcolor: preset.color,
                        color: 'white',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <IconCheck size="12px" />
                    </Box>
                  )}

                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: '8px',
                      bgcolor: isSelected ? preset.color : 'grey.100',
                      color: isSelected ? 'white' : preset.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <IconComp size="20px" />
                  </Box>

                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'grey.900', lineHeight: 1.2 }}>
                    {preset.name}
                  </Typography>

                  <Chip
                    label={preset.badge}
                    size="small"
                    sx={{
                      fontSize: '0.68rem',
                      height: 20,
                      fontWeight: 700,
                      bgcolor: isSelected ? preset.color : 'grey.100',
                      color: isSelected ? 'white' : 'grey.700'
                    }}
                  />
                </Card>
              );
            })}
          </Box>

          <Stack spacing={2.5}>
            <TextField
              label="Judul Ujian"
              placeholder="Contoh: Ulangan Harian - Sistem Pencernaan Manusia"
              required
              fullWidth
              size="medium"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: '' }));
              }}
              error={Boolean(errors.title)}
              helperText={errors.title}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
            />

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1.4fr 1fr' }, gap: 2 }}>
              <Box
                sx={{
                  p: 1.75,
                  borderRadius: '10px',
                  bgcolor: 'grey.50',
                  border: `1px solid ${theme.palette.grey[200]}`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5
                }}
              >
                <Box
                  sx={{
                    width: 38,
                    height: 38,
                    borderRadius: '8px',
                    bgcolor: 'primary.light',
                    color: 'primary.main',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <IconSchool size="20px" />
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 600, display: 'block' }}>
                    Mata Pelajaran (Kelas Aktif)
                  </Typography>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'grey.900' }}>
                    {currentClass?.subject || 'Mata Pelajaran Terpilih'}
                  </Typography>
                </Box>
                <Chip
                  label={currentClass?.grade || 'Kelas Terpilih'}
                  size="small"
                  sx={{ fontWeight: 700, bgcolor: 'primary.light', color: 'primary.main', fontSize: '0.75rem' }}
                />
              </Box>

              <Box>
                <TextField
                  label="Standar KKM"
                  type="number"
                  fullWidth
                  size="small"
                  value={kkm}
                  onChange={(e) => {
                    setKkm(e.target.value);
                    if (errors.kkm) setErrors((prev) => ({ ...prev, kkm: '' }));
                  }}
                  error={Boolean(errors.kkm)}
                  helperText={errors.kkm}
                  InputProps={{
                    endAdornment: (
                      <Typography variant="caption" sx={{ fontWeight: 700, color: 'grey.500' }}>
                        Poin
                      </Typography>
                    )
                  }}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
                />
                <Stack direction="row" spacing={0.75} sx={{ mt: 1 }}>
                  {[70, 75, 80, 85].map((val) => (
                    <Chip
                      key={val}
                      label={val}
                      size="small"
                      clickable
                      onClick={() => setKkm(val)}
                      variant={Number(kkm) === val ? 'filled' : 'outlined'}
                      color={Number(kkm) === val ? 'primary' : 'default'}
                      sx={{ fontSize: '0.72rem', height: 22, fontWeight: 600 }}
                    />
                  ))}
                </Stack>
              </Box>
            </Box>

            <TextField
              label="Petunjuk & Tata Tertib Siswa"
              multiline
              rows={3}
              fullWidth
              size="small"
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Tuliskan petunjuk pengerjaan kepada siswa..."
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
            />
          </Stack>

          <Box
            sx={{
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              mt: 3,
              pt: 2,
              borderTop: 1,
              borderColor: 'divider'
            }}
          >
            <Stack direction="row" spacing={1.5}>
              <Button variant="text" color="inherit" onClick={onClose} sx={{ fontWeight: 600 }}>
                Batal
              </Button>
              <AnimateButton>
                <Button
                  variant="contained"
                  color="primary"
                  endIcon={<IconArrowRight size="16px" />}
                  onClick={handleNextToStep2}
                  sx={{ fontWeight: 600, px: 3, borderRadius: '8px' }}
                >
                  Lanjut ke Jadwal & Waktu
                </Button>
              </AnimateButton>
            </Stack>
          </Box>
        </Box>
      )}

      {/* 3. STEP 2: JADWAL & WAKTU PELAKSANAAN (FOKUS CALENDAR & JAM TANPA TERDESAK TARGET KELAS) */}
      {activeStep === 1 && (
        <Box sx={{ px: 0.5, pb: 1 }}>
          {errors.date && (
            <Alert severity="error" sx={{ mb: 2, borderRadius: '8px', fontWeight: 600 }}>
              {errors.date}
            </Alert>
          )}

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
              gap: 2.5,
              alignItems: 'stretch'
            }}
          >
            {/* Kolom 1: Direct Inline Interactive Calendar */}
            <Card
              elevation={0}
              sx={{
                p: 2.25,
                borderRadius: `${borderRadius}px`,
                border: `1px solid ${theme.palette.grey[200]}`,
                bgcolor: 'background.paper',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                height: '100%'
              }}
            >
              <Box>
                <Typography
                  variant="subtitle2"
                  sx={{ fontWeight: 700, color: 'grey.900', mb: 1.5, minHeight: 24, display: 'flex', alignItems: 'center' }}
                >
                  Pilih Tanggal Pelaksanaan:
                </Typography>

                <InlineCalendar
                  selectedDate={selectedDate}
                  onSelectDate={(newDate) => {
                    setSelectedDate(newDate);
                    if (errors.date) setErrors((prev) => ({ ...prev, date: '' }));
                  }}
                  viewDate={calendarViewDate}
                  onChangeViewDate={setCalendarViewDate}
                  theme={theme}
                  borderRadius={borderRadius}
                />
              </Box>

              {/* Selected Date Summary Tag */}
              <Box
                sx={{
                  mt: 2,
                  p: 1.5,
                  borderRadius: '10px',
                  bgcolor: 'primary.light',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.25,
                  minHeight: 52
                }}
              >
                <Box
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: '8px',
                    bgcolor: 'primary.main',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  <IconCalendar size="18px" />
                </Box>
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography variant="caption" sx={{ color: 'primary.dark', fontWeight: 600, display: 'block', lineHeight: 1.2 }}>
                    Tanggal Pelaksanaan:
                  </Typography>
                  <Typography
                    variant="subtitle2"
                    sx={{
                      fontWeight: 800,
                      color: 'primary.dark',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}
                  >
                    {selectedDate ? formatIndonesianDate(selectedDate) : 'Belum ditentukan'}
                  </Typography>
                </Box>
              </Box>
            </Card>

            {/* Kolom 2: Jam Mulai Ujian (Format 24 Jam) */}
            <Card
              elevation={0}
              sx={{
                p: 2.25,
                borderRadius: `${borderRadius}px`,
                border: `1px solid ${theme.palette.grey[200]}`,
                bgcolor: 'background.paper',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                height: '100%'
              }}
            >
              <Box>
                <Typography
                  variant="subtitle2"
                  sx={{ fontWeight: 700, color: 'grey.900', mb: 1.5, minHeight: 24, display: 'flex', alignItems: 'center' }}
                >
                  Waktu Mulai Ujian (Format 24 Jam):
                </Typography>

                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 2,
                    py: 1.75,
                    px: 2,
                    bgcolor: 'grey.50',
                    borderRadius: '12px',
                    border: `1px solid ${theme.palette.grey[200]}`,
                    mb: 2.5
                  }}
                >
                  {/* Jam Stepper */}
                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <IconButton
                      size="small"
                      onClick={handleHourUp}
                      sx={{
                        p: 0.5,
                        bgcolor: 'background.paper',
                        border: `1px solid ${theme.palette.grey[300]}`,
                        '&:hover': { bgcolor: 'primary.light', borderColor: 'primary.main' }
                      }}
                    >
                      <IconChevronUp size="18px" />
                    </IconButton>

                    <Box
                      sx={{
                        my: 0.75,
                        px: 1.5,
                        py: 0.75,
                        minWidth: 64,
                        textAlign: 'center',
                        bgcolor: 'background.paper',
                        borderRadius: '8px',
                        border: `1px solid ${theme.palette.grey[200]}`,
                        boxShadow: '0 2px 4px rgba(0,0,0,0.03)'
                      }}
                    >
                      <Typography
                        variant="h2"
                        sx={{ fontWeight: 800, color: 'primary.main', fontFamily: 'monospace', letterSpacing: '0.05em' }}
                      >
                        {String(startHour).padStart(2, '0')}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 600, fontSize: '0.68rem' }}>
                        JAM
                      </Typography>
                    </Box>

                    <IconButton
                      size="small"
                      onClick={handleHourDown}
                      sx={{
                        p: 0.5,
                        bgcolor: 'background.paper',
                        border: `1px solid ${theme.palette.grey[300]}`,
                        '&:hover': { bgcolor: 'primary.light', borderColor: 'primary.main' }
                      }}
                    >
                      <IconChevronDown size="18px" />
                    </IconButton>
                  </Box>

                  <Typography variant="h2" sx={{ fontWeight: 800, color: 'grey.400', mb: 2 }}>
                    :
                  </Typography>

                  {/* Menit Stepper */}
                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <IconButton
                      size="small"
                      onClick={handleMinuteUp}
                      sx={{
                        p: 0.5,
                        bgcolor: 'background.paper',
                        border: `1px solid ${theme.palette.grey[300]}`,
                        '&:hover': { bgcolor: 'primary.light', borderColor: 'primary.main' }
                      }}
                    >
                      <IconChevronUp size="18px" />
                    </IconButton>

                    <Box
                      sx={{
                        my: 0.75,
                        px: 1.5,
                        py: 0.75,
                        minWidth: 64,
                        textAlign: 'center',
                        bgcolor: 'background.paper',
                        borderRadius: '8px',
                        border: `1px solid ${theme.palette.grey[200]}`,
                        boxShadow: '0 2px 4px rgba(0,0,0,0.03)'
                      }}
                    >
                      <Typography
                        variant="h2"
                        sx={{ fontWeight: 800, color: 'grey.900', fontFamily: 'monospace', letterSpacing: '0.05em' }}
                      >
                        {String(startMinute).padStart(2, '0')}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 600, fontSize: '0.68rem' }}>
                        MENIT
                      </Typography>
                    </Box>

                    <IconButton
                      size="small"
                      onClick={handleMinuteDown}
                      sx={{
                        p: 0.5,
                        bgcolor: 'background.paper',
                        border: `1px solid ${theme.palette.grey[300]}`,
                        '&:hover': { bgcolor: 'primary.light', borderColor: 'primary.main' }
                      }}
                    >
                      <IconChevronDown size="18px" />
                    </IconButton>
                  </Box>
                </Box>

                {/* Quick Presets for Start Time */}
                <Box>
                  <Typography variant="caption" sx={{ fontWeight: 600, color: 'grey.600', display: 'block', mb: 1, textAlign: 'center' }}>
                    Pilihan Cepat Waktu:
                  </Typography>
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(3, 1fr)',
                      gap: 1
                    }}
                  >
                    {[
                      { label: '07:30', h: 7, m: 30 },
                      { label: '08:00', h: 8, m: 0 },
                      { label: '08:30', h: 8, m: 30 },
                      { label: '09:00', h: 9, m: 0 },
                      { label: '10:00', h: 10, m: 0 },
                      { label: '13:00', h: 13, m: 0 }
                    ].map((slot) => {
                      const isAct = startHour === slot.h && startMinute === slot.m;
                      return (
                        <Button
                          key={slot.label}
                          size="small"
                          variant={isAct ? 'contained' : 'outlined'}
                          color={isAct ? 'primary' : 'inherit'}
                          onClick={() => handleQuickStartTime(slot.h, slot.m)}
                          sx={{
                            py: 0.6,
                            px: 0.5,
                            borderRadius: '8px',
                            fontWeight: isAct ? 700 : 600,
                            fontSize: '0.78rem',
                            minWidth: 0,
                            borderColor: isAct ? 'primary.main' : theme.palette.grey[300],
                            bgcolor: isAct ? 'primary.main' : 'background.paper',
                            color: isAct ? 'white' : 'grey.800',
                            transition: 'all 0.15s',
                            '&:hover': {
                              bgcolor: isAct ? 'primary.dark' : 'grey.50',
                              borderColor: 'primary.main'
                            }
                          }}
                        >
                          {slot.label}
                        </Button>
                      );
                    })}
                  </Box>
                </Box>
              </Box>

              {/* Start Time Summary Tag */}
              <Box
                sx={{
                  mt: 2,
                  p: 1.5,
                  borderRadius: '10px',
                  bgcolor: 'primary.light',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.25,
                  minHeight: 52
                }}
              >
                <Box
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: '8px',
                    bgcolor: 'primary.main',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  <IconClock size="18px" />
                </Box>
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography variant="caption" sx={{ color: 'primary.dark', fontWeight: 600, display: 'block', lineHeight: 1.2 }}>
                    Waktu Mulai:
                  </Typography>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'primary.dark' }}>
                    Pukul {formattedStartTime} WITA
                  </Typography>
                </Box>
              </Box>
            </Card>

            {/* Kolom 3: Durasi Pengerjaan Ujian */}
            <Card
              elevation={0}
              sx={{
                p: 2.25,
                borderRadius: `${borderRadius}px`,
                border: `1px solid ${theme.palette.grey[200]}`,
                bgcolor: 'background.paper',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                height: '100%'
              }}
            >
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5, minHeight: 24 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'grey.900' }}>
                    Durasi Pengerjaan Ujian:
                  </Typography>
                  <Chip
                    label={`${Number(durationMinutes) || 0} Menit`}
                    size="small"
                    color="primary"
                    sx={{ fontWeight: 700, fontSize: '0.75rem', height: 22 }}
                  />
                </Box>

                {/* Stepper +/- & Clean Direct Numeric Input (Strictly NO native up/down arrows) */}
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    p: 1.25,
                    bgcolor: 'grey.50',
                    border: `1.5px solid ${theme.palette.grey[200]}`,
                    borderRadius: '12px',
                    mb: 2.5
                  }}
                >
                  <IconButton
                    size="medium"
                    onClick={handleDurationMinus}
                    disabled={Number(durationMinutes) <= 5}
                    sx={{
                      width: 42,
                      height: 42,
                      bgcolor: 'background.paper',
                      border: `1px solid ${theme.palette.grey[300]}`,
                      borderRadius: '8px',
                      color: 'grey.800',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                      transition: 'all 0.15s',
                      '&:hover': {
                        bgcolor: 'primary.light',
                        borderColor: 'primary.main',
                        color: 'primary.main'
                      },
                      '&.Mui-disabled': {
                        bgcolor: 'grey.100',
                        borderColor: 'grey.200',
                        opacity: 0.5
                      }
                    }}
                  >
                    <IconMinus size="18px" />
                  </IconButton>

                  {/* Clean text input with numeric mode */}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <TextField
                      type="text"
                      inputMode="numeric"
                      value={durationMinutes}
                      onChange={(e) => handleDurationInputChange(e.target.value)}
                      onBlur={handleDurationBlur}
                      size="small"
                      sx={{
                        width: 76,
                        '& .MuiOutlinedInput-root': {
                          p: 0,
                          bgcolor: 'background.paper',
                          borderRadius: '8px',
                          border: `1px solid ${theme.palette.grey[300]}`,
                          '& fieldset': { border: 'none' },
                          '&:hover': { borderColor: 'primary.main' },
                          '&.Mui-focused': {
                            borderColor: 'primary.main',
                            boxShadow: '0 0 0 2px rgba(103, 58, 183, 0.15)'
                          }
                        },
                        '& .MuiInputBase-input': {
                          textAlign: 'center',
                          fontWeight: 800,
                          fontSize: '1.35rem',
                          color: 'primary.main',
                          py: 0.6,
                          px: 0.5
                        },
                        '& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button': {
                          WebkitAppearance: 'none',
                          margin: 0,
                          display: 'none'
                        },
                        '& input[type=number]': {
                          MozAppearance: 'textfield'
                        }
                      }}
                    />
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'grey.700' }}>
                      Menit
                    </Typography>
                  </Box>

                  <IconButton
                    size="medium"
                    onClick={handleDurationPlus}
                    disabled={Number(durationMinutes) >= 360}
                    sx={{
                      width: 42,
                      height: 42,
                      bgcolor: 'background.paper',
                      border: `1px solid ${theme.palette.grey[300]}`,
                      borderRadius: '8px',
                      color: 'grey.800',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                      transition: 'all 0.15s',
                      '&:hover': {
                        bgcolor: 'primary.light',
                        borderColor: 'primary.main',
                        color: 'primary.main'
                      },
                      '&.Mui-disabled': {
                        bgcolor: 'grey.100',
                        borderColor: 'grey.200',
                        opacity: 0.5
                      }
                    }}
                  >
                    <IconPlus size="18px" />
                  </IconButton>
                </Box>

                {/* Quick Presets: 30, 45, 60, 90 Mnt */}
                <Box>
                  <Typography variant="caption" sx={{ fontWeight: 600, color: 'grey.600', display: 'block', mb: 1, textAlign: 'center' }}>
                    Pilihan Cepat Durasi:
                  </Typography>
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(4, 1fr)',
                      gap: 0.75
                    }}
                  >
                    {[30, 45, 60, 90].map((dur) => {
                      const isAct = Number(durationMinutes) === dur;
                      return (
                        <Button
                          key={dur}
                          size="small"
                          variant={isAct ? 'contained' : 'outlined'}
                          color={isAct ? 'primary' : 'inherit'}
                          onClick={() => setDurationMinutes(dur)}
                          sx={{
                            py: 0.6,
                            px: 0.5,
                            borderRadius: '8px',
                            fontWeight: isAct ? 700 : 600,
                            fontSize: '0.75rem',
                            minWidth: 0,
                            borderColor: isAct ? 'primary.main' : theme.palette.grey[300],
                            bgcolor: isAct ? 'primary.main' : 'background.paper',
                            color: isAct ? 'white' : 'grey.800',
                            transition: 'all 0.15s',
                            '&:hover': {
                              bgcolor: isAct ? 'primary.dark' : 'grey.50',
                              borderColor: 'primary.main'
                            }
                          }}
                        >
                          {dur} Mnt
                        </Button>
                      );
                    })}
                  </Box>
                </Box>
              </Box>

              {/* Automated Result Window Display (Jam Selesai Otomatis) */}
              <Box
                sx={{
                  mt: 2,
                  p: 1.5,
                  borderRadius: '10px',
                  bgcolor: 'primary.light',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.25,
                  minHeight: 52
                }}
              >
                <Box
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: '8px',
                    bgcolor: 'primary.main',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  <IconClock size="18px" />
                </Box>
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography variant="caption" sx={{ color: 'primary.dark', fontWeight: 600, display: 'block', lineHeight: 1.2 }}>
                    Jadwal Selesai Otomatis:
                  </Typography>
                  <Typography
                    variant="subtitle2"
                    sx={{
                      fontWeight: 800,
                      color: 'primary.dark',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}
                  >
                    {formattedStartTime} — {formattedEndTime} WITA ({Number(durationMinutes) || 0} Menit)
                  </Typography>
                </Box>
              </Box>
            </Card>
          </Box>

          {/* Step 2 Actions */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              mt: 3,
              pt: 2,
              borderTop: 1,
              borderColor: 'divider'
            }}
          >
            <Button
              variant="outlined"
              color="inherit"
              startIcon={<IconArrowLeft size="16px" />}
              onClick={() => setActiveStep(0)}
              sx={{ fontWeight: 600, borderRadius: '8px' }}
            >
              Kembali ke Informasi
            </Button>

            <AnimateButton>
              <Button
                variant="contained"
                color="primary"
                endIcon={<IconArrowRight size="16px" />}
                onClick={handleNextToStep3}
                sx={{ fontWeight: 600, px: 3, borderRadius: '8px' }}
              >
                Lanjut ke Target Rombel
              </Button>
            </AnimateButton>
          </Box>
        </Box>
      )}

      {/* 4. STEP 3: TARGET KELAS / ROMBEL (BERSIH & TIDAK MEMAKSA) */}
      {activeStep === 2 && (
        <Box sx={{ px: 0.5, pb: 1 }}>
          {errors.rombel && (
            <Alert severity="error" sx={{ mb: 2, borderRadius: '8px', fontWeight: 600 }}>
              {errors.rombel}
            </Alert>
          )}

          <Stack spacing={2.5}>
            {/* Active Class Highlight Card */}
            <Card
              elevation={0}
              sx={{
                p: 2.5,
                borderRadius: `${borderRadius}px`,
                border: `1.5px solid ${theme.palette.primary.main}`,
                bgcolor: 'rgba(103, 58, 183, 0.03)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 2
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: '10px',
                    bgcolor: 'primary.main',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  <IconSchool size="24px" />
                </Box>
                <Box>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Typography variant="h4" sx={{ fontWeight: 800, color: 'grey.900' }}>
                      {currentClass?.name || 'Kelas Utama'}
                    </Typography>
                    <Chip label="Kelas Aktif" size="small" color="primary" sx={{ fontWeight: 700, fontSize: '0.72rem', height: 22 }} />
                  </Stack>
                  <Typography variant="body2" sx={{ color: 'grey.600', mt: 0.5 }}>
                    {currentClass?.subject || 'Mata Pelajaran'} • {currentClass?.grade || 'Tingkat'} •{' '}
                    <strong>{currentClass?.studentsCount || 0} Siswa Terdaftar</strong>
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Chip
                  icon={<IconCheck size="14px" />}
                  label="Target Utama"
                  color="success"
                  size="small"
                  sx={{ fontWeight: 700, bgcolor: 'success.light', color: 'success.dark' }}
                />
              </Box>
            </Card>

            {/* If there are parallel classes: Sleek & Clean Multi-Rombel Options */}
            {relatedCourses.length > 1 ? (
              <Card
                elevation={0}
                sx={{
                  p: 2.5,
                  borderRadius: `${borderRadius}px`,
                  border: `1px solid ${theme.palette.grey[200]}`,
                  bgcolor: 'background.paper'
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'grey.900' }}>
                      Sertakan Kelas Paralel Lainnya:
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'grey.500' }}>
                      Tersedia {relatedCourses.length} rombel yang Anda ajar untuk mata pelajaran ini.
                    </Typography>
                  </Box>

                  {/* Clean Quick Mode Selector */}
                  <Stack direction="row" spacing={1}>
                    <Button
                      size="small"
                      variant={rombelMode === 'current' ? 'contained' : 'outlined'}
                      color={rombelMode === 'current' ? 'primary' : 'inherit'}
                      onClick={() => handleRombelModeChange('current')}
                      sx={{ fontSize: '0.75rem', fontWeight: 600, borderRadius: '6px' }}
                    >
                      Hanya Kelas Ini
                    </Button>
                    <Button
                      size="small"
                      variant={rombelMode === 'all' ? 'contained' : 'outlined'}
                      color={rombelMode === 'all' ? 'primary' : 'inherit'}
                      onClick={() => handleRombelModeChange('all')}
                      sx={{ fontSize: '0.75rem', fontWeight: 600, borderRadius: '6px' }}
                    >
                      Semua Kelas ({relatedCourses.length})
                    </Button>
                  </Stack>
                </Box>

                {/* Clean Class Grid */}
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
                    gap: 1.25,
                    mt: 2
                  }}
                >
                  {relatedCourses.map((c) => {
                    const isMain = c.id === currentClass?.id;
                    const isChecked = rombelMode === 'all' ? true : rombelMode === 'current' ? isMain : selectedCourseIds.includes(c.id);

                    return (
                      <Box
                        key={c.id}
                        onClick={() => {
                          if (isMain) return; // Main class always selected
                          if (rombelMode !== 'custom') {
                            setRombelMode('custom');
                            const initial = rombelMode === 'all' ? relatedCourses.map((rc) => rc.id) : [currentClass.id];
                            if (initial.includes(c.id)) {
                              setSelectedCourseIds(initial.filter((id) => id !== c.id));
                            } else {
                              setSelectedCourseIds([...initial, c.id]);
                            }
                          } else {
                            handleToggleCourse(c.id);
                          }
                        }}
                        sx={{
                          p: 1.5,
                          borderRadius: '8px',
                          border: isChecked ? `1.5px solid ${theme.palette.primary.main}` : `1px solid ${theme.palette.grey[200]}`,
                          bgcolor: isChecked ? 'rgba(103, 58, 183, 0.04)' : 'grey.50',
                          cursor: isMain ? 'default' : 'pointer',
                          transition: 'all 0.15s',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1.25,
                          '&:hover': {
                            borderColor: theme.palette.primary.main
                          }
                        }}
                      >
                        <Checkbox
                          checked={isChecked}
                          disabled={isMain}
                          size="small"
                          sx={{ p: 0.25, color: isChecked ? 'primary.main' : 'grey.400' }}
                        />
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'grey.900' }} noWrap>
                            {c.name}
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'grey.500', fontSize: '0.72rem' }}>
                            {c.grade} • {c.studentsCount || 0} Siswa
                          </Typography>
                        </Box>
                        {isMain && (
                          <Chip label="Aktif" size="small" color="primary" sx={{ fontSize: '0.65rem', height: 18, fontWeight: 700 }} />
                        )}
                      </Box>
                    );
                  })}
                </Box>
              </Card>
            ) : null}

            {/* Opsi 1 Token Bersama untuk Multi-Rombel */}
            {(rombelMode === 'all' || (rombelMode === 'custom' && selectedCourseIds.length > 1)) && (
              <Card
                elevation={0}
                sx={{
                  p: 2,
                  borderRadius: `${borderRadius}px`,
                  border: `1.5px solid ${shareToken ? theme.palette.primary.main : theme.palette.grey[300]}`,
                  bgcolor: shareToken ? 'rgba(103, 58, 183, 0.04)' : 'background.paper',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 2,
                  transition: 'all 0.2s ease'
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.75 }}>
                  <Box
                    sx={{
                      width: 42,
                      height: 42,
                      borderRadius: '10px',
                      bgcolor: shareToken ? 'primary.main' : 'grey.300',
                      color: 'white',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    <IconKey size="22px" />
                  </Box>
                  <Box>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'grey.900' }}>
                        Gunakan 1 Token Bersama untuk Semua Rombel
                      </Typography>
                      <Chip
                        label={shareToken ? 'Direkomendasikan' : 'Token Terpisah'}
                        size="small"
                        color={shareToken ? 'primary' : 'default'}
                        sx={{ fontSize: '0.68rem', height: 20, fontWeight: 700 }}
                      />
                    </Stack>
                    <Typography variant="caption" sx={{ color: 'grey.600', display: 'block', mt: 0.25 }}>
                      {shareToken
                        ? 'Memudahkan distribusi ujian ke pengawas & siswa. Siswa tetap aman & hanya dapat mengakses ujian rombelnya.'
                        : 'Setiap rombel kelas akan digenerate dengan kode token ujian 6-digit yang berbeda-beda.'}
                    </Typography>
                  </Box>
                </Box>
                <Switch checked={shareToken} onChange={(e) => setShareToken(e.target.checked)} color="primary" />
              </Card>
            )}

            {/* Clean Info Summary Banner */}
            <Box
              sx={{
                p: 1.5,
                px: 2,
                borderRadius: '8px',
                bgcolor: 'grey.100',
                display: 'flex',
                alignItems: 'center',
                gap: 1.25
              }}
            >
              <IconUsers size="18px" color={theme.palette.primary.main} />
              <Typography variant="body2" sx={{ color: 'grey.700', fontSize: '0.8rem' }}>
                Ujian akan disiapkan untuk{' '}
                <strong>
                  {rombelMode === 'current'
                    ? `1 Rombel (${currentClass?.name}) • ${currentClass?.studentsCount || 0} Siswa`
                    : rombelMode === 'all'
                      ? `seluruh ${relatedCourses.length} Rombel • ${totalRelatedStudents} Siswa Terdaftar`
                      : `${selectedCourseIds.length} Rombel Terpilih`}
                </strong>
                . Butir soal dapat langsung disusun di langkah berikutnya.
              </Typography>
            </Box>
          </Stack>

          {/* Step 3 Actions */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              pt: 2,
              borderTop: 1,
              borderColor: 'divider'
            }}
          >
            <Button
              variant="outlined"
              color="inherit"
              startIcon={<IconArrowLeft size="16px" />}
              onClick={() => setActiveStep(1)}
              sx={{ fontWeight: 600, borderRadius: '8px' }}
            >
              Kembali ke Jadwal
            </Button>

            <AnimateButton>
              <Button
                variant="contained"
                color="primary"
                endIcon={<IconArrowRight size="16px" />}
                onClick={handleCompleteWizard}
                sx={{ fontWeight: 600, px: 3.5, py: 1.25, borderRadius: '8px' }}
              >
                {initialData ? 'Simpan Perubahan Info & Jadwal' : 'Lanjut ke Penyusunan Soal'}
              </Button>
            </AnimateButton>
          </Box>
        </Box>
      )}
    </Modal>
  );
}

CreateExamWizardModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  currentClass: PropTypes.object,
  availableClasses: PropTypes.array,
  initialData: PropTypes.object,
  onProceedToBuilder: PropTypes.func.isRequired
};

// ==============================|| INLINE INTERACTIVE CALENDAR COMPONENT ||============================== //

function InlineCalendar({ selectedDate, onSelectDate, viewDate, onChangeViewDate, theme }) {
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const monthNames = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember'
  ];

  const daysOfWeek = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

  const handlePrevMonth = () => {
    onChangeViewDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    onChangeViewDate(new Date(year, month + 1, 1));
  };

  const handleGoToday = () => {
    const now = new Date();
    onChangeViewDate(now);
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    onSelectDate(`${y}-${m}-${d}`);
  };

  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const startOffset = (firstDayOfMonth + 6) % 7;

    const days = [];
    for (let i = 0; i < startOffset; i++) {
      days.push({ day: null, dateStr: null, isCurrentMonth: false });
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      days.push({
        day: d,
        dateStr,
        isCurrentMonth: true
      });
    }

    return days;
  }, [year, month]);

  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'grey.900' }}>
          {monthNames[month]} {year}
        </Typography>

        <Stack direction="row" spacing={0.5} alignItems="center">
          <Button
            size="small"
            variant="text"
            onClick={handleGoToday}
            sx={{ fontSize: '0.75rem', fontWeight: 700, minWidth: 'auto', px: 1 }}
          >
            Hari Ini
          </Button>
          <IconButton size="small" onClick={handlePrevMonth} sx={{ border: `1px solid ${theme.palette.grey[200]}` }}>
            <IconChevronLeft size="16px" />
          </IconButton>
          <IconButton size="small" onClick={handleNextMonth} sx={{ border: `1px solid ${theme.palette.grey[200]}` }}>
            <IconChevronRight size="16px" />
          </IconButton>
        </Stack>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 0.5, mb: 1, textAlign: 'center' }}>
        {daysOfWeek.map((d, idx) => (
          <Typography
            key={d}
            variant="caption"
            sx={{
              fontWeight: 700,
              color: idx >= 5 ? 'error.main' : 'grey.500',
              fontSize: '0.72rem',
              py: 0.5
            }}
          >
            {d}
          </Typography>
        ))}
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 0.5 }}>
        {calendarDays.map((item, idx) => {
          if (!item.day) {
            return <Box key={`pad_${idx}`} sx={{ height: 36 }} />;
          }

          const isSelected = item.dateStr === selectedDate;
          const isToday = item.dateStr === todayStr;

          return (
            <Box
              key={item.dateStr}
              onClick={() => onSelectDate(item.dateStr)}
              sx={{
                height: 36,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: isSelected ? 700 : isToday ? 700 : 500,
                fontSize: '0.85rem',
                bgcolor: isSelected ? 'primary.main' : isToday ? 'primary.light' : 'transparent',
                color: isSelected ? 'white' : isToday ? 'primary.dark' : 'grey.800',
                border: isToday && !isSelected ? `1px solid ${theme.palette.primary.main}` : '1px solid transparent',
                transition: 'all 0.15s ease-in-out',
                '&:hover': {
                  bgcolor: isSelected ? 'primary.dark' : 'grey.100'
                }
              }}
            >
              {item.day}
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}

InlineCalendar.propTypes = {
  selectedDate: PropTypes.string.isRequired,
  onSelectDate: PropTypes.func.isRequired,
  viewDate: PropTypes.object.isRequired,
  onChangeViewDate: PropTypes.func.isRequired,
  theme: PropTypes.object.isRequired
};

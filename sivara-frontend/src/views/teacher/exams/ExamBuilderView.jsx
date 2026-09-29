// ==============================|| EXAM BUILDER VIEW (CLEAN & PROPORTIONATE DETAIL UI) ||============================== //

import { useState, useEffect, useMemo } from 'react';
import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import IconButton from '@mui/material/IconButton';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import Alert from '@mui/material/Alert';
import Paper from '@mui/material/Paper';

// assets & icons
import {
  IconPlus,
  IconCopy,
  IconTrash,
  IconSettings,
  IconListDetails,
  IconFileUpload,
  IconWriting,
  IconCalendar,
  IconDeviceFloppy,
  IconSend,
  IconKey
} from '@tabler/icons-react';

// project imports
import DetailBreadcrumb from 'ui-component/extended/DetailBreadcrumb';
import AnimateButton from 'ui-component/extended/AnimateButton';
import useConfig from 'hooks/useConfig';
import CopyExamQuestionModal from './CopyExamQuestionModal';
import ImportExamQuestionsModal from './ImportExamQuestionsModal';
import QuestionImageUpload from './QuestionImageUpload';
import httpClient from 'api/httpClient';
import { formatIndonesianDate } from './examAdapter';

export default function ExamBuilderView({
  examToEdit,
  classInfo,
  onBack,
  onSave,
  isSaving = false
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  // Tab State: 0 = Info & Jadwal, 1 = Butir Soal
  const [activeTab, setActiveTab] = useState(examToEdit?.questions?.length > 0 ? 1 : 0);

  // Form Fields
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('09:30');
  const [durationMinutes, setDurationMinutes] = useState(90);
  const [kkm, setKkm] = useState(75);
  const [instructions, setInstructions] = useState('');
  const [questions, setQuestions] = useState([]);

  // Modals state
  const [isCopyModalOpen, setIsCopyModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  // Validation
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (examToEdit) {
      setTitle(examToEdit.title || '');
      const rawDate = examToEdit.raw?.date || examToEdit.date;
      if (rawDate && typeof rawDate === 'string' && rawDate.includes('-')) {
        setDate(rawDate.slice(0, 10));
      } else {
        setDate(new Date().toISOString().split('T')[0]);
      }
      const rawStart = examToEdit.raw?.start_time ? examToEdit.raw.start_time.slice(0, 5) : '08:00';
      const rawEnd = examToEdit.raw?.end_time ? examToEdit.raw.end_time.slice(0, 5) : '09:30';
      setStartTime(rawStart);
      setEndTime(rawEnd);
      setDurationMinutes(examToEdit.durationMinutes || examToEdit.raw?.duration_minutes || 60);
      setKkm(examToEdit.kkm || 75);
      setInstructions(examToEdit.instructions || examToEdit.raw?.description || '');

      const loadedQuestions = (examToEdit.questions || []).map((q, idx) => {
        const isEssay = q.type === 'essay' || q.type === 'ESSAY';
        let rawOptions = [];
        if (!isEssay && Array.isArray(q.options)) {
          rawOptions = q.options.map((opt) =>
            typeof opt === 'object' && opt !== null ? (opt.text ?? '') : String(opt ?? '')
          );
        }
        while (!isEssay && rawOptions.length < 4) {
          rawOptions.push('');
        }

        let correctAnswerIdx = 0;
        const rawKey = q.correct_answer ?? q.correctAnswer;
        if (typeof rawKey === 'number') {
          correctAnswerIdx = rawKey;
        } else if (typeof rawKey === 'string') {
          const k = rawKey.trim().toUpperCase();
          if (k === 'A' || k === '1') correctAnswerIdx = 0;
          else if (k === 'B' || k === '2') correctAnswerIdx = 1;
          else if (k === 'C' || k === '3') correctAnswerIdx = 2;
          else if (k === 'D' || k === '4') correctAnswerIdx = 3;
          else if (k === 'E' || k === '5') correctAnswerIdx = 4;
        }

        return {
          id: q.id || `q_${Date.now()}_${idx}`,
          number: q.number || q.order || idx + 1,
          type: isEssay ? 'essay' : 'multiple_choice',
          text: q.text || '',
          image_url: q.image_url || q.imageUrl || null,
          options: isEssay ? [] : rawOptions,
          correctAnswer: correctAnswerIdx,
          rubric: q.rubric || (Array.isArray(q.options) && q.options[0]?.rubric ? q.options[0].rubric : '') || '',
          points: q.weight || q.points || (isEssay ? 20 : 10)
        };
      });
      setQuestions(loadedQuestions);
    } else {
      setTitle('');
      setDate(new Date().toISOString().split('T')[0]);
      setStartTime('08:00');
      setEndTime('09:30');
      setDurationMinutes(90);
      setKkm(75);
      setInstructions('Pilihlah salah satu jawaban yang paling tepat. Kerjakan secara mandiri dan jujur.');
      setQuestions([
        {
          id: 'q_' + Date.now(),
          number: 1,
          type: 'multiple_choice',
          text: '',
          image_url: null,
          options: ['', '', '', ''],
          correctAnswer: 0,
          rubric: '',
          points: 10
        }
      ]);
    }
    setErrors({});
  }, [examToEdit]);

  const handleStartTimeChange = (val) => {
    setStartTime(val);
    if (val && endTime) {
      const [sh, sm] = val.split(':').map(Number);
      const [eh, em] = endTime.split(':').map(Number);
      const diff = (eh * 60 + em) - (sh * 60 + sm);
      if (diff > 0) setDurationMinutes(diff);
    }
  };

  const handleEndTimeChange = (val) => {
    setEndTime(val);
    if (startTime && val) {
      const [sh, sm] = startTime.split(':').map(Number);
      const [eh, em] = val.split(':').map(Number);
      const diff = (eh * 60 + em) - (sh * 60 + sm);
      if (diff > 0) setDurationMinutes(diff);
    }
  };

  // Question manipulation
  const handleAddQuestion = (type = 'multiple_choice') => {
    const isEssay = type === 'essay';
    const newQ = {
      id: 'q_' + Date.now() + Math.random(),
      number: questions.length + 1,
      type: isEssay ? 'essay' : 'multiple_choice',
      text: '',
      image_url: null,
      options: isEssay ? [] : ['', '', '', ''],
      correctAnswer: 0,
      rubric: '',
      points: isEssay ? 20 : 10
    };
    setQuestions((prev) => [...prev, newQ]);
  };

  const handleTypeChange = (qIndex, newType) => {
    const updated = [...questions];
    const isEssay = newType === 'essay';
    updated[qIndex] = {
      ...updated[qIndex],
      type: newType,
      options: isEssay ? [] : (updated[qIndex].options?.length ? updated[qIndex].options : ['', '', '', '']),
      points: updated[qIndex].points || (isEssay ? 20 : 10)
    };
    setQuestions(updated);
  };

  const handleUpdateQuestion = (index, field, value) => {
    const updated = [...questions];
    updated[index][field] = value;
    setQuestions(updated);
  };

  const handleQuestionPaste = async (qIndex, e) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        const file = items[i].getAsFile();
        if (file) {
          e.preventDefault();
          e.stopPropagation();
          try {
            const formData = new FormData();
            formData.append('file', file);
            const res = await httpClient.post('/teacher/exams/upload-image', formData, {
              headers: { 'Content-Type': 'multipart/form-data' }
            });
            const uploadedUrl = res?.url || res?.data?.url;
            if (uploadedUrl) {
              handleUpdateQuestion(qIndex, 'image_url', uploadedUrl);
            }
          } catch (err) {
            console.error('Failed to paste image on question:', err);
          }
          break;
        }
      }
    }
  };

  const handleUpdateOption = (qIndex, optIndex, value) => {
    const updated = [...questions];
    if (!Array.isArray(updated[qIndex].options)) {
      updated[qIndex].options = ['', '', '', ''];
    }
    updated[qIndex].options[optIndex] = value;
    setQuestions(updated);
  };

  const handleDeleteQuestion = (qIndex) => {
    const updated = questions.filter((_, idx) => idx !== qIndex);
    setQuestions(updated);
  };

  const normalizeImportedQuestion = (q, idx, baseNumber) => {
    const isEssay = q.type === 'essay' || q.type === 'ESSAY';
    let rawOptions = [];
    if (!isEssay && Array.isArray(q.options)) {
      rawOptions = q.options.map((opt) =>
        typeof opt === 'object' && opt !== null ? (opt.text ?? '') : String(opt ?? '')
      );
    }
    while (!isEssay && rawOptions.length < 4) {
      rawOptions.push('');
    }

    let correctAnswerIdx = 0;
    const rawKey = q.correct_answer ?? q.correctAnswer;
    if (typeof rawKey === 'number') {
      correctAnswerIdx = rawKey;
    } else if (typeof rawKey === 'string') {
      const k = rawKey.trim().toUpperCase();
      if (k === 'A' || k === '1') correctAnswerIdx = 0;
      else if (k === 'B' || k === '2') correctAnswerIdx = 1;
      else if (k === 'C' || k === '3') correctAnswerIdx = 2;
      else if (k === 'D' || k === '4') correctAnswerIdx = 3;
      else if (k === 'E' || k === '5') correctAnswerIdx = 4;
    }

    return {
      id: q.id || `imp_${Date.now()}_${idx}`,
      number: baseNumber,
      type: isEssay ? 'essay' : 'multiple_choice',
      text: q.text || '',
      image_url: q.image_url || q.imageUrl || null,
      options: isEssay ? [] : rawOptions,
      correctAnswer: correctAnswerIdx,
      rubric: q.rubric || '',
      points: q.weight || q.points || (isEssay ? 20 : 10)
    };
  };

  const handleImportBankQuestions = (imported) => {
    const formatted = imported.map((q, idx) =>
      normalizeImportedQuestion(q, idx, questions.length + idx + 1)
    );
    setQuestions((prev) => [...prev, ...formatted]);
  };

  const handleImportCSVQuestions = (imported, shouldReplace = false) => {
    const formatted = imported.map((q, idx) =>
      normalizeImportedQuestion(q, idx, shouldReplace ? idx + 1 : questions.length + idx + 1)
    );

    if (shouldReplace) {
      setQuestions(formatted);
    } else {
      setQuestions((prev) => [...prev, ...formatted]);
    }
  };

  // Metrics summary
  const mcCount = useMemo(() => questions.filter((q) => q.type === 'multiple_choice').length, [questions]);
  const essayCount = useMemo(() => questions.filter((q) => q.type === 'essay').length, [questions]);
  const totalPoints = useMemo(() => questions.reduce((sum, q) => sum + (Number(q.points) || 0), 0), [questions]);

  // Submit Handler
  const handleSave = (shouldPublish = false) => {
    const newErrors = {};
    if (!title.trim()) newErrors.title = 'Judul ujian wajib diisi.';
    if (!date) newErrors.date = 'Tanggal pelaksanaan wajib diisi.';
    if (!startTime) newErrors.startTime = 'Jam mulai wajib diisi.';
    if (!endTime) newErrors.endTime = 'Jam selesai wajib diisi.';

    if (startTime && endTime) {
      const [sh, sm] = startTime.split(':').map(Number);
      const [eh, em] = endTime.split(':').map(Number);
      if ((eh * 60 + em) <= (sh * 60 + sm)) {
        newErrors.endTime = 'Waktu selesai harus lebih besar dari waktu mulai.';
      }
    }

    if (shouldPublish && questions.length === 0) {
      newErrors.questions = 'Ujian harus memiliki minimal 1 butir soal sebelum diterbitkan.';
      setActiveTab(1);
    }

    const emptyTextQuestions = questions.filter((q) => !q.text || !q.text.trim());
    if (emptyTextQuestions.length > 0) {
      newErrors.questions = `Terdapat ${emptyTextQuestions.length} butir soal dengan teks pertanyaan yang masih kosong.`;
      setActiveTab(1);
    }

    const invalidMC = questions.filter(
      (q) => q.type === 'multiple_choice' && (!q.options || q.options.some((opt) => !opt || !String(opt).trim()))
    );
    if (!newErrors.questions && invalidMC.length > 0) {
      newErrors.questions = `Terdapat ${invalidMC.length} butir soal pilihan ganda dengan opsi pilihan (A-D) yang belum lengkap.`;
      setActiveTab(1);
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      if (newErrors.title || newErrors.date || newErrors.startTime || newErrors.endTime) {
        setActiveTab(0);
      }
      return;
    }

    const payload = {
      id: examToEdit?.id,
      title: title.trim(),
      description: instructions.trim(),
      date,
      start_time: startTime.length === 5 ? `${startTime}:00` : startTime,
      end_time: endTime.length === 5 ? `${endTime}:00` : endTime,
      duration_minutes: Number(durationMinutes) || 60,
      kkm: Number(kkm) || 75,
      status: shouldPublish ? 'PUBLISHED' : 'DRAFT',
      is_published: shouldPublish,
      questions: questions.map((q, idx) => {
        const isEssay = q.type === 'essay';
        return {
          type: isEssay ? 'essay' : 'multiple_choice',
          text: q.text.trim(),
          image_url: q.image_url || null,
          options: isEssay
            ? (q.rubric?.trim() ? [{ rubric: q.rubric.trim() }] : [])
            : (q.options || []).map((opt, oIdx) => ({
                id: String.fromCharCode(97 + oIdx),
                text: typeof opt === 'string' ? opt.trim() : (opt?.text || '')
              })),
          correct_answer: isEssay
            ? (q.rubric?.trim() ? q.rubric.trim().slice(0, 50) : null)
            : String.fromCharCode(97 + (q.correctAnswer || 0)),
          weight: Number(q.points) || Math.round(100 / (questions.length || 1)),
          order: idx + 1
        };
      })
    };

    onSave(payload, Boolean(examToEdit), shouldPublish);
  };

  return (
    <Box sx={{ pb: 6 }}>
      {/* 1. Detail Breadcrumb Navigation */}
      <DetailBreadcrumb
        backText="Daftar Ujian"
        parentTitle="Ujian"
        parentPath="/exams"
        title={examToEdit ? `Ubah Ujian: ${title || examToEdit.title}` : 'Buat Ujian / Penilaian Baru'}
        onBack={onBack}
      />

      {/* 2. Top Header & Action CTAs Card (Sleek & Proportionate) */}
      <Card
        elevation={0}
        sx={{
          p: { xs: 2, sm: 2.5 },
          mb: 2.5,
          bgcolor: 'background.paper',
          borderRadius: `${borderRadius}px`,
          border: `1px solid ${theme.palette.grey[200]}`
        }}
      >
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          spacing={2}
        >
          <Box>
            <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" sx={{ mb: 0.5 }}>
              <Typography variant="h4" sx={{ fontWeight: 700, color: 'grey.900' }}>
                {examToEdit ? 'Ubah Pengaturan & Butir Soal Ujian' : 'Penyusunan Ujian & Evaluasi Baru'}
              </Typography>
              <Chip
                label={examToEdit?.status === 'published' ? 'PUBLISHED' : 'DRAFT'}
                size="small"
                sx={{
                  fontWeight: 700,
                  fontSize: '0.7rem',
                  bgcolor: examToEdit?.status === 'published' ? 'success.light' : 'grey.100',
                  color: examToEdit?.status === 'published' ? 'success.dark' : 'grey.700'
                }}
              />
              {examToEdit?.token && examToEdit.token !== '-' && (
                <Chip
                  icon={<IconKey size="14px" />}
                  label={`Token: ${examToEdit.token}`}
                  size="small"
                  onClick={() => {
                    navigator.clipboard.writeText(examToEdit.token);
                  }}
                  sx={{
                    fontWeight: 700,
                    letterSpacing: '0.05em',
                    fontFamily: 'monospace',
                    fontSize: '0.75rem',
                    bgcolor: 'primary.light',
                    color: 'primary.main',
                    border: '1px solid',
                    borderColor: 'primary.main',
                    cursor: 'pointer'
                  }}
                />
              )}
            </Stack>
            <Typography variant="body2" sx={{ color: 'grey.600' }}>
              Kelas: <strong>{classInfo?.name || 'Kelas Terpilih'}</strong> ({classInfo?.subject || 'Mata Pelajaran'})
            </Typography>
          </Box>

          <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap">
            <Button
              variant="outlined"
              color="inherit"
              size="small"
              onClick={onBack}
              disabled={isSaving}
              sx={{ fontWeight: 600, borderRadius: '8px', px: 2 }}
            >
              Batal
            </Button>
            <Button
              variant="outlined"
              color="primary"
              size="small"
              startIcon={<IconDeviceFloppy size="16px" />}
              onClick={() => handleSave(false)}
              disabled={isSaving}
              sx={{ fontWeight: 600, borderRadius: '8px', px: 2 }}
            >
              {isSaving ? <CircularProgress size={16} /> : 'Simpan Draf'}
            </Button>
            <AnimateButton>
              <Button
                variant="contained"
                color="primary"
                size="small"
                startIcon={<IconSend size="16px" />}
                onClick={() => handleSave(true)}
                disabled={isSaving}
                sx={{ fontWeight: 600, borderRadius: '8px', px: 2.5 }}
              >
                {isSaving ? (
                  <CircularProgress size={16} color="inherit" />
                ) : examToEdit ? (
                  'Simpan Perubahan'
                ) : (
                  'Terbitkan Sekarang'
                )}
              </Button>
            </AnimateButton>
          </Stack>
        </Stack>

        {/* 3. Real-Time Metric Strip Bar (Compact & Minimalist) */}
        <Box
          sx={{
            mt: 2,
            pt: 2,
            borderTop: `1px solid ${theme.palette.grey[100]}`,
            display: 'grid',
            gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', md: 'repeat(5, 1fr)' },
            gap: 1.5
          }}
        >
          <Box sx={{ p: 1.25, bgcolor: 'grey.50', borderRadius: '8px', border: `1px solid ${theme.palette.grey[200]}` }}>
            <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 600, display: 'block' }}>
              Total Soal
            </Typography>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'primary.main', mt: 0.25 }}>
              {questions.length} Butir
            </Typography>
          </Box>

          <Box sx={{ p: 1.25, bgcolor: 'grey.50', borderRadius: '8px', border: `1px solid ${theme.palette.grey[200]}` }}>
            <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 600, display: 'block' }}>
              Pilihan Ganda
            </Typography>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'primary.dark', mt: 0.25 }}>
              {mcCount} Soal
            </Typography>
          </Box>

          <Box sx={{ p: 1.25, bgcolor: 'grey.50', borderRadius: '8px', border: `1px solid ${theme.palette.grey[200]}` }}>
            <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 600, display: 'block' }}>
              Esai / Uraian
            </Typography>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'secondary.main', mt: 0.25 }}>
              {essayCount} Soal
            </Typography>
          </Box>

          <Box sx={{ p: 1.25, bgcolor: 'grey.50', borderRadius: '8px', border: `1px solid ${theme.palette.grey[200]}` }}>
            <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 600, display: 'block' }}>
              Akumulasi Bobot
            </Typography>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: totalPoints === 100 ? 'success.main' : 'warning.main', mt: 0.25 }}>
              {totalPoints} / 100
            </Typography>
          </Box>

          <Box sx={{ p: 1.25, bgcolor: 'grey.50', borderRadius: '8px', border: `1px solid ${theme.palette.grey[200]}` }}>
            <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 600, display: 'block' }}>
              Durasi Ujian
            </Typography>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'grey.800', mt: 0.25 }}>
              {durationMinutes} Menit
            </Typography>
          </Box>
        </Box>
      </Card>

      {/* 4. Section Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2.5 }}>
        <Tabs
          value={activeTab}
          onChange={(e, val) => setActiveTab(val)}
          indicatorColor="primary"
          textColor="primary"
          sx={{
            minHeight: 42,
            '& .MuiTab-root': {
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '0.875rem',
              minHeight: 42,
              px: 2.5,
              cursor: 'pointer',
              '&.Mui-selected': { fontWeight: 700 }
            }
          }}
        >
          <Tab label="1. Informasi & Jadwal Ujian" icon={<IconSettings size="17px" />} iconPosition="start" />
          <Tab label={`2. Butir Soal & Kunci (${questions.length} Soal)`} icon={<IconListDetails size="17px" />} iconPosition="start" />
        </Tabs>
      </Box>

      {/* 5. TAB 0: INFORMASI & JADWAL UJIAN (TRUE SIDE-BY-SIDE KIRI & KANAN GRID) */}
      {activeTab === 0 && (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' },
            gap: 2.5,
            alignItems: 'stretch',
            width: '100%'
          }}
        >
          {/* Kolom Kiri: Informasi Ujian */}
          <Card
            elevation={0}
            sx={{
              p: 2.5,
              borderRadius: `${borderRadius}px`,
              border: `1px solid ${theme.palette.grey[200]}`,
              bgcolor: 'background.paper',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'grey.900', mb: 0.25 }}>
              Informasi & Kriteria Penilaian
            </Typography>
            <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', mb: 2.5 }}>
              Tentukan judul penilaian, standar nilai tuntas, dan petunjuk pengerjaan bagi siswa.
            </Typography>

            <Stack spacing={2} sx={{ flex: 1 }}>
              <TextField
                label="Judul Ujian / Penilaian"
                placeholder="Contoh: Penilaian Harian 2 - Sistem Organisasi Kehidupan"
                required
                fullWidth
                size="small"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (errors.title) setErrors({ ...errors, title: '' });
                }}
                error={Boolean(errors.title)}
                helperText={errors.title}
              />

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField
                  label="Mata Pelajaran"
                  fullWidth
                  size="small"
                  disabled
                  value={classInfo?.subject || 'Mata Pelajaran'}
                />

                <TextField
                  label="Standar KKM"
                  type="number"
                  fullWidth
                  size="small"
                  value={kkm}
                  onChange={(e) => setKkm(e.target.value)}
                  InputProps={{
                    endAdornment: <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 600 }}>Poin</Typography>
                  }}
                />
              </Stack>

              <TextField
                label="Petunjuk & Tata Tertib Pengerjaan Siswa"
                placeholder="Tuliskan petunjuk pengerjaan kepada siswa..."
                multiline
                rows={4}
                fullWidth
                size="small"
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
              />
            </Stack>
          </Card>

          {/* Kolom Kanan: Jadwal & Waktu Pelaksanaan */}
          <Card
            elevation={0}
            sx={{
              p: 2.5,
              borderRadius: `${borderRadius}px`,
              border: `1px solid ${theme.palette.grey[200]}`,
              bgcolor: 'background.paper',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'grey.900', mb: 0.25 }}>
              Jadwal & Waktu Pelaksanaan
            </Typography>
            <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', mb: 2.5 }}>
              Atur tanggal dan jendela waktu akses ujian di aplikasi siswa.
            </Typography>

            <Stack spacing={2} sx={{ flex: 1 }}>
              <TextField
                label="Tanggal Pelaksanaan Ujian"
                type="date"
                required
                fullWidth
                size="small"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  if (errors.date) setErrors({ ...errors, date: '' });
                }}
                InputLabelProps={{ shrink: true }}
                error={Boolean(errors.date)}
                helperText={errors.date}
              />

              <Stack direction="row" spacing={2}>
                <TextField
                  label="Jam Mulai"
                  type="time"
                  required
                  fullWidth
                  size="small"
                  value={startTime}
                  onChange={(e) => handleStartTimeChange(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  error={Boolean(errors.startTime)}
                  helperText={errors.startTime}
                />

                <TextField
                  label="Jam Selesai"
                  type="time"
                  required
                  fullWidth
                  size="small"
                  value={endTime}
                  onChange={(e) => handleEndTimeChange(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  error={Boolean(errors.endTime)}
                  helperText={errors.endTime}
                />
              </Stack>

              <TextField
                label="Durasi Waktu Pengerjaan"
                type="number"
                fullWidth
                size="small"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
                InputProps={{
                  endAdornment: <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 600 }}>Menit</Typography>
                }}
              />

              {/* Ringkasan Waktu Sederhana */}
              <Box
                sx={{
                  p: 1.5,
                  bgcolor: 'primary.light',
                  borderRadius: '8px',
                  border: `1px solid ${theme.palette.primary.main}`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.25
                }}
              >
                <IconCalendar size="18px" color={theme.palette.primary.main} />
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.dark' }}>
                    {date ? formatIndonesianDate(date) : '-'} • {startTime} - {endTime} WITA
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'grey.700' }}>
                    Durasi countdown siswa: {durationMinutes} Menit
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ pt: 1, mt: 'auto', textAlign: 'right' }}>
                <Button
                  variant="contained"
                  color="primary"
                  size="small"
                  onClick={() => setActiveTab(1)}
                  sx={{ fontWeight: 600, borderRadius: '8px', px: 2.5 }}
                >
                  Lanjut ke Butir Soal →
                </Button>
              </Box>
            </Stack>
          </Card>
        </Box>
      )}

      {/* 6. TAB 1: PENYUSUNAN BUTIR SOAL & KUNCI (FULL-WIDTH LEGA & RAPI) */}
      {activeTab === 1 && (
        <Box>
          {errors.questions && (
            <Alert severity="error" sx={{ mb: 2, fontWeight: 600, borderRadius: '8px' }}>
              {errors.questions}
            </Alert>
          )}

          {/* Workbench Action Toolbar */}
          <Card
            elevation={0}
            sx={{
              p: 2,
              mb: 2.5,
              borderRadius: `${borderRadius}px`,
              border: `1px solid ${theme.palette.grey[200]}`,
              bgcolor: 'background.paper',
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              justifyContent: 'space-between',
              alignItems: { xs: 'flex-start', md: 'center' },
              gap: 1.5
            }}
          >
            <Box>
              <Stack direction="row" spacing={1} alignItems="center">
                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'grey.900' }}>
                  Daftar Butir Pertanyaan ({questions.length} Soal)
                </Typography>
                <Chip
                  label={`${mcCount} PG • ${essayCount} Esai`}
                  size="small"
                  sx={{ fontWeight: 700, fontSize: '0.72rem', height: 20, bgcolor: 'primary.light', color: 'primary.main' }}
                />
              </Stack>
              <Typography variant="caption" sx={{ color: 'grey.500' }}>
                Mendukung Pilihan Ganda (A-D) dan Esai / Uraian bertingkat dengan kunci/rubrik acuan.
              </Typography>
            </Box>

            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Button
                variant="outlined"
                color="secondary"
                size="small"
                startIcon={<IconFileUpload size="16px" />}
                onClick={() => setIsImportModalOpen(true)}
                sx={{ fontWeight: 600, borderRadius: '8px' }}
              >
                Import CSV
              </Button>
              <Button
                variant="outlined"
                color="primary"
                size="small"
                startIcon={<IconCopy size="16px" />}
                onClick={() => setIsCopyModalOpen(true)}
                sx={{ fontWeight: 600, borderRadius: '8px' }}
              >
                Bank Soal
              </Button>
              <Button
                variant="contained"
                color="primary"
                size="small"
                startIcon={<IconPlus size="16px" />}
                onClick={() => handleAddQuestion('multiple_choice')}
                sx={{ fontWeight: 600, borderRadius: '8px' }}
              >
                + Pilihan Ganda
              </Button>
              <Button
                variant="contained"
                color="secondary"
                size="small"
                startIcon={<IconWriting size="16px" />}
                onClick={() => handleAddQuestion('essay')}
                sx={{ fontWeight: 600, borderRadius: '8px' }}
              >
                + Soal Esai
              </Button>
            </Stack>
          </Card>

          {/* Question Cards List */}
          <Stack spacing={2.5}>
            {questions.length > 0 ? (
              questions.map((q, qIndex) => {
                const isEssay = q.type === 'essay';
                return (
                  <Card
                    key={q.id || qIndex}
                    elevation={0}
                    sx={{
                      p: 2.5,
                      borderRadius: `${borderRadius}px`,
                      border: `1px solid ${isEssay ? theme.palette.secondary.light : theme.palette.grey[200]}`,
                      bgcolor: 'background.paper',
                      transition: 'all 0.18s ease-in-out',
                      '&:hover': {
                        borderColor: isEssay ? theme.palette.secondary.main : theme.palette.primary.main
                      }
                    }}
                  >
                    {/* Header: Soal #, Type Switcher, Bobot, Delete */}
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                      sx={{ mb: 2 }}
                    >
                      <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap">
                        <Chip
                          label={`Soal #${qIndex + 1}`}
                          size="small"
                          sx={{
                            bgcolor: isEssay ? 'secondary.light' : 'primary.light',
                            color: isEssay ? 'secondary.main' : 'primary.main',
                            fontWeight: 700,
                            fontSize: '0.75rem'
                          }}
                        />

                        {/* Question Type Switcher */}
                        <FormControl size="small" sx={{ minWidth: 150 }}>
                          <Select
                            value={q.type || 'multiple_choice'}
                            onChange={(e) => handleTypeChange(qIndex, e.target.value)}
                            sx={{
                              height: 32,
                              fontSize: '0.8rem',
                              fontWeight: 600,
                              borderRadius: '6px'
                            }}
                          >
                            <MenuItem value="multiple_choice" sx={{ fontSize: '0.8rem', fontWeight: 600 }}>
                              Pilihan Ganda
                            </MenuItem>
                            <MenuItem value="essay" sx={{ fontSize: '0.8rem', fontWeight: 600 }}>
                              Esai / Uraian
                            </MenuItem>
                          </Select>
                        </FormControl>

                        <TextField
                          label="Bobot Nilai"
                          type="number"
                          size="small"
                          value={q.points || (isEssay ? 20 : 10)}
                          onChange={(e) => handleUpdateQuestion(qIndex, 'points', Number(e.target.value))}
                          sx={{
                            width: 105,
                            '& .MuiInputBase-input': { fontSize: '0.85rem' }
                          }}
                        />
                      </Stack>

                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleDeleteQuestion(qIndex)}
                        title="Hapus Soal"
                        sx={{
                          bgcolor: 'error.light',
                          '&:hover': { bgcolor: 'error.main', color: 'white' }
                        }}
                      >
                        <IconTrash size="18px" />
                      </IconButton>
                    </Stack>

                    {/* Question Text */}
                    <TextField
                      placeholder={
                        isEssay
                          ? 'Tuliskan isi pertanyaan butir soal esai / uraian di sini...'
                          : 'Tuliskan isi pertanyaan butir soal pilihan ganda di sini...'
                      }
                      multiline
                      rows={2}
                      fullWidth
                      size="small"
                      value={q.text || ''}
                      onChange={(e) => handleUpdateQuestion(qIndex, 'text', e.target.value)}
                      onPaste={(e) => handleQuestionPaste(qIndex, e)}
                      sx={{ mb: 1 }}
                    />

                    {/* Supporting Image Upload (Clipboard Paste, Drag & Drop, File Picker) */}
                    <QuestionImageUpload
                      imageUrl={q.image_url || null}
                      onImageChange={(newUrl) => handleUpdateQuestion(qIndex, 'image_url', newUrl)}
                    />

                    {/* CONDITIONAL BODY: MULTIPLE CHOICE VS ESSAY */}
                    {!isEssay ? (
                      <Box>
                        <Typography variant="caption" sx={{ fontWeight: 700, color: 'grey.700', display: 'block', mb: 1 }}>
                          Pilihan Jawaban (Klik bulatan radio untuk menentukan kunci jawaban yang benar):
                        </Typography>

                        <RadioGroup
                          value={q.correctAnswer ?? 0}
                          onChange={(e) => handleUpdateQuestion(qIndex, 'correctAnswer', Number(e.target.value))}
                        >
                          <Stack spacing={1}>
                            {['A', 'B', 'C', 'D'].map((letter, optIdx) => {
                              const isSelectedKey = (q.correctAnswer ?? 0) === optIdx;
                              return (
                                <Paper
                                  key={letter}
                                  variant="outlined"
                                  sx={{
                                    p: 1,
                                    borderRadius: '6px',
                                    border: isSelectedKey
                                      ? `1px solid ${theme.palette.primary.main}`
                                      : `1px solid ${theme.palette.grey[200]}`,
                                    bgcolor: isSelectedKey ? 'primary.light' : 'background.paper',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 1
                                  }}
                                >
                                  <FormControlLabel
                                    value={optIdx}
                                    control={<Radio size="small" color="primary" />}
                                    label={
                                      <Typography variant="subtitle2" sx={{ fontWeight: 700, minWidth: 20, color: isSelectedKey ? 'primary.dark' : 'grey.800' }}>
                                        {letter}.
                                      </Typography>
                                    }
                                    sx={{ mr: 0 }}
                                  />
                                  <TextField
                                    placeholder={`Pilihan jawaban ${letter}...`}
                                    size="small"
                                    fullWidth
                                    value={q.options?.[optIdx] || ''}
                                    onChange={(e) => handleUpdateOption(qIndex, optIdx, e.target.value)}
                                  />
                                </Paper>
                              );
                            })}
                          </Stack>
                        </RadioGroup>
                      </Box>
                    ) : (
                      <Box sx={{ mt: 0.5 }}>
                        <Box
                          sx={{
                            p: 1.5,
                            mb: 1.5,
                            bgcolor: 'secondary.light',
                            border: `1px dashed ${theme.palette.secondary.main}`,
                            borderRadius: '8px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1.5
                          }}
                        >
                          <IconWriting size="20px" color={theme.palette.secondary.dark} />
                          <Typography variant="caption" sx={{ color: 'secondary.dark', fontWeight: 600 }}>
                            <strong>Soal Esai:</strong> Siswa menjawab dalam lembar teks terbuka (uraian). Tidak memerlukan opsi A-D.
                          </Typography>
                        </Box>

                        <TextField
                          label="Kunci Jawaban Acuan / Rubrik Penilaian Guru (Opsional)"
                          placeholder="Tuliskan poin penting atau kriteria penilaian untuk acuan guru saat memeriksa jawaban siswa..."
                          multiline
                          rows={2}
                          fullWidth
                          size="small"
                          value={q.rubric || ''}
                          onChange={(e) => handleUpdateQuestion(qIndex, 'rubric', e.target.value)}
                        />
                      </Box>
                    )}
                  </Card>
                );
              })
            ) : (
              <Box
                sx={{
                  py: 6,
                  px: 3,
                  textAlign: 'center',
                  bgcolor: 'grey.50',
                  borderRadius: `${borderRadius}px`,
                  border: `1px dashed ${theme.palette.grey[300]}`
                }}
              >
                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'grey.800', mb: 0.5 }}>
                  Belum ada butir pertanyaan pada ujian ini
                </Typography>
                <Typography variant="body2" sx={{ color: 'grey.500', mb: 2.5 }}>
                  Tambahkan butir soal secara manual atau import bank soal menggunakan template CSV.
                </Typography>
                <Stack direction="row" spacing={1.5} justifyContent="center" flexWrap="wrap">
                  <Button
                    variant="contained"
                    color="primary"
                    size="small"
                    startIcon={<IconPlus size="16px" />}
                    onClick={() => handleAddQuestion('multiple_choice')}
                    sx={{ fontWeight: 600, borderRadius: '8px' }}
                  >
                    + Pilihan Ganda
                  </Button>
                  <Button
                    variant="contained"
                    color="secondary"
                    size="small"
                    startIcon={<IconWriting size="16px" />}
                    onClick={() => handleAddQuestion('essay')}
                    sx={{ fontWeight: 600, borderRadius: '8px' }}
                  >
                    + Soal Esai
                  </Button>
                  <Button
                    variant="outlined"
                    color="secondary"
                    size="small"
                    startIcon={<IconFileUpload size="16px" />}
                    onClick={() => setIsImportModalOpen(true)}
                    sx={{ fontWeight: 600, borderRadius: '8px' }}
                  >
                    Import CSV
                  </Button>
                </Stack>
              </Box>
            )}
          </Stack>
        </Box>
      )}

      {/* Modals */}
      <CopyExamQuestionModal
        open={isCopyModalOpen}
        onClose={() => setIsCopyModalOpen(false)}
        onImportQuestions={handleImportBankQuestions}
      />

      <ImportExamQuestionsModal
        open={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImport={handleImportCSVQuestions}
        existingQuestionsCount={questions.length}
      />
    </Box>
  );
}

ExamBuilderView.propTypes = {
  examToEdit: PropTypes.object,
  classInfo: PropTypes.object,
  onBack: PropTypes.func.isRequired,
  onSave: PropTypes.func.isRequired,
  isSaving: PropTypes.bool
};

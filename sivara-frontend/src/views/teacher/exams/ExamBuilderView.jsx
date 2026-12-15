// ==============================|| EXAM BUILDER VIEW (FOCUSED 2-COLUMN QUESTION WORKBENCH) ||============================== //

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
import LinearProgress from '@mui/material/LinearProgress';

// tabler icons
import {
  IconPlus,
  IconCopy,
  IconTrash,
  IconFileUpload,
  IconWriting,
  IconCalendar,
  IconClock,
  IconCheck,
  IconAdjustments,
  IconDeviceFloppy,
  IconSend,
  IconKey,
  IconUsers,
  IconEdit,
  IconSchool,
  IconAward
} from '@tabler/icons-react';

// project imports
import DetailBreadcrumb from 'ui-component/extended/DetailBreadcrumb';
import AnimateButton from 'ui-component/extended/AnimateButton';
import useConfig from 'hooks/useConfig';
import CopyExamQuestionModal from './CopyExamQuestionModal';
import ImportExamQuestionsModal from './ImportExamQuestionsModal';
import CreateExamWizardModal from './CreateExamWizardModal';
import QuestionImageUpload from './QuestionImageUpload';
import httpClient from 'api/httpClient';
import { formatIndonesianDate } from './examAdapter';

export default function ExamBuilderView({
  examToEdit,
  initialWizardData,
  classInfo,
  availableClasses = [],
  onBack,
  onSave,
  isSaving = false
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  // Wizard Modal state for "Ubah Informasi & Jadwal"
  const [isWizardModalOpen, setIsWizardModalOpen] = useState(false);
  const [presetType, setPresetType] = useState('uh');

  // Form Fields
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('09:30');
  const [durationMinutes, setDurationMinutes] = useState(90);
  const [kkm, setKkm] = useState(75);
  const [instructions, setInstructions] = useState('');
  const [questions, setQuestions] = useState([]);

  // Multi-rombel target course ids & objects
  const [targetCourseIds, setTargetCourseIds] = useState([]);
  const [targetCourses, setTargetCourses] = useState([]);
  const [shareToken, setShareToken] = useState(true);

  // Modals state
  const [isCopyModalOpen, setIsCopyModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  // Validation
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (examToEdit) {
      setTitle(examToEdit.title || '');
      setPresetType(examToEdit.raw?.type || examToEdit.presetType || 'uh');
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
      setTargetCourseIds(examToEdit.courseId ? [examToEdit.courseId] : classInfo?.id ? [classInfo.id] : []);
      setTargetCourses(classInfo ? [classInfo] : []);

      const loadedQuestions = (examToEdit.questions || []).map((q, idx) => {
        const isEssay = q.type === 'essay' || q.type === 'ESSAY';
        let rawOptions = [];
        if (!isEssay && Array.isArray(q.options)) {
          rawOptions = q.options.map((opt) => (typeof opt === 'object' && opt !== null ? (opt.text ?? '') : String(opt ?? '')));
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
    } else if (initialWizardData) {
      setTitle(initialWizardData.title || '');
      setPresetType(initialWizardData.presetType || 'uh');
      setDate(initialWizardData.date || new Date().toISOString().split('T')[0]);
      setStartTime(initialWizardData.startTime ? initialWizardData.startTime.slice(0, 5) : '08:00');
      setEndTime(initialWizardData.endTime ? initialWizardData.endTime.slice(0, 5) : '09:30');
      setDurationMinutes(initialWizardData.durationMinutes || 90);
      setKkm(initialWizardData.kkm || 75);
      setInstructions(initialWizardData.instructions || '');
      setTargetCourseIds(initialWizardData.targetCourseIds || (classInfo?.id ? [classInfo.id] : []));
      setTargetCourses(initialWizardData.targetCourses || (classInfo ? [classInfo] : []));
      setShareToken(initialWizardData.shareToken !== undefined ? initialWizardData.shareToken : true);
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
    } else {
      setTitle('');
      setPresetType('uh');
      setDate(new Date().toISOString().split('T')[0]);
      setStartTime('08:00');
      setEndTime('09:30');
      setDurationMinutes(90);
      setKkm(75);
      setInstructions('Pilihlah salah satu jawaban yang paling tepat. Kerjakan secara mandiri dan jujur.');
      setTargetCourseIds(classInfo?.id ? [classInfo.id] : []);
      setTargetCourses(classInfo ? [classInfo] : []);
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
  }, [examToEdit, initialWizardData, classInfo]);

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
      options: isEssay ? [] : updated[qIndex].options?.length ? updated[qIndex].options : ['', '', '', ''],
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
    // Renumber
    const renumbered = updated.map((q, idx) => ({ ...q, number: idx + 1 }));
    setQuestions(renumbered);
  };

  const handleDuplicateQuestion = (qIndex) => {
    const targetQ = questions[qIndex];
    if (!targetQ) return;
    const duplicated = {
      ...targetQ,
      id: 'q_' + Date.now() + Math.random(),
      number: questions.length + 1,
      options: [...(targetQ.options || ['', '', '', ''])]
    };
    const updated = [...questions.slice(0, qIndex + 1), duplicated, ...questions.slice(qIndex + 1)];
    const renumbered = updated.map((q, idx) => ({ ...q, number: idx + 1 }));
    setQuestions(renumbered);
  };

  const handleScrollToQuestion = (qNum) => {
    const el = document.getElementById(`question-card-${qNum}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.style.transition = 'all 0.3s ease';
      el.style.boxShadow = '0 0 0 3px rgba(103, 58, 183, 0.4)';
      setTimeout(() => {
        el.style.boxShadow = '';
      }, 1400);
    }
  };

  const handleUpdateWizardMeta = (updatedMeta) => {
    setTitle(updatedMeta.title);
    setPresetType(updatedMeta.presetType || presetType);
    setDate(updatedMeta.date);
    setStartTime(updatedMeta.startTime ? updatedMeta.startTime.slice(0, 5) : '08:00');
    setEndTime(updatedMeta.endTime ? updatedMeta.endTime.slice(0, 5) : '09:30');
    setDurationMinutes(updatedMeta.durationMinutes || 90);
    setKkm(updatedMeta.kkm || 75);
    setInstructions(updatedMeta.instructions || '');
    setTargetCourseIds(updatedMeta.targetCourseIds || []);
    setTargetCourses(updatedMeta.targetCourses || []);
    if (updatedMeta.shareToken !== undefined) {
      setShareToken(updatedMeta.shareToken);
    }
    setIsWizardModalOpen(false);
  };

  const normalizeImportedQuestion = (q, idx, baseNumber) => {
    const isEssay = q.type === 'essay' || q.type === 'ESSAY';
    let rawOptions = [];
    if (!isEssay && Array.isArray(q.options)) {
      rawOptions = q.options.map((opt) => (typeof opt === 'object' && opt !== null ? (opt.text ?? '') : String(opt ?? '')));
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

  // Smart Replace for Bank Soal: replace default blank question or if shouldReplace is true
  const handleImportBankQuestions = (imported, shouldReplace = false) => {
    const isOnlyBlankQuestion =
      questions.length === 1 &&
      (!questions[0].text || !questions[0].text.trim()) &&
      (!questions[0].options || questions[0].options.every((opt) => !opt || !opt.trim()));

    const doReplace = shouldReplace || isOnlyBlankQuestion;

    const formatted = imported.map((q, idx) => normalizeImportedQuestion(q, idx, doReplace ? idx + 1 : questions.length + idx + 1));

    if (doReplace) {
      setQuestions(formatted);
    } else {
      setQuestions((prev) => [...prev, ...formatted]);
    }
  };

  const handleImportCSVQuestions = (imported, shouldReplace = false) => {
    const isOnlyBlankQuestion =
      questions.length === 1 &&
      (!questions[0].text || !questions[0].text.trim()) &&
      (!questions[0].options || questions[0].options.every((opt) => !opt || !opt.trim()));

    const doReplace = shouldReplace || isOnlyBlankQuestion;

    const formatted = imported.map((q, idx) => normalizeImportedQuestion(q, idx, doReplace ? idx + 1 : questions.length + idx + 1));

    if (doReplace) {
      setQuestions(formatted);
    } else {
      setQuestions((prev) => [...prev, ...formatted]);
    }
  };

  // Smart points distribution: divide 100 evenly across all questions
  const handleAutoDistributePoints = () => {
    if (questions.length === 0) return;
    const basePoint = Math.floor(100 / questions.length);
    const remainder = 100 % questions.length;
    const updated = questions.map((q, idx) => ({
      ...q,
      points: basePoint + (idx < remainder ? 1 : 0)
    }));
    setQuestions(updated);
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
      if (eh * 60 + em <= sh * 60 + sm) {
        newErrors.endTime = 'Waktu selesai harus lebih besar dari waktu mulai.';
      }
    }

    if (shouldPublish && questions.length === 0) {
      newErrors.questions = 'Ujian harus memiliki minimal 1 butir soal sebelum diterbitkan.';
    }

    const emptyTextQuestions = questions.filter((q) => !q.text || !q.text.trim());
    if (emptyTextQuestions.length > 0) {
      newErrors.questions = `Terdapat ${emptyTextQuestions.length} butir soal dengan teks pertanyaan yang masih kosong.`;
    }

    const invalidMC = questions.filter(
      (q) => q.type === 'multiple_choice' && (!q.options || q.options.some((opt) => !opt || !String(opt).trim()))
    );
    if (!newErrors.questions && invalidMC.length > 0) {
      newErrors.questions = `Terdapat ${invalidMC.length} butir soal pilihan ganda dengan opsi pilihan (A-D) yang belum lengkap.`;
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      if (newErrors.title || newErrors.date || newErrors.startTime || newErrors.endTime) {
        setIsWizardModalOpen(true);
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
      share_token: targetCourseIds && targetCourseIds.length > 1 ? shareToken : false,
      target_course_ids: targetCourseIds && targetCourseIds.length > 0 ? targetCourseIds : [classInfo?.id],
      questions: questions.map((q, idx) => {
        const isEssay = q.type === 'essay';
        return {
          type: isEssay ? 'essay' : 'multiple_choice',
          text: q.text.trim(),
          image_url: q.image_url || null,
          options: isEssay
            ? q.rubric?.trim()
              ? [{ rubric: q.rubric.trim() }]
              : []
            : (q.options || []).map((opt, oIdx) => ({
                id: String.fromCharCode(97 + oIdx),
                text: typeof opt === 'string' ? opt.trim() : opt?.text || ''
              })),
          correct_answer: isEssay
            ? q.rubric?.trim()
              ? q.rubric.trim().slice(0, 50)
              : null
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
        title={examToEdit ? `Ubah Ujian: ${title || examToEdit.title}` : `Penyusunan: ${title || 'Ujian Baru'}`}
        onBack={onBack}
      />

      {/* 2. Top Header Action Bar (Clean, Unified Command Bar - Buttons Only) */}
      <Card
        elevation={0}
        sx={{
          p: { xs: 1.5, sm: 2 },
          mb: 3,
          bgcolor: 'background.paper',
          borderRadius: `${borderRadius}px`,
          border: `1px solid ${theme.palette.grey[200]}`,
          boxShadow: '0 2px 8px rgba(0,0,0,0.02)'
        }}
      >
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'stretch', md: 'center' }}
          spacing={1.5}
        >
          {/* Kelompok Tombol Kiri: Pembuatan & Import Soal */}
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
            <Chip
              label={`${questions.length} Butir Soal`}
              size="small"
              sx={{
                fontWeight: 700,
                fontSize: '0.78rem',
                bgcolor: 'primary.light',
                color: 'primary.dark',
                height: 34,
                px: 0.5
              }}
            />
            <Button
              variant="contained"
              color="primary"
              size="small"
              startIcon={<IconPlus size="16px" />}
              onClick={() => handleAddQuestion('multiple_choice')}
              sx={{ fontWeight: 600, borderRadius: '8px', px: 2, height: 34, textTransform: 'none' }}
            >
              + Pilihan Ganda
            </Button>
            <Button
              variant="contained"
              color="secondary"
              size="small"
              startIcon={<IconWriting size="16px" />}
              onClick={() => handleAddQuestion('essay')}
              sx={{ fontWeight: 600, borderRadius: '8px', px: 2, height: 34, textTransform: 'none' }}
            >
              + Soal Esai
            </Button>
            <Button
              variant="outlined"
              color="primary"
              size="small"
              startIcon={<IconCopy size="16px" />}
              onClick={() => setIsCopyModalOpen(true)}
              sx={{ fontWeight: 600, borderRadius: '8px', px: 1.75, height: 34, textTransform: 'none' }}
            >
              Bank Soal
            </Button>
            <Button
              variant="outlined"
              color="secondary"
              size="small"
              startIcon={<IconFileUpload size="16px" />}
              onClick={() => setIsImportModalOpen(true)}
              sx={{ fontWeight: 600, borderRadius: '8px', px: 1.75, height: 34, textTransform: 'none' }}
            >
              Import CSV
            </Button>
          </Stack>

          {/* Kelompok Tombol Kanan: Simpan Draf & Terbitkan */}
          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            flexWrap="wrap"
            useFlexGap
            justifyContent={{ xs: 'flex-start', md: 'flex-end' }}
          >
            <Button
              variant="outlined"
              color="inherit"
              size="small"
              onClick={onBack}
              disabled={isSaving}
              sx={{ fontWeight: 600, borderRadius: '8px', px: 2, height: 34, textTransform: 'none' }}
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
              sx={{ fontWeight: 600, borderRadius: '8px', px: 2, height: 34, textTransform: 'none' }}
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
                sx={{ fontWeight: 600, borderRadius: '8px', px: 2.75, height: 34, textTransform: 'none' }}
              >
                {isSaving ? <CircularProgress size={18} color="inherit" /> : examToEdit ? 'Simpan Perubahan' : 'Terbitkan Sekarang'}
              </Button>
            </AnimateButton>
          </Stack>
        </Stack>
      </Card>

      {/* 3. 2-COLUMN SENIOR WORKBENCH LAYOUT */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '1fr 340px' },
          gap: 3,
          alignItems: 'start'
        }}
      >
        {/* ==================== LEFT COLUMN: QUESTION AUTHORING WORKBENCH ==================== */}
        <Box sx={{ minWidth: 0 }}>
          {errors.questions && (
            <Alert severity="error" sx={{ mb: 2.5, fontWeight: 600, borderRadius: '8px' }}>
              {errors.questions}
            </Alert>
          )}

          {/* Question Cards List */}
          <Stack spacing={3}>
            {questions.length > 0 ? (
              questions.map((q, qIndex) => {
                const isEssay = q.type === 'essay';
                return (
                  <Card
                    id={`question-card-${q.number || qIndex + 1}`}
                    key={q.id || qIndex}
                    elevation={0}
                    sx={{
                      p: { xs: 2.5, sm: 3 },
                      borderRadius: `${borderRadius}px`,
                      border: `1px solid ${isEssay ? theme.palette.secondary.light : theme.palette.grey[200]}`,
                      bgcolor: 'background.paper',
                      transition: 'all 0.18s ease-in-out',
                      '&:hover': {
                        borderColor: isEssay ? theme.palette.secondary.main : theme.palette.primary.main,
                        boxShadow: '0 4px 16px rgba(0,0,0,0.04)'
                      }
                    }}
                  >
                    {/* Header: Soal #, Type Switcher, Bobot, Duplicate & Delete */}
                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                      <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap">
                        <Chip
                          label={`Nomor #${qIndex + 1}`}
                          size="small"
                          sx={{
                            bgcolor: isEssay ? 'secondary.light' : 'primary.light',
                            color: isEssay ? 'secondary.main' : 'primary.main',
                            fontWeight: 700,
                            fontSize: '0.8rem',
                            height: 28,
                            px: 1
                          }}
                        />

                        {/* Question Type Switcher */}
                        <FormControl size="small" sx={{ minWidth: 155 }}>
                          <Select
                            value={q.type || 'multiple_choice'}
                            onChange={(e) => handleTypeChange(qIndex, e.target.value)}
                            sx={{
                              height: 34,
                              fontSize: '0.825rem',
                              fontWeight: 600,
                              borderRadius: '8px'
                            }}
                          >
                            <MenuItem value="multiple_choice" sx={{ fontSize: '0.825rem', fontWeight: 600 }}>
                              Pilihan Ganda
                            </MenuItem>
                            <MenuItem value="essay" sx={{ fontSize: '0.825rem', fontWeight: 600 }}>
                              Esai / Uraian
                            </MenuItem>
                          </Select>
                        </FormControl>

                        <TextField
                          label="Bobot Poin"
                          type="number"
                          size="small"
                          value={q.points || (isEssay ? 20 : 10)}
                          onChange={(e) => handleUpdateQuestion(qIndex, 'points', Number(e.target.value))}
                          sx={{
                            width: 110,
                            '& .MuiInputBase-input': { fontSize: '0.85rem' },
                            '& .MuiOutlinedInput-root': { borderRadius: '8px' }
                          }}
                        />
                      </Stack>

                      <Stack direction="row" spacing={0.75} alignItems="center">
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => handleDuplicateQuestion(qIndex)}
                          title="Duplikasi Soal"
                          sx={{
                            bgcolor: 'grey.50',
                            border: `1px solid ${theme.palette.grey[200]}`,
                            '&:hover': { bgcolor: 'primary.light', color: 'primary.dark' }
                          }}
                        >
                          <IconCopy size="16px" />
                        </IconButton>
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
                          <IconTrash size="16px" />
                        </IconButton>
                      </Stack>
                    </Stack>

                    {/* Question Text */}
                    <TextField
                      placeholder={
                        isEssay
                          ? 'Tuliskan teks pertanyaan butir soal esai / uraian di sini...'
                          : 'Tuliskan teks pertanyaan butir soal pilihan ganda di sini...'
                      }
                      multiline
                      rows={3}
                      fullWidth
                      size="small"
                      value={q.text || ''}
                      onChange={(e) => handleUpdateQuestion(qIndex, 'text', e.target.value)}
                      onPaste={(e) => handleQuestionPaste(qIndex, e)}
                      sx={{
                        mb: 1.5,
                        '& .MuiOutlinedInput-root': { borderRadius: '8px' }
                      }}
                    />

                    {/* Supporting Image Upload */}
                    <QuestionImageUpload
                      imageUrl={q.image_url || null}
                      onImageChange={(newUrl) => handleUpdateQuestion(qIndex, 'image_url', newUrl)}
                    />

                    {/* CONDITIONAL BODY: MULTIPLE CHOICE VS ESSAY */}
                    {!isEssay ? (
                      <Box sx={{ mt: 1.5 }}>
                        <Typography variant="caption" sx={{ fontWeight: 700, color: 'grey.700', display: 'block', mb: 1.5 }}>
                          Pilihan Jawaban (Klik bulatan opsi untuk menetapkan kunci jawaban yang benar):
                        </Typography>

                        <RadioGroup
                          value={q.correctAnswer ?? 0}
                          onChange={(e) => handleUpdateQuestion(qIndex, 'correctAnswer', Number(e.target.value))}
                        >
                          <Stack spacing={1.25}>
                            {['A', 'B', 'C', 'D'].map((letter, optIdx) => {
                              const isSelectedKey = (q.correctAnswer ?? 0) === optIdx;
                              return (
                                <Paper
                                  key={letter}
                                  variant="outlined"
                                  sx={{
                                    p: 1.25,
                                    borderRadius: '8px',
                                    border: isSelectedKey
                                      ? `1.5px solid ${theme.palette.primary.main}`
                                      : `1px solid ${theme.palette.grey[200]}`,
                                    bgcolor: isSelectedKey ? 'rgba(103, 58, 183, 0.03)' : 'background.paper',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 1.5,
                                    transition: 'all 0.15s'
                                  }}
                                >
                                  <FormControlLabel
                                    value={optIdx}
                                    control={<Radio size="small" color="primary" />}
                                    label={
                                      <Typography
                                        variant="subtitle2"
                                        sx={{
                                          fontWeight: 700,
                                          minWidth: 24,
                                          color: isSelectedKey ? 'primary.dark' : 'grey.800'
                                        }}
                                      >
                                        {letter}.
                                      </Typography>
                                    }
                                    sx={{ mr: 0 }}
                                  />
                                  <TextField
                                    placeholder={`Pilihan teks jawaban ${letter}...`}
                                    size="small"
                                    fullWidth
                                    value={q.options?.[optIdx] || ''}
                                    onChange={(e) => handleUpdateOption(qIndex, optIdx, e.target.value)}
                                    sx={{
                                      '& .MuiOutlinedInput-root': {
                                        borderRadius: '6px'
                                      }
                                    }}
                                  />
                                  {isSelectedKey && (
                                    <Chip
                                      icon={<IconCheck size="12px" />}
                                      label="Kunci"
                                      size="small"
                                      color="primary"
                                      sx={{ fontWeight: 700, height: 22, fontSize: '0.7rem' }}
                                    />
                                  )}
                                </Paper>
                              );
                            })}
                          </Stack>
                        </RadioGroup>
                      </Box>
                    ) : (
                      <Box sx={{ mt: 1 }}>
                        <Box
                          sx={{
                            p: 1.75,
                            mb: 2,
                            bgcolor: 'secondary.light',
                            border: `1px dashed ${theme.palette.secondary.main}`,
                            borderRadius: '8px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1.5
                          }}
                        >
                          <IconWriting size="22px" color={theme.palette.secondary.dark} />
                          <Typography variant="caption" sx={{ color: 'secondary.dark', fontWeight: 600 }}>
                            <strong>Soal Esai Terbuka:</strong> Siswa menjawab langsung pada lembar uraian teks. Tidak memerlukan opsi
                            pilihan A-D.
                          </Typography>
                        </Box>

                        <TextField
                          label="Kunci Jawaban Acuan / Rubrik Penilaian Guru (Opsional)"
                          placeholder="Tuliskan poin penting atau kriteria penilaian untuk acuan guru saat memeriksa jawaban siswa..."
                          multiline
                          rows={2.5}
                          fullWidth
                          size="small"
                          value={q.rubric || ''}
                          onChange={(e) => handleUpdateQuestion(qIndex, 'rubric', e.target.value)}
                          sx={{
                            '& .MuiOutlinedInput-root': { borderRadius: '8px' }
                          }}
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
                  bgcolor: 'background.paper',
                  borderRadius: `${borderRadius}px`,
                  border: `1px dashed ${theme.palette.grey[300]}`
                }}
              >
                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'grey.800', mb: 0.5 }}>
                  Belum ada butir pertanyaan pada lembar ujian ini
                </Typography>
                <Typography variant="body2" sx={{ color: 'grey.500', mb: 2.5 }}>
                  Tambahkan butir soal secara manual atau salin paket bank soal menggunakan arsip ujian sebelumnya.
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
                    color="primary"
                    size="small"
                    startIcon={<IconCopy size="16px" />}
                    onClick={() => setIsCopyModalOpen(true)}
                    sx={{ fontWeight: 600, borderRadius: '8px' }}
                  >
                    Bank Soal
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

            {/* Bottom Add-Question Helper Bar (if questions exist) */}
            {questions.length > 0 && (
              <Box
                sx={{
                  p: 2,
                  bgcolor: 'grey.50',
                  borderRadius: `${borderRadius}px`,
                  border: `1px dashed ${theme.palette.grey[300]}`,
                  display: 'flex',
                  justifyContent: 'center',
                  gap: 1.5
                }}
              >
                <Button
                  variant="outlined"
                  color="primary"
                  size="small"
                  startIcon={<IconPlus size="16px" />}
                  onClick={() => handleAddQuestion('multiple_choice')}
                  sx={{ fontWeight: 600, borderRadius: '8px', textTransform: 'none' }}
                >
                  + Tambah Pilihan Ganda
                </Button>
                <Button
                  variant="outlined"
                  color="secondary"
                  size="small"
                  startIcon={<IconWriting size="16px" />}
                  onClick={() => handleAddQuestion('essay')}
                  sx={{ fontWeight: 600, borderRadius: '8px', textTransform: 'none' }}
                >
                  + Tambah Soal Esai
                </Button>
              </Box>
            )}
          </Stack>
        </Box>

        {/* ==================== RIGHT COLUMN: STICKY SUMMARY & QUESTION NAVIGATOR ==================== */}
        <Box
          sx={{
            position: { lg: 'sticky' },
            top: { lg: 24 },
            display: 'flex',
            flexDirection: 'column',
            gap: 2.5
          }}
        >
          {/* Card 1: Informasi & Jadwal Ujian */}
          <Card
            elevation={0}
            sx={{
              p: 2.5,
              borderRadius: `${borderRadius}px`,
              border: `1px solid ${theme.palette.grey[200]}`,
              bgcolor: 'background.paper',
              boxShadow: '0 2px 10px rgba(0,0,0,0.03)'
            }}
          >
            <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between" sx={{ mb: 1.25 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'grey.900' }}>
                Informasi & Jadwal
              </Typography>
              <Stack direction="row" spacing={0.75} alignItems="center">
                {examToEdit?.token && examToEdit.token !== '-' && (
                  <Chip
                    icon={<IconKey size="13px" />}
                    label={`Token: ${examToEdit.token}`}
                    size="small"
                    onClick={() => {
                      navigator.clipboard.writeText(examToEdit.token);
                    }}
                    sx={{
                      fontWeight: 700,
                      fontSize: '0.68rem',
                      height: 20,
                      bgcolor: 'primary.light',
                      color: 'primary.main',
                      cursor: 'pointer'
                    }}
                  />
                )}
                <Chip
                  label={examToEdit?.status === 'published' ? 'PUBLISHED' : 'DRAFT'}
                  size="small"
                  sx={{
                    fontWeight: 700,
                    fontSize: '0.68rem',
                    height: 20,
                    bgcolor: examToEdit?.status === 'published' ? 'success.light' : 'grey.100',
                    color: examToEdit?.status === 'published' ? 'success.dark' : 'grey.700'
                  }}
                />
              </Stack>
            </Stack>

            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.dark', mb: 1.75 }}>
              {title || (examToEdit ? examToEdit.title : 'Lembar Penyusunan Ujian')}
            </Typography>

            <Stack spacing={1.5} sx={{ mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25 }}>
                <IconSchool size="16px" style={{ color: theme.palette.primary.main, marginTop: 2, flexShrink: 0 }} />
                <Box>
                  <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', lineHeight: 1.2 }}>
                    Mata Pelajaran
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: 'grey.900' }}>
                    {classInfo?.subject || 'Mata Pelajaran'}
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25 }}>
                <IconCalendar size="16px" style={{ color: theme.palette.primary.main, marginTop: 2, flexShrink: 0 }} />
                <Box>
                  <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', lineHeight: 1.2 }}>
                    Tanggal Pelaksanaan
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: 'grey.900' }}>
                    {date ? formatIndonesianDate(date) : '-'}
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25 }}>
                <IconClock size="16px" style={{ color: theme.palette.secondary.main, marginTop: 2, flexShrink: 0 }} />
                <Box>
                  <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', lineHeight: 1.2 }}>
                    Waktu & Durasi
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: 'grey.900' }}>
                    {startTime} - {endTime} WITA ({durationMinutes} Menit)
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25 }}>
                <IconUsers size="16px" style={{ color: theme.palette.primary.main, marginTop: 2, flexShrink: 0 }} />
                <Box>
                  <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', lineHeight: 1.2 }}>
                    Target Rombel
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: 'grey.900' }}>
                    {targetCourseIds && targetCourseIds.length > 1
                      ? `Ditugaskan ke ${targetCourseIds.length} Rombel Paralel${
                          targetCourses.length > 0 ? ` (${targetCourses.map((c) => c.name || c.grade).join(', ')})` : ''
                        }`
                      : `Kelas: ${classInfo?.name || 'Kelas Terpilih'}`}
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25 }}>
                <IconAward size="16px" style={{ color: theme.palette.warning.dark, marginTop: 2, flexShrink: 0 }} />
                <Box>
                  <Typography variant="caption" sx={{ color: 'grey.500', lineHeight: 1.2, display: 'block' }}>
                    Standar KKM
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: 'grey.900' }}>
                    {kkm} Poin
                  </Typography>
                </Box>
              </Box>
            </Stack>

            <Button
              fullWidth
              variant="outlined"
              color="primary"
              startIcon={<IconEdit size="15px" />}
              onClick={() => setIsWizardModalOpen(true)}
              sx={{
                borderRadius: '8px',
                fontWeight: 700,
                fontSize: '0.8rem',
                py: 0.75,
                textTransform: 'none'
              }}
            >
              Ubah Info & Jadwal
            </Button>
          </Card>

          {/* Card 2: Ringkasan Nilai & Akumulasi Bobot */}
          <Card
            elevation={0}
            sx={{
              p: 2.5,
              borderRadius: `${borderRadius}px`,
              border: `1px solid ${theme.palette.grey[200]}`,
              bgcolor: 'background.paper',
              boxShadow: '0 2px 10px rgba(0,0,0,0.03)'
            }}
          >
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'grey.900', mb: 2 }}>
              Ringkasan Nilai & Bobot
            </Typography>

            {/* Points Progress Gauge */}
            <Box sx={{ mb: 2.5, p: 2, bgcolor: 'grey.50', borderRadius: '10px', border: `1px solid ${theme.palette.grey[200]}` }}>
              <Stack direction="row" justifyContent="space-between" alignItems="baseline" sx={{ mb: 1 }}>
                <Typography
                  variant="caption"
                  sx={{ fontWeight: 700, color: 'grey.600', textTransform: 'uppercase', letterSpacing: '0.04em' }}
                >
                  Akumulasi Bobot
                </Typography>
                <Typography
                  variant="h3"
                  sx={{
                    fontWeight: 800,
                    color: totalPoints === 100 ? 'success.main' : totalPoints > 100 ? 'error.main' : 'warning.main'
                  }}
                >
                  {totalPoints} <span style={{ fontSize: '0.85rem', fontWeight: 600, color: theme.palette.grey[500] }}>/ 100</span>
                </Typography>
              </Stack>

              <LinearProgress
                variant="determinate"
                value={Math.min(totalPoints, 100)}
                sx={{
                  height: 8,
                  borderRadius: 4,
                  bgcolor: 'grey.200',
                  '& .MuiLinearProgress-bar': {
                    bgcolor: totalPoints === 100 ? 'success.main' : totalPoints > 100 ? 'error.main' : 'warning.main',
                    borderRadius: 4
                  }
                }}
              />

              <Box sx={{ mt: 1.25, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 600,
                    fontSize: '0.72rem',
                    color: totalPoints === 100 ? 'success.dark' : totalPoints > 100 ? 'error.main' : 'warning.dark'
                  }}
                >
                  {totalPoints === 100
                    ? '✓ Bobot sudah tepat 100 poin'
                    : totalPoints > 100
                      ? `Melebihi ${totalPoints - 100} poin`
                      : `Kurang ${100 - totalPoints} poin dari 100`}
                </Typography>

                {questions.length > 0 && totalPoints !== 100 && (
                  <Button
                    size="small"
                    variant="text"
                    color="primary"
                    startIcon={<IconAdjustments size="13px" />}
                    onClick={handleAutoDistributePoints}
                    sx={{
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      p: 0,
                      minHeight: 'auto',
                      textTransform: 'none'
                    }}
                  >
                    Bagi Rata (100)
                  </Button>
                )}
              </Box>
            </Box>

            {/* Metrics Breakdown Grid */}
            <Stack spacing={1.5}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2" sx={{ color: 'grey.600' }}>
                  Total Pertanyaan
                </Typography>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'grey.900' }}>
                  {questions.length} Butir
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2" sx={{ color: 'grey.600' }}>
                  Pilihan Ganda
                </Typography>
                <Chip
                  label={`${mcCount} Soal`}
                  size="small"
                  sx={{ fontWeight: 700, height: 22, fontSize: '0.72rem', bgcolor: 'primary.light', color: 'primary.dark' }}
                />
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2" sx={{ color: 'grey.600' }}>
                  Esai / Uraian
                </Typography>
                <Chip
                  label={`${essayCount} Soal`}
                  size="small"
                  sx={{ fontWeight: 700, height: 22, fontSize: '0.72rem', bgcolor: 'secondary.light', color: 'secondary.dark' }}
                />
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2" sx={{ color: 'grey.600' }}>
                  Durasi Ujian
                </Typography>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'grey.900' }}>
                  {durationMinutes} Menit
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2" sx={{ color: 'grey.600' }}>
                  Standar KKM
                </Typography>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'grey.900' }}>
                  {kkm} Poin
                </Typography>
              </Box>
            </Stack>
          </Card>

          {/* Card 2: Question Palette Navigator */}
          <Card
            elevation={0}
            sx={{
              p: 2.5,
              borderRadius: `${borderRadius}px`,
              border: `1px solid ${theme.palette.grey[200]}`,
              bgcolor: 'background.paper',
              boxShadow: '0 2px 10px rgba(0,0,0,0.03)'
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'grey.900' }}>
                Daftar & Navigasi Soal
              </Typography>
              <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 600 }}>
                {questions.length} Butir
              </Typography>
            </Stack>

            {questions.length > 0 ? (
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(5, 1fr)',
                  gap: 1
                }}
              >
                {questions.map((q, idx) => {
                  const qNum = q.number || idx + 1;
                  const isEssay = q.type === 'essay';
                  const isComplete =
                    q.text && q.text.trim() && (isEssay || (q.options && q.options.every((opt) => opt && String(opt).trim())));

                  return (
                    <Button
                      key={q.id || idx}
                      variant="outlined"
                      size="small"
                      onClick={() => handleScrollToQuestion(qNum)}
                      title={`Soal #${qNum} (${isEssay ? 'Esai' : 'Pilihan Ganda'})${!isComplete ? ' - Belum Lengkap' : ''}`}
                      sx={{
                        minWidth: 0,
                        height: 40,
                        p: 0,
                        borderRadius: '8px',
                        fontSize: '0.85rem',
                        fontWeight: 700,
                        borderColor: !isComplete ? 'warning.main' : isEssay ? 'secondary.main' : 'primary.light',
                        bgcolor: !isComplete ? 'warning.lighter' : isEssay ? 'rgba(103, 58, 183, 0.06)' : 'primary.lighter',
                        color: !isComplete ? 'warning.dark' : isEssay ? 'secondary.dark' : 'primary.main',
                        position: 'relative',
                        '&:hover': {
                          borderColor: isEssay ? 'secondary.dark' : 'primary.main',
                          bgcolor: isEssay ? 'secondary.light' : 'primary.light'
                        }
                      }}
                    >
                      {qNum}
                      {!isComplete && (
                        <Box
                          sx={{
                            position: 'absolute',
                            top: 3,
                            right: 3,
                            width: 6,
                            height: 6,
                            borderRadius: '50%',
                            bgcolor: 'warning.main'
                          }}
                        />
                      )}
                    </Button>
                  );
                })}
              </Box>
            ) : (
              <Typography variant="body2" sx={{ color: 'grey.400', textAlign: 'center', py: 2 }}>
                Belum ada butir soal
              </Typography>
            )}

            {/* Quick Legend */}
            {questions.length > 0 && (
              <Stack direction="row" spacing={1.5} sx={{ mt: 2, pt: 1.5, borderTop: `1px solid ${theme.palette.grey[100]}` }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: '2px', bgcolor: 'primary.main' }} />
                  <Typography variant="caption" sx={{ color: 'grey.600', fontSize: '0.7rem' }}>
                    PG
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: '2px', bgcolor: 'secondary.main' }} />
                  <Typography variant="caption" sx={{ color: 'grey.600', fontSize: '0.7rem' }}>
                    Esai
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'warning.main' }} />
                  <Typography variant="caption" sx={{ color: 'grey.600', fontSize: '0.7rem' }}>
                    Belum Lengkap
                  </Typography>
                </Box>
              </Stack>
            )}
          </Card>
        </Box>
      </Box>

      {/* Modals */}
      <CreateExamWizardModal
        open={isWizardModalOpen}
        onClose={() => setIsWizardModalOpen(false)}
        currentClass={classInfo}
        availableClasses={availableClasses}
        initialData={{
          title,
          presetType,
          kkm,
          instructions,
          date,
          startTime,
          endTime,
          durationMinutes,
          targetCourseIds,
          shareToken
        }}
        onProceedToBuilder={(wizardData) => {
          handleUpdateWizardMeta(wizardData);
        }}
      />

      <CopyExamQuestionModal
        open={isCopyModalOpen}
        onClose={() => setIsCopyModalOpen(false)}
        onImportQuestions={handleImportBankQuestions}
        hasExistingQuestions={questions.some((q) => q.text && q.text.trim())}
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
  initialWizardData: PropTypes.object,
  classInfo: PropTypes.object,
  availableClasses: PropTypes.array,
  onBack: PropTypes.func.isRequired,
  onSave: PropTypes.func.isRequired,
  isSaving: PropTypes.bool
};

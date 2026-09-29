// ==============================|| CREATE / EDIT EXAM MODAL ||============================== //

import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Card from '@mui/material/Card';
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

// assets & icons
import {
  IconPlus,
  IconCopy,
  IconTrash,
  IconSettings,
  IconListDetails,
  IconFileUpload,
  IconWriting
} from '@tabler/icons-react';

// project imports
import Modal from 'ui-component/extended/Modal';
import { Form, FormRow, FormField, FormActions } from 'ui-component/extended/Form';
import AnimateButton from 'ui-component/extended/AnimateButton';
import useConfig from 'hooks/useConfig';
import CopyExamQuestionModal from './CopyExamQuestionModal';
import ImportExamQuestionsModal from './ImportExamQuestionsModal';
import QuestionImageUpload from './QuestionImageUpload';
import httpClient from 'api/httpClient';

export default function ExamFormModal({
  open,
  onClose,
  onSave,
  examToEdit,
  currentClassName = '',
  isSaving = false
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  // Tab State: 0 = Info & Jadwal, 1 = Butir Soal
  const [activeTab, setActiveTab] = useState(0);

  // Form Fields
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('09:30');
  const [durationMinutes, setDurationMinutes] = useState(90);
  const [kkm, setKkm] = useState(75);
  const [instructions, setInstructions] = useState('');
  const [questions, setQuestions] = useState([]);

  // Copy modal & Import CSV modal states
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
        while (rawOptions.length < 4) {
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
    setActiveTab(0);
    setErrors({});
  }, [examToEdit, open]);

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

  // Submit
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
      newErrors.questions = `Terdapat ${emptyTextQuestions.length} butir soal dengan isi pertanyaan yang masih kosong.`;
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
    <>
      <Modal
        open={open}
        onClose={onClose}
        title={examToEdit ? 'Ubah Pengaturan Ujian' : 'Buat Ujian / Penilaian Baru'}
        subtitle={`Pengelolaan evaluasi dan lembar penilaian untuk ${currentClassName || 'Kelas'}.`}
        maxWidth="md"
        sx={{ borderRadius: `${borderRadius}px` }}
      >
        <Box sx={{ pt: 1, pb: 1 }}>
          {/* Navigation Tabs */}
          <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2.5 }}>
            <Tabs
              value={activeTab}
              onChange={(e, val) => setActiveTab(val)}
              indicatorColor="primary"
              textColor="primary"
              aria-label="exam creation tabs"
              sx={{
                '& .MuiTab-root': {
                  textTransform: 'none',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  minHeight: '44px',
                  cursor: 'pointer',
                  '&.Mui-selected': { fontWeight: 700 }
                }
              }}
            >
              <Tab label="1. Informasi & Jadwal Ujian" icon={<IconSettings size="17px" />} iconPosition="start" />
              <Tab label={`2. Butir Soal (${questions.length} Soal)`} icon={<IconListDetails size="17px" />} iconPosition="start" />
            </Tabs>
          </Box>

          {/* TAB 0: INFORMASI & JADWAL */}
          {activeTab === 0 && (
            <Form spacing={2.5}>
              <FormField
                label="Judul Ujian / Penilaian"
                placeholder="Contoh: Penilaian Harian 2 - Sistem Organisasi Kehidupan"
                required
                fullWidth
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (errors.title) setErrors({ ...errors, title: '' });
                }}
                error={Boolean(errors.title)}
                helperText={errors.title}
              />

              <FormRow spacing={2}>
                <FormField
                  label="Tanggal Pelaksanaan"
                  type="date"
                  required
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    if (errors.date) setErrors({ ...errors, date: '' });
                  }}
                  InputLabelProps={{ shrink: true }}
                  error={Boolean(errors.date)}
                  helperText={errors.date}
                />

                <FormField
                  label="Jam Mulai"
                  type="time"
                  required
                  value={startTime}
                  onChange={(e) => handleStartTimeChange(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  error={Boolean(errors.startTime)}
                  helperText={errors.startTime}
                />

                <FormField
                  label="Jam Selesai"
                  type="time"
                  required
                  value={endTime}
                  onChange={(e) => handleEndTimeChange(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  error={Boolean(errors.endTime)}
                  helperText={errors.endTime}
                />
              </FormRow>

              <FormRow spacing={2}>
                <FormField
                  label="Durasi Pengerjaan (Menit)"
                  type="number"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                  endAdornment="Menit"
                />

                <FormField
                  label="Standar Ketuntasan Minimal (KKM)"
                  type="number"
                  value={kkm}
                  onChange={(e) => setKkm(e.target.value)}
                  endAdornment="Poin"
                />
              </FormRow>

              <FormField
                label="Petunjuk & Tata Tertib Pengerjaan"
                placeholder="Tuliskan petunjuk pengerjaan kepada siswa..."
                multiline
                rows={3}
                fullWidth
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
              />
            </Form>
          )}

          {/* TAB 1: BUTIR SOAL */}
          {activeTab === 1 && (
            <Box>
              {errors.questions && (
                <Alert severity="error" sx={{ mb: 2, fontWeight: 600 }}>
                  {errors.questions}
                </Alert>
              )}

              {/* Action Toolbar */}
              <Stack
                direction={{ xs: 'column', md: 'row' }}
                justifyContent="space-between"
                alignItems={{ xs: 'flex-start', md: 'center' }}
                spacing={1.5}
                sx={{ mb: 2 }}
              >
                <Box>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'grey.900' }}>
                      Daftar Butir Pertanyaan ({questions.length} Soal)
                    </Typography>
                    {questions.length > 0 && (
                      <Chip
                        label={`${questions.filter((q) => q.type === 'multiple_choice').length} PG • ${questions.filter((q) => q.type === 'essay').length} Esai`}
                        size="small"
                        sx={{ fontWeight: 600, fontSize: '0.75rem', bgcolor: 'primary.light', color: 'primary.main' }}
                      />
                    )}
                  </Stack>
                  <Typography variant="caption" sx={{ color: 'grey.500' }}>
                    Mendukung Pilihan Ganda (A-D) dan Esai / Uraian bertingkat dengan kunci acuan/rubrik penilaian guru.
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
              </Stack>

              {/* Question Cards List */}
              <Stack spacing={2.5} sx={{ maxHeight: 440, overflowY: 'auto', pr: 1 }}>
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
                          transition: 'all 0.2s ease',
                          '&:hover': {
                            borderColor: isEssay ? theme.palette.secondary.main : theme.palette.primary.main,
                            boxShadow: '0 4px 12px rgba(0,0,0,0.04)'
                          }
                        }}
                      >
                        {/* Header: Soal #, Type Switcher, Bobot, Delete */}
                        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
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
                                width: 100,
                                '& .MuiInputBase-input': { height: 16, fontSize: '0.85rem' }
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
                          placeholder={isEssay ? "Tuliskan butir pertanyaan esai/uraian di sini..." : "Tuliskan butir pertanyaan pilihan ganda di sini..."}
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
                              Pilihan Jawaban (Klik bulatan radio untuk menandai kunci jawaban yang benar):
                            </Typography>
                            <RadioGroup
                              value={q.correctAnswer ?? 0}
                              onChange={(e) => handleUpdateQuestion(qIndex, 'correctAnswer', Number(e.target.value))}
                            >
                              {['A', 'B', 'C', 'D'].map((letter, optIdx) => (
                                <Stack key={letter} direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                                  <FormControlLabel
                                    value={optIdx}
                                    control={<Radio size="small" color="primary" />}
                                    label={<Typography variant="subtitle2" sx={{ fontWeight: 700, minWidth: 20 }}>{letter}.</Typography>}
                                    sx={{ mr: 0 }}
                                  />
                                  <TextField
                                    placeholder={`Pilihan jawaban ${letter}...`}
                                    size="small"
                                    fullWidth
                                    value={q.options?.[optIdx] || ''}
                                    onChange={(e) => handleUpdateOption(qIndex, optIdx, e.target.value)}
                                  />
                                </Stack>
                              ))}
                            </RadioGroup>
                          </Box>
                        ) : (
                          <Box sx={{ mt: 1 }}>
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
                              placeholder="Tuliskan poin penting, kata kunci, atau rubrik kriteria penilaian untuk memudahkan guru saat memeriksa jawaban siswa..."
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
                  <Box sx={{ py: 5, px: 3, textAlign: 'center', bgcolor: 'grey.50', borderRadius: `${borderRadius}px`, border: `1px dashed ${theme.palette.grey[300]}` }}>
                    <Typography variant="body1" sx={{ fontWeight: 600, color: 'grey.700', mb: 0.5 }}>
                      Belum ada butir soal pada ujian ini
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'grey.500', mb: 2.5 }}>
                      Tambahkan butir soal secara manual atau import bank soal melalui berkas CSV.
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

          {/* Modal Footer Actions */}
          <FormActions>
            {activeTab === 0 ? (
              <Button variant="text" color="inherit" onClick={onClose} disabled={isSaving}>
                Batal
              </Button>
            ) : (
              <Button variant="outlined" color="inherit" onClick={() => setActiveTab(0)} disabled={isSaving}>
                Kembali ke Info
              </Button>
            )}

            <Stack direction="row" spacing={1.5} alignItems="center">
              {activeTab === 0 ? (
                <Button variant="contained" color="primary" onClick={() => setActiveTab(1)} sx={{ fontWeight: 600 }}>
                  Lanjut ke Butir Soal →
                </Button>
              ) : (
                <>
                  {!examToEdit && (
                    <Button
                      variant="outlined"
                      color="primary"
                      onClick={() => handleSave(false)}
                      disabled={isSaving}
                      sx={{ fontWeight: 600 }}
                    >
                      {isSaving ? <CircularProgress size={20} /> : 'Simpan Draf'}
                    </Button>
                  )}
                  <AnimateButton>
                    <Button
                      variant="contained"
                      color="primary"
                      onClick={() => handleSave(true)}
                      disabled={isSaving}
                      sx={{ fontWeight: 600 }}
                    >
                      {isSaving ? (
                        <CircularProgress size={20} color="inherit" />
                      ) : examToEdit ? (
                        'Simpan Perubahan'
                      ) : (
                        'Terbitkan Sekarang'
                      )}
                    </Button>
                  </AnimateButton>
                </>
              )}
            </Stack>
          </FormActions>
        </Box>
      </Modal>

      {/* Copy Questions Modal */}
      <CopyExamQuestionModal
        open={isCopyModalOpen}
        onClose={() => setIsCopyModalOpen(false)}
        onImportQuestions={handleImportBankQuestions}
      />

      {/* Import CSV Questions Modal */}
      <ImportExamQuestionsModal
        open={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImport={handleImportCSVQuestions}
        existingQuestionsCount={questions.length}
      />
    </>
  );
}

ExamFormModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSave: PropTypes.func.isRequired,
  examToEdit: PropTypes.object,
  currentClassName: PropTypes.string,
  isSaving: PropTypes.bool
};

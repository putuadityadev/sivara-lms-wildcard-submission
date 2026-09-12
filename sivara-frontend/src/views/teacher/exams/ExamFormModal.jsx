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

// assets & icons
import {
  IconPlus,
  IconCopy,
  IconTrash,
  IconSettings,
  IconListDetails
} from '@tabler/icons-react';

// project imports
import Modal from 'ui-component/extended/Modal';
import { Form, FormRow, FormField, FormActions } from 'ui-component/extended/Form';
import AnimateButton from 'ui-component/extended/AnimateButton';
import useConfig from 'hooks/useConfig';
import CopyExamQuestionModal from './CopyExamQuestionModal';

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

  // Copy modal state
  const [isCopyModalOpen, setIsCopyModalOpen] = useState(false);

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
      setQuestions(examToEdit.questions || []);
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
          text: '',
          options: ['', '', '', ''],
          correctAnswer: 0,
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
  const handleAddQuestion = () => {
    const newQ = {
      id: 'q_' + Date.now() + Math.random(),
      number: questions.length + 1,
      text: '',
      options: ['', '', '', ''],
      correctAnswer: 0,
      points: 10
    };
    setQuestions([...questions, newQ]);
  };

  const handleUpdateQuestion = (index, field, value) => {
    const updated = [...questions];
    updated[index][field] = value;
    setQuestions(updated);
  };

  const handleUpdateOption = (qIndex, optIndex, value) => {
    const updated = [...questions];
    updated[qIndex].options[optIndex] = value;
    setQuestions(updated);
  };

  const handleDeleteQuestion = (qIndex) => {
    const updated = questions.filter((_, idx) => idx !== qIndex);
    setQuestions(updated);
  };

  const handleImportQuestions = (imported) => {
    const formatted = imported.map((q, idx) => ({
      ...q,
      id: 'imp_' + Date.now() + idx,
      number: questions.length + idx + 1
    }));
    setQuestions([...questions, ...formatted]);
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
      newErrors.questions = 'Ujian harus memiliki minimal 1 soal sebelum diterbitkan.';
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
      questions: questions.map((q, idx) => ({
        type: 'multiple_choice',
        text: q.text,
        options: (q.options || []).map((opt, oIdx) => ({ id: String.fromCharCode(97 + oIdx), text: opt })),
        correct_answer: String.fromCharCode(97 + (q.correctAnswer || 0)),
        weight: Number(q.points) || Math.round(100 / (questions.length || 1)),
        order: idx + 1
      }))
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
                <Typography variant="body2" color="error" sx={{ mb: 2, fontWeight: 600 }}>
                  {errors.questions}
                </Typography>
              )}

              {/* Action Toolbar */}
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'grey.900' }}>
                    Daftar Butir Pertanyaan ({questions.length} Soal)
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'grey.500' }}>
                    Tipe: Pilihan Ganda (A - D) • Tentukan opsi jawaban benar dengan memilih radio button.
                  </Typography>
                </Box>
                <Stack direction="row" spacing={1}>
                  <Button
                    variant="outlined"
                    color="primary"
                    size="small"
                    startIcon={<IconCopy size="16px" />}
                    onClick={() => setIsCopyModalOpen(true)}
                    sx={{ fontWeight: 600 }}
                  >
                    Ambil dari Bank Soal
                  </Button>
                  <Button
                    variant="contained"
                    color="primary"
                    size="small"
                    startIcon={<IconPlus size="16px" />}
                    onClick={handleAddQuestion}
                    sx={{ fontWeight: 600 }}
                  >
                    Tambah Soal
                  </Button>
                </Stack>
              </Stack>

              {/* Question Cards List */}
              <Stack spacing={2} sx={{ maxHeight: 420, overflowY: 'auto', pr: 1 }}>
                {questions.length > 0 ? (
                  questions.map((q, qIndex) => (
                    <Card
                      key={q.id || qIndex}
                      elevation={0}
                      sx={{
                        p: 2.5,
                        borderRadius: `${borderRadius}px`,
                        border: `1px solid ${theme.palette.grey[200]}`,
                        bgcolor: 'background.paper'
                      }}
                    >
                      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <Chip
                            label={`Soal #${qIndex + 1}`}
                            size="small"
                            sx={{
                              bgcolor: 'primary.light',
                              color: 'primary.main',
                              fontWeight: 700,
                              fontSize: '0.75rem'
                            }}
                          />
                          <TextField
                            label="Bobot Nilai"
                            type="number"
                            size="small"
                            value={q.points || 10}
                            onChange={(e) => handleUpdateQuestion(qIndex, 'points', Number(e.target.value))}
                            sx={{ width: 110 }}
                          />
                        </Stack>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDeleteQuestion(qIndex)}
                          title="Hapus Soal"
                        >
                          <IconTrash size="18px" />
                        </IconButton>
                      </Stack>

                      {/* Question Text */}
                      <TextField
                        placeholder="Tuliskan isi pertanyaan butir soal di sini..."
                        multiline
                        rows={2}
                        fullWidth
                        size="small"
                        value={q.text || ''}
                        onChange={(e) => handleUpdateQuestion(qIndex, 'text', e.target.value)}
                        sx={{ mb: 2 }}
                      />

                      {/* Options */}
                      <Typography variant="caption" sx={{ fontWeight: 700, color: 'grey.700', display: 'block', mb: 1 }}>
                        Pilihan Jawaban (Pilih salah satu sebagai kunci jawaban):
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
                    </Card>
                  ))
                ) : (
                  <Box sx={{ py: 4, textAlign: 'center', bgcolor: 'grey.50', borderRadius: `${borderRadius}px` }}>
                    <Typography variant="body2" sx={{ color: 'grey.500', mb: 1.5 }}>
                      Belum ada butir soal pada ujian ini.
                    </Typography>
                    <Button
                      variant="outlined"
                      color="primary"
                      size="small"
                      startIcon={<IconPlus size="16px" />}
                      onClick={handleAddQuestion}
                    >
                      Tambah Soal Pertama
                    </Button>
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
        onImportQuestions={handleImportQuestions}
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

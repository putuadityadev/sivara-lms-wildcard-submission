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
  currentClassName = ''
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
  const [timeRange, setTimeRange] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(60);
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
      setDate(examToEdit.date || '');
      setTimeRange(examToEdit.timeRange || '08:00 - 09:30 WIB');
      setDurationMinutes(examToEdit.durationMinutes || 60);
      setKkm(examToEdit.kkm || 75);
      setInstructions(examToEdit.instructions || '');
      setQuestions(examToEdit.questions || []);
    } else {
      setTitle('');
      setDate('Senin, 31 Agustus 2026');
      setTimeRange('08:00 - 09:30 WIB');
      setDurationMinutes(60);
      setKkm(75);
      setInstructions('Pilihlah salah satu jawaban yang paling tepat. Kerjakan secara mandiri dan jujur.');
      setQuestions([
        {
          id: 'q_' + Date.now(),
          number: 1,
          text: 'Tuliskan butir pertanyaan pertama di sini...',
          options: ['Pilihan A', 'Pilihan B', 'Pilihan C', 'Pilihan D'],
          correctAnswer: 0,
          points: 10
        }
      ]);
    }
    setActiveTab(0);
    setErrors({});
  }, [examToEdit, open]);

  // Question manipulation
  const handleAddQuestion = () => {
    const newQ = {
      id: 'q_' + Date.now() + Math.random(),
      number: questions.length + 1,
      text: '',
      options: ['', '', '', ''],
      correctAnswer: 0,
      points: 5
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
  const handleSave = () => {
    const newErrors = {};
    if (!title.trim()) newErrors.title = 'Judul ujian wajib diisi.';
    if (!date.trim()) newErrors.date = 'Tanggal pelaksanaan wajib diisi.';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setActiveTab(0);
      return;
    }

    const payload = {
      id: examToEdit ? examToEdit.id : 'ex_' + Date.now(),
      title: title.trim(),
      type: 'Pilihan Ganda',
      date,
      timeRange,
      durationMinutes: Number(durationMinutes),
      totalQuestions: questions.length,
      kkm: Number(kkm),
      instructions: instructions.trim(),
      questions,
      status: examToEdit ? examToEdit.status : 'upcoming',
      statusLabel: examToEdit ? examToEdit.statusLabel : 'Mendatang',
      submittedCount: examToEdit ? examToEdit.submittedCount : 0,
      totalStudents: examToEdit ? examToEdit.totalStudents : 32,
      avgScore: examToEdit ? examToEdit.avgScore : 0,
      highestScore: examToEdit ? examToEdit.highestScore : 0,
      lowestScore: examToEdit ? examToEdit.lowestScore : 0,
      passedCount: examToEdit ? examToEdit.passedCount : 0,
      remedialCount: examToEdit ? examToEdit.remedialCount : 0,
      results: examToEdit ? examToEdit.results : []
    };

    onSave(payload, Boolean(examToEdit));
    onClose();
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
                  placeholder="Contoh: Senin, 31 Agustus 2026"
                  required
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    if (errors.date) setErrors({ ...errors, date: '' });
                  }}
                  error={Boolean(errors.date)}
                  helperText={errors.date}
                />

                <FormField
                  label="Rentang Waktu Pengerjaan"
                  placeholder="Contoh: 08:00 - 09:30 WIB"
                  value={timeRange}
                  onChange={(e) => setTimeRange(e.target.value)}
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

          {/* TAB 1: PENYUSUNAN SOAL */}
          {activeTab === 1 && (
            <Box>
              {/* Method Actions Bar */}
              <Stack direction="row" spacing={1.5} justifyContent="space-between" alignItems="center" sx={{ mb: 2.5 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'grey.900' }}>
                  Daftar Pertanyaan ({questions.length} Butir Soal)
                </Typography>

                <Stack direction="row" spacing={1}>
                  <Button
                    variant="outlined"
                    color="primary"
                    size="small"
                    startIcon={<IconCopy size="16px" />}
                    onClick={() => setIsCopyModalOpen(true)}
                    sx={{ fontWeight: 600 }}
                  >
                    Ambil Dari Ujian Lama
                  </Button>

                  <Button
                    variant="contained"
                    color="primary"
                    size="small"
                    startIcon={<IconPlus size="16px" />}
                    onClick={handleAddQuestion}
                    sx={{ fontWeight: 600 }}
                  >
                    Tulis Soal Baru
                  </Button>
                </Stack>
              </Stack>

              {/* Questions List */}
              <Stack spacing={2} sx={{ maxHeight: 380, overflowY: 'auto', pr: 1 }}>
                {questions.length > 0 ? (
                  questions.map((q, qIndex) => (
                    <Card
                      key={q.id || qIndex}
                      elevation={0}
                      sx={{
                        p: 2,
                        borderRadius: `${borderRadius}px`,
                        border: `1px solid ${theme.palette.grey[200]}`,
                        bgcolor: 'background.paper'
                      }}
                    >
                      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                        <Chip
                          label={`Soal Nomor ${qIndex + 1}`}
                          size="small"
                          sx={{ fontWeight: 700, bgcolor: 'primary.light', color: 'primary.main' }}
                        />

                        <Stack direction="row" spacing={1} alignItems="center">
                          <TextField
                            label="Bobot Poin"
                            size="small"
                            type="number"
                            value={q.points || 5}
                            onChange={(e) => handleUpdateQuestion(qIndex, 'points', Number(e.target.value))}
                            sx={{ width: '100px' }}
                          />
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleDeleteQuestion(qIndex)}
                            sx={{ color: 'error.main' }}
                          >
                            <IconTrash size="18px" />
                          </IconButton>
                        </Stack>
                      </Stack>

                      {/* Question Text */}
                      <TextField
                        placeholder="Tuliskan teks pertanyaan soal..."
                        fullWidth
                        size="small"
                        value={q.text}
                        onChange={(e) => handleUpdateQuestion(qIndex, 'text', e.target.value)}
                        sx={{ mb: 1.5 }}
                      />

                      {/* Options Radio List */}
                      <Typography variant="caption" sx={{ color: 'grey.600', fontWeight: 600, display: 'block', mb: 1 }}>
                        Pilihan Jawaban (Pilih radio button untuk menentukan KUNCI JAWABAN BENAR):
                      </Typography>

                      <RadioGroup
                        value={q.correctAnswer}
                        onChange={(e) => handleUpdateQuestion(qIndex, 'correctAnswer', Number(e.target.value))}
                      >
                        {['A', 'B', 'C', 'D'].map((letter, optIdx) => (
                          <Stack key={optIdx} direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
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
              <Button variant="text" color="inherit" onClick={onClose}>
                Batal
              </Button>
            ) : (
              <Button variant="outlined" color="inherit" onClick={() => setActiveTab(0)}>
                Kembali ke Info
              </Button>
            )}

            <Stack direction="row" spacing={1.5}>
              {activeTab === 0 ? (
                <Button variant="contained" color="primary" onClick={() => setActiveTab(1)} sx={{ fontWeight: 600 }}>
                  Lanjut ke Butir Soal →
                </Button>
              ) : (
                <AnimateButton>
                  <Button variant="contained" color="primary" onClick={handleSave} sx={{ fontWeight: 600 }}>
                    {examToEdit ? 'Simpan Perubahan' : 'Terbitkan Ujian'}
                  </Button>
                </AnimateButton>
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
  currentClassName: PropTypes.string
};

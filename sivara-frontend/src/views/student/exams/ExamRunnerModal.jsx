// ==============================|| SIVARA LMS — STUDENT EXAM RUNNER MODAL ||============================== //

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Card from '@mui/material/Card';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import CircularProgress from '@mui/material/CircularProgress';
import Skeleton from '@mui/material/Skeleton';
import Alert from '@mui/material/Alert';

// icons
import { IconClock, IconArrowLeft, IconArrowRight, IconSend, IconAward, IconX } from '@tabler/icons-react';

import { getExamQuestionsApi, syncExamDraftApi, submitStudentExamApi } from 'api/exams';

export default function ExamRunnerModal({ open, onClose, exam, onExamSubmitted }) {
  const theme = useTheme();

  const [isLoading, setIsLoading] = useState(true);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(exam?.duration_minutes ? exam.duration_minutes * 60 : 1800);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);

  // Load questions
  useEffect(() => {
    if (!open || !exam?.id) return;
    setIsLoading(true);
    setErrorMsg('');
    setIsSubmitted(false);

    async function loadData() {
      try {
        const res = await getExamQuestionsApi(exam.id);
        const data = res?.data || res;
        const qList = data?.questions || [];
        setQuestions(qList);
        if (data?.exam?.duration_minutes) {
          setTimeLeft(data.exam.duration_minutes * 60);
        }

        try {
          const saved = localStorage.getItem(`sivara_exam_draft_${exam.id}`);
          if (saved) {
            const parsed = JSON.parse(saved);
            setAnswers((prev) => ({ ...parsed, ...prev }));
          }
        } catch {
          /* ignore */
        }
      } catch (err) {
        console.warn('Failed to load questions from backend:', err);
        setErrorMsg('Gagal memuat butir soal ujian. Silakan coba beberapa saat lagi.');
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [open, exam?.id, exam?.duration_minutes]);

  // Submit Handler
  const handleSubmitExam = useCallback(async () => {
    if (!exam?.id || isSubmitting) return;
    setIsSubmitting(true);
    setErrorMsg('');

    try {
      const payloadAnswers = Object.entries(answers).map(([qId, opt]) => ({
        question_id: qId,
        selected_option: opt
      }));

      await submitStudentExamApi(exam.id, { answers: payloadAnswers });
      setIsSubmitted(true);
      setConfirmSubmitOpen(false);
      try {
        localStorage.removeItem(`sivara_exam_draft_${exam.id}`);
      } catch {
        /* ignore */
      }
      if (onExamSubmitted) onExamSubmitted();
    } catch (err) {
      console.warn('Failed to submit exam answers:', err);
      setErrorMsg('Gagal mengirim jawaban. Periksa koneksi dan coba lagi.');
      setConfirmSubmitOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  }, [exam?.id, isSubmitting, answers, onExamSubmitted]);

  // Countdown timer
  useEffect(() => {
    if (!open || isLoading || isSubmitted || timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [open, isLoading, isSubmitted, timeLeft, handleSubmitExam]);

  const answersRef = useRef(answers);
  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  useEffect(() => {
    if (!open || isSubmitted || isLoading || !exam?.id) return;
    const interval = setInterval(() => {
      const currentAnswers = answersRef.current; // use a ref to avoid stale closure
      Object.entries(currentAnswers).forEach(([questionId, answer]) => {
        syncExamDraftApi(exam.id, { question_id: questionId, answer }).catch(() => {});
      });
    }, 30000);
    return () => clearInterval(interval);
  }, [open, isSubmitted, isLoading, exam?.id]);

  // Format MM:SS
  const formattedTime = useMemo(() => {
    const mins = Math.floor(timeLeft / 60);
    const secs = timeLeft % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }, [timeLeft]);

  const currentQuestion = questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const totalCount = questions.length;

  const handleSelectOption = (optId) => {
    if (!currentQuestion) return;
    setAnswers((prev) => {
      const newAnswers = {
        ...prev,
        [currentQuestion.id]: optId
      };
      try {
        localStorage.setItem(`sivara_exam_draft_${exam.id}`, JSON.stringify(newAnswers));
      } catch {
        /* quota exceeded — ignore */
      }
      return newAnswers;
    });

    // Optional draft sync
    try {
      syncExamDraftApi(exam.id, { [currentQuestion.id]: optId }).catch(() => {});
    } catch {
      // ignore
    }
  };

  if (!open) return null;

  return (
    <Dialog
      open={open}
      fullWidth
      maxWidth="md"
      onClose={isSubmitted ? onClose : undefined}
      sx={{ '& .MuiDialog-paper': { borderRadius: '12px', overflow: 'hidden' } }}
    >
      {/* 1. Header with Timer & Progress */}
      <DialogTitle sx={{ p: 2.5, bgcolor: 'background.paper', borderBottom: `1px solid ${theme.palette.grey[200]}` }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2}>
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'text.primary', fontSize: '1.05rem' }}>
              {exam?.title || 'Ujian Online SIVARA'}
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              {exam?.subject?.name || 'Evaluasi Pembelajaran'} • {totalCount} Butir Soal
            </Typography>
          </Box>

          {!isSubmitted && (
            <Stack direction="row" alignItems="center" spacing={1.5}>
              <Chip
                icon={<IconClock size="16px" />}
                label={formattedTime}
                sx={{
                  bgcolor: timeLeft < 300 ? '#ffebee' : 'primary.light',
                  color: timeLeft < 300 ? '#c62828' : 'primary.dark',
                  fontWeight: 700,
                  fontSize: '0.875rem',
                  height: 32,
                  px: 1
                }}
              />
              <Button
                size="small"
                variant="outlined"
                color="inherit"
                onClick={onClose}
                sx={{ minWidth: 36, p: 0.5, borderRadius: '8px', color: 'text.secondary' }}
              >
                <IconX size="18px" />
              </Button>
            </Stack>
          )}
        </Stack>
      </DialogTitle>

      {/* 2. Main Content */}
      <DialogContent sx={{ p: 3, minHeight: 380 }}>
        {isLoading ? (
          <Box sx={{ py: 4 }}>
            <Skeleton variant="text" width="60%" height={32} sx={{ mb: 2 }} />
            <Skeleton variant="rectangular" height={140} sx={{ mb: 3, borderRadius: '8px' }} />
            <Stack spacing={1.5}>
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} variant="rectangular" height={48} sx={{ borderRadius: '8px' }} />
              ))}
            </Stack>
          </Box>
        ) : isSubmitted ? (
          /* Submission Celebration View */
          <Box sx={{ textAlign: 'center', py: 6, px: 2 }}>
            <Box
              sx={{
                width: 72,
                height: 72,
                mx: 'auto',
                mb: 2.5,
                borderRadius: '50%',
                bgcolor: '#e8f5e9',
                color: '#2e7d32',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <IconAward size="40px" />
            </Box>
            <Typography variant="h3" sx={{ fontWeight: 700, color: 'text.primary', mb: 1 }}>
              Jawaban Berhasil Dikirim!
            </Typography>
            <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 440, mx: 'auto', mb: 3 }}>
              Evaluasi Anda telah tersimpan dan tercatat di sistem SIVARA LMS. Hasil penilaian akan diumumkan oleh guru pengampu.
            </Typography>
            <Button variant="contained" size="large" onClick={onClose} sx={{ borderRadius: '8px', px: 4, fontWeight: 700 }}>
              Kembali ke Daftar Ujian
            </Button>
          </Box>
        ) : errorMsg ? (
          <Alert severity="error" sx={{ my: 3, borderRadius: '8px' }}>
            {errorMsg}
          </Alert>
        ) : currentQuestion ? (
          <Box>
            {/* Question Card */}
            <Card
              elevation={0}
              sx={{
                p: 2.5,
                mb: 3,
                bgcolor: 'grey.50',
                borderRadius: '8px',
                border: `1px solid ${theme.palette.grey[200]}`
              }}
            >
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                <Chip
                  label={`Soal Nomor ${currentIndex + 1} dari ${totalCount}`}
                  size="small"
                  sx={{ bgcolor: 'primary.main', color: '#ffffff', fontWeight: 700, fontSize: '0.75rem' }}
                />
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                  Bobot: {currentQuestion.weight || 50} Poin
                </Typography>
              </Stack>
              <Typography variant="body1" sx={{ fontWeight: 600, color: 'text.primary', lineHeight: 1.6 }}>
                {currentQuestion.text}
              </Typography>
            </Card>

            {/* Options Radio List */}
            <RadioGroup value={answers[currentQuestion.id] || ''} onChange={(e) => handleSelectOption(e.target.value)}>
              <Stack spacing={1.5}>
                {(currentQuestion.options || []).map((opt) => {
                  const optId = typeof opt === 'object' ? opt.id : opt;
                  const optText = typeof opt === 'object' ? opt.text : opt;
                  const isSelected = answers[currentQuestion.id] === optId;

                  return (
                    <Card
                      key={optId}
                      elevation={0}
                      onClick={() => handleSelectOption(optId)}
                      sx={{
                        p: 1.5,
                        px: 2,
                        cursor: 'pointer',
                        borderRadius: '8px',
                        border: `1.5px solid ${isSelected ? theme.palette.primary.main : theme.palette.grey[200]}`,
                        bgcolor: isSelected ? 'rgba(103, 58, 183, 0.04)' : 'background.paper',
                        transition: 'all 0.15s ease',
                        '&:hover': {
                          borderColor: theme.palette.primary.main,
                          bgcolor: 'rgba(103, 58, 183, 0.02)'
                        }
                      }}
                    >
                      <FormControlLabel
                        value={optId}
                        control={<Radio size="small" />}
                        label={
                          <Typography variant="body2" sx={{ fontWeight: isSelected ? 700 : 500, color: 'text.primary' }}>
                            <Box
                              component="span"
                              sx={{
                                textTransform: 'uppercase',
                                fontWeight: 700,
                                mr: 1,
                                color: isSelected ? 'primary.main' : 'text.secondary'
                              }}
                            >
                              {optId}.
                            </Box>
                            {optText}
                          </Typography>
                        }
                        sx={{ width: '100%', m: 0 }}
                      />
                    </Card>
                  );
                })}
              </Stack>
            </RadioGroup>

            {/* Question Quick Jump Bar */}
            <Box sx={{ mt: 3, pt: 2, borderTop: `1px dashed ${theme.palette.grey[200]}` }}>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, display: 'block', mb: 1 }}>
                Nomor Soal:
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap">
                {questions.map((q, idx) => {
                  const isAnswered = Boolean(answers[q.id]);
                  const isCurrent = idx === currentIndex;

                  return (
                    <Button
                      key={q.id}
                      size="small"
                      variant={isCurrent ? 'contained' : isAnswered ? 'outlined' : 'text'}
                      onClick={() => setCurrentIndex(idx)}
                      sx={{
                        minWidth: 34,
                        height: 34,
                        p: 0,
                        borderRadius: '6px',
                        fontWeight: 700,
                        fontSize: '0.75rem',
                        bgcolor: isCurrent ? 'primary.main' : isAnswered ? '#e8f5e9' : 'grey.100',
                        color: isCurrent ? '#ffffff' : isAnswered ? '#2e7d32' : 'text.secondary',
                        borderColor: isAnswered ? '#a5d6a7' : 'transparent'
                      }}
                    >
                      {idx + 1}
                    </Button>
                  );
                })}
              </Stack>
            </Box>
          </Box>
        ) : null}
      </DialogContent>

      {/* 3. Footer Action Controls */}
      {!isSubmitted && (
        <DialogActions
          sx={{ p: 2.5, bgcolor: 'grey.50', borderTop: `1px solid ${theme.palette.grey[200]}`, justifyContent: 'space-between' }}
        >
          <Button
            startIcon={<IconArrowLeft size="16px" />}
            disabled={currentIndex === 0 || isLoading}
            onClick={() => setCurrentIndex((prev) => prev - 1)}
            sx={{ borderRadius: '8px', fontWeight: 600 }}
          >
            Sebelumnya
          </Button>

          <Stack direction="row" spacing={1.5}>
            {currentIndex < totalCount - 1 ? (
              <Button
                variant="contained"
                endIcon={<IconArrowRight size="16px" />}
                disabled={isLoading}
                onClick={() => setCurrentIndex((prev) => prev + 1)}
                sx={{ borderRadius: '8px', fontWeight: 600, px: 2.5 }}
              >
                Selanjutnya
              </Button>
            ) : (
              <Button
                variant="contained"
                color="success"
                endIcon={isSubmitting ? <CircularProgress size={16} color="inherit" /> : <IconSend size="16px" />}
                disabled={isLoading || isSubmitting}
                onClick={() => setConfirmSubmitOpen(true)}
                sx={{ borderRadius: '8px', fontWeight: 700, px: 3 }}
              >
                Kirim Jawaban
              </Button>
            )}
          </Stack>
        </DialogActions>
      )}

      {/* Confirmation Dialog */}
      <Dialog
        open={confirmSubmitOpen}
        onClose={() => setConfirmSubmitOpen(false)}
        maxWidth="xs"
        fullWidth
        sx={{ '& .MuiDialog-paper': { borderRadius: '12px', p: 1 } }}
      >
        <DialogTitle sx={{ fontWeight: 700 }}>Konfirmasi Pengiriman Ujian</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
            Anda telah menjawab <b>{answeredCount}</b> dari <b>{totalCount}</b> soal.
            {answeredCount < totalCount && (
              <Box component="span" sx={{ color: '#d32f2f', display: 'block', mt: 1, fontWeight: 600 }}>
                ⚠️ Perhatian: Masih ada {totalCount - answeredCount} soal yang belum Anda jawab!
              </Box>
            )}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Apakah Anda yakin ingin menyelesaikan dan mengirimkan lembar ujian ini sekarang?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ pb: 2, px: 2.5 }}>
          <Button onClick={() => setConfirmSubmitOpen(false)} sx={{ borderRadius: '8px', color: 'text.secondary' }}>
            Batal
          </Button>
          <Button
            variant="contained"
            color="success"
            disabled={isSubmitting}
            onClick={handleSubmitExam}
            sx={{ borderRadius: '8px', fontWeight: 700 }}
          >
            {isSubmitting ? 'Mengirimkan...' : 'Ya, Kirim Sekarang'}
          </Button>
        </DialogActions>
      </Dialog>
    </Dialog>
  );
}

ExamRunnerModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  exam: PropTypes.object,
  onExamSubmitted: PropTypes.func
};

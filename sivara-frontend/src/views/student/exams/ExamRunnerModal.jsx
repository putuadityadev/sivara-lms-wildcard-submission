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
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import CircularProgress from '@mui/material/CircularProgress';
import Skeleton from '@mui/material/Skeleton';
import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';

// icons
import {
  IconClock,
  IconArrowLeft,
  IconArrowRight,
  IconSend,
  IconAward,
  IconX,
  IconKey,
  IconFlag,
  IconFlagFilled
} from '@tabler/icons-react';

import {
  getExamQuestionsApi,
  startStudentExamApi,
  syncExamDraftApi,
  submitStudentExamApi
} from 'api/exams';

export default function ExamRunnerModal({ open, onClose, exam, onExamSubmitted }) {
  const theme = useTheme();

  const [isLoading, setIsLoading] = useState(true);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [flaggedQuestions, setFlaggedQuestions] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(exam?.duration_minutes ? exam.duration_minutes * 60 : 1800);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);

  // In-modal token prompt state
  const [tokenRequired, setTokenRequired] = useState(false);
  const [modalTokenInput, setModalTokenInput] = useState('');
  const [isVerifyingToken, setIsVerifyingToken] = useState(false);
  const [tokenError, setTokenError] = useState('');

  // Load questions
  const loadData = useCallback(async () => {
    if (!exam?.id) return;
    setIsLoading(true);
    setErrorMsg('');
    setTokenRequired(false);
    setTokenError('');

    try {
      const res = await getExamQuestionsApi(exam.id);
      const data = res?.data || res;
      const qList = data?.questions || [];
      setQuestions(qList);

      if (data?.exam?.duration_minutes) {
        setTimeLeft(data.exam.duration_minutes * 60);
      }

      // Initialize answers and flags from server draft / previous responses
      const initialAnswers = {};
      const initialFlags = {};
      qList.forEach((q) => {
        if (q.student_answer !== null && q.student_answer !== undefined) {
          initialAnswers[q.id] = q.student_answer;
        }
        if (q.is_flagged) {
          initialFlags[q.id] = true;
        }
      });

      // Restore from localStorage fallback
      try {
        const saved = localStorage.getItem(`sivara_exam_draft_${exam.id}`);
        if (saved) {
          const parsed = JSON.parse(saved);
          Object.assign(initialAnswers, parsed);
        }
      } catch {
        /* ignore */
      }

      setAnswers(initialAnswers);
      setFlaggedQuestions(initialFlags);
    } catch (err) {
      console.warn('Failed to load questions from backend:', err);
      const status = err?.status || err?.response?.status || err?.statusCode;
      const msg = err?.message || err?.response?.data?.message || '';

      if (
        status === 401 ||
        msg.toLowerCase().includes('token') ||
        msg.toLowerCase().includes('sesi ujian belum dimulai')
      ) {
        setTokenRequired(true);
      } else {
        setErrorMsg(msg || 'Gagal memuat butir soal ujian. Silakan coba beberapa saat lagi.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [exam?.id]);

  useEffect(() => {
    if (!open || !exam?.id) return;
    setIsSubmitted(false);
    setCurrentIndex(0);
    loadData();
  }, [open, exam?.id, loadData]);

  // Verify token inside modal handler
  const handleVerifyModalToken = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const cleanToken = modalTokenInput.trim().toUpperCase();
    if (!cleanToken) {
      setTokenError('Masukkan kode token ujian yang diberikan guru pengawas.');
      return;
    }

    setIsVerifyingToken(true);
    setTokenError('');
    try {
      await startStudentExamApi(exam.id, cleanToken);
      setTokenRequired(false);
      setModalTokenInput('');
      await loadData();
    } catch (err) {
      console.warn('Failed to verify token inside modal:', err);
      const msg = err?.message || err?.response?.data?.message || 'Token ujian tidak valid atau sesi belum aktif.';
      setTokenError(msg);
    } finally {
      setIsVerifyingToken(false);
    }
  };

  // Submit Handler
  const handleSubmitExam = useCallback(async () => {
    if (!exam?.id || isSubmitting) return;
    setIsSubmitting(true);
    setErrorMsg('');

    try {
      const payloadAnswers = Object.entries(answers).map(([qId, opt]) => ({
        question_id: qId,
        selected_option: opt,
        answer: opt,
        is_flagged: Boolean(flaggedQuestions[qId])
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
      const msg = err?.message || err?.response?.data?.message || 'Gagal mengirim jawaban. Periksa koneksi dan coba lagi.';
      setErrorMsg(msg);
      setConfirmSubmitOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  }, [exam?.id, isSubmitting, answers, flaggedQuestions, onExamSubmitted]);

  // Countdown timer
  useEffect(() => {
    if (!open || isLoading || tokenRequired || isSubmitted || timeLeft <= 0) return;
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
  }, [open, isLoading, tokenRequired, isSubmitted, timeLeft, handleSubmitExam]);

  // Periodic draft background sync every 25 seconds
  const answersRef = useRef(answers);
  const flagsRef = useRef(flaggedQuestions);
  useEffect(() => {
    answersRef.current = answers;
    flagsRef.current = flaggedQuestions;
  }, [answers, flaggedQuestions]);

  useEffect(() => {
    if (!open || isSubmitted || isLoading || tokenRequired || !exam?.id) return;
    const interval = setInterval(() => {
      const currentAnswers = answersRef.current;
      const currentFlags = flagsRef.current;
      Object.entries(currentAnswers).forEach(([questionId, answer]) => {
        syncExamDraftApi(exam.id, {
          question_id: questionId,
          answer: String(answer),
          is_flagged: Boolean(currentFlags[questionId])
        }).catch(() => {});
      });
    }, 25000);
    return () => clearInterval(interval);
  }, [open, isSubmitted, isLoading, tokenRequired, exam?.id]);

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

    // Real-time backend & Redis draft sync
    try {
      syncExamDraftApi(exam.id, {
        question_id: currentQuestion.id,
        answer: String(optId),
        is_flagged: Boolean(flaggedQuestions[currentQuestion.id])
      }).catch(() => {});
    } catch {
      // ignore
    }
  };

  const handleToggleFlag = () => {
    if (!currentQuestion) return;
    const nextFlag = !flaggedQuestions[currentQuestion.id];
    setFlaggedQuestions((prev) => ({
      ...prev,
      [currentQuestion.id]: nextFlag
    }));

    const curAns = answers[currentQuestion.id] || '';
    syncExamDraftApi(exam.id, {
      question_id: currentQuestion.id,
      answer: String(curAns),
      is_flagged: nextFlag
    }).catch(() => {});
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
              {exam?.subject?.name || 'Evaluasi Pembelajaran'} • {totalCount > 0 ? `${totalCount} Butir Soal` : 'Ruang CBT'}
            </Typography>
          </Box>

          {!isSubmitted && !tokenRequired && (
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

          {tokenRequired && (
            <Button
              size="small"
              variant="outlined"
              color="inherit"
              onClick={onClose}
              sx={{ minWidth: 36, p: 0.5, borderRadius: '8px', color: 'text.secondary' }}
            >
              <IconX size="18px" />
            </Button>
          )}
        </Stack>
      </DialogTitle>

      {/* 2. Main Question Running Area */}
      <DialogContent sx={{ p: { xs: 2, sm: 3 } }}>
        {tokenRequired ? (
          /* Token Prompt Fallback */
          <Box sx={{ py: 4, px: { xs: 1, sm: 4 }, textAlign: 'center' }}>
            <Avatar
              sx={{
                width: 64,
                height: 64,
                bgcolor: 'primary.light',
                color: 'primary.main',
                mx: 'auto',
                mb: 2.5
              }}
            >
              <IconKey size="32px" />
            </Avatar>
            <Typography variant="h3" sx={{ fontWeight: 700, color: 'text.primary', mb: 1 }}>
              Masukkan Token Ujian
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: 440, mx: 'auto', mb: 3 }}>
              Sesi ujian ini dilindungi kode token pengawas. Silakan masukkan token yang dibagikan oleh guru untuk memulai lembar soal.
            </Typography>

            {tokenError && (
              <Alert severity="error" sx={{ mb: 3, maxWidth: 440, mx: 'auto', borderRadius: '8px' }}>
                {tokenError}
              </Alert>
            )}

            <Box
              component="form"
              onSubmit={handleVerifyModalToken}
              sx={{ maxWidth: 360, mx: 'auto', display: 'flex', flexDirection: 'column', gap: 2 }}
            >
              <TextField
                autoFocus
                fullWidth
                placeholder="Contoh: 272099"
                value={modalTokenInput}
                onChange={(e) => setModalTokenInput(e.target.value.toUpperCase())}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <IconKey size="20px" color={theme.palette.primary.main} />
                    </InputAdornment>
                  )
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '8px',
                    fontWeight: 700,
                    letterSpacing: '0.12em',
                    fontSize: '1.1rem'
                  }
                }}
              />
              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={isVerifyingToken || !modalTokenInput.trim()}
                sx={{ borderRadius: '8px', fontWeight: 700, py: 1.2 }}
              >
                {isVerifyingToken ? (
                  <Stack direction="row" spacing={1} alignItems="center">
                    <CircularProgress size={18} color="inherit" />
                    <span>Memverifikasi Token...</span>
                  </Stack>
                ) : (
                  'Verifikasi & Buka Soal'
                )}
              </Button>
            </Box>
          </Box>
        ) : isLoading ? (
          <Stack spacing={2} sx={{ py: 3 }}>
            <Skeleton variant="rectangular" height={90} sx={{ borderRadius: '8px' }} />
            <Skeleton variant="rectangular" height={50} sx={{ borderRadius: '8px' }} />
            <Skeleton variant="rectangular" height={50} sx={{ borderRadius: '8px' }} />
            <Skeleton variant="rectangular" height={50} sx={{ borderRadius: '8px' }} />
          </Stack>
        ) : isSubmitted ? (
          /* Submission Celebration */
          <Box sx={{ py: 6, textAlign: 'center' }}>
            <Box
              sx={{
                width: 80,
                height: 80,
                borderRadius: '50%',
                bgcolor: '#e8f5e9',
                color: '#2e7d32',
                mx: 'auto',
                mb: 2.5,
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
              Evaluasi Anda telah tersimpan dan tercatat di sistem SIVARA LMS. Hasil penilaian akan dipublikasikan oleh guru pengampu.
            </Typography>
            <Button
              variant="contained"
              size="large"
              onClick={onClose}
              sx={{ borderRadius: '8px', px: 4, fontWeight: 700 }}
            >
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
                <Stack direction="row" spacing={1} alignItems="center">
                  <Chip
                    label={`Soal Nomor ${currentIndex + 1} dari ${totalCount}`}
                    size="small"
                    sx={{ bgcolor: 'primary.main', color: '#ffffff', fontWeight: 700, fontSize: '0.75rem' }}
                  />
                  <Chip
                    label={currentQuestion.type === 'essay' ? 'Esai / Uraian' : 'Pilihan Ganda'}
                    size="small"
                    variant="outlined"
                    sx={{ fontWeight: 600, fontSize: '0.72rem' }}
                  />
                </Stack>

                <Stack direction="row" spacing={1} alignItems="center">
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                    Bobot: {currentQuestion.weight || (currentQuestion.type === 'essay' ? 20 : 10)} Poin
                  </Typography>

                  <Button
                    size="small"
                    variant={flaggedQuestions[currentQuestion.id] ? 'contained' : 'outlined'}
                    color="warning"
                    onClick={handleToggleFlag}
                    startIcon={
                      flaggedQuestions[currentQuestion.id] ? (
                        <IconFlagFilled size="15px" />
                      ) : (
                        <IconFlag size="15px" />
                      )
                    }
                    sx={{
                      borderRadius: '6px',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      py: 0.3,
                      px: 1.2
                    }}
                  >
                    {flaggedQuestions[currentQuestion.id] ? 'Ragu-ragu (Aktif)' : 'Ragu-ragu'}
                  </Button>
                </Stack>
              </Stack>

              <Typography variant="body1" sx={{ fontWeight: 600, color: 'text.primary', lineHeight: 1.6 }}>
                {currentQuestion.text}
              </Typography>
            </Card>

            {/* Answer Options: Multiple Choice vs Essay */}
            {currentQuestion.type === 'essay' ? (
              <Box sx={{ mt: 2 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1, color: 'text.secondary' }}>
                  Lembar Jawaban Esai:
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  rows={6}
                  placeholder="Ketikkan jawaban penjelasan atau uraian Anda di sini..."
                  value={answers[currentQuestion.id] || ''}
                  onChange={(e) => handleSelectOption(e.target.value)}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '8px',
                      bgcolor: 'background.paper',
                      fontSize: '0.95rem',
                      lineHeight: 1.6
                    }
                  }}
                />
              </Box>
            ) : (
              <RadioGroup
                value={answers[currentQuestion.id] || ''}
                onChange={(e) => handleSelectOption(e.target.value)}
              >
                <Stack spacing={1.5}>
                  {(currentQuestion.options || []).map((opt, oIdx) => {
                    const optId = typeof opt === 'object' && opt !== null ? (opt.id || String.fromCharCode(97 + oIdx)) : String.fromCharCode(97 + oIdx);
                    const optText = typeof opt === 'object' && opt !== null ? (opt.text ?? '') : String(opt ?? '');
                    const isSelected = answers[currentQuestion.id] === optId;

                    return (
                      <Card
                        key={optId || oIdx}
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
                            <Typography
                              variant="body2"
                              sx={{ fontWeight: isSelected ? 700 : 500, color: 'text.primary' }}
                            >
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
            )}

            {/* Question Quick Jump Bar */}
            <Box sx={{ mt: 3.5, pt: 2, borderTop: `1px dashed ${theme.palette.grey[200]}` }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                  Navigasi Butir Soal:
                </Typography>
                <Stack direction="row" spacing={1.5}>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <Box sx={{ width: 10, height: 10, borderRadius: '2px', bgcolor: '#e8f5e9', border: '1px solid #a5d6a7' }} />
                    <Typography variant="caption" sx={{ fontSize: '0.7rem', color: 'text.secondary' }}>Dijawab</Typography>
                  </Stack>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <Box sx={{ width: 10, height: 10, borderRadius: '2px', bgcolor: '#fff3e0', border: '1px solid #ffb74d' }} />
                    <Typography variant="caption" sx={{ fontSize: '0.7rem', color: 'text.secondary' }}>Ragu-ragu</Typography>
                  </Stack>
                </Stack>
              </Stack>

              <Stack direction="row" spacing={1} flexWrap="wrap">
                {questions.map((q, idx) => {
                  const isAnswered = Boolean(answers[q.id]);
                  const isFlagged = Boolean(flaggedQuestions[q.id]);
                  const isCurrent = idx === currentIndex;

                  let bgColor = 'grey.100';
                  let textColor = 'text.secondary';
                  let borderColor = 'transparent';

                  if (isCurrent) {
                    bgColor = 'primary.main';
                    textColor = '#ffffff';
                  } else if (isFlagged) {
                    bgColor = '#fff3e0';
                    textColor = '#e65100';
                    borderColor = '#ffb74d';
                  } else if (isAnswered) {
                    bgColor = '#e8f5e9';
                    textColor = '#2e7d32';
                    borderColor = '#a5d6a7';
                  }

                  return (
                    <Button
                      key={q.id || idx}
                      size="small"
                      variant={isCurrent ? 'contained' : isAnswered || isFlagged ? 'outlined' : 'text'}
                      onClick={() => setCurrentIndex(idx)}
                      sx={{
                        minWidth: 36,
                        height: 36,
                        p: 0,
                        borderRadius: '6px',
                        fontWeight: 700,
                        fontSize: '0.75rem',
                        bgcolor: bgColor,
                        color: textColor,
                        borderColor: borderColor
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
      {!isSubmitted && !tokenRequired && totalCount > 0 && (
        <DialogActions
          sx={{
            p: 2.5,
            bgcolor: 'grey.50',
            borderTop: `1px solid ${theme.palette.grey[200]}`,
            justifyContent: 'space-between'
          }}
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
            Anda telah menjawab <b>{answeredCount}</b> dari <b>{totalCount}</b> butir soal.
            {answeredCount < totalCount && (
              <Box component="span" sx={{ color: '#d32f2f', display: 'block', mt: 1, fontWeight: 600 }}>
                ⚠️ Perhatian: Masih ada {totalCount - answeredCount} butir soal yang belum Anda jawab!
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

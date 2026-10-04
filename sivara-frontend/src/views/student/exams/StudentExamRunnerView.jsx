// ==============================|| SIVARA LMS — STUDENT CBT EXAM RUNNER (FULL PAGE VIEW) ||============================== //
// Inspired by Duolingo & Quizizz UX:
// 1. Full-screen, distraction-free environment (no floating popups, no bottom nav clutter).
// 2. Duolingo-style dynamic progress bar & tactile 3D option cards.
// 3. Quizizz-style persistent timer HUD, flag system, and question drawer matrix.
// 4. Instant draft sync to server (Redis/PostgreSQL) + LocalStorage fallback.
// 5. Celebration completion screen with summary.

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Card from '@mui/material/Card';
import IconButton from '@mui/material/IconButton';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import LinearProgress from '@mui/material/LinearProgress';
import CircularProgress from '@mui/material/CircularProgress';
import Skeleton from '@mui/material/Skeleton';
import Alert from '@mui/material/Alert';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Drawer from '@mui/material/Drawer';

// assets & icons
import {
  IconClock,
  IconArrowLeft,
  IconArrowRight,
  IconSend,
  IconAward,
  IconX,
  IconKey,
  IconFlag,
  IconFlagFilled,
  IconLayoutGrid,
  IconCheck,
  IconDeviceFloppy,
} from "@tabler/icons-react";

import {
  getExamQuestionsApi,
  startStudentExamApi,
  syncExamDraftApi,
  submitStudentExamApi
} from 'api/exams';
import { getErrorMessage } from 'utils/errorMessage';

export default function StudentExamRunnerView() {
  const theme = useTheme();
  const navigate = useNavigate();
  const { examId } = useParams();

  // Core Data State
  const [isLoading, setIsLoading] = useState(true);
  const [examInfo, setExamInfo] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Answers & Flags State
  const [answers, setAnswers] = useState({});
  const [flaggedQuestions, setFlaggedQuestions] = useState({});
  const [lastSavedTime, setLastSavedTime] = useState(null);

  // Timer State
  const [timeLeft, setTimeLeft] = useState(1800); // in seconds
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  // UI Flow States
  const [tokenRequired, setTokenRequired] = useState(false);
  const [tokenInput, setTokenInput] = useState('');
  const [isVerifyingToken, setIsVerifyingToken] = useState(false);
  const [tokenError, setTokenError] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitResult, setSubmitResult] = useState(null);

  // Dialogs & Drawer
  const [confirmExitOpen, setConfirmExitOpen] = useState(false);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const [isGridDrawerOpen, setIsGridDrawerOpen] = useState(false);

  // Sync Debounce Timer Ref
  const syncTimeoutRef = useRef(null);

  // Latest answers/flags for callbacks invoked from long-lived closures (e.g. timer auto-submit)
  const answersRef = useRef(answers);
  const flagsRef = useRef(flaggedQuestions);
  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);
  useEffect(() => {
    flagsRef.current = flaggedQuestions;
  }, [flaggedQuestions]);

  const loadExamQuestions = useCallback(async () => {
    if (!examId) return;
    setIsLoading(true);
    setTokenRequired(false);
    setTokenError('');

    try {
      const res = await getExamQuestionsApi(examId);
      const data = res?.data || res;
      const qList = data?.questions || [];
      const examMeta = data?.exam || {};
      const sessionMeta = data?.session || {};

      setQuestions(qList);
      setExamInfo(examMeta);

      const isAlreadySubmitted =
        sessionMeta.status === 'completed' ||
        sessionMeta.status === 'needs_grading' ||
        Boolean(sessionMeta.submitted_at);

      if (isAlreadySubmitted) {
        setIsSubmitted(true);
        setIsTimerRunning(false);
        setSubmitResult({
          message: 'Anda sudah mengumpulkan lembar jawaban ujian ini.',
          final_score: sessionMeta.final_score ?? null,
          status: sessionMeta.status
        });
        return;
      }

      if (examMeta.duration_minutes && sessionMeta.started_at) {
        const startedAtMs = new Date(sessionMeta.started_at).getTime();
        const nowMs = Date.now();
        const elapsedSec = Math.floor((nowMs - startedAtMs) / 1000);
        const remainingSec = Math.max(0, examMeta.duration_minutes * 60 - elapsedSec);
        setTimeLeft(remainingSec);
      } else if (examMeta.duration_minutes) {
        setTimeLeft(examMeta.duration_minutes * 60);
      }

      // Initialize answers from server draft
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
        const localSaved = localStorage.getItem(`sivara_exam_draft_${examId}`);
        if (localSaved) {
          const parsed = JSON.parse(localSaved);
          Object.assign(initialAnswers, parsed);
        }
      } catch {
        /* ignore */
      }

      setAnswers(initialAnswers);
      setFlaggedQuestions(initialFlags);
      setIsTimerRunning(true);
    } catch (err) {
      console.warn('Failed to load exam questions:', err);
      const status = err?.status || err?.response?.status || err?.statusCode;
      const msg = err?.message || err?.response?.data?.message || '';

      if (
        status === 401 ||
        msg.toLowerCase().includes('token') ||
        msg.toLowerCase().includes('sesi ujian belum dimulai')
      ) {
        setTokenRequired(true);
      } else {
        setTokenError(msg || 'Gagal memuat butir soal ujian. Silakan periksa koneksi Anda.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [examId]);

  useEffect(() => {
    loadExamQuestions();
  }, [loadExamQuestions]);

  const handleVerifyToken = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const cleanToken = tokenInput.trim().toUpperCase();
    if (!cleanToken) {
      setTokenError('Silakan masukkan token pengawas ujian.');
      return;
    }

    setIsVerifyingToken(true);
    setTokenError('');
    try {
      await startStudentExamApi(examId, cleanToken);
      setTokenRequired(false);
      setTokenInput('');
      await loadExamQuestions();
    } catch (err) {
      console.warn('Token verification error:', err);
      setTokenError(getErrorMessage(err, 'Token ujian salah atau belum diizinkan oleh pengawas.'));
    } finally {
      setIsVerifyingToken(false);
    }
  };

  useEffect(() => {
    if (!isTimerRunning || isSubmitted || tokenRequired) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleAutoSubmitTimeUp();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isTimerRunning, isSubmitted, tokenRequired]);

  const handleAutoSubmitTimeUp = () => {
    // Apply small random jitter (0-3000ms) to flatten concurrent submit peak on exact second expiry
    const jitterMs = Math.floor(Math.random() * 3000);
    setTimeout(() => {
      handleSubmitExam(true);
    }, jitterMs);
  };

  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const dirtyQuestionsRef = useRef(new Set());
  const inFlightRef = useRef(new Set());
  const backoffUntilRef = useRef(0);

  const syncQuestionToServer = useCallback(
    async (qId) => {
      if (!examId || !qId) return;
      // Prevent duplicate parallel requests for the same question
      if (inFlightRef.current.has(qId)) {
        dirtyQuestionsRef.current.add(qId);
        return;
      }
      // Respect rate-limit / network backoff
      if (Date.now() < backoffUntilRef.current) {
        dirtyQuestionsRef.current.add(qId);
        return;
      }

      const answerValue = answersRef.current[qId];
      const isFlagged = Boolean(flagsRef.current[qId]);

      inFlightRef.current.add(qId);
      try {
        await syncExamDraftApi(examId, {
          question_id: qId,
          answer: answerValue !== undefined && answerValue !== null ? String(answerValue) : '',
          is_flagged: isFlagged
        });

        // Only clear dirty if current answer hasn't changed while request was in flight
        if (answersRef.current[qId] === answerValue && Boolean(flagsRef.current[qId]) === isFlagged) {
          dirtyQuestionsRef.current.delete(qId);
        }
        setLastSavedTime(
          new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
        );
      } catch (err) {
        // Keep marked dirty so background flusher retries it
        dirtyQuestionsRef.current.add(qId);
        const status = err?.status || err?.response?.status;
        if (status === 429) {
          // Apply 5s backoff cooldown on 429 Too Many Requests
          backoffUntilRef.current = Date.now() + 5000;
        }
        console.warn('Draft sync pending retry:', qId, err?.message || err);
      } finally {
        inFlightRef.current.delete(qId);
      }
    },
    [examId]
  );

  // Controlled flusher for dirty (un-ACKed) answers with limited concurrency
  const flushDirtyAnswers = useCallback(
    (limit = 2) => {
      if (!examId || isSubmitted || tokenRequired) return;
      if (dirtyQuestionsRef.current.size === 0) return;
      if (Date.now() < backoffUntilRef.current) return;

      const candidates = Array.from(dirtyQuestionsRef.current)
        .filter((qId) => !inFlightRef.current.has(qId))
        .slice(0, limit);

      for (const qId of candidates) {
        syncQuestionToServer(qId);
      }
    },
    [examId, isSubmitted, tokenRequired, syncQuestionToServer]
  );

  // Background interval: ONLY retries dirty answers (0 HTTP requests if all ACKed)
  useEffect(() => {
    if (!examId || isSubmitted || isLoading || tokenRequired) return;
    const interval = setInterval(() => {
      flushDirtyAnswers(2);
    }, 20000);
    return () => clearInterval(interval);
  }, [examId, isSubmitted, isLoading, tokenRequired, flushDirtyAnswers]);

  // Auto-flush dirty answers when network connection is restored
  useEffect(() => {
    const handleOnline = () => {
      flushDirtyAnswers(3);
    };
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [flushDirtyAnswers]);

  const currentQuestion = questions[currentIndex] || null;
  const totalCount = questions.length;

  const handleSelectOption = (value) => {
    if (!currentQuestion) return;
    const qId = currentQuestion.id;
    const updated = { ...answers, [qId]: value };
    setAnswers(updated);

    try {
      localStorage.setItem(`sivara_exam_draft_${examId}`, JSON.stringify(updated));
    } catch {
      /* ignore */
    }

    // Mark dirty and immediately sync to server
    dirtyQuestionsRef.current.add(qId);
    syncQuestionToServer(qId);
  };

  const handleEssayChange = (value) => {
    if (!currentQuestion) return;
    const qId = currentQuestion.id;
    const updated = { ...answers, [qId]: value };
    setAnswers(updated);

    try {
      localStorage.setItem(`sivara_exam_draft_${examId}`, JSON.stringify(updated));
    } catch {
      /* ignore */
    }

    dirtyQuestionsRef.current.add(qId);
    if (syncTimeoutRef.current) {
      clearTimeout(syncTimeoutRef.current);
    }
    syncTimeoutRef.current = setTimeout(() => {
      syncQuestionToServer(qId);
    }, 1200);
  };

  const handleToggleFlag = () => {
    if (!currentQuestion) return;
    const qId = currentQuestion.id;
    const isCurrentlyFlagged = Boolean(flaggedQuestions[qId]);
    const nextFlag = !isCurrentlyFlagged;
    const updatedFlags = { ...flaggedQuestions, [qId]: nextFlag };
    setFlaggedQuestions(updatedFlags);

    // Mark dirty and immediately sync question flag to server
    dirtyQuestionsRef.current.add(qId);
    syncQuestionToServer(qId);
  };

  const handleSubmitExam = async (isAuto = false, retryCount = 0) => {
    setConfirmSubmitOpen(false);
    setIsSubmitting(true);

    try {
      const latestAnswers = answersRef.current;
      const latestFlags = flagsRef.current;
      const payloadAnswers = Object.entries(latestAnswers).map(([qId, ansVal]) => ({
        question_id: qId,
        selected_option: typeof ansVal === 'string' && ansVal.length === 1 ? ansVal : undefined,
        answer: ansVal,
        is_flagged: Boolean(latestFlags[qId])
      }));

      const res = await submitStudentExamApi(examId, { answers: payloadAnswers });
      const data = res?.data || res;
      setSubmitResult(data);
      setIsSubmitted(true);
      setIsTimerRunning(false);

      // Clean local draft cache
      try {
        localStorage.removeItem(`sivara_exam_draft_${examId}`);
      } catch {
        /* ignore */
      }
    } catch (err) {
      console.error('Failed to submit exam:', err);
      const status = err?.status || err?.response?.status;
      // Auto-retry up to 2 times for 429 or network disconnect
      if (retryCount < 2 && (status === 429 || !err?.response)) {
        setTimeout(() => {
          handleSubmitExam(isAuto, retryCount + 1);
        }, 2500);
        return;
      }
      alert(getErrorMessage(err, 'Gagal mengumpulkan lembar ujian. Silakan coba kembali.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const answeredCount = useMemo(() => {
    return questions.filter((q) => answers[q.id] !== undefined && answers[q.id] !== '').length;
  }, [questions, answers]);

  const flaggedCount = useMemo(() => {
    return questions.filter((q) => flaggedQuestions[q.id]).length;
  }, [questions, flaggedQuestions]);

  const progressPercent = totalCount > 0 ? ((currentIndex + 1) / totalCount) * 100 : 0;

  // Timer urgency color
  const isTimerUrgent = timeLeft <= 300; // <= 5 mins
  const isTimerCritical = timeLeft <= 60; // <= 1 min

  if (tokenRequired) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          bgcolor: 'background.paper',
          p: { xs: 2.5, sm: 4 },
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          textAlign: 'center'
        }}
      >
        <Box
          sx={{
            width: 64,
            height: 64,
            borderRadius: '20px',
            bgcolor: 'primary.light',
            color: 'primary.main',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mb: 2.5,
            boxShadow: '0 4px 14px rgba(103, 58, 183, 0.15)'
          }}
        >
          <IconKey size="32px" />
        </Box>

        <Typography variant="h3" sx={{ fontWeight: 700, color: 'grey.900', mb: 1, fontSize: '1.25rem' }}>
          Masukkan Token Pengawas
        </Typography>

        <Typography variant="body2" sx={{ color: 'grey.600', maxWidth: 360, mb: 3, fontSize: '0.85rem' }}>
          Sesi ujian ini dilindungi oleh token otorisasi pengawas kelas. Silakan masukkan token yang diberikan guru.
        </Typography>

        {tokenError && (
          <Alert severity="error" sx={{ mb: 3, width: '100%', maxWidth: 360, borderRadius: '12px' }}>
            {tokenError}
          </Alert>
        )}

        <Box
          component="form"
          onSubmit={handleVerifyToken}
          sx={{ width: '100%', maxWidth: 360, display: 'flex', flexDirection: 'column', gap: 2 }}
        >
          <TextField
            autoFocus
            fullWidth
            placeholder="Contoh: 820651"
            value={tokenInput}
            onChange={(e) => setTokenInput(e.target.value.toUpperCase())}
            disabled={isVerifyingToken}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <IconKey size="20px" color="#673ab7" />
                  </InputAdornment>
                )
              }
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '12px',
                fontWeight: 700,
                letterSpacing: '0.12em',
                fontSize: '1.1rem',
                bgcolor: 'grey.50'
              }
            }}
          />

          <Button
            type="submit"
            variant="contained"
            disabled={isVerifyingToken || !tokenInput.trim()}
            sx={{
              borderRadius: '12px',
              fontWeight: 700,
              py: 1.3,
              fontSize: '0.9rem',
              textTransform: 'none',
              bgcolor: 'primary.main',
              boxShadow: '0 3px 0 #512da8',
              '&:hover': { bgcolor: 'primary.dark' }
            }}
          >
            {isVerifyingToken ? (
              <Stack direction="row" spacing={1} alignItems="center">
                <CircularProgress size={16} color="inherit" />
                <span>Memverifikasi Token...</span>
              </Stack>
            ) : (
              'Verifikasi & Buka Soal'
            )}
          </Button>

          <Button
            variant="text"
            color="inherit"
            onClick={() => navigate('/student/exams')}
            sx={{ borderRadius: '10px', color: 'grey.500', textTransform: 'none', fontWeight: 600, mt: 1 }}
          >
            Kembali ke Daftar Ujian
          </Button>
        </Box>
      </Box>
    );
  }

  if (isSubmitted) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          bgcolor: 'background.paper',
          p: { xs: 3, sm: 4 },
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          textAlign: 'center'
        }}
      >
        <Box
          sx={{
            width: 80,
            height: 80,
            borderRadius: '24px',
            bgcolor: 'success.light',
            color: 'success.dark',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mb: 2.5,
            boxShadow: '0 8px 24px rgba(46, 125, 50, 0.15)'
          }}
        >
          <IconAward size="44px" stroke={1.8} />
        </Box>

        <Typography variant="h2" sx={{ fontWeight: 700, color: 'grey.900', mb: 1, fontSize: '1.4rem' }}>
          Ujian Selesai! 🎉
        </Typography>

        <Typography variant="body2" sx={{ color: 'grey.600', maxWidth: 360, mb: 3, fontSize: '0.88rem', lineHeight: 1.5 }}>
          Jawaban Anda telah berhasil dikumpulkan dan tercatat di server Sivara LMS.
        </Typography>

        {/* Score & Summary Card */}
        <Card
          elevation={0}
          sx={{
            width: '100%',
            maxWidth: 360,
            p: 2.5,
            borderRadius: '16px',
            bgcolor: 'grey.50',
            border: '1px solid #e2e8f0',
            mb: 3.5
          }}
        >
          <Stack spacing={1.5}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="caption" sx={{ color: 'grey.600', fontWeight: 500 }}>
                Mata Pelajaran
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 600, color: 'grey.900' }}>
                {examInfo?.subject?.name || 'Mata Pelajaran'}
              </Typography>
            </Stack>

            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="caption" sx={{ color: 'grey.600', fontWeight: 500 }}>
                Total Soal Dijawab
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 700, color: 'success.dark' }}>
                {answeredCount} dari {totalCount} Butir
              </Typography>
            </Stack>

            {submitResult?.final_score !== undefined && submitResult?.final_score !== null && (
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="caption" sx={{ color: 'grey.600', fontWeight: 500 }}>
                  Nilai Otomatis (PG)
                </Typography>
                <Chip
                  label={`${submitResult.final_score} / 100`}
                  size="small"
                  sx={{ fontWeight: 700, bgcolor: 'success.light', color: 'success.dark' }}
                />
              </Stack>
            )}
          </Stack>
        </Card>

        <Button
          variant="contained"
          size="large"
          fullWidth
          onClick={() => navigate('/student/exams')}
          sx={{
            maxWidth: 360,
            borderRadius: '12px',
            py: 1.3,
            fontWeight: 700,
            fontSize: '0.9rem',
            textTransform: 'none',
            bgcolor: 'primary.main',
            boxShadow: '0 3px 0 #512da8'
          }}
        >
          Kembali ke Menu Ujian
        </Button>
      </Box>
    );
  }

  if (isLoading) {
    return (
      <Box sx={{ minHeight: '100vh', p: 2.5, bgcolor: '#f8fafc', display: 'flex', flexDirection: 'column' }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
          <Skeleton variant="rectangular" width={36} height={36} sx={{ borderRadius: '10px' }} />
          <Skeleton variant="text" width="40%" height={24} />
          <Skeleton variant="rectangular" width={72} height={28} sx={{ borderRadius: '8px' }} />
        </Stack>
        <Skeleton variant="rectangular" height={6} sx={{ borderRadius: '4px', mb: 3 }} />
        <Skeleton variant="rectangular" height={160} sx={{ borderRadius: '18px', mb: 2 }} />
        <Stack spacing={1.5}>
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} variant="rectangular" height={56} sx={{ borderRadius: '14px' }} />
          ))}
        </Stack>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: '#f8fafc',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative'
      }}
    >
      {/* ─── 1. TOP STICKY APP BAR (Duolingo/Quizizz Style) ─── */}
      <Box
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 100,
          bgcolor: 'rgba(255, 255, 255, 0.96)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid #e2e8f0',
          px: 2,
          pt: 1.25,
          pb: 1.25
        }}
      >
        {/* Row 1: Exit Button, Title, and Timer Badge */}
        <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
          {/* Exit / Close Button */}
          <IconButton
            size="small"
            onClick={() => setConfirmExitOpen(true)}
            sx={{
              width: 36,
              height: 36,
              borderRadius: '10px',
              bgcolor: 'grey.100',
              color: 'grey.700',
              '&:hover': { bgcolor: 'grey.200' }
            }}
          >
            <IconX size="18px" />
          </IconButton>

          {/* Exam Title & Subject */}
          <Box sx={{ textAlign: 'center', minWidth: 0, flex: 1, px: 0.5 }}>
            <Typography
              variant="subtitle2"
              sx={{
                fontWeight: 700,
                fontSize: '0.86rem',
                color: 'grey.900',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}
            >
              {examInfo?.title || 'Ujian CBT'}
            </Typography>
            <Typography variant="caption" sx={{ color: 'grey.500', fontSize: '0.7rem', display: 'block' }}>
              {examInfo?.subject?.name || 'Mata Pelajaran'}
            </Typography>
          </Box>

          {/* Persistent Countdown Timer Badge */}
          <Chip
            icon={
              <IconClock
                size="13px"
                color={isTimerCritical ? '#d32f2f' : isTimerUrgent ? '#e65100' : '#673ab7'}
              />
            }
            label={formatTimer(timeLeft)}
            size="small"
            sx={{
              fontWeight: 700,
              fontFamily: 'monospace',
              fontSize: '0.78rem',
              letterSpacing: '0.04em',
              bgcolor: isTimerCritical ? '#ffebee' : isTimerUrgent ? '#fff3e0' : 'primary.light',
              color: isTimerCritical ? '#d32f2f' : isTimerUrgent ? '#e65100' : 'primary.main',
              border: '1px solid',
              borderColor: isTimerCritical ? '#ffcdd2' : isTimerUrgent ? '#ffe0b2' : '#d1c4e9',
              borderRadius: '8px',
              height: 30,
              px: 0.5
            }}
          />
        </Stack>

        {/* Row 2: Duolingo-style Progress Bar */}
        <Box sx={{ width: '100%', mt: 1 }}>
          <LinearProgress
            variant="determinate"
            value={progressPercent}
            sx={{
              height: 6,
              borderRadius: 4,
              bgcolor: '#f1f5f9',
              '& .MuiLinearProgress-bar': {
                bgcolor: 'primary.main',
                borderRadius: 4,
                transition: 'transform 0.25s ease'
              }
            }}
          />
        </Box>
      </Box>

      {/* ─── 2. QUESTION HUD & METADATA BAR ─── */}
      <Box
        sx={{
          px: 2,
          pt: 1.5,
          pb: 1,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}
      >
        <Stack direction="row" spacing={1} alignItems="center">
          <Chip
            label={`Soal ${currentIndex + 1} / ${totalCount}`}
            size="small"
            sx={{
              fontWeight: 700,
              fontSize: '0.74rem',
              bgcolor: 'primary.light',
              color: 'primary.main',
              borderRadius: '8px',
              height: 24
            }}
          />
          <Chip
            label={currentQuestion?.type === 'essay' ? 'Esai' : 'PG'}
            size="small"
            variant="outlined"
            sx={{
              fontWeight: 600,
              fontSize: '0.7rem',
              borderColor: 'grey.300',
              color: 'grey.700',
              borderRadius: '8px',
              height: 24
            }}
          />
          <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 500, fontSize: '0.72rem' }}>
            {currentQuestion?.weight || (currentQuestion?.type === 'essay' ? 20 : 10)} Poin
          </Typography>
        </Stack>

        <Stack direction="row" spacing={1} alignItems="center">
          {/* Flag (Ragu-ragu) Button */}
          <Button
            size="small"
            variant={flaggedQuestions[currentQuestion?.id] ? 'contained' : 'outlined'}
            onClick={handleToggleFlag}
            startIcon={
              flaggedQuestions[currentQuestion?.id] ? (
                <IconFlagFilled size="14px" />
              ) : (
                <IconFlag size="14px" />
              )
            }
            sx={{
              borderRadius: '8px',
              fontSize: '0.72rem',
              fontWeight: 700,
              py: 0.3,
              px: 1,
              minWidth: 'auto',
              textTransform: 'none',
              bgcolor: flaggedQuestions[currentQuestion?.id] ? '#fff3e0' : 'transparent',
              color: flaggedQuestions[currentQuestion?.id] ? '#e65100' : 'grey.600',
              borderColor: flaggedQuestions[currentQuestion?.id] ? '#ffb74d' : 'grey.300',
              '&:hover': {
                bgcolor: flaggedQuestions[currentQuestion?.id] ? '#ffe0b2' : 'grey.100'
              }
            }}
          >
            {flaggedQuestions[currentQuestion?.id] ? 'Ragu' : 'Tandai'}
          </Button>

          {/* Quick Matrix Drawer Trigger */}
          <IconButton
            size="small"
            onClick={() => setIsGridDrawerOpen(true)}
            sx={{
              width: 28,
              height: 28,
              borderRadius: '8px',
              bgcolor: 'background.paper',
              border: '1px solid #e2e8f0',
              color: 'grey.700'
            }}
          >
            <IconLayoutGrid size="16px" />
          </IconButton>
        </Stack>
      </Box>

      {/* ─── 3. QUESTION PROMPT & OPTIONS AREA (Scrollable) ─── */}
      <Box sx={{ flex: 1, p: 2, pb: 12, overflowY: 'auto' }}>
        {currentQuestion ? (
          <Stack spacing={2.5}>
            {/* Question Statement Card */}
            <Card
              elevation={0}
              sx={{
                p: 2.5,
                borderRadius: '18px',
                bgcolor: 'background.paper',
                border: '1.5px solid #ede9fe',
                boxShadow: '0 2px 8px rgba(103, 58, 183, 0.04)'
              }}
            >
              {(() => {
                const rawText = currentQuestion.text || '';
                const questionImageUrl = currentQuestion.image_url || currentQuestion.imageUrl || null;
                const imageRegex = /!\[(.*?)\]\((.*?)\)/g;
                const segments = [];
                let lastIdx = 0;
                let match;

                while ((match = imageRegex.exec(rawText)) !== null) {
                  if (match.index > lastIdx) {
                    segments.push({ type: 'text', value: rawText.substring(lastIdx, match.index) });
                  }
                  segments.push({ type: 'image', alt: match[1], url: match[2] });
                  lastIdx = match.index + match[0].length;
                }
                if (lastIdx < rawText.length) {
                  segments.push({ type: 'text', value: rawText.substring(lastIdx) });
                }

                if (questionImageUrl && !segments.some((s) => s.type === 'image' && s.url === questionImageUrl)) {
                  segments.push({ type: 'image', alt: 'Gambar Pendukung Soal', url: questionImageUrl });
                }

                if (segments.length <= 1 && segments[0]?.type !== 'image') {
                  return (
                    <Typography
                      variant="body1"
                      sx={{
                        fontWeight: 600,
                        fontSize: '1rem',
                        color: 'grey.900',
                        lineHeight: 1.6,
                        whiteSpace: 'pre-line'
                      }}
                    >
                      {rawText}
                    </Typography>
                  );
                }

                return (
                  <Stack spacing={1.5}>
                    {segments.map((seg, idx) =>
                      seg.type === 'text' ? (
                        <Typography
                          key={idx}
                          variant="body1"
                          sx={{
                            fontWeight: 600,
                            fontSize: '1rem',
                            color: 'grey.900',
                            lineHeight: 1.6,
                            whiteSpace: 'pre-line'
                          }}
                        >
                          {seg.value}
                        </Typography>
                      ) : (
                        <Box
                          key={idx}
                          component="img"
                          src={seg.url}
                          alt={seg.alt || 'Gambar Soal'}
                          sx={{
                            maxWidth: '100%',
                            maxHeight: 300,
                            objectFit: 'contain',
                            borderRadius: '12px',
                            border: '1px solid #e2e8f0',
                            bgcolor: '#ffffff',
                            p: 1,
                            my: 1,
                            display: 'block',
                            mx: 'auto',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
                          }}
                        />
                      )
                    )}
                  </Stack>
                );
              })()}
            </Card>

            {/* Answer Options: Quizizz / Duolingo Tactile 3D Cards */}
            {currentQuestion.type === 'essay' ? (
              /* Essay Answer Area */
              <Box>
                <Typography variant="caption" sx={{ color: 'grey.600', fontWeight: 600, mb: 1, display: 'block' }}>
                  Ketik jawaban penjelasan Anda:
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  rows={6}
                  placeholder="Ketikkan jawaban uraian Anda di sini secara lengkap..."
                  value={answers[currentQuestion.id] || ''}
                  onChange={(e) => handleEssayChange(e.target.value)}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '14px',
                      bgcolor: 'background.paper',
                      fontSize: '0.9rem',
                      lineHeight: 1.6,
                      border: '1.5px solid #e2e8f0',
                      '&:hover': { borderColor: 'primary.light' },
                      '&.Mui-focused': { borderColor: 'primary.main' }
                    }
                  }}
                />
                {lastSavedTime && (
                  <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mt: 1 }}>
                    <IconDeviceFloppy size="13px" color="#2e7d32" />
                    <Typography variant="caption" sx={{ color: 'success.dark', fontSize: '0.7rem' }}>
                      Tersimpan otomatis ke server ({lastSavedTime})
                    </Typography>
                  </Stack>
                )}
              </Box>
            ) : (
              /* Multiple Choice 3D Cards */
              <Stack spacing={1.5}>
                {(currentQuestion.options || []).map((opt, oIdx) => {
                  const optId =
                    typeof opt === 'object' && opt !== null
                      ? opt.id || String.fromCharCode(97 + oIdx)
                      : String.fromCharCode(97 + oIdx);
                  const optText =
                    typeof opt === 'object' && opt !== null ? opt.text ?? '' : String(opt ?? '');
                  const isSelected = answers[currentQuestion.id] === optId;

                  return (
                    <Card
                      key={optId || oIdx}
                      elevation={0}
                      onClick={() => handleSelectOption(optId)}
                      sx={{
                        p: 1.75,
                        px: 2,
                        cursor: 'pointer',
                        borderRadius: '16px',
                        border: '2px solid',
                        borderColor: isSelected ? 'primary.main' : '#e2e8f0',
                        bgcolor: isSelected ? 'rgba(103, 58, 183, 0.05)' : 'background.paper',
                        boxShadow: isSelected
                          ? '0 3px 0 #512da8'
                          : '0 2px 0 #e2e8f0',
                        transform: isSelected ? 'translateY(1px)' : 'none',
                        transition: 'all 0.12s ease',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.5,
                        '&:hover': {
                          borderColor: isSelected ? 'primary.main' : 'grey.300',
                          bgcolor: isSelected ? 'rgba(103, 58, 183, 0.05)' : 'grey.50'
                        },
                        '&:active': {
                          transform: 'translateY(2px)',
                          boxShadow: 'none'
                        }
                      }}
                    >
                      {/* 36x36 Squircle Letter Anchor */}
                      <Box
                        sx={{
                          width: 36,
                          height: 36,
                          borderRadius: '10px',
                          bgcolor: isSelected ? 'primary.main' : 'grey.100',
                          color: isSelected ? '#ffffff' : 'grey.700',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 700,
                          fontSize: '0.88rem',
                          flexShrink: 0,
                          transition: 'all 0.15s ease'
                        }}
                      >
                        {optId.toUpperCase()}
                      </Box>

                      {/* Option Text */}
                      <Typography
                        variant="body1"
                        sx={{
                          fontWeight: isSelected ? 600 : 500,
                          color: isSelected ? 'primary.dark' : 'grey.800',
                          fontSize: '0.92rem',
                          lineHeight: 1.5,
                          flex: 1
                        }}
                      >
                        {optText}
                      </Typography>

                      {/* Checked Visual Feedback */}
                      {isSelected && (
                        <Box
                          sx={{
                            width: 22,
                            height: 22,
                            borderRadius: '50%',
                            bgcolor: 'primary.main',
                            color: '#ffffff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                          }}
                        >
                          <IconCheck size="14px" stroke={3} />
                        </Box>
                      )}
                    </Card>
                  );
                })}
              </Stack>
            )}
          </Stack>
        ) : null}
      </Box>

      {/* ─── 4. BOTTOM STICKY ACTION CONTROLS ─── */}
      <Box
        sx={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          mx: 'auto',
          maxWidth: { xs: '100%', sm: 480, md: 520 },
          zIndex: 100,
          bgcolor: 'rgba(255, 255, 255, 0.96)',
          backdropFilter: 'blur(12px)',
          borderTop: '1px solid #e2e8f0',
          p: 2,
          pb: 'max(16px, env(safe-area-inset-bottom))',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: '0 -4px 16px rgba(0,0,0,0.03)'
        }}
      >
        {/* Previous Button */}
        <Button
          variant="outlined"
          startIcon={<IconArrowLeft size="16px" />}
          disabled={currentIndex === 0 || isLoading}
          onClick={() => setCurrentIndex((prev) => prev - 1)}
          sx={{
            borderRadius: '12px',
            fontWeight: 600,
            fontSize: '0.84rem',
            px: 2,
            py: 1,
            textTransform: 'none',
            color: 'grey.700',
            borderColor: 'grey.300',
            '&:hover': { borderColor: 'primary.main', bgcolor: 'primary.light' }
          }}
        >
          Sebelumnya
        </Button>

        {/* Next / Submit Button */}
        {currentIndex < totalCount - 1 ? (
          <Button
            variant="contained"
            endIcon={<IconArrowRight size="16px" />}
            disabled={isLoading}
            onClick={() => setCurrentIndex((prev) => prev + 1)}
            sx={{
              borderRadius: '12px',
              fontWeight: 700,
              fontSize: '0.84rem',
              px: 2.5,
              py: 1,
              textTransform: 'none',
              bgcolor: 'primary.main',
              boxShadow: '0 3px 0 #512da8',
              '&:hover': { bgcolor: 'primary.dark' }
            }}
          >
            Selanjutnya
          </Button>
        ) : (
          <Button
            variant="contained"
            color="success"
            endIcon={
              isSubmitting ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <IconSend size="16px" />
              )
            }
            disabled={isLoading || isSubmitting}
            onClick={() => setConfirmSubmitOpen(true)}
            sx={{
              borderRadius: '12px',
              fontWeight: 700,
              fontSize: '0.84rem',
              px: 2.5,
              py: 1,
              textTransform: 'none',
              bgcolor: 'success.main',
              boxShadow: '0 3px 0 #2e7d32',
              '&:hover': { bgcolor: 'success.dark' }
            }}
          >
            Kumpulkan Ujian
          </Button>
        )}
      </Box>

      {/* ─── 5. QUESTION MATRIX BOTTOM SHEET DRAWER (Quizizz Style) ─── */}
      <Drawer
        anchor="bottom"
        open={isGridDrawerOpen}
        onClose={() => setIsGridDrawerOpen(false)}
        sx={{
          '& .MuiDrawer-paper': {
            maxWidth: { xs: '100%', sm: 480, md: 520 },
            mx: 'auto',
            borderRadius: '20px 20px 0 0',
            p: 2.5,
            pb: 4
          }
        }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
          <Typography variant="h4" sx={{ fontWeight: 700, fontSize: '1rem', color: 'grey.900' }}>
            Navigasi Butir Soal
          </Typography>
          <IconButton size="small" onClick={() => setIsGridDrawerOpen(false)}>
            <IconX size="18px" />
          </IconButton>
        </Stack>

        {/* Legend */}
        <Stack direction="row" spacing={2} sx={{ mb: 2.5 }}>
          <Stack direction="row" spacing={0.6} alignItems="center">
            <Box sx={{ width: 12, height: 12, borderRadius: '4px', bgcolor: '#e8f5e9', border: '1px solid #a5d6a7' }} />
            <Typography variant="caption" sx={{ fontSize: '0.72rem', color: 'grey.600' }}>
              Dijawab ({answeredCount})
            </Typography>
          </Stack>
          <Stack direction="row" spacing={0.6} alignItems="center">
            <Box sx={{ width: 12, height: 12, borderRadius: '4px', bgcolor: '#fff3e0', border: '1px solid #ffb74d' }} />
            <Typography variant="caption" sx={{ fontSize: '0.72rem', color: 'grey.600' }}>
              Ragu ({flaggedCount})
            </Typography>
          </Stack>
          <Stack direction="row" spacing={0.6} alignItems="center">
            <Box sx={{ width: 12, height: 12, borderRadius: '4px', bgcolor: 'grey.100', border: '1px solid #e2e8f0' }} />
            <Typography variant="caption" sx={{ fontSize: '0.72rem', color: 'grey.600' }}>
              Belum ({totalCount - answeredCount})
            </Typography>
          </Stack>
        </Stack>

        {/* Grid of Number Buttons */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(5, 1fr)',
            gap: 1.25
          }}
        >
          {questions.map((q, idx) => {
            const isAnswered = answers[q.id] !== undefined && answers[q.id] !== '';
            const isFlagged = Boolean(flaggedQuestions[q.id]);
            const isCurrent = idx === currentIndex;

            let bg = 'grey.100';
            let color = 'grey.700';
            let border = '1px solid #e2e8f0';

            if (isCurrent) {
              bg = 'primary.main';
              color = '#ffffff';
              border = '1px solid #512da8';
            } else if (isFlagged) {
              bg = '#fff3e0';
              color = '#e65100';
              border = '1px solid #ffb74d';
            } else if (isAnswered) {
              bg = '#e8f5e9';
              color = '#2e7d32';
              border = '1px solid #a5d6a7';
            }

            return (
              <Button
                key={q.id || idx}
                onClick={() => {
                  setCurrentIndex(idx);
                  setIsGridDrawerOpen(false);
                }}
                sx={{
                  height: 44,
                  borderRadius: '12px',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  bgcolor: bg,
                  color: color,
                  border: border,
                  boxShadow: isCurrent ? '0 2px 0 #512da8' : 'none',
                  '&:hover': { bgcolor: isCurrent ? 'primary.dark' : 'grey.200' }
                }}
              >
                {idx + 1}
              </Button>
            );
          })}
        </Box>
      </Drawer>

      {/* ─── 6. CONFIRM EXIT DIALOG ─── */}
      <Dialog
        open={confirmExitOpen}
        onClose={() => setConfirmExitOpen(false)}
        maxWidth="xs"
        fullWidth
        sx={{ '& .MuiDialog-paper': { borderRadius: '16px', p: 1 } }}
      >
        <DialogTitle sx={{ fontWeight: 700, fontSize: '1rem', pb: 1 }}>
          Keluar dari Ruang Ujian?
        </DialogTitle>
        <DialogContent sx={{ pb: 1 }}>
          <Typography variant="body2" sx={{ color: 'grey.600', fontSize: '0.84rem' }}>
            Waktu pengerjaan akan tetap berjalan. Jawaban yang telah Anda pilih tersimpan otomatis sebagai draf di server dan dapat Anda lanjutkan kembali selama batas waktu belum berakhir.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ pb: 1.5, px: 2 }}>
          <Button
            onClick={() => setConfirmExitOpen(false)}
            sx={{ borderRadius: '10px', color: 'grey.600', textTransform: 'none', fontWeight: 600 }}
          >
            Lanjutkan Ujian
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={() => {
              setConfirmExitOpen(false);
              navigate('/student/exams');
            }}
            sx={{ borderRadius: '10px', fontWeight: 700, textTransform: 'none', px: 2 }}
          >
            Ya, Keluar
          </Button>
        </DialogActions>
      </Dialog>

      {/* ─── 7. CONFIRM SUBMISSION DIALOG ─── */}
      <Dialog
        open={confirmSubmitOpen}
        onClose={() => setConfirmSubmitOpen(false)}
        maxWidth="xs"
        fullWidth
        sx={{ '& .MuiDialog-paper': { borderRadius: '16px', p: 1 } }}
      >
        <DialogTitle sx={{ fontWeight: 700, fontSize: '1rem', pb: 1 }}>
          Konfirmasi Pengumpulan Ujian
        </DialogTitle>
        <DialogContent sx={{ pb: 1 }}>
          <Typography variant="body2" sx={{ color: 'grey.600', fontSize: '0.84rem', mb: 1.5 }}>
            Anda telah menjawab <b>{answeredCount}</b> dari <b>{totalCount}</b> butir soal.
          </Typography>

          {totalCount - answeredCount > 0 && (
            <Alert severity="warning" sx={{ mb: 1.5, borderRadius: '10px', fontSize: '0.78rem' }}>
              Masih ada <b>{totalCount - answeredCount} butir soal</b> yang belum Anda jawab!
            </Alert>
          )}

          <Typography variant="body2" sx={{ color: 'grey.600', fontSize: '0.84rem' }}>
            Apakah Anda yakin ingin menyelesaikan dan mengirimkan seluruh jawaban sekarang?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ pb: 1.5, px: 2 }}>
          <Button
            onClick={() => setConfirmSubmitOpen(false)}
            sx={{ borderRadius: '10px', color: 'grey.600', textTransform: 'none', fontWeight: 600 }}
          >
            Periksa Lagi
          </Button>
          <Button
            variant="contained"
            color="success"
            disabled={isSubmitting}
            onClick={() => handleSubmitExam(false)}
            sx={{
              borderRadius: '10px',
              fontWeight: 700,
              textTransform: 'none',
              px: 2.5,
              bgcolor: 'success.main',
              '&:hover': { bgcolor: 'success.dark' }
            }}
          >
            {isSubmitting ? (
              <Stack direction="row" spacing={1} alignItems="center">
                <CircularProgress size={16} color="inherit" />
                <span>Mengirim...</span>
              </Stack>
            ) : (
              'Ya, Kumpulkan'
            )}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

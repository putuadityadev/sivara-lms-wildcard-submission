// ==============================|| SIVARA LMS — TEACHER EXAM SUBMISSION & GRADING DETAIL PAGE ||============================== //

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Avatar from '@mui/material/Avatar';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import Grid from '@mui/material/Grid';
import LinearProgress from '@mui/material/LinearProgress';
import Divider from '@mui/material/Divider';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogActions from '@mui/material/DialogActions';
import Tooltip from '@mui/material/Tooltip';

// assets & icons
import {
  IconCheck,
  IconX,
  IconDeviceFloppy,
  IconPencil,
  IconAward,
  IconBook2,
  IconArrowLeft,
  IconRefresh,
  IconAlertTriangle,
  IconClock,
  IconCalendar,
  IconMessage2,
  IconListCheck
} from '@tabler/icons-react';

// project imports
import DetailBreadcrumb from 'ui-component/extended/DetailBreadcrumb';
import useConfig from 'hooks/useConfig';
import {
  getTeacherExamByIdApi,
  getTeacherExamResultsApi,
  submitExamGradeApi,
  resetExamSessionApi
} from 'api/exams';

export default function ExamSubmissionDetailView() {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  const { examId, sessionId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  // Initial data from route state if navigated from ExamReviewView
  const [exam, setExam] = useState(location.state?.exam || null);
  const [result, setResult] = useState(location.state?.result || null);
  const [isLoading, setIsLoading] = useState(!exam || !result);

  // Filter Tabs: 'all' | 'essay' | 'mc'
  const [activeFilterTab, setActiveFilterTab] = useState('all');

  // Grading State
  const [essayScores, setEssayScores] = useState({});
  const [essayFeedbacks, setEssayFeedbacks] = useState({});
  const [isSubmittingGrade, setIsSubmittingGrade] = useState(false);

  // Toast / Feedback State
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });
  const showToast = (message, severity = 'success') => setToast({ open: true, message, severity });
  const handleCloseToast = () => setToast((prev) => ({ ...prev, open: false }));

  // Reset Session Dialog State
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [resetReason, setResetReason] = useState('Kendala teknis saat mengerjakan ujian');

  // ---------------------------------------------------------------------------
  // 1. Fetch Exam & Student Submission Details (Fallback / Direct Link / Refresh)
  // ---------------------------------------------------------------------------
  const loadData = useCallback(async () => {
    if (!examId || !sessionId) return;
    setIsLoading(true);

    try {
      // 1. Fetch Exam meta if not in state
      let currentExam = exam;
      if (!currentExam || !currentExam.questions) {
        const examRes = await getTeacherExamByIdApi(examId);
        currentExam = examRes?.data || examRes;
        setExam(currentExam);
      }

      // 2. Fetch Results list and find this specific session
      let currentResult = result;
      if (!currentResult || !currentResult.responses) {
        const resultsRes = await getTeacherExamResultsApi(examId);
        const list = Array.isArray(resultsRes) ? resultsRes : resultsRes?.data || [];
        const found = list.find(
          (item) => String(item.sessionId) === String(sessionId) || String(item.id) === String(sessionId)
        );

        if (found) {
          const answersMap = { ...(found.answers || {}) };
          if (Array.isArray(found.responses)) {
            found.responses.forEach((resp) => {
              if (resp.question_id) answersMap[resp.question_id] = resp.answer;
              if (resp.question?.order) answersMap[String(resp.question.order)] = resp.answer;
            });
          }
          found.answers = answersMap;
          currentResult = found;
          setResult(found);
        } else {
          showToast('Data sesi pengerjaan siswa tidak ditemukan.', 'error');
        }
      }
    } catch (err) {
      console.error('Failed to load submission detail:', err);
      showToast('Gagal memuat lembar jawaban siswa. Silakan periksa koneksi Anda.', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [examId, sessionId, exam, result]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // ---------------------------------------------------------------------------
  // 2. Questions & Essay Initialization
  // ---------------------------------------------------------------------------
  const questions = useMemo(() => exam?.questions || [], [exam]);

  const essayQuestions = useMemo(() => {
    return questions.filter((q) => q.type === 'essay');
  }, [questions]);

  const hasEssays = essayQuestions.length > 0;

  useEffect(() => {
    if (!result) return;
    const initial = {};
    essayQuestions.forEach((q, idx) => {
      const resp = (result.responses || []).find(
        (r) =>
          r.question_id === q.id ||
          r.questionId === q.id ||
          r.question?.id === q.id ||
          r.question?.order === (q.number || q.order || idx + 1)
      );
      if (resp?.score !== undefined && resp?.score !== null) {
        initial[q.id] = Number(resp.score);
      } else {
        initial[q.id] = '';
      }
    });
    setEssayScores(initial);
  }, [result, essayQuestions]);

  // ---------------------------------------------------------------------------
  // 3. Live Total Score Calculation
  // ---------------------------------------------------------------------------
  const liveScoreData = useMemo(() => {
    if (!result) return { total: 0, pgTotal: 0, essayTotal: 0, maxPossible: 100 };
    let pgScore = 0;
    let essayScore = 0;

    questions.forEach((q, idx) => {
      if (q.type === 'essay') {
        const val = essayScores[q.id];
        if (val !== undefined && val !== '' && !isNaN(Number(val))) {
          essayScore += Number(val);
        }
      } else {
        const resp = (result.responses || []).find(
          (r) =>
            r.question_id === q.id ||
            r.questionId === q.id ||
            r.question?.id === q.id ||
            r.question?.order === (q.number || idx + 1)
        );
        if (resp?.score !== undefined && resp?.score !== null) {
          pgScore += Number(resp.score);
        } else if (resp?.is_correct) {
          pgScore += Number(q.points || 25);
        } else {
          const rawAns =
            result.answers?.[q.id] ??
            result.answers?.[String(q.id)] ??
            result.answers?.[idx + 1];
          let sIdx = -1;
          if (typeof rawAns === 'number') sIdx = rawAns;
          else if (
            typeof rawAns === 'string' &&
            rawAns.length === 1 &&
            rawAns.toLowerCase() >= 'a' &&
            rawAns.toLowerCase() <= 'f'
          ) {
            sIdx = rawAns.toLowerCase().charCodeAt(0) - 97;
          }
          if (sIdx !== -1 && sIdx === q.correctAnswer) {
            pgScore += Number(q.points || 25);
          }
        }
      }
    });

    const total = Math.round((pgScore + essayScore) * 100) / 100;

    return {
      total,
      pgTotal: Math.round(pgScore * 100) / 100,
      essayTotal: Math.round(essayScore * 100) / 100,
      maxPossible: 100
    };
  }, [questions, essayScores, result]);

  const kkm = exam?.kkm || 75;
  const isPassed = liveScoreData.total >= kkm;

  // Unrated essays count
  const unratedCount = useMemo(() => {
    return essayQuestions.filter((q) => essayScores[q.id] === '' || essayScores[q.id] === undefined).length;
  }, [essayQuestions, essayScores]);

  // Filtered Questions stream
  const filteredQuestions = useMemo(() => {
    if (activeFilterTab === 'essay') return questions.filter((q) => q.type === 'essay');
    if (activeFilterTab === 'mc') return questions.filter((q) => q.type !== 'essay');
    return questions;
  }, [questions, activeFilterTab]);

  // ---------------------------------------------------------------------------
  // 4. Grading Handlers
  // ---------------------------------------------------------------------------
  const handleScoreChange = (qId, val, maxPoints) => {
    if (val === '') {
      setEssayScores((prev) => ({ ...prev, [qId]: '' }));
      return;
    }
    const num = Math.min(Math.max(0, Number(val)), maxPoints);
    setEssayScores((prev) => ({ ...prev, [qId]: num }));
  };

  const handleQuickScore = (qId, fraction, maxPoints) => {
    const scoreVal = Math.round(maxPoints * fraction * 10) / 10;
    setEssayScores((prev) => ({ ...prev, [qId]: scoreVal }));
  };

  const handleSubmitGrade = async () => {
    if (!examId || !sessionId) return;

    if (unratedCount > 0) {
      showToast(`Masih ada ${unratedCount} butir soal esai yang belum diberi nilai.`, 'warning');
      return;
    }

    setIsSubmittingGrade(true);
    try {
      const gradesPayload = essayQuestions.map((q) => ({
        question_id: q.id,
        score: Number(essayScores[q.id] || 0)
      }));

      await submitExamGradeApi(examId, sessionId, gradesPayload);
      showToast('Penilaian esai berhasil disimpan dan tuntas! Mengalihkan...', 'success');

      // Update local state to completed
      setResult((prev) => ({
        ...prev,
        score: liveScoreData.total,
        status: 'completed',
        statusLabel: isPassed ? 'Tuntas' : 'Remedial'
      }));

      // Redirect back to exam review / results list
      setTimeout(() => {
        navigate(`/teacher/exams?review=${examId}`, {
          state: {
            toastMessage: `Penilaian esai ${studentName} berhasil disimpan dan tuntas!`,
            toastSeverity: 'success'
          }
        });
      }, 750);
    } catch (err) {
      console.error('Failed to submit manual grade:', err);
      const msg = err?.message || err?.response?.data?.message || 'Gagal menyimpan penilaian. Silakan coba lagi.';
      showToast(msg, 'error');
      setIsSubmittingGrade(false);
    }
  };

  // ---------------------------------------------------------------------------
  // 5. Reset Session Handler (Allow student to retake)
  // ---------------------------------------------------------------------------
  const handleConfirmResetSession = async () => {
    if (!examId || !sessionId) return;
    setIsResetting(true);
    try {
      await resetExamSessionApi(examId, sessionId, resetReason);
      showToast('Sesi ujian siswa berhasil direset. Siswa dapat memulai ulang pengerjaan.', 'success');
      setResetDialogOpen(false);
      setTimeout(() => {
        navigate(`/teacher/exams?review=${examId}`);
      }, 1000);
    } catch (err) {
      console.error('Failed to reset session:', err);
      const msg = err?.message || err?.response?.data?.message || 'Gagal mereset sesi ujian.';
      showToast(msg, 'error');
    } finally {
      setIsResetting(false);
    }
  };

  // Smooth scroll to a question card
  const scrollToQuestion = (idx) => {
    const el = document.getElementById(`question-card-${idx}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  // ---------------------------------------------------------------------------
  // RENDER: Loading Skeleton State
  // ---------------------------------------------------------------------------
  if (isLoading) {
    return (
      <Box sx={{ py: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <CircularProgress size={38} thickness={4} color="primary" />
        <Typography variant="body2" sx={{ color: 'grey.600', mt: 2, fontWeight: 600 }}>
          Memuat lembar jawaban dan data penilaian siswa...
        </Typography>
      </Box>
    );
  }

  const studentName = result?.name || 'Siswa';
  const studentNis = result?.nis || '-';
  const studentClass = result?.className || exam?.course?.class?.name || 'Kelas Siswa';
  const finishTime = result?.formattedSubmittedAt || result?.submittedAt || '-';
  const durationSpent = result?.durationSpent || '-';
  const isNeedsGrading = result?.status === 'needs_grading' || unratedCount > 0;

  return (
    <Box sx={{ pb: 8 }}>
      {/* ─── 1. BREADCRUMB ─── */}
      <DetailBreadcrumb
        backText="Hasil Ujian"
        parentTitle={exam?.title || 'Hasil Ujian'}
        parentPath={`/teacher/exams?review=${examId}`}
        title={`Lembar Jawaban — ${studentName}`}
        onBack={() => navigate(`/teacher/exams?review=${examId}`)}
      />

      {/* ─── 2. TWO-COLUMN MASTER-DETAIL LAYOUT (Questions on Left, Sticky Stats on Right) ─── */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          alignItems: 'flex-start',
          gap: 3,
          width: '100%'
        }}
      >
        {/* ========================================================================= */}
        {/* LEFT COLUMN: QUESTIONS STREAM (Main Viewport)                             */}
        {/* ========================================================================= */}
        <Box sx={{ flex: 1, minWidth: 0, width: '100%' }}>
          {/* Filter Pills Bar */}
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            sx={{ mb: 2.5, flexWrap: 'wrap', gap: 1 }}
          >
            <Stack direction="row" spacing={1}>
              <Chip
                label={`Semua Soal (${questions.length})`}
                onClick={() => setActiveFilterTab('all')}
                color={activeFilterTab === 'all' ? 'primary' : 'default'}
                variant={activeFilterTab === 'all' ? 'filled' : 'outlined'}
                sx={{ fontWeight: 700, borderRadius: '8px', cursor: 'pointer' }}
              />
              {hasEssays && (
                <Chip
                  icon={<IconPencil size="14px" />}
                  label={`Perlu Dinilai Esai (${essayQuestions.length})`}
                  onClick={() => setActiveFilterTab('essay')}
                  color={activeFilterTab === 'essay' ? 'warning' : 'default'}
                  variant={activeFilterTab === 'essay' ? 'filled' : 'outlined'}
                  sx={{
                    fontWeight: 700,
                    borderRadius: '8px',
                    cursor: 'pointer',
                    bgcolor: activeFilterTab === 'essay' ? '#f57c00' : 'transparent',
                    color: activeFilterTab === 'essay' ? '#fff' : 'inherit'
                  }}
                />
              )}
              <Chip
                label={`Pilihan Ganda (${questions.filter((q) => q.type !== 'essay').length})`}
                onClick={() => setActiveFilterTab('mc')}
                color={activeFilterTab === 'mc' ? 'primary' : 'default'}
                variant={activeFilterTab === 'mc' ? 'filled' : 'outlined'}
                sx={{ fontWeight: 700, borderRadius: '8px', cursor: 'pointer' }}
              />
            </Stack>

            <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 600 }}>
              Menampilkan {filteredQuestions.length} butir
            </Typography>
          </Stack>

          {/* Alert if unrated essays exist */}
          {hasEssays && unratedCount > 0 && (
            <Alert
              severity="warning"
              icon={<IconAlertTriangle size="20px" />}
              sx={{
                mb: 3,
                borderRadius: '12px',
                border: '1px solid #ffe0b2',
                bgcolor: '#fffbf0',
                '& .MuiAlert-message': { fontWeight: 500, fontSize: '0.86rem' }
              }}
            >
              Terdapat <strong>{unratedCount} soal esai</strong> yang menunggu penilaian guru. Beri poin nilai pada
              kartu esai di bawah, lalu klik <strong>"Simpan & Tuntaskan Penilaian"</strong> di panel samping.
            </Alert>
          )}

          {/* List of Question Cards */}
          <Stack spacing={2.5}>
            {filteredQuestions.length > 0 ? (
              filteredQuestions.map((q) => {
                const originalIndex = questions.findIndex((item) => item.id === q.id);
                const questionNumber = originalIndex !== -1 ? originalIndex + 1 : 1;
                const isEssay = q.type === 'essay';
                const maxPoints = q.points || 25;

                // Resolve student answer from responses or answers map
                const rawAns =
                  result.answers?.[q.id] ??
                  result.answers?.[String(q.id)] ??
                  result.answers?.[q.number] ??
                  result.answers?.[String(q.number)] ??
                  result.answers?.[questionNumber] ??
                  result.answers?.[String(questionNumber)];

                const resp = (result.responses || []).find(
                  (r) =>
                    r.question_id === q.id ||
                    r.questionId === q.id ||
                    r.question?.id === q.id ||
                    r.question?.order === (q.number || questionNumber)
                );

                const answerValue = rawAns !== undefined ? rawAns : resp?.answer;

                let studentAnswerIdx = -1;
                if (answerValue !== undefined && answerValue !== null && answerValue !== '') {
                  if (typeof answerValue === 'number') {
                    studentAnswerIdx = answerValue;
                  } else if (typeof answerValue === 'string') {
                    const cleaned = answerValue.trim().toLowerCase();
                    if (cleaned.length === 1 && cleaned >= 'a' && cleaned <= 'f') {
                      studentAnswerIdx = cleaned.charCodeAt(0) - 97;
                    } else {
                      const matchedOptIdx = (q.options || []).findIndex(
                        (opt) => (typeof opt === 'string' ? opt : opt?.text || '').toLowerCase() === cleaned
                      );
                      if (matchedOptIdx !== -1) studentAnswerIdx = matchedOptIdx;
                      else if (!isNaN(Number(cleaned))) studentAnswerIdx = Number(cleaned);
                    }
                  }
                }

                const hasAnswered = isEssay
                  ? Boolean(answerValue && String(answerValue).trim() !== '')
                  : studentAnswerIdx !== -1;

                const isCorrect = isEssay
                  ? Number(essayScores[q.id] || 0) > 0
                  : resp?.is_correct !== undefined && resp?.is_correct !== null
                  ? Boolean(resp.is_correct)
                  : hasAnswered && studentAnswerIdx === q.correctAnswer;

                return (
                  <Card
                    id={`question-card-${questionNumber}`}
                    key={q.id || originalIndex}
                    elevation={0}
                    sx={{
                      p: { xs: 2.25, sm: 2.75 },
                      borderRadius: `${borderRadius + 2}px`,
                      bgcolor: 'background.paper',
                      border: '1.5px solid',
                      borderColor: isEssay
                        ? '#fed7aa'
                        : !hasAnswered
                        ? '#e2e8f0'
                        : isCorrect
                        ? '#bbf7d0'
                        : '#fecaca',
                      transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
                      '&:hover': {
                        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.04)'
                      }
                    }}
                  >
                    {/* Header Row: Question Number & Type Badge */}
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                      sx={{ mb: 1.5 }}
                    >
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Box
                          sx={{
                            width: 28,
                            height: 28,
                            borderRadius: '8px',
                            bgcolor: isEssay
                              ? '#ffedd5'
                              : !hasAnswered
                              ? '#f1f5f9'
                              : isCorrect
                              ? '#dcfce7'
                              : '#fee2e2',
                            color: isEssay
                              ? '#c2410c'
                              : !hasAnswered
                              ? '#64748b'
                              : isCorrect
                              ? '#15803d'
                              : '#b91c1c',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 800,
                            fontSize: '0.82rem'
                          }}
                        >
                          {questionNumber}
                        </Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'grey.900' }}>
                          {isEssay ? 'Soal Esai' : 'Pilihan Ganda'}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 500 }}>
                          • Bobot: {maxPoints} Poin
                        </Typography>
                      </Stack>

                      {/* Right Result Badge */}
                      <Chip
                        icon={
                          isEssay ? (
                            <IconPencil size="13px" />
                          ) : isCorrect ? (
                            <IconCheck size="13px" />
                          ) : (
                            <IconX size="13px" />
                          )
                        }
                        label={
                          isEssay
                            ? essayScores[q.id] !== '' && essayScores[q.id] !== undefined
                              ? `${essayScores[q.id]} / ${maxPoints} Poin`
                              : 'Perlu Dinilai'
                            : isCorrect
                            ? `+${maxPoints} Poin (Benar)`
                            : '0 Poin (Salah)'
                        }
                        size="small"
                        sx={{
                          fontWeight: 700,
                          fontSize: '0.72rem',
                          bgcolor: isEssay
                            ? essayScores[q.id] !== '' && essayScores[q.id] !== undefined
                              ? '#e0e7ff'
                              : '#fff3e0'
                            : isCorrect
                            ? '#dcfce7'
                            : '#fee2e2',
                          color: isEssay
                            ? essayScores[q.id] !== '' && essayScores[q.id] !== undefined
                              ? '#3730a3'
                              : '#c2410c'
                            : isCorrect
                            ? '#15803d'
                            : '#b91c1c'
                        }}
                      />
                    </Stack>

                    {/* Question Statement */}
                    <Typography
                      variant="body1"
                      sx={{
                        fontWeight: 600,
                        color: 'grey.900',
                        fontSize: '0.98rem',
                        lineHeight: 1.6,
                        mb: 2.25
                      }}
                    >
                      {q.text}
                    </Typography>

                    {/* ─── Question Type: MULTIPLE CHOICE ─── */}
                    {!isEssay && (
                      <Stack spacing={1}>
                        {(q.options || []).map((opt, optIdx) => {
                          const isStudentChoice = studentAnswerIdx === optIdx;
                          const isCorrectChoice = q.correctAnswer === optIdx;

                          let cardBg = '#f8fafc';
                          let cardBorder = '#e2e8f0';
                          let letterBg = '#e2e8f0';
                          let letterColor = '#475569';
                          let textColor = 'grey.800';

                          if (isCorrectChoice) {
                            cardBg = '#f0fdf4';
                            cardBorder = '#86efac';
                            letterBg = '#22c55e';
                            letterColor = '#ffffff';
                            textColor = '#14532d';
                          } else if (isStudentChoice && !isCorrect) {
                            cardBg = '#fef2f2';
                            cardBorder = '#fca5a5';
                            letterBg = '#ef4444';
                            letterColor = '#ffffff';
                            textColor = '#7f1d1d';
                          }

                          return (
                            <Box
                              key={optIdx}
                              sx={{
                                p: 1.25,
                                px: 1.75,
                                borderRadius: '10px',
                                bgcolor: cardBg,
                                border: '1.5px solid',
                                borderColor: cardBorder,
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center'
                              }}
                            >
                              <Stack direction="row" spacing={1.5} alignItems="center">
                                <Box
                                  sx={{
                                    width: 26,
                                    height: 26,
                                    borderRadius: '6px',
                                    bgcolor: letterBg,
                                    color: letterColor,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontWeight: 800,
                                    fontSize: '0.78rem'
                                  }}
                                >
                                  {String.fromCharCode(65 + optIdx)}
                                </Box>
                                <Typography
                                  variant="body2"
                                  sx={{
                                    fontWeight: isStudentChoice || isCorrectChoice ? 700 : 500,
                                    color: textColor,
                                    fontSize: '0.9rem'
                                  }}
                                >
                                  {typeof opt === 'object' ? opt?.text : opt}
                                </Typography>
                              </Stack>

                              {/* Student Selection Badge */}
                              {isStudentChoice && (
                                <Chip
                                  label={isCorrect ? 'Jawaban Siswa (Tepat)' : 'Pilihan Siswa (Salah)'}
                                  size="small"
                                  sx={{
                                    height: '22px',
                                    fontWeight: 700,
                                    fontSize: '0.68rem',
                                    bgcolor: isCorrect ? '#22c55e' : '#ef4444',
                                    color: '#ffffff'
                                  }}
                                />
                              )}
                            </Box>
                          );
                        })}
                      </Stack>
                    )}

                    {/* ─── Question Type: ESSAY (KOREKSI GURU) ─── */}
                    {isEssay && (
                      <Stack spacing={2}>
                        {/* Student Answer Text Area */}
                        <Box
                          sx={{
                            p: 2,
                            borderRadius: '12px',
                            bgcolor: hasAnswered ? '#f8fafc' : '#f1f5f9',
                            border: '1px solid #cbd5e1'
                          }}
                        >
                          <Typography
                            variant="caption"
                            sx={{ fontWeight: 800, color: 'grey.600', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', mb: 0.5 }}
                          >
                            ✍️ Teks Jawaban Siswa:
                          </Typography>
                          <Typography
                            variant="body1"
                            sx={{
                              color: hasAnswered ? 'grey.900' : 'grey.500',
                              fontStyle: hasAnswered ? 'normal' : 'italic',
                              whiteSpace: 'pre-wrap',
                              fontSize: '0.94rem',
                              lineHeight: 1.6
                            }}
                          >
                            {hasAnswered ? answerValue : '(Siswa tidak mengisikan teks jawaban pada butir esai ini)'}
                          </Typography>
                        </Box>

                        {/* Reference Rubric */}
                        {q.rubric && (
                          <Box
                            sx={{
                              p: 1.75,
                              borderRadius: '10px',
                              bgcolor: '#faf5ff',
                              border: '1px dashed #c084fc'
                            }}
                          >
                            <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 0.5 }}>
                              <IconBook2 size="15px" color={theme.palette.secondary.main} />
                              <Typography variant="caption" sx={{ fontWeight: 700, color: 'secondary.dark' }}>
                                Pedoman Rubrik & Kunci Acuan Guru:
                              </Typography>
                            </Stack>
                            <Typography variant="caption" sx={{ color: 'secondary.dark', whiteSpace: 'pre-wrap', lineHeight: 1.5, display: 'block' }}>
                              {q.rubric}
                            </Typography>
                          </Box>
                        )}

                        {/* Interactive Grading Controller Box */}
                        <Box
                          sx={{
                            p: 2,
                            borderRadius: '12px',
                            bgcolor: '#fffbf0',
                            border: '1.5px solid #fed7aa'
                          }}
                        >
                          <Stack
                            direction={{ xs: 'column', sm: 'row' }}
                            justifyContent="space-between"
                            alignItems={{ xs: 'flex-start', sm: 'center' }}
                            spacing={1.5}
                          >
                            <Box>
                              <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#9a3412' }}>
                                Beri Nilai Soal Esai Ini:
                              </Typography>
                              <Typography variant="caption" sx={{ color: '#c2410c' }}>
                                Rentang nilai: 0 sampai maksimal {maxPoints} poin
                              </Typography>
                            </Box>

                            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ width: { xs: '100%', sm: 'auto' } }}>
                              <TextField
                                size="small"
                                type="number"
                                value={essayScores[q.id] ?? ''}
                                onChange={(e) => handleScoreChange(q.id, e.target.value, maxPoints)}
                                inputProps={{ min: 0, max: maxPoints, step: 0.5 }}
                                InputProps={{
                                  endAdornment: (
                                    <InputAdornment position="end">
                                      <Typography variant="caption" sx={{ fontWeight: 800, color: 'grey.600' }}>
                                        / {maxPoints}
                                      </Typography>
                                    </InputAdornment>
                                  )
                                }}
                                sx={{
                                  width: 130,
                                  bgcolor: '#ffffff',
                                  borderRadius: '8px'
                                }}
                              />

                              {/* Quick Score Shortcuts */}
                              <Stack direction="row" spacing={0.75}>
                                <Button
                                  size="small"
                                  variant="outlined"
                                  color="error"
                                  onClick={() => handleQuickScore(q.id, 0, maxPoints)}
                                  sx={{ minWidth: 'auto', px: 1, py: 0.5, fontSize: '0.72rem', fontWeight: 700 }}
                                >
                                  0 Poin
                                </Button>
                                <Button
                                  size="small"
                                  variant="outlined"
                                  color="warning"
                                  onClick={() => handleQuickScore(q.id, 0.5, maxPoints)}
                                  sx={{ minWidth: 'auto', px: 1, py: 0.5, fontSize: '0.72rem', fontWeight: 700 }}
                                >
                                  50%
                                </Button>
                                <Button
                                  size="small"
                                  variant="outlined"
                                  color="success"
                                  onClick={() => handleQuickScore(q.id, 1, maxPoints)}
                                  sx={{ minWidth: 'auto', px: 1, py: 0.5, fontSize: '0.72rem', fontWeight: 700 }}
                                >
                                  Maksimal
                                </Button>
                              </Stack>
                            </Stack>
                          </Stack>
                        </Box>
                      </Stack>
                    )}
                  </Card>
                );
              })
            ) : (
              <Box sx={{ py: 6, textAlign: 'center' }}>
                <Typography variant="body1" sx={{ color: 'grey.500' }}>
                  Tidak ada butir soal dalam filter ini.
                </Typography>
              </Box>
            )}
          </Stack>
        </Box>

        {/* ========================================================================= */}
        {/* RIGHT COLUMN: STICKY WORKSPACE SIDEBAR (Statistik, Nilai & Navigasi)     */}
        {/* ========================================================================= */}
        <Box
          sx={{
            width: { xs: '100%', md: 320, lg: 350 },
            flexShrink: 0,
            position: { md: 'sticky' },
            top: { md: 84 },
            alignSelf: 'flex-start'
          }}
        >
          <Box
            sx={{
              maxHeight: { md: 'calc(100vh - 100px)' },
              overflowY: { md: 'auto' },
              pr: { md: 0.5 },
              '&::-webkit-scrollbar': { width: '4px' },
              '&::-webkit-scrollbar-thumb': { bgcolor: 'rgba(0,0,0,0.15)', borderRadius: '4px' }
            }}
          >
            <Stack spacing={2.5}>
              {/* Card 1: Student Identity & Meta */}
              <Card
                elevation={0}
                sx={{
                  p: 2.5,
                  borderRadius: `${borderRadius + 2}px`,
                  bgcolor: 'background.paper',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 2px 10px rgba(0, 0, 0, 0.03)'
                }}
              >
                <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
                  <Avatar
                    sx={{
                      width: 50,
                      height: 50,
                      borderRadius: '14px',
                      bgcolor: 'primary.light',
                      color: 'primary.main',
                      fontWeight: 800,
                      fontSize: '1.25rem'
                    }}
                  >
                    {studentName.charAt(0)}
                  </Avatar>
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography
                      variant="h4"
                      sx={{
                        fontWeight: 800,
                        color: 'grey.900',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {studentName}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 600, display: 'block' }}>
                      NIS: {studentNis} • {studentClass}
                    </Typography>
                  </Box>
                </Stack>

                <Divider sx={{ mb: 2 }} />

                <Stack spacing={1.25}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Stack direction="row" spacing={0.75} alignItems="center">
                      <IconCalendar size="15px" color="#64748b" />
                      <Typography variant="caption" sx={{ color: 'grey.600', fontWeight: 500 }}>
                        Waktu Selesai
                      </Typography>
                    </Stack>
                    <Typography variant="caption" sx={{ fontWeight: 600, color: 'grey.900' }}>
                      {finishTime}
                    </Typography>
                  </Stack>

                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Stack direction="row" spacing={0.75} alignItems="center">
                      <IconClock size="15px" color="#64748b" />
                      <Typography variant="caption" sx={{ color: 'grey.600', fontWeight: 500 }}>
                        Durasi Mengerjakan
                      </Typography>
                    </Stack>
                    <Typography variant="caption" sx={{ fontWeight: 600, color: 'grey.900' }}>
                      {durationSpent}
                    </Typography>
                  </Stack>

                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="caption" sx={{ color: 'grey.600', fontWeight: 500 }}>
                      Status Sesi
                    </Typography>
                    <Chip
                      label={isNeedsGrading ? 'Perlu Dinilai' : isPassed ? 'Tuntas' : 'Remedial'}
                      size="small"
                      sx={{
                        height: '22px',
                        fontWeight: 700,
                        fontSize: '0.68rem',
                        bgcolor: isNeedsGrading ? '#fff3e0' : isPassed ? '#dcfce7' : '#fee2e2',
                        color: isNeedsGrading ? '#c2410c' : isPassed ? '#15803d' : '#b91c1c'
                      }}
                    />
                  </Stack>
                </Stack>
              </Card>

              {/* Card 2: Live Recalculated Score & KKM Gauge */}
              <Card
                elevation={0}
                sx={{
                  p: 2.5,
                  borderRadius: `${borderRadius + 2}px`,
                  bgcolor: 'background.paper',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 2px 10px rgba(0, 0, 0, 0.03)'
                }}
              >
                <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 700, letterSpacing: '0.5px' }}>
                  HASIL & NILAI AKHIR
                </Typography>

                <Stack direction="row" justifyContent="space-between" alignItems="baseline" sx={{ my: 1 }}>
                  <Typography
                    variant="h1"
                    sx={{
                      fontWeight: 900,
                      fontSize: '2.5rem',
                      lineHeight: 1,
                      color: isPassed ? 'primary.main' : 'error.main'
                    }}
                  >
                    {liveScoreData.total}
                    <span style={{ fontSize: '1.1rem', color: '#94a3b8', fontWeight: 600 }}> / 100</span>
                  </Typography>

                  <Chip
                    label={isPassed ? 'Tuntas KKM' : 'Di Bawah KKM'}
                    size="small"
                    sx={{
                      fontWeight: 700,
                      bgcolor: isPassed ? '#e8f5e9' : '#ffebee',
                      color: isPassed ? '#2e7d32' : '#c62828'
                    }}
                  />
                </Stack>

                {/* Progress bar vs KKM */}
                <Box sx={{ my: 1.5 }}>
                  <LinearProgress
                    variant="determinate"
                    value={Math.min(100, liveScoreData.total)}
                    sx={{
                      height: 8,
                      borderRadius: 4,
                      bgcolor: '#f1f5f9',
                      '& .MuiLinearProgress-bar': {
                        bgcolor: isPassed ? 'primary.main' : 'error.main',
                        borderRadius: 4
                      }
                    }}
                  />
                  <Stack direction="row" justifyContent="space-between" sx={{ mt: 0.5 }}>
                    <Typography variant="caption" sx={{ color: 'grey.500', fontSize: '0.7rem' }}>
                      KKM Ujian: {kkm}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'grey.500', fontSize: '0.7rem' }}>
                      {liveScoreData.total}%
                    </Typography>
                  </Stack>
                </Box>

                <Divider sx={{ my: 1.5 }} />

                {/* Breakdown metrics */}
                <Stack spacing={0.75}>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="caption" sx={{ color: 'grey.600' }}>
                      Poin Pilihan Ganda (Otomatis)
                    </Typography>
                    <Typography variant="caption" sx={{ fontWeight: 700, color: 'grey.900' }}>
                      {liveScoreData.pgTotal} Poin
                    </Typography>
                  </Stack>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="caption" sx={{ color: 'grey.600' }}>
                      Poin Esai (Koreksi Guru)
                    </Typography>
                    <Typography variant="caption" sx={{ fontWeight: 700, color: 'secondary.dark' }}>
                      {liveScoreData.essayTotal} Poin
                    </Typography>
                  </Stack>
                </Stack>
              </Card>

              {/* Card 3: Question Navigation Matrix (Quick Jump) */}
              <Card
                elevation={0}
                sx={{
                  p: 2.25,
                  borderRadius: `${borderRadius + 2}px`,
                  bgcolor: 'background.paper',
                  border: '1px solid #e2e8f0'
                }}
              >
                <Typography variant="caption" sx={{ color: 'grey.600', fontWeight: 700, letterSpacing: '0.5px', display: 'block', mb: 1.5 }}>
                  DAFTAR NOMOR SOAL
                </Typography>

                <Grid container spacing={1}>
                  {questions.map((q, idx) => {
                    const qNum = idx + 1;
                    const isEssay = q.type === 'essay';

                    // Result check
                    const resp = (result.responses || []).find(
                      (r) =>
                        r.question_id === q.id ||
                        r.questionId === q.id ||
                        r.question?.id === q.id ||
                        r.question?.order === qNum
                    );
                    const isEssayRated = isEssay && essayScores[q.id] !== '' && essayScores[q.id] !== undefined;

                    let btnBg = '#f1f5f9';
                    let btnColor = '#475569';
                    let btnBorder = '#e2e8f0';

                    if (isEssay) {
                      if (isEssayRated) {
                        btnBg = '#e0e7ff';
                        btnColor = '#3730a3';
                        btnBorder = '#c7d2fe';
                      } else {
                        btnBg = '#ffedd5';
                        btnColor = '#c2410c';
                        btnBorder = '#fed7aa';
                      }
                    } else if (resp?.is_correct) {
                      btnBg = '#dcfce7';
                      btnColor = '#15803d';
                      btnBorder = '#bbf7d0';
                    } else if (resp?.is_correct === false) {
                      btnBg = '#fee2e2';
                      btnColor = '#b91c1c';
                      btnBorder = '#fecaca';
                    }

                    return (
                      <Grid item xs={3} sm={2.4} lg={3} key={q.id || idx}>
                        <Tooltip title={isEssay ? `Soal ${qNum} (Esai)` : `Soal ${qNum} (PG)`} arrow>
                          <Button
                            fullWidth
                            size="small"
                            onClick={() => scrollToQuestion(qNum)}
                            sx={{
                              p: 0.75,
                              minWidth: 'auto',
                              borderRadius: '8px',
                              bgcolor: btnBg,
                              color: btnColor,
                              border: '1px solid',
                              borderColor: btnBorder,
                              fontWeight: 800,
                              fontSize: '0.8rem',
                              '&:hover': {
                                bgcolor: btnBg,
                                opacity: 0.85
                              }
                            }}
                          >
                            {qNum}
                          </Button>
                        </Tooltip>
                      </Grid>
                    );
                  })}
                </Grid>

                {/* Legend */}
                <Stack direction="row" spacing={1.5} sx={{ mt: 2, flexWrap: 'wrap', gap: 0.5 }}>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <Box sx={{ width: 10, height: 10, borderRadius: '3px', bgcolor: '#22c55e' }} />
                    <Typography variant="caption" sx={{ color: 'grey.600', fontSize: '0.68rem' }}>Benar</Typography>
                  </Stack>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <Box sx={{ width: 10, height: 10, borderRadius: '3px', bgcolor: '#ef4444' }} />
                    <Typography variant="caption" sx={{ color: 'grey.600', fontSize: '0.68rem' }}>Salah</Typography>
                  </Stack>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <Box sx={{ width: 10, height: 10, borderRadius: '3px', bgcolor: '#f97316' }} />
                    <Typography variant="caption" sx={{ color: 'grey.600', fontSize: '0.68rem' }}>Perlu Nilai</Typography>
                  </Stack>
                </Stack>
              </Card>

              {/* Card 4: Main Actions */}
              <Stack spacing={1.5}>
                {hasEssays && (
                  <Button
                    variant="contained"
                    size="large"
                    fullWidth
                    disabled={isSubmittingGrade}
                    onClick={handleSubmitGrade}
                    startIcon={
                      isSubmittingGrade ? (
                        <CircularProgress size={18} color="inherit" />
                      ) : (
                        <IconDeviceFloppy size="20px" />
                      )
                    }
                    sx={{
                      borderRadius: '12px',
                      fontWeight: 800,
                      py: 1.4,
                      fontSize: '0.95rem',
                      textTransform: 'none',
                      bgcolor: 'primary.main',
                      boxShadow: '0 3px 0 #512da8',
                      '&:hover': { bgcolor: 'primary.dark' }
                    }}
                  >
                    {isSubmittingGrade ? 'Menyimpan Nilai...' : 'Simpan & Tuntaskan Penilaian'}
                  </Button>
                )}

                <Button
                  variant="outlined"
                  color="inherit"
                  fullWidth
                  onClick={() => navigate(`/teacher/exams?review=${examId}`)}
                  startIcon={<IconArrowLeft size="18px" />}
                  sx={{
                    borderRadius: '12px',
                    fontWeight: 700,
                    py: 1.1,
                    textTransform: 'none'
                  }}
                >
                  Kembali ke Daftar Siswa
                </Button>

                {/* Emergency Session Reset */}
                <Button
                  variant="text"
                  color="error"
                  fullWidth
                  onClick={() => setResetDialogOpen(true)}
                  startIcon={<IconRefresh size="16px" />}
                  sx={{
                    fontWeight: 600,
                    textTransform: 'none',
                    fontSize: '0.82rem',
                    color: 'error.main'
                  }}
                >
                  Reset Ujian Siswa Ini
                </Button>
              </Stack>
            </Stack>
          </Box>
        </Box>
      </Box>

      {/* ─── RESET CONFIRMATION MODAL ─── */}
      <Dialog
        open={resetDialogOpen}
        onClose={() => !isResetting && setResetDialogOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: '16px' } }}
      >
        <DialogTitle sx={{ fontWeight: 800, color: 'error.main', display: 'flex', alignItems: 'center', gap: 1 }}>
          <IconAlertTriangle size="22px" />
          Reset Sesi Ujian Siswa?
        </DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ color: 'grey.700', fontSize: '0.92rem', mb: 2 }}>
            Tindakan ini akan menghapus sesi pengerjaan <strong>{studentName}</strong> saat ini dan mengizinkan siswa
            untuk mengerjakan ulang ujian dari awal. Pastikan Anda hanya melakukan ini jika siswa mengalami kendala teknis resmi.
          </DialogContentText>
          <TextField
            fullWidth
            label="Alasan Reset Sesi (Opsional)"
            size="small"
            value={resetReason}
            onChange={(e) => setResetReason(e.target.value)}
            placeholder="Contoh: Terkendala mati lampu saat ujian"
          />
        </DialogContent>
        <DialogActions sx={{ p: 2.5, pt: 1 }}>
          <Button
            variant="outlined"
            color="inherit"
            disabled={isResetting}
            onClick={() => setResetDialogOpen(false)}
            sx={{ fontWeight: 600, borderRadius: '8px' }}
          >
            Batal
          </Button>
          <Button
            variant="contained"
            color="error"
            disabled={isResetting}
            onClick={handleConfirmResetSession}
            startIcon={isResetting ? <CircularProgress size={16} color="inherit" /> : <IconRefresh size="16px" />}
            sx={{ fontWeight: 700, borderRadius: '8px' }}
          >
            {isResetting ? 'Mereset Sesi...' : 'Ya, Reset Ujian Siswa'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Global Toast Snackbar */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        sx={{ zIndex: 9999 }}
      >
        <Alert
          onClose={handleCloseToast}
          severity={toast.severity}
          variant="filled"
          sx={{
            width: '100%',
            borderRadius: '10px',
            fontWeight: 600,
            boxShadow: '0 4px 16px rgba(0,0,0,0.18)'
          }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

// ==============================|| STUDENT EXAM ANSWER SHEET & GRADING MODAL ||============================== //

import { useState, useEffect, useMemo } from 'react';
import PropTypes from 'prop-types';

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

// assets & icons
import {
  IconCheck,
  IconX,
  IconDeviceFloppy,
  IconPencil,
  IconBook2,
} from "@tabler/icons-react";

// project imports
import Modal from 'ui-component/extended/Modal';
import useConfig from 'hooks/useConfig';
import { submitExamGradeApi } from 'api/exams';

export default function AnswerSheetModal({
  open,
  onClose,
  result,
  exam,
  onGraded
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  const [essayScores, setEssayScores] = useState({});
  const [isSubmittingGrade, setIsSubmittingGrade] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const questions = useMemo(() => exam?.questions || [], [exam]);

  // Extract essay questions
  const essayQuestions = useMemo(() => {
    return questions.filter((q) => q.type === 'essay');
  }, [questions]);

  const hasEssays = essayQuestions.length > 0;

  // Initialize essay scores from result.responses or result.answers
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
    setErrorMessage('');
    setSuccessMessage('');
  }, [result, essayQuestions]);

  // Live recalculated score
  const liveTotalScore = useMemo(() => {
    if (!result) return 0;
    let total = 0;
    questions.forEach((q, idx) => {
      if (q.type === 'essay') {
        const val = essayScores[q.id];
        if (val !== undefined && val !== '' && !isNaN(Number(val))) {
          total += Number(val);
        }
      } else {
        // Multiple Choice question: check score from server response or evaluate answer
        const resp = (result.responses || []).find(
          (r) =>
            r.question_id === q.id ||
            r.questionId === q.id ||
            r.question?.id === q.id ||
            r.question?.order === (q.number || idx + 1)
        );
        if (resp?.score !== undefined && resp?.score !== null) {
          total += Number(resp.score);
        } else if (resp?.is_correct) {
          total += Number(q.points || 25);
        } else {
          // fallback check with correctAnswer
          const rawAns =
            result.answers?.[q.id] ??
            result.answers?.[String(q.id)] ??
            result.answers?.[idx + 1];
          let sIdx = -1;
          if (typeof rawAns === 'number') sIdx = rawAns;
          else if (typeof rawAns === 'string' && rawAns.length === 1 && rawAns.toLowerCase() >= 'a' && rawAns.toLowerCase() <= 'f') {
            sIdx = rawAns.toLowerCase().charCodeAt(0) - 97;
          }
          if (sIdx !== -1 && sIdx === q.correctAnswer) {
            total += Number(q.points || 25);
          }
        }
      }
    });
    return Math.round(total * 100) / 100;
  }, [questions, essayScores, result]);

  if (!result || !exam) return null;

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
    const sessionId = result.sessionId || result.id;
    if (!exam?.id || !sessionId) {
      setErrorMessage('ID sesi ujian tidak valid.');
      return;
    }

    // Validate that all essay questions have been given a score
    const unrated = essayQuestions.find((q) => essayScores[q.id] === '' || essayScores[q.id] === undefined);
    if (unrated) {
      setErrorMessage(`Silakan masukkan nilai untuk butir Soal Esai terlebih dahulu.`);
      return;
    }

    setIsSubmittingGrade(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const gradesPayload = essayQuestions.map((q) => ({
        question_id: q.id,
        score: Number(essayScores[q.id] || 0)
      }));

      await submitExamGradeApi(exam.id, sessionId, gradesPayload);
      setSuccessMessage('Penilaian esai berhasil disimpan dan tuntas!');
      if (onGraded) {
        onGraded({
          sessionId,
          finalScore: liveTotalScore,
          grades: gradesPayload
        });
      }
    } catch (err) {
      console.error('Failed to submit manual grade:', err);
      const msg = err?.message || err?.response?.data?.message || 'Gagal menyimpan penilaian. Silakan coba lagi.';
      setErrorMessage(msg);
    } finally {
      setIsSubmittingGrade(false);
    }
  };

  const kkm = exam.kkm || 75;
  const isPassed = liveTotalScore >= kkm;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Lembar Jawaban & Penilaian Siswa"
      subtitle={`Hasil pengerjaan dan koreksi evaluasi ${exam.title}.`}
      maxWidth="md"
      sx={{ borderRadius: `${borderRadius}px` }}
    >
      <Box sx={{ pt: 1, pb: 1 }}>
        {errorMessage && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setErrorMessage('')}>
            {errorMessage}
          </Alert>
        )}

        {successMessage && (
          <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccessMessage('')}>
            {successMessage}
          </Alert>
        )}

        {/* Student Score Header Banner */}
        <Card
          elevation={0}
          sx={{
            p: 2.25,
            mb: 2.5,
            bgcolor: 'grey.50',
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
            <Stack direction="row" spacing={2} alignItems="center">
              <Avatar sx={{ bgcolor: 'primary.light', color: 'primary.main', fontWeight: 800, width: 48, height: 48 }}>
                {result.name.charAt(0)}
              </Avatar>
              <Box>
                <Typography variant="h4" sx={{ fontWeight: 800, color: 'grey.900' }}>
                  {result.name}
                </Typography>
                <Typography variant="caption" sx={{ color: 'grey.600', fontWeight: 500 }}>
                  NIS: {result.nis} • Waktu Selesai: {result.submittedAt} (Durasi: {result.durationSpent})
                </Typography>
              </Box>
            </Stack>

            <Stack direction="row" spacing={1.5} alignItems="center">
              <Box sx={{ textAlign: 'right' }}>
                <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 600, display: 'block' }}>
                  NILAI AKHIR
                </Typography>
                <Typography
                  variant="h2"
                  sx={{
                    fontWeight: 800,
                    color: isPassed ? 'primary.main' : 'error.main'
                  }}
                >
                  {liveTotalScore} <span style={{ fontSize: '0.9rem', color: '#9e9e9e' }}>/ 100</span>
                </Typography>
              </Box>

              <Chip
                label={result.status === 'needs_grading' && !successMessage ? 'Perlu Dinilai' : isPassed ? 'Tuntas' : 'Remedial'}
                size="small"
                sx={{
                  fontWeight: 700,
                  bgcolor:
                    result.status === 'needs_grading' && !successMessage
                      ? '#fff3e0'
                      : isPassed
                      ? '#e8f5e9'
                      : 'orange.light',
                  color:
                    result.status === 'needs_grading' && !successMessage
                      ? '#e65100'
                      : isPassed
                      ? '#2e7d32'
                      : 'orange.dark'
                }}
              />
            </Stack>
          </Stack>
        </Card>

        {/* Question-by-Question Detailed List */}
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'grey.900' }}>
            Rincian Jawaban Butir Soal:
          </Typography>
          {hasEssays && (
            <Chip
              icon={<IconPencil size="14px" />}
              label={`${essayQuestions.length} Soal Esai Perlu Koreksi`}
              size="small"
              color="warning"
              variant="outlined"
              sx={{ fontWeight: 600, fontSize: '0.72rem' }}
            />
          )}
        </Stack>

        <Stack spacing={2} sx={{ maxHeight: 420, overflowY: 'auto', pr: 1 }}>
          {questions.length > 0 ? (
            questions.map((q, idx) => {
              // 1. Try finding answer in result.answers map
              const rawAns =
                result.answers?.[q.id] ??
                result.answers?.[String(q.id)] ??
                result.answers?.[q.number] ??
                result.answers?.[String(q.number)] ??
                result.answers?.[idx + 1] ??
                result.answers?.[String(idx + 1)];

              // 2. Also search in result.responses array
              const resp = (result.responses || []).find(
                (r) =>
                  r.question_id === q.id ||
                  r.questionId === q.id ||
                  r.question?.id === q.id ||
                  r.question?.order === (q.number || idx + 1)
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

              const isEssay = q.type === 'essay';
              const maxPoints = q.points || 25;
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
                  key={q.id || idx}
                  elevation={0}
                  sx={{
                    p: 2,
                    borderRadius: `${borderRadius}px`,
                    border: `1px solid ${
                      isEssay
                        ? '#ffe0b2'
                        : !hasAnswered
                        ? theme.palette.grey[300]
                        : isCorrect
                        ? '#c8e6c9'
                        : '#ffcdd2'
                    }`,
                    bgcolor: isEssay
                      ? '#fffdfa'
                      : !hasAnswered
                      ? 'grey.50'
                      : isCorrect
                      ? '#fbfdfb'
                      : '#fffbfa'
                  }}
                >
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 1 }}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Chip
                        icon={isEssay ? <IconPencil size="14px" /> : !hasAnswered ? <IconX size="14px" /> : isCorrect ? <IconCheck size="14px" /> : <IconX size="14px" />}
                        label={isEssay ? `Soal ${idx + 1} (Esai)` : `Soal ${idx + 1} (PG)`}
                        size="small"
                        sx={{
                          fontWeight: 700,
                          bgcolor: isEssay
                            ? '#fff3e0'
                            : !hasAnswered
                            ? 'grey.200'
                            : isCorrect
                            ? '#e8f5e9'
                            : '#ffebee',
                          color: isEssay
                            ? '#e65100'
                            : !hasAnswered
                            ? 'grey.700'
                            : isCorrect
                            ? '#2e7d32'
                            : '#c62828'
                        }}
                      />
                      <Typography
                        variant="caption"
                        sx={{
                          fontWeight: 600,
                          color: isEssay
                            ? 'warning.dark'
                            : !hasAnswered
                            ? 'grey.600'
                            : isCorrect
                            ? 'success.dark'
                            : 'error.dark'
                        }}
                      >
                        {isEssay
                          ? !hasAnswered
                            ? 'Tidak Dijawab oleh Siswa (Bobot: ' + maxPoints + ' Poin)'
                            : `Bobot Maksimal: ${maxPoints} Poin`
                          : !hasAnswered
                          ? 'Tidak Dijawab'
                          : isCorrect
                          ? `+${q.points || 25} Poin (Benar)`
                          : `0 Poin (Salah)`}
                      </Typography>
                    </Stack>
                  </Stack>

                  <Typography variant="body2" sx={{ fontWeight: 600, color: 'grey.900', mb: 1.5 }}>
                    {q.text}
                  </Typography>

                  {(q.image_url || q.imageUrl) && (
                    <Box
                      component="img"
                      src={q.image_url || q.imageUrl}
                      alt="Gambar Soal"
                      sx={{
                        maxWidth: '100%',
                        maxHeight: 220,
                        objectFit: 'contain',
                        borderRadius: '8px',
                        border: `1px solid ${theme.palette.grey[300]}`,
                        p: 0.5,
                        my: 1,
                        display: 'block'
                      }}
                    />
                  )}

                  {isEssay ? (
                    <Box sx={{ mt: 1 }}>
                      {/* Student's Essay Answer Box */}
                      <Box
                        sx={{
                          p: 1.75,
                          borderRadius: '8px',
                          bgcolor: hasAnswered ? 'background.paper' : 'grey.100',
                          border: `1.5px solid ${hasAnswered ? theme.palette.grey[300] : theme.palette.grey[200]}`,
                          mb: 1.5
                        }}
                      >
                        <Typography variant="caption" sx={{ fontWeight: 700, color: 'grey.700', display: 'block', mb: 0.5 }}>
                          Jawaban Teks Siswa:
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{
                            color: hasAnswered ? 'grey.900' : 'grey.500',
                            fontStyle: hasAnswered ? 'normal' : 'italic',
                            whiteSpace: 'pre-wrap',
                            lineHeight: 1.6
                          }}
                        >
                          {hasAnswered ? answerValue : '(Siswa tidak mengisikan teks jawaban pada butir soal ini)'}
                        </Typography>
                      </Box>

                      {/* Rubric / Answer Key Reference for Teacher */}
                      {q.rubric && (
                        <Box
                          sx={{
                            p: 1.5,
                            borderRadius: '8px',
                            bgcolor: 'secondary.light',
                            border: `1px dashed ${theme.palette.secondary.main}`,
                            mb: 2
                          }}
                        >
                          <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 0.5 }}>
                            <IconBook2 size="15px" color={theme.palette.secondary.dark} />
                            <Typography variant="caption" sx={{ fontWeight: 700, color: 'secondary.dark' }}>
                              Pedoman Rubrik / Kunci Acuan Guru:
                            </Typography>
                          </Stack>
                          <Typography variant="caption" sx={{ color: 'secondary.dark', whiteSpace: 'pre-wrap', display: 'block', lineHeight: 1.5 }}>
                            {q.rubric}
                          </Typography>
                        </Box>
                      )}

                      {/* Interactive Teacher Grading Panel */}
                      <Box
                        sx={{
                          p: 2,
                          borderRadius: '10px',
                          bgcolor: '#fff8e1',
                          border: '1.5px solid #ffe082'
                        }}
                      >
                        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#b78103', mb: 1.25 }}>
                          Input Nilai Koreksi Guru:
                        </Typography>

                        <Stack
                          direction={{ xs: 'column', sm: 'row' }}
                          spacing={2}
                          alignItems={{ xs: 'flex-start', sm: 'center' }}
                        >
                          <TextField
                            size="small"
                            type="number"
                            label="Poin Nilai"
                            value={essayScores[q.id] ?? ''}
                            onChange={(e) => handleScoreChange(q.id, e.target.value, maxPoints)}
                            inputProps={{ min: 0, max: maxPoints, step: 0.5 }}
                            InputProps={{
                              endAdornment: (
                                <InputAdornment position="end">
                                  <Typography variant="caption" sx={{ fontWeight: 700, color: 'grey.600' }}>
                                    / {maxPoints}
                                  </Typography>
                                </InputAdornment>
                              )
                            }}
                            sx={{
                              width: { xs: '100%', sm: 160 },
                              bgcolor: 'background.paper',
                              borderRadius: '8px'
                            }}
                          />

                          {/* Quick Score Shortcuts */}
                          <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 0.5 }}>
                            <Button
                              size="small"
                              variant="outlined"
                              color="error"
                              onClick={() => handleQuickScore(q.id, 0, maxPoints)}
                              sx={{ minWidth: 'auto', px: 1, py: 0.4, fontSize: '0.75rem', fontWeight: 600 }}
                            >
                              0 Poin
                            </Button>
                            <Button
                              size="small"
                              variant="outlined"
                              color="warning"
                              onClick={() => handleQuickScore(q.id, 0.5, maxPoints)}
                              sx={{ minWidth: 'auto', px: 1, py: 0.4, fontSize: '0.75rem', fontWeight: 600 }}
                            >
                              50% ({Math.round(maxPoints * 0.5)})
                            </Button>
                            <Button
                              size="small"
                              variant="outlined"
                              color="success"
                              onClick={() => handleQuickScore(q.id, 1, maxPoints)}
                              sx={{ minWidth: 'auto', px: 1, py: 0.4, fontSize: '0.75rem', fontWeight: 600 }}
                            >
                              Maksimal ({maxPoints})
                            </Button>
                          </Stack>
                        </Stack>
                      </Box>
                    </Box>
                  ) : (
                    <Stack spacing={0.75}>
                      {(q.options || []).map((opt, optIdx) => {
                        const isStudentChoice = studentAnswerIdx === optIdx;
                        const isCorrectChoice = q.correctAnswer === optIdx;

                        let optBg = 'transparent';
                        let optColor = 'grey.800';
                        let optBorder = 'transparent';

                        if (isCorrectChoice) {
                          optBg = '#e8f5e9';
                          optColor = '#1b5e20';
                          optBorder = '#a5d6a7';
                        } else if (isStudentChoice && !isCorrect) {
                          optBg = '#ffebee';
                          optColor = '#b71c1c';
                          optBorder = '#ef9a9a';
                        }

                        return (
                          <Box
                            key={optIdx}
                            sx={{
                              px: 1.5,
                              py: 0.75,
                              borderRadius: '6px',
                              bgcolor: optBg,
                              border: `1px solid ${optBorder}`,
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center'
                            }}
                          >
                            <Typography variant="caption" sx={{ fontWeight: isStudentChoice || isCorrectChoice ? 700 : 500, color: optColor }}>
                              <strong>{String.fromCharCode(65 + optIdx)}.</strong> {typeof opt === 'object' ? opt?.text : opt}
                            </Typography>

                            {isStudentChoice && (
                              <Chip
                                label={isCorrect ? 'Jawaban Siswa (Tepat)' : 'Pilihan Siswa'}
                                size="small"
                                sx={{
                                  height: '18px',
                                  fontSize: '0.65rem',
                                  fontWeight: 700,
                                  bgcolor: isCorrect ? '#c8e6c9' : '#ffcdd2',
                                  color: isCorrect ? '#1b5e20' : '#b71c1c'
                                }}
                              />
                            )}
                          </Box>
                        );
                      })}
                    </Stack>
                  )}
                </Card>
              );
            })
          ) : (
            <Box sx={{ py: 4, textAlign: 'center' }}>
              <Typography variant="body2" sx={{ color: 'grey.400' }}>
                Lembar butir soal tidak ditemukan.
              </Typography>
            </Box>
          )}
        </Stack>

        {/* Modal Action Footer */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 3, pt: 2, borderTop: 1, borderColor: 'divider' }}>
          <Button variant="outlined" color="inherit" onClick={onClose} sx={{ fontWeight: 600 }}>
            Tutup
          </Button>

          {hasEssays && (
            <Button
              variant="contained"
              color="primary"
              disabled={isSubmittingGrade}
              onClick={handleSubmitGrade}
              startIcon={isSubmittingGrade ? <CircularProgress size={16} color="inherit" /> : <IconDeviceFloppy size="18px" />}
              sx={{
                fontWeight: 700,
                px: 2.5,
                bgcolor: 'primary.main',
                '&:hover': { bgcolor: 'primary.dark' }
              }}
            >
              {isSubmittingGrade ? 'Menyimpan Nilai...' : 'Simpan & Tuntaskan Penilaian'}
            </Button>
          )}
        </Box>
      </Box>
    </Modal>
  );
}

AnswerSheetModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  result: PropTypes.object,
  exam: PropTypes.object,
  onGraded: PropTypes.func
};

// ==============================|| STUDENT EXAM ANSWER SHEET MODAL ||============================== //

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

// assets & icons
import {
  IconCheck,
  IconX
} from '@tabler/icons-react';

// project imports
import Modal from 'ui-component/extended/Modal';
import useConfig from 'hooks/useConfig';

export default function AnswerSheetModal({
  open,
  onClose,
  result,
  exam
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  if (!result || !exam) return null;

  const questions = exam.questions || [];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Lembar Jawaban Ujian Siswa"
      subtitle={`Hasil pengerjaan evaluasi ${exam.title}.`}
      maxWidth="md"
      sx={{ borderRadius: `${borderRadius}px` }}
    >
      <Box sx={{ pt: 1, pb: 1 }}>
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
                    color: result.score >= (exam.kkm || 75) ? 'primary.main' : 'error.main'
                  }}
                >
                  {result.score} <span style={{ fontSize: '0.9rem', color: '#9e9e9e' }}>/ 100</span>
                </Typography>
              </Box>

              <Chip
                label={result.status || (result.score >= (exam.kkm || 75) ? 'Tuntas' : 'Remedial')}
                size="small"
                sx={{
                  fontWeight: 700,
                  bgcolor: result.score >= (exam.kkm || 75) ? '#e8f5e9' : 'orange.light',
                  color: result.score >= (exam.kkm || 75) ? '#2e7d32' : 'orange.dark'
                }}
              />
            </Stack>
          </Stack>
        </Card>

        {/* Question-by-Question Detailed List */}
        <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'grey.900', mb: 1.5 }}>
          Rincian Jawaban Butir Soal:
        </Typography>

        <Stack spacing={2} sx={{ maxHeight: 380, overflowY: 'auto', pr: 1 }}>
          {questions.length > 0 ? (
            questions.map((q, idx) => {
              // 1. Try finding answer in result.answers map (by q.id, or question number)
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
              const hasAnswered = isEssay
                ? Boolean(answerValue && String(answerValue).trim() !== '')
                : studentAnswerIdx !== -1;

              const isCorrect = isEssay
                ? (resp?.is_correct !== undefined && resp?.is_correct !== null
                    ? Boolean(resp.is_correct)
                    : hasAnswered && Number(resp?.score || 0) > 0)
                : (resp?.is_correct !== undefined && resp?.is_correct !== null
                    ? Boolean(resp.is_correct)
                    : hasAnswered && studentAnswerIdx === q.correctAnswer);

              return (
                <Card
                  key={q.id || idx}
                  elevation={0}
                  sx={{
                    p: 2,
                    borderRadius: `${borderRadius}px`,
                    border: `1px solid ${!hasAnswered ? theme.palette.grey[300] : isCorrect ? '#c8e6c9' : '#ffcdd2'}`,
                    bgcolor: !hasAnswered ? 'grey.50' : isCorrect ? '#fbfdfb' : '#fffbfa'
                  }}
                >
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 1 }}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Chip
                        icon={!hasAnswered ? <IconX size="14px" /> : isCorrect ? <IconCheck size="14px" /> : <IconX size="14px" />}
                        label={isEssay ? `Soal ${idx + 1} (Esai)` : `Soal ${idx + 1} (PG)`}
                        size="small"
                        sx={{
                          fontWeight: 700,
                          bgcolor: !hasAnswered ? 'grey.200' : isCorrect ? '#e8f5e9' : '#ffebee',
                          color: !hasAnswered ? 'grey.700' : isCorrect ? '#2e7d32' : '#c62828'
                        }}
                      />
                      <Typography variant="caption" sx={{ fontWeight: 600, color: !hasAnswered ? 'grey.600' : isCorrect ? 'success.dark' : 'error.dark' }}>
                        {isEssay
                          ? (!hasAnswered
                              ? 'Tidak Dijawab (0 Poin)'
                              : resp?.score !== undefined && resp?.score !== null
                              ? `+${resp.score} / ${q.points || 20} Poin`
                              : `Menunggu Penilaian (Bobot: ${q.points || 20} Poin)`)
                          : (!hasAnswered
                              ? 'Tidak Dijawab'
                              : isCorrect
                              ? `+${q.points || 5} Poin (Benar)`
                              : `0 Poin (Salah)`)}
                      </Typography>
                    </Stack>
                  </Stack>

                  <Typography variant="body2" sx={{ fontWeight: 600, color: 'grey.900', mb: 1.5 }}>
                    {q.text}
                  </Typography>

                  {isEssay ? (
                    <Box sx={{ mt: 1 }}>
                      <Box
                        sx={{
                          p: 1.5,
                          borderRadius: '6px',
                          bgcolor: hasAnswered ? 'background.paper' : 'grey.100',
                          border: `1px solid ${hasAnswered ? theme.palette.grey[300] : theme.palette.grey[200]}`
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
                            whiteSpace: 'pre-wrap'
                          }}
                        >
                          {hasAnswered ? answerValue : '(Siswa tidak mengisikan teks jawaban pada butir soal ini)'}
                        </Typography>
                      </Box>

                      {q.rubric && (
                        <Box
                          sx={{
                            mt: 1,
                            p: 1.25,
                            borderRadius: '6px',
                            bgcolor: 'secondary.light',
                            border: `1px dashed ${theme.palette.secondary.main}`
                          }}
                        >
                          <Typography variant="caption" sx={{ fontWeight: 700, color: 'secondary.dark', display: 'block', mb: 0.25 }}>
                            Pedoman Rubrik / Kunci Acuan Guru:
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'secondary.dark', whiteSpace: 'pre-wrap' }}>
                            {q.rubric}
                          </Typography>
                        </Box>
                      )}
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
                              <strong>{String.fromCharCode(65 + optIdx)}.</strong> {opt}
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

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3, pt: 1.5, borderTop: 1, borderColor: 'divider' }}>
          <Button variant="contained" color="primary" onClick={onClose} sx={{ fontWeight: 600 }}>
            Tutup Lembar Jawaban
          </Button>
        </Box>
      </Box>
    </Modal>
  );
}

AnswerSheetModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  result: PropTypes.object,
  exam: PropTypes.object
};

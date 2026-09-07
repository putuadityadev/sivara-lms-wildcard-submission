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
import Divider from '@mui/material/Divider';

// assets & icons
import {
  IconCheck,
  IconX,
  IconClock,
  IconAward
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
              const studentAnswerIdx = result.answers?.[q.number || idx + 1] ?? 0;
              const isCorrect = studentAnswerIdx === q.correctAnswer;

              return (
                <Card
                  key={q.id || idx}
                  elevation={0}
                  sx={{
                    p: 2,
                    borderRadius: `${borderRadius}px`,
                    border: `1px solid ${isCorrect ? '#c8e6c9' : '#ffcdd2'}`,
                    bgcolor: isCorrect ? '#fbfdfb' : '#fffbfa'
                  }}
                >
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 1 }}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Chip
                        icon={isCorrect ? <IconCheck size="14px" /> : <IconX size="14px" />}
                        label={`Soal ${idx + 1}`}
                        size="small"
                        sx={{
                          fontWeight: 700,
                          bgcolor: isCorrect ? '#e8f5e9' : '#ffebee',
                          color: isCorrect ? '#2e7d32' : '#c62828'
                        }}
                      />
                      <Typography variant="caption" sx={{ fontWeight: 600, color: isCorrect ? 'success.dark' : 'error.dark' }}>
                        {isCorrect ? `+${q.points || 5} Poin (Benar)` : `0 Poin (Salah)`}
                      </Typography>
                    </Stack>
                  </Stack>

                  <Typography variant="body2" sx={{ fontWeight: 600, color: 'grey.900', mb: 1.5 }}>
                    {q.text}
                  </Typography>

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

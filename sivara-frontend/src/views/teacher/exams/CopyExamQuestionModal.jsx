// ==============================|| COPY QUESTIONS FROM PAST EXAMS MODAL ||============================== //

import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Card from '@mui/material/Card';
import Checkbox from '@mui/material/Checkbox';
import Divider from '@mui/material/Divider';
import CircularProgress from '@mui/material/CircularProgress';

// project imports
import Modal from 'ui-component/extended/Modal';
import AnimateButton from 'ui-component/extended/AnimateButton';
import useConfig from 'hooks/useConfig';
import { getTeacherExamsApi } from 'api/exams';
import { adaptTeacherExam } from './examAdapter';

export default function CopyExamQuestionModal({
  open,
  onClose,
  onImportQuestions
}) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  const [isLoading, setIsLoading] = useState(false);
  const [pastExams, setPastExams] = useState([]);
  const [selectedPastExamId, setSelectedPastExamId] = useState('');
  const [selectedQuestionIds, setSelectedQuestionIds] = useState([]);

  useEffect(() => {
    if (!open) return;

    async function fetchPastExams() {
      setIsLoading(true);
      try {
        const res = await getTeacherExamsApi();
        const rawList = Array.isArray(res) ? res : (res?.data || []);
        const adapted = rawList
          .map(adaptTeacherExam)
          .filter((e) => e && Array.isArray(e.questions) && e.questions.length > 0);

        setPastExams(adapted);
        if (adapted.length > 0) {
          setSelectedPastExamId(adapted[0].id);
        } else {
          setSelectedPastExamId('');
        }
      } catch (err) {
        console.warn('Failed to load past exams for bank:', err);
        setPastExams([]);
      } finally {
        setIsLoading(false);
      }
    }

    fetchPastExams();
    setSelectedQuestionIds([]);
  }, [open]);

  const activePastExam = pastExams.find((b) => b.id === selectedPastExamId) || pastExams[0] || null;

  const handleToggleQuestion = (qId) => {
    setSelectedQuestionIds((prev) =>
      prev.includes(qId) ? prev.filter((id) => id !== qId) : [...prev, qId]
    );
  };

  const handleSelectAll = () => {
    if (activePastExam) {
      const allIds = activePastExam.questions.map((q) => q.id);
      if (selectedQuestionIds.length === allIds.length) {
        setSelectedQuestionIds([]);
      } else {
        setSelectedQuestionIds(allIds);
      }
    }
  };

  const handleConfirmImport = () => {
    if (!activePastExam) return;
    const questionsToImport = activePastExam.questions.filter((q) =>
      selectedQuestionIds.includes(q.id)
    );
    onImportQuestions(questionsToImport);
    setSelectedQuestionIds([]);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Ambil Soal dari Ujian Lama"
      subtitle="Pilih arsip bank soal dari penilaian atau semester sebelumnya untuk disalin ke ujian ini."
      maxWidth="md"
      sx={{ borderRadius: `${borderRadius}px` }}
    >
      <Box sx={{ pt: 1, pb: 1 }}>
        {isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 6 }}>
            <CircularProgress size={36} />
          </Box>
        ) : pastExams.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 5, bgcolor: 'grey.50', borderRadius: `${borderRadius}px` }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'grey.700', mb: 0.5 }}>
              Belum Ada Bank Soal Tersedia
            </Typography>
            <Typography variant="body2" sx={{ color: 'grey.500', maxWidth: 400, mx: 'auto' }}>
              Tidak ditemukan riwayat ujian dengan butir soal yang tersimpan di sistem. Buat ujian pertama Anda untuk memulai bank soal!
            </Typography>
          </Box>
        ) : (
          <>
            {/* Past Exam Selector Cards */}
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'grey.800', mb: 1.5 }}>
              Pilih Sumber Bank Soal:
            </Typography>

            <GridExamCards
              exams={pastExams}
              selectedId={selectedPastExamId}
              onSelect={(exam) => {
                setSelectedPastExamId(exam.id);
                setSelectedQuestionIds([]);
              }}
              borderRadius={borderRadius}
              theme={theme}
            />

            <Divider sx={{ my: 2.5 }} />

            {/* Questions List with Checkboxes */}
            {activePastExam && (
              <Box>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'grey.900' }}>
                    Daftar Butir Soal ({activePastExam.questions.length} Soal Tersedia)
                  </Typography>
                  <Button size="small" onClick={handleSelectAll} sx={{ fontWeight: 600 }}>
                    {selectedQuestionIds.length === activePastExam.questions.length ? 'Batalkan Semua' : 'Pilih Semua Soal'}
                  </Button>
                </Stack>

                <Stack spacing={1.5} sx={{ maxHeight: 320, overflowY: 'auto', pr: 1 }}>
                  {activePastExam.questions.map((q, idx) => {
                    const isChecked = selectedQuestionIds.includes(q.id);

                    return (
                      <Card
                        key={q.id || idx}
                        elevation={0}
                        onClick={() => handleToggleQuestion(q.id)}
                        sx={{
                          p: 1.75,
                          borderRadius: `${borderRadius}px`,
                          border: `1px solid ${isChecked ? theme.palette.primary.main : theme.palette.grey[200]}`,
                          bgcolor: isChecked ? 'rgba(103, 58, 183, 0.03)' : 'grey.50',
                          cursor: 'pointer',
                          transition: 'all 0.15s'
                        }}
                      >
                        <Stack direction="row" spacing={1.5} alignItems="flex-start">
                          <Checkbox
                            checked={isChecked}
                            onChange={() => handleToggleQuestion(q.id)}
                            size="small"
                            sx={{ mt: -0.5, p: 0.5 }}
                          />
                          <Box sx={{ flex: 1 }}>
                            <Typography variant="body2" sx={{ fontWeight: 600, color: 'grey.900' }}>
                              {idx + 1}. {q.text}
                            </Typography>
                            {q.type === 'essay' ? (
                              <Typography variant="caption" sx={{ color: 'secondary.main', fontWeight: 600, display: 'block', mt: 0.5 }}>
                                Tipe: Esai / Uraian • Bobot: {q.points || 20} Poin{q.rubric ? ` • Rubrik: ${q.rubric.slice(0, 45)}...` : ''}
                              </Typography>
                            ) : (
                              <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', mt: 0.5 }}>
                                Kunci: Opsi {String.fromCharCode(65 + (q.correctAnswer || 0))} ({q.options?.[q.correctAnswer] || '-'}) • Bobot: {q.points || 10} Poin
                              </Typography>
                            )}
                          </Box>
                        </Stack>
                      </Card>
                    );
                  })}
                </Stack>
              </Box>
            )}

            {/* Modal Actions */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 3, pt: 1.5, borderTop: 1, borderColor: 'divider' }}>
              <Typography variant="caption" sx={{ color: 'grey.600', fontWeight: 600 }}>
                {selectedQuestionIds.length} butir soal dipilih
              </Typography>
              <Stack direction="row" spacing={1.5}>
                <Button variant="text" color="inherit" onClick={onClose}>
                  Batal
                </Button>
                <AnimateButton>
                  <Button
                    variant="contained"
                    color="primary"
                    disabled={selectedQuestionIds.length === 0}
                    onClick={handleConfirmImport}
                    sx={{ fontWeight: 600 }}
                  >
                    Impor Soal Terpilih ({selectedQuestionIds.length})
                  </Button>
                </AnimateButton>
              </Stack>
            </Box>
          </>
        )}
      </Box>
    </Modal>
  );
}

function GridExamCards({ exams, selectedId, onSelect, borderRadius, theme }) {
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ overflowX: 'auto', pb: 0.5 }}>
      {exams.map((ex) => {
        const isSelected = ex.id === selectedId;

        return (
          <Card
            key={ex.id}
            elevation={0}
            onClick={() => onSelect(ex)}
            sx={{
              p: 2,
              flex: 1,
              minWidth: 200,
              borderRadius: `${borderRadius}px`,
              border: `2px solid ${isSelected ? theme.palette.primary.main : theme.palette.grey[200]}`,
              bgcolor: isSelected ? 'rgba(103, 58, 183, 0.04)' : 'background.paper',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'grey.900', mb: 0.5 }}>
              {ex.title}
            </Typography>
            <Typography variant="caption" sx={{ color: 'grey.500', display: 'block' }}>
              {ex.subject} • {ex.totalQuestions} Soal
            </Typography>
          </Card>
        );
      })}
    </Stack>
  );
}

CopyExamQuestionModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onImportQuestions: PropTypes.func.isRequired
};

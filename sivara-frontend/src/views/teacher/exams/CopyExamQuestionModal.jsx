// ==============================|| COPY QUESTIONS FROM PAST EXAMS MODAL (DEDUPLICATED & CLEAN) ||============================== //

import { useState, useEffect, useMemo } from 'react';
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
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import FormControlLabel from '@mui/material/FormControlLabel';

// icons
import { IconBuildingBank, IconCheck, IconLayersLinked } from '@tabler/icons-react';

// project imports
import Modal from 'ui-component/extended/Modal';
import AnimateButton from 'ui-component/extended/AnimateButton';
import useConfig from 'hooks/useConfig';
import { getTeacherExamsApi } from 'api/exams';
import { adaptTeacherExam } from './examAdapter';

export default function CopyExamQuestionModal({ open, onClose, onImportQuestions, hasExistingQuestions = false }) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  const [isLoading, setIsLoading] = useState(false);
  const [pastExams, setPastExams] = useState([]);
  const [selectedPastExamId, setSelectedPastExamId] = useState('');
  const [selectedQuestionIds, setSelectedQuestionIds] = useState([]);

  // Replace vs Append mode (default true if only 1 blank question, false if already has customized questions)
  const [shouldReplace, setShouldReplace] = useState(!hasExistingQuestions);

  useEffect(() => {
    if (!open) return;

    async function fetchPastExams() {
      setIsLoading(true);
      try {
        const res = await getTeacherExamsApi();
        const rawList = Array.isArray(res) ? res : res?.data || [];
        const adapted = rawList.map(adaptTeacherExam).filter((e) => e && Array.isArray(e.questions) && e.questions.length > 0);

        // Smart deduplication: group duplicate exams having same title, subject, and question count
        const bankMap = new Map();
        adapted.forEach((ex) => {
          const normTitle = (ex.title || '').trim().toLowerCase();
          const qCount = ex.questions?.length || 0;
          const subj = (ex.subject || '').trim().toLowerCase();
          const key = `${normTitle}__${subj}__${qCount}`;

          const clsName = ex.className || ex.class?.name || ex.raw?.course?.class?.name || ex.raw?.course?.name || '';

          if (!bankMap.has(key)) {
            bankMap.set(key, {
              ...ex,
              usedClasses: clsName ? [clsName] : [],
              totalInstances: 1
            });
          } else {
            const existing = bankMap.get(key);
            if (clsName && !existing.usedClasses.includes(clsName)) {
              existing.usedClasses.push(clsName);
            }
            existing.totalInstances += 1;
          }
        });

        const deduplicated = Array.from(bankMap.values());
        setPastExams(deduplicated);

        if (deduplicated.length > 0) {
          setSelectedPastExamId(deduplicated[0].id);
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
    setShouldReplace(!hasExistingQuestions);
  }, [open, hasExistingQuestions]);

  const activePastExam = useMemo(() => {
    return pastExams.find((b) => b.id === selectedPastExamId) || pastExams[0] || null;
  }, [pastExams, selectedPastExamId]);

  const handleToggleQuestion = (qId) => {
    setSelectedQuestionIds((prev) => (prev.includes(qId) ? prev.filter((id) => id !== qId) : [...prev, qId]));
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
    const questionsToImport = activePastExam.questions.filter((q) => selectedQuestionIds.includes(q.id));
    onImportQuestions(questionsToImport, shouldReplace);
    setSelectedQuestionIds([]);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Ambil Soal dari Bank Soal Ujian"
      subtitle="Pilih paket bank soal dari penilaian terdahulu yang terstandarisasi untuk disalin ke ujian ini."
      maxWidth="md"
      sx={{ borderRadius: `${borderRadius}px` }}
    >
      <Box sx={{ pt: 0.5, pb: 1 }}>
        {isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 6 }}>
            <CircularProgress size={36} />
          </Box>
        ) : pastExams.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 5, bgcolor: 'grey.50', borderRadius: `${borderRadius}px` }}>
            <IconBuildingBank size="36px" color={theme.palette.grey[400]} />
            <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'grey.700', mt: 1, mb: 0.5 }}>
              Belum Ada Arsip Bank Soal Tersedia
            </Typography>
            <Typography variant="body2" sx={{ color: 'grey.500', maxWidth: 400, mx: 'auto' }}>
              Tidak ditemukan riwayat ujian dengan butir soal yang tersimpan di sistem. Buat ujian pertama Anda untuk memulai bank soal!
            </Typography>
          </Box>
        ) : (
          <>
            {/* Past Exam Selector Cards */}
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'grey.800', mb: 1.5 }}>
              Pilih Paket Bank Soal ({pastExams.length} Paket Unik Ditemukan):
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
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'grey.900' }}>
                      Daftar Butir Pertanyaan ({activePastExam.questions.length} Soal Tersedia)
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'grey.500' }}>
                      Pilih sebagian atau seluruh butir pertanyaan yang ingin diimpor.
                    </Typography>
                  </Box>
                  <Button size="small" onClick={handleSelectAll} sx={{ fontWeight: 600 }}>
                    {selectedQuestionIds.length === activePastExam.questions.length ? 'Batalkan Semua' : 'Pilih Semua Soal'}
                  </Button>
                </Stack>

                <Stack spacing={1.25} sx={{ maxHeight: 280, overflowY: 'auto', pr: 1 }}>
                  {activePastExam.questions.map((q, idx) => {
                    const isChecked = selectedQuestionIds.includes(q.id);

                    return (
                      <Card
                        key={q.id || idx}
                        elevation={0}
                        onClick={() => handleToggleQuestion(q.id)}
                        sx={{
                          p: 1.5,
                          borderRadius: '8px',
                          border: `1px solid ${isChecked ? theme.palette.primary.main : theme.palette.grey[200]}`,
                          bgcolor: isChecked ? 'rgba(103, 58, 183, 0.04)' : 'background.paper',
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
                                Tipe: Esai / Uraian • Bobot: {q.points || 20} Poin
                                {q.rubric ? ` • Rubrik: ${q.rubric.slice(0, 45)}...` : ''}
                              </Typography>
                            ) : (
                              <Typography variant="caption" sx={{ color: 'grey.600', display: 'block', mt: 0.5 }}>
                                Kunci Jawaban: Opsi {String.fromCharCode(65 + (q.correctAnswer || 0))}
                                {q.options?.[q.correctAnswer] ? ` (${q.options[q.correctAnswer]})` : ''} • Bobot: {q.points || 10} Poin
                              </Typography>
                            )}
                          </Box>
                        </Stack>
                      </Card>
                    );
                  })}
                </Stack>

                {/* Import Strategy Options (Gantikan vs Tambahkan) */}
                <Box
                  sx={{
                    mt: 2,
                    p: 1.5,
                    borderRadius: '8px',
                    bgcolor: 'grey.50',
                    border: `1px solid ${theme.palette.grey[200]}`
                  }}
                >
                  <Typography variant="caption" sx={{ fontWeight: 700, color: 'grey.800', display: 'block', mb: 0.5 }}>
                    Metode Penyalinan ke Lembar Ujian:
                  </Typography>
                  <RadioGroup
                    row
                    value={shouldReplace ? 'replace' : 'append'}
                    onChange={(e) => setShouldReplace(e.target.value === 'replace')}
                  >
                    <FormControlLabel
                      value="replace"
                      control={<Radio size="small" />}
                      label={
                        <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.8125rem' }}>
                          Gantikan seluruh butir soal yang ada di draf saat ini
                        </Typography>
                      }
                    />
                    <FormControlLabel
                      value="append"
                      control={<Radio size="small" />}
                      label={
                        <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.8125rem' }}>
                          Tambahkan ke daftar butir soal yang sudah ada
                        </Typography>
                      }
                    />
                  </RadioGroup>
                </Box>
              </Box>
            )}

            {/* Modal Actions */}
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mt: 3,
                pt: 2,
                borderTop: 1,
                borderColor: 'divider'
              }}
            >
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
                    sx={{ fontWeight: 600, borderRadius: '8px', px: 2.5 }}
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

CopyExamQuestionModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onImportQuestions: PropTypes.func.isRequired,
  hasExistingQuestions: PropTypes.bool
};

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
              minWidth: 220,
              borderRadius: `${borderRadius}px`,
              border: `2px solid ${isSelected ? theme.palette.primary.main : theme.palette.grey[200]}`,
              bgcolor: isSelected ? 'rgba(103, 58, 183, 0.04)' : 'background.paper',
              cursor: 'pointer',
              transition: 'all 0.18s ease-in-out',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              position: 'relative'
            }}
          >
            {isSelected && (
              <Box
                sx={{
                  position: 'absolute',
                  top: 8,
                  right: 8,
                  width: 18,
                  height: 18,
                  borderRadius: '50%',
                  bgcolor: 'primary.main',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <IconCheck size="12px" />
              </Box>
            )}

            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'grey.900', mb: 0.5, pr: 2 }}>
                {ex.title}
              </Typography>
              <Typography variant="caption" sx={{ color: 'grey.600', display: 'block', mb: 1 }}>
                {ex.subject} • <strong>{ex.questions?.length || 0} Soal</strong>
              </Typography>
            </Box>

            {ex.usedClasses && ex.usedClasses.length > 0 && (
              <Box sx={{ mt: 'auto', pt: 0.75, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <IconLayersLinked size="14px" color={theme.palette.grey[500]} />
                <Typography variant="caption" sx={{ color: 'grey.500', fontSize: '0.7rem' }}>
                  Kelas: {ex.usedClasses.slice(0, 3).join(', ')}
                  {ex.usedClasses.length > 3 ? ` +${ex.usedClasses.length - 3}` : ''}
                </Typography>
              </Box>
            )}
          </Card>
        );
      })}
    </Stack>
  );
}

GridExamCards.propTypes = {
  exams: PropTypes.array.isRequired,
  selectedId: PropTypes.string.isRequired,
  onSelect: PropTypes.func.isRequired,
  borderRadius: PropTypes.number.isRequired,
  theme: PropTypes.object.isRequired
};

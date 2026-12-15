// ==============================|| EXAM REVIEW & GRADING VIEW ||============================== //

import { useState, useMemo, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import TableContainer from '@mui/material/TableContainer';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import TableBody from '@mui/material/TableBody';
import Paper from '@mui/material/Paper';
import CircularProgress from '@mui/material/CircularProgress';
import Tooltip from '@mui/material/Tooltip';

// assets & icons
import { IconSearch, IconEye, IconPrinter, IconCircleCheck, IconAlertCircle, IconKey, IconFileSpreadsheet } from '@tabler/icons-react';

// project imports
import DetailBreadcrumb from 'ui-component/extended/DetailBreadcrumb';
import MetricSegmentBar from 'ui-component/cards/MetricSegmentBar';
import {
  StudentIllustration,
  GradeIllustration,
  PassRateIllustration,
  TaskIllustration
} from 'ui-component/illustrations/MetricIllustrations';
import AnimateButton from 'ui-component/extended/AnimateButton';
import useConfig from 'hooks/useConfig';
import { getTeacherExamResultsApi, exportExamResultsCsvApi } from 'api/exams';

export default function ExamReviewView({ exam, classInfo, onBack, showToast }) {
  const theme = useTheme();
  const {
    state: { borderRadius }
  } = useConfig();

  const primaryColor = { main: theme.palette.primary.main, light: theme.palette.primary.light };
  const orangeColor = theme.palette.orange?.main || '#ff6b35';

  const [searchQuery, setSearchQuery] = useState('');
  const [filterTab, setFilterTab] = useState('all'); // 'all', 'passed', 'remedial'

  const [isExporting, setIsExporting] = useState(false);

  const [liveResults, setLiveResults] = useState(exam.results || []);

  const loadResults = useCallback(async () => {
    if (!exam?.id) return;
    try {
      const res = await getTeacherExamResultsApi(exam.id);
      const data = Array.isArray(res) ? res : res?.data || [];
      if (data.length > 0) {
        const transformed = data.map((r) => {
          // Duration calculation fallback if not provided by backend
          let duration = r.durationSpent;
          if (!duration || duration === '-') {
            if (r.startedAt && r.submittedAt) {
              const diffMs = new Date(r.submittedAt).getTime() - new Date(r.startedAt).getTime();
              if (diffMs > 0) {
                const m = Math.floor(diffMs / 60000);
                duration = `${m} Menit`;
              }
            } else {
              duration = '-';
            }
          }

          // Correct & Wrong count fallback
          const correct =
            r.correctCount !== undefined && r.correctCount !== null
              ? r.correctCount
              : (r.responses || []).filter((rp) => rp.is_correct === true).length;
          const wrong =
            r.wrongCount !== undefined && r.wrongCount !== null
              ? r.wrongCount
              : (r.responses || []).filter((rp) => rp.is_correct === false).length;

          // Formatted submittedAt
          let formattedTime = '-';
          if (r.submittedAt) {
            try {
              const d = new Date(r.submittedAt);
              if (!isNaN(d.getTime())) {
                formattedTime =
                  d.toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit'
                  }) + ' WITA';
              } else {
                formattedTime = String(r.submittedAt);
              }
            } catch {
              formattedTime = String(r.submittedAt);
            }
          }

          // Answers map
          const answersMap = { ...r.answers };
          if (Array.isArray(r.responses)) {
            r.responses.forEach((resp) => {
              if (resp.question_id) answersMap[resp.question_id] = resp.answer;
              if (resp.question?.order) answersMap[String(resp.question.order)] = resp.answer;
            });
          }

          return {
            ...r,
            durationSpent: duration,
            correctCount: correct,
            wrongCount: wrong,
            formattedSubmittedAt: formattedTime,
            answers: answersMap
          };
        });
        setLiveResults(transformed);
      }
    } catch (err) {
      console.warn('Could not fetch exam results from backend:', err);
    }
  }, [exam?.id]);

  useEffect(() => {
    loadResults();
  }, [loadResults]);

  // Direct 1-click simple CSV export (RFC 4180 comma-delimited global standard)
  const handleExportCsv = async () => {
    if (!exam?.id || isExporting) return;
    setIsExporting(true);
    try {
      const res = await exportExamResultsCsvApi(exam.id, {
        delimiter: ',',
        include_absent: true,
        scope: 'exam'
      });

      const blob = new Blob([res?.data || res], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const cleanTitle = (exam.title || 'Ujian')
        .replace(/[^a-zA-Z0-9_\u0600-\u06FF\s-]/g, '')
        .trim()
        .replace(/\s+/g, '_');
      link.setAttribute('download', `Hasil_Ujian_${cleanTitle}.csv`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);

      showToast('Berkas CSV hasil ujian berhasil diunduh.', 'success');
    } catch (err) {
      console.error('Failed to export CSV:', err);
      showToast(err?.response?.data?.message || err?.message || 'Gagal mengekspor berkas CSV hasil ujian.', 'error');
    } finally {
      setIsExporting(false);
    }
  };

  const results = liveResults;
  const totalSubmissions = results.length;

  const passedCount = results.filter((r) => r.score >= (exam.kkm || 75)).length;
  const remedialCount = results.filter((r) => r.score < (exam.kkm || 75)).length;

  const avgScore = totalSubmissions > 0 ? (results.reduce((acc, r) => acc + r.score, 0) / totalSubmissions).toFixed(1) : exam.avgScore || 0;

  // Segmented metrics
  const reviewMetrics = [
    {
      title: 'Peserta Ujian',
      val: `${totalSubmissions} / ${exam.totalStudents || classInfo?.studentsCount || 0} Siswa`,
      illustration: <StudentIllustration color={primaryColor} orangeColor={orangeColor} />
    },
    {
      title: 'Rerata Nilai Kelas',
      val: `${avgScore} / 100`,
      illustration: <GradeIllustration color={primaryColor} orangeColor={orangeColor} />
    },
    {
      title: 'Siswa Tuntas KKM',
      val: `${passedCount} Siswa`,
      illustration: <PassRateIllustration color={primaryColor} orangeColor={orangeColor} />
    },
    {
      title: 'Perlu Remedial',
      val: `${remedialCount} Siswa`,
      illustration: <TaskIllustration color={primaryColor} orangeColor={orangeColor} />
    }
  ];

  // Filtered results
  const filteredResults = useMemo(() => {
    return results.filter((r) => {
      const q = searchQuery.toLowerCase().trim();
      const matchSearch = r.name.toLowerCase().includes(q) || (r.nis && r.nis.toLowerCase().includes(q));

      const isPassed = r.score >= (exam.kkm || 75);
      let matchFilter = true;
      if (filterTab === 'passed') matchFilter = isPassed;
      if (filterTab === 'remedial') matchFilter = !isPassed;

      return matchSearch && matchFilter;
    });
  }, [results, searchQuery, filterTab, exam.kkm]);

  const navigate = useNavigate();

  const handleOpenAnswerSheet = (res) => {
    const sId = res.sessionId || res.id;
    navigate(`/teacher/exams/${exam.id}/submissions/${sId}`, {
      state: { exam, result: res }
    });
  };

  return (
    <Box>
      {/* 1. DetailBreadcrumb Standard (Rule 4 SKILL.md) */}
      <DetailBreadcrumb backText="Daftar Ujian" parentTitle="Ujian" parentPath="/exams" title={exam.title} onBack={onBack} />

      {/* Token Ujian Pengawas Banner */}
      {exam.token && exam.token !== '-' && (
        <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant="body2" sx={{ color: 'grey.600', fontWeight: 500 }}>
            Token Pengawas Ujian:
          </Typography>
          <Tooltip title="Klik untuk salin token ujian" arrow>
            <Chip
              icon={<IconKey size="14px" />}
              label={exam.token}
              onClick={() => {
                navigator.clipboard.writeText(exam.token);
                if (showToast) showToast(`Token ujian "${exam.token}" berhasil disalin!`, 'success');
              }}
              size="small"
              sx={{
                fontWeight: 700,
                letterSpacing: '0.08em',
                fontFamily: 'monospace',
                fontSize: '0.85rem',
                bgcolor: 'primary.light',
                color: 'primary.main',
                cursor: 'pointer',
                border: '1px solid',
                borderColor: 'primary.main',
                transition: 'all 0.15s ease',
                '&:hover': { bgcolor: 'primary.main', color: '#fff', transform: 'scale(1.05)' }
              }}
            />
          </Tooltip>
        </Box>
      )}

      {/* 2. Standardized Metric Segment Bar (Rule 7 SKILL.md) */}
      <MetricSegmentBar metrics={reviewMetrics} />

      {/* 3. Filter, Search & Export Action Bar */}
      <Card
        elevation={0}
        sx={{
          p: { xs: 2, sm: 2.5 },
          borderRadius: `${borderRadius}px`,
          border: `1px solid ${theme.palette.grey[200]}`,
          bgcolor: 'background.paper'
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 2,
            alignItems: 'center',
            justifyContent: 'space-between',
            mb: 2.5
          }}
        >
          {/* Left: Filter Buttons with Bold Typography Standard */}
          <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: { xs: 1, sm: 0 } }}>
            <Button
              variant={filterTab === 'all' ? 'contained' : 'outlined'}
              color="primary"
              size="small"
              onClick={() => setFilterTab('all')}
              sx={{ fontWeight: filterTab === 'all' ? 700 : 600, borderRadius: '8px' }}
            >
              Semua Peserta ({totalSubmissions})
            </Button>

            <Button
              variant={filterTab === 'passed' ? 'contained' : 'outlined'}
              color="primary"
              size="small"
              startIcon={<IconCircleCheck size="16px" />}
              onClick={() => setFilterTab('passed')}
              sx={{ fontWeight: filterTab === 'passed' ? 700 : 600, borderRadius: '8px' }}
            >
              Tuntas KKM ({passedCount})
            </Button>

            <Button
              variant={filterTab === 'remedial' ? 'contained' : 'outlined'}
              color="warning"
              size="small"
              startIcon={<IconAlertCircle size="16px" />}
              onClick={() => setFilterTab('remedial')}
              sx={{
                fontWeight: filterTab === 'remedial' ? 700 : 600,
                borderRadius: '8px',
                color: filterTab === 'remedial' ? 'white' : 'orange.dark',
                bgcolor: filterTab === 'remedial' ? 'orange.main' : 'transparent',
                borderColor: 'orange.main',
                '&:hover': {
                  bgcolor: filterTab === 'remedial' ? 'orange.dark' : 'orange.light',
                  borderColor: 'orange.dark'
                }
              }}
            >
              Remedial ({remedialCount})
            </Button>
          </Stack>

          {/* Right: Search & Export */}
          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ width: { xs: '100%', md: 'auto' } }}>
            <TextField
              placeholder="Cari siswa (Nama/NIS)..."
              size="small"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: <IconSearch size="18px" style={{ marginRight: '8px', color: theme.palette.grey[400] }} />
              }}
              sx={{
                minWidth: { xs: '100%', sm: '220px' },
                '& .MuiOutlinedInput-root': {
                  borderRadius: '8px'
                }
              }}
            />

            <Button
              variant="outlined"
              color="inherit"
              size="small"
              startIcon={<IconPrinter size="16px" />}
              onClick={() => showToast(`Mengekspor rekapitulasi nilai ${exam.title}...`, 'success')}
              sx={{
                fontWeight: 600,
                color: 'grey.700',
                borderColor: theme.palette.grey[300],
                whiteSpace: 'nowrap'
              }}
            >
              Cetak Rekap
            </Button>

            <Button
              variant="contained"
              color="primary"
              size="small"
              disabled={isExporting}
              startIcon={isExporting ? <CircularProgress size={15} color="inherit" /> : <IconFileSpreadsheet size="16px" />}
              onClick={handleExportCsv}
              sx={{
                fontWeight: 600,
                whiteSpace: 'nowrap'
              }}
            >
              {isExporting ? 'Mengekspor...' : 'Ekspor CSV'}
            </Button>
          </Stack>
        </Box>

        {/* 4. Student Results Clean Table with Distinct Columns */}
        <TableContainer
          component={Paper}
          sx={{
            borderRadius: `${borderRadius}px`,
            border: `1px solid ${theme.palette.grey[200]}`,
            boxShadow: 'none',
            overflow: 'hidden'
          }}
        >
          <Table sx={{ minWidth: 800 }} aria-label="student exam results table">
            <TableHead sx={{ bgcolor: 'grey.50' }}>
              <TableRow>
                <TableCell align="center" sx={{ fontWeight: 600, color: 'grey.700', py: 1.75, width: '6%' }}>
                  No
                </TableCell>
                <TableCell sx={{ fontWeight: 600, color: 'grey.700', py: 1.75, width: '30%' }}>Nama Siswa & NIS</TableCell>
                <TableCell sx={{ fontWeight: 600, color: 'grey.700', py: 1.75, width: '16%' }}>Waktu Selesai</TableCell>
                <TableCell sx={{ fontWeight: 600, color: 'grey.700', py: 1.75, width: '12%' }}>Durasi</TableCell>
                <TableCell align="center" sx={{ fontWeight: 600, color: 'grey.700', py: 1.75, width: '12%' }}>
                  Benar / Salah
                </TableCell>
                <TableCell align="center" sx={{ fontWeight: 600, color: 'grey.700', py: 1.75, width: '12%' }}>
                  Nilai Akhir
                </TableCell>
                <TableCell align="center" sx={{ fontWeight: 600, color: 'grey.700', py: 1.75, width: '12%' }}>
                  Aksi
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredResults.length > 0 ? (
                filteredResults.map((res, idx) => {
                  const isPassed = res.score >= (exam.kkm || 75);

                  return (
                    <TableRow
                      key={res.studentId || idx}
                      hover
                      sx={{
                        transition: 'background-color 0.2s',
                        bgcolor: !isPassed ? 'rgba(255, 107, 53, 0.02)' : 'inherit',
                        '&:last-child td, &:last-child th': { border: 0 }
                      }}
                    >
                      {/* Index */}
                      <TableCell align="center" sx={{ fontWeight: 500, color: 'grey.600', py: 1.75 }}>
                        {idx + 1}
                      </TableCell>

                      {/* Name & NIS */}
                      <TableCell sx={{ py: 1.75 }}>
                        <Stack direction="row" spacing={1.5} alignItems="center">
                          <Avatar
                            sx={{
                              bgcolor: isPassed ? 'primary.light' : 'orange.light',
                              color: isPassed ? 'primary.main' : 'orange.dark',
                              fontWeight: 600,
                              width: 36,
                              height: 36,
                              borderRadius: '8px'
                            }}
                          >
                            {res.name.charAt(0)}
                          </Avatar>
                          <Box sx={{ minWidth: 0 }}>
                            <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.900', lineHeight: 1.3 }}>
                              {res.name}
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'grey.500', display: 'block' }}>
                              NIS: {res.nis}
                            </Typography>
                          </Box>
                        </Stack>
                      </TableCell>

                      {/* Submitted Time */}
                      <TableCell sx={{ py: 1.75 }}>
                        <Typography variant="body2" sx={{ fontWeight: 500, color: 'grey.800' }}>
                          {res.formattedSubmittedAt || res.submittedAt || '-'}
                        </Typography>
                      </TableCell>

                      {/* Duration Spent */}
                      <TableCell sx={{ py: 1.75 }}>
                        <Typography variant="body2" sx={{ fontWeight: 500, color: 'grey.700' }}>
                          {res.durationSpent}
                        </Typography>
                      </TableCell>

                      {/* Correct / Wrong */}
                      <TableCell align="center" sx={{ py: 1.75 }}>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: 'success.dark', display: 'inline' }}>
                          {res.correctCount}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'grey.400', mx: 0.5 }}>
                          /
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#d32f2f', display: 'inline' }}>
                          {res.wrongCount}
                        </Typography>
                      </TableCell>

                      {/* Final Score */}
                      <TableCell align="center" sx={{ py: 1.75 }}>
                        <Chip
                          label={res.score}
                          size="small"
                          sx={{
                            fontWeight: 700,
                            fontSize: '0.8rem',
                            height: '22px',
                            bgcolor: isPassed ? 'primary.light' : '#ffebee',
                            color: isPassed ? 'primary.main' : '#c62828'
                          }}
                        />
                      </TableCell>

                      {/* Actions */}
                      <TableCell align="center" sx={{ py: 1.75 }}>
                        <AnimateButton>
                          <Button
                            variant="outlined"
                            size="small"
                            color="primary"
                            startIcon={<IconEye size="14px" />}
                            onClick={() => handleOpenAnswerSheet(res)}
                            sx={{ fontWeight: 600, fontSize: '0.75rem', px: 1, py: 0.3 }}
                          >
                            Periksa
                          </Button>
                        </AnimateButton>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={7} sx={{ py: 5, textAlign: 'center' }}>
                    <Typography variant="body2" sx={{ color: 'grey.500' }}>
                      {searchQuery
                        ? `Tidak ada hasil siswa bernama "${searchQuery}".`
                        : 'Belum ada hasil jawaban siswa yang tercatat untuk ujian ini.'}
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Box>
  );
}

ExamReviewView.propTypes = {
  exam: PropTypes.object.isRequired,
  classInfo: PropTypes.object,
  onBack: PropTypes.func.isRequired,
  showToast: PropTypes.func.isRequired
};

// ==============================|| SIVARA LMS — STUDENT GRADES & RAPOR VIEW (MOBILE FIRST) ||============================== //

import { useState, useEffect, useMemo } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Divider from '@mui/material/Divider';

// assets
import {
  IconAward,
  IconChartBar,
  IconCalendar,
  IconChecklist,
  IconMessageCircle,
  IconClock
} from '@tabler/icons-react';

import { GradeIllustration } from 'ui-component/illustrations/MetricIllustrations';
import useAuth from 'hooks/useAuth';
import { getMySubmissionsApi } from 'api/assignments';
import { getStudentDashboardApi } from 'api/dashboard';

// Helper: Format Indo Date
function formatIndoDate(dateStr) {
  if (!dateStr) return '-';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  } catch {
    return dateStr;
  }
}

// Helper: Compute Predicate based on Kemendikbud scale
function getGradePredicate(score) {
  if (score >= 88) return { label: 'Sangat Baik (A)', color: 'success' };
  if (score >= 78) return { label: 'Baik (B)', color: 'primary' };
  if (score >= 68) return { label: 'Cukup (C)', color: 'warning' };
  return { label: 'Perlu Bimbingan (D)', color: 'error' };
}

export default function StudentGrades() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [gradedItems, setGradedItems] = useState([]);
  const [dashboardStats, setDashboardStats] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchGradesData() {
      try {
        setLoading(true);
        setError(null);

        const [submissionsRes, dashboardRes] = await Promise.all([
          getMySubmissionsApi(),
          getStudentDashboardApi()
        ]);

        if (!isMounted) return;

        setDashboardStats(dashboardRes);

        const subList = Array.isArray(submissionsRes) ? submissionsRes : (submissionsRes?.data || []);
        
        // Filter submissions that have received a score
        const scored = subList
          .filter((s) => s.score !== null && s.score !== undefined)
          .map((s) => ({
            id: s.id,
            title: s.assignment?.title || 'Tugas Pembelajaran',
            subject: s.assignment?.course?.name || s.assignment?.course?.subject?.name || 'Mata Pelajaran',
            score: Number(s.score),
            maxScore: s.assignment?.maxScore || 100,
            feedback: s.feedback || null,
            gradedAt: s.gradedAt || s.updatedAt || s.submittedAt
          }));

        setGradedItems(scored);
      } catch (err) {
        console.error('Error loading student grades:', err);
        if (isMounted) {
          setError(err.message || 'Gagal memuat rekap nilai siswa.');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchGradesData();

    return () => {
      isMounted = false;
    };
  }, [user]);

  // Statistics
  const stats = useMemo(() => {
    if (gradedItems.length === 0) {
      return {
        avgScore: dashboardStats?.stats?.averageScore || null,
        totalGraded: 0,
        highestScore: null,
        lowestScore: null,
        predicate: null
      };
    }

    const scores = gradedItems.map((g) => g.score);
    const sum = scores.reduce((acc, curr) => acc + curr, 0);
    const avg = Math.round((sum / scores.length) * 10) / 10;
    const highest = Math.max(...scores);
    const lowest = Math.min(...scores);

    return {
      avgScore: avg,
      totalGraded: gradedItems.length,
      highestScore: highest,
      lowestScore: lowest,
      predicate: getGradePredicate(avg)
    };
  }, [gradedItems, dashboardStats]);

  const studentClass = dashboardStats?.student?.className || user?.className || 'Siswa Sivara';

  return (
    <Box sx={{ width: '100%', pb: 3 }}>
      {/* 1. Header Row */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ px: 0.5, mb: 2 }}>
        <Box>
          <Typography variant="h3" sx={{ fontWeight: 600, fontSize: '1.05rem', color: 'grey.900' }}>
            Nilai & Capaian Belajar
          </Typography>
          <Typography variant="caption" sx={{ color: 'grey.500', fontWeight: 500 }}>
            {studentClass} • {dashboardStats?.academicYear || 'Semester Genap 2025/2026'}
          </Typography>
        </Box>

        {stats.predicate && (
          <Chip
            label={stats.predicate.label}
            size="small"
            color={stats.predicate.color}
            sx={{ fontWeight: 700, fontSize: '0.68rem', height: '24px', borderRadius: '6px' }}
          />
        )}
      </Stack>

      {error && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress color="primary" />
        </Box>
      ) : (
        <Stack spacing={2.5}>
          {/* 2. Hero Overview Card */}
          <Card
            elevation={0}
            sx={{
              p: 2.25,
              borderRadius: '20px',
              bgcolor: 'primary.main',
              color: '#ffffff',
              boxShadow: '0 8px 24px rgba(103, 58, 183, 0.22)',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            {/* Subtle background bubble */}
            <Box
              sx={{
                position: 'absolute',
                right: -20,
                bottom: -20,
                width: 120,
                height: 120,
                borderRadius: '50%',
                bgcolor: 'rgba(255, 255, 255, 0.08)',
                pointerEvents: 'none'
              }}
            />

            <Grid container spacing={2} alignItems="center">
              <Grid size={{ xs: 7 }}>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.85)', fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase', fontSize: '0.68rem' }}>
                  Rata-rata Nilai Siswa
                </Typography>
                <Typography variant="h1" sx={{ fontWeight: 800, fontSize: '2.4rem', color: '#ffffff', my: 0.25, lineHeight: 1.1 }}>
                  {stats.avgScore !== null ? stats.avgScore : '-'}
                </Typography>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.74rem' }}>
                  Dari {stats.totalGraded} penugasan yang telah dinilai
                </Typography>
              </Grid>

              <Grid size={{ xs: 5 }}>
                <Stack spacing={1} sx={{ bgcolor: 'rgba(255,255,255,0.12)', p: 1.25, borderRadius: '12px', backdropFilter: 'blur(4px)' }}>
                  <Box>
                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.66rem', display: 'block' }}>
                      Tertinggi
                    </Typography>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#ffffff', fontSize: '0.88rem' }}>
                      {stats.highestScore !== null ? `${stats.highestScore} / 100` : '-'}
                    </Typography>
                  </Box>
                  <Divider sx={{ borderColor: 'rgba(255,255,255,0.15)' }} />
                  <Box>
                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.66rem', display: 'block' }}>
                      Terendah
                    </Typography>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#ffffff', fontSize: '0.88rem' }}>
                      {stats.lowestScore !== null ? `${stats.lowestScore} / 100` : '-'}
                    </Typography>
                  </Box>
                </Stack>
              </Grid>
            </Grid>
          </Card>

          {/* 3. Detailed List of Graded Submissions */}
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, fontSize: '0.92rem', color: 'grey.900', px: 0.5, mb: 1.25 }}>
              Riwayat Penilaian Tugas ({gradedItems.length})
            </Typography>

            {gradedItems.length === 0 ? (
              <Card
                elevation={0}
                sx={{
                  p: 3.5,
                  textAlign: 'center',
                  borderRadius: '20px',
                  bgcolor: 'grey.50',
                  border: '1.5px dashed',
                  borderColor: 'grey.300'
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mx: 'auto',
                    mb: 1.5
                  }}
                >
                  <GradeIllustration color={{ main: '#673ab7', light: '#ede7f6' }} orangeColor="#ff6b35" />
                </Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.900', fontSize: '0.92rem', mb: 0.25 }}>
                  Belum Ada Nilai Tugas
                </Typography>
                <Typography variant="caption" sx={{ color: 'grey.500', display: 'block', maxWidth: 280, mx: 'auto' }}>
                  Nilai akan otomatis muncul setelah guru memeriksa dan memberikan feedback pada tugas yang kamu kumpulkan.
                </Typography>
              </Card>
            ) : (
              <Stack spacing={1.5}>
                {gradedItems.map((item) => {
                  const isGood = item.score >= 75;

                  return (
                    <Card
                      key={item.id}
                      elevation={0}
                      sx={{
                        p: 1.75,
                        borderRadius: '16px',
                        border: '1px solid',
                        borderColor: 'grey.200',
                        bgcolor: 'background.paper',
                        transition: 'all 0.16s ease',
                        '&:hover': {
                          borderColor: 'primary.light',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.04)'
                        }
                      }}
                    >
                      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 1 }}>
                        <Box sx={{ pr: 1 }}>
                          <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase' }}>
                            {item.subject}
                          </Typography>
                          <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'grey.900', fontSize: '0.88rem', mt: 0.25 }}>
                            {item.title}
                          </Typography>
                        </Box>

                        <Chip
                          label={`${item.score} / ${item.maxScore}`}
                          size="small"
                          sx={{
                            fontWeight: 800,
                            fontSize: '0.78rem',
                            height: '26px',
                            borderRadius: '8px',
                            bgcolor: isGood ? 'success.light' : 'orange.light',
                            color: isGood ? 'success.dark' : 'orange.dark'
                          }}
                        />
                      </Stack>

                      {item.feedback && (
                        <Box
                          sx={{
                            p: 1.2,
                            borderRadius: '10px',
                            bgcolor: 'grey.50',
                            borderLeft: '3px solid',
                            borderColor: 'primary.main',
                            mb: 1
                          }}
                        >
                          <Stack direction="row" spacing={0.6} alignItems="center" sx={{ mb: 0.25 }}>
                            <IconMessageCircle size="13px" color="#673ab7" />
                            <Typography variant="caption" sx={{ color: 'grey.700', fontWeight: 600, fontSize: '0.72rem' }}>
                              Catatan Guru:
                            </Typography>
                          </Stack>
                          <Typography variant="caption" sx={{ color: 'grey.600', fontSize: '0.74rem', fontStyle: 'italic', display: 'block' }}>
                            &ldquo;{item.feedback}&rdquo;
                          </Typography>
                        </Box>
                      )}

                      <Stack direction="row" spacing={0.6} alignItems="center">
                        <IconClock size="12px" color="#9e9e9e" />
                        <Typography variant="caption" sx={{ color: 'grey.500', fontSize: '0.72rem' }}>
                          Dinilai pada: {formatIndoDate(item.gradedAt)}
                        </Typography>
                      </Stack>
                    </Card>
                  );
                })}
              </Stack>
            )}
          </Box>
        </Stack>
      )}
    </Box>
  );
}

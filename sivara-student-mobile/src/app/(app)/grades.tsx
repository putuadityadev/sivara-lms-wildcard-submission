// src/app/(app)/grades.tsx
import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { colors } from '../../theme/colors';
import { font } from '../../theme/typography';
import { shadows } from '../../theme/shadows';
import { dashboardApi, assignmentsApi, examsApi } from '../../api/client';
import {
  IconArrowLeft,
  IconAward,
  IconClipboardList,
  IconFileCheck,
  IconFileCertificate,
} from '@tabler/icons-react-native';

export default function GradesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<'ALL' | 'ASSIGNMENT' | 'EXAM'>('ALL');

  const { data: dashboard, isLoading: loadingDash } = useQuery({
    queryKey: ['dashboard'],
    queryFn: dashboardApi.getStudentDashboard,
  });

  const { data: submissions, isLoading: loadingSubs } = useQuery({
    queryKey: ['submissions'],
    queryFn: assignmentsApi.getMySubmissions,
  });

  const { data: exams, isLoading: loadingExams } = useQuery({
    queryKey: ['exams'],
    queryFn: examsApi.getExamsWithStatus,
  });

  if (loadingDash || loadingSubs || loadingExams) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary.main} />
      </View>
    );
  }

  // Compile real grade items from assignment submissions and completed exams
  const gradeItems: any[] = [];

  (submissions || []).forEach((sub: any) => {
    const scoreVal = sub.score ?? sub.grade ?? null;
    if (scoreVal !== null && scoreVal !== undefined) {
      gradeItems.push({
        id: `asg-${sub.id}`,
        type: 'ASSIGNMENT',
        typeLabel: 'Tugas',
        title: sub.assignment?.title || 'Tugas Terkirim',
        subject: sub.assignment?.course?.name || 'Mata Pelajaran',
        score: scoreVal,
        maxScore: sub.assignment?.maxScore || 100,
        feedback: sub.feedback || sub.remarks || 'Tugas telah diperiksa oleh guru.',
        date: sub.gradedAt
          ? new Date(sub.gradedAt).toLocaleDateString('id-ID', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })
          : 'Baru saja',
      });
    }
  });

  (exams || []).forEach((exam: any) => {
    const session = exam.session;
    if (session && session.final_score !== null && session.final_score !== undefined) {
      gradeItems.push({
        id: `exam-${exam.id}`,
        type: 'EXAM',
        typeLabel: 'Ujian CBT',
        title: exam.title || 'Ujian CBT',
        subject: exam.subject?.name || 'CBT',
        score: session.final_score,
        maxScore: 100,
        feedback:
          session.final_score >= (exam.kkm || 75)
            ? 'Memenuhi Kriteria Ketuntasan Minimal (KKM).'
            : 'Perlu bimbingan dan remedial materi.',
        date: session.submitted_at
          ? new Date(session.submitted_at).toLocaleDateString('id-ID', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })
          : 'Baru saja',
      });
    }
  });

  const filtered = gradeItems.filter((item) =>
    filter === 'ALL' ? true : item.type === filter
  );

  const scores = gradeItems.map((g) => g.score);
  const avgScore =
    scores.length > 0
      ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1)
      : dashboard?.stats?.averageScore
      ? Number(dashboard.stats.averageScore).toFixed(1)
      : '0.0';
  const highestScore = scores.length > 0 ? Math.max(...scores) : '-';
  const lowestScore = scores.length > 0 ? Math.min(...scores) : '-';

  return (
    <View style={[styles.container, { paddingTop: insets.top + 10 }]}>
      {/* Header */}
      <View style={styles.navBar}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <IconArrowLeft size={22} color={colors.grey[800]} />
        </Pressable>
        <Text style={styles.navTitle}>Nilai & Capaian Belajar</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Summary Card */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryTop}>
            <View>
              <Text style={styles.summaryLabel}>Rata-rata Capaian</Text>
              <Text style={styles.summaryAvg}>{avgScore}</Text>
              <View style={styles.predicateBadge}>
                <Text style={styles.predicateText}>
                  {Number(avgScore) >= 85
                    ? 'Sangat Baik (A)'
                    : Number(avgScore) >= 75
                    ? 'Baik (B)'
                    : 'Perlu Ditingkatkan'}
                </Text>
              </View>
            </View>
            <View style={styles.awardCircle}>
              <IconAward size={40} color={colors.success.main} />
            </View>
          </View>

          <View style={styles.summaryDivider} />

          <View style={styles.summaryStatsRow}>
            <View>
              <Text style={styles.subStatLabel}>Total Dinilai</Text>
              <Text style={styles.subStatVal}>{gradeItems.length} Penilaian</Text>
            </View>
            <View>
              <Text style={styles.subStatLabel}>Tertinggi</Text>
              <Text style={styles.subStatVal}>{highestScore} Poin</Text>
            </View>
            <View>
              <Text style={styles.subStatLabel}>Terendah</Text>
              <Text style={styles.subStatVal}>{lowestScore} Poin</Text>
            </View>
          </View>
        </View>

        {/* Filter Switch */}
        <View style={styles.filterRow}>
          {(['ALL', 'ASSIGNMENT', 'EXAM'] as const).map((key) => {
            const isSelected = filter === key;
            const label =
              key === 'ALL' ? 'Semua' : key === 'ASSIGNMENT' ? 'Tugas' : 'Ujian CBT';
            return (
              <Pressable
                key={key}
                style={[styles.filterBtn, isSelected && styles.filterBtnActive]}
                onPress={() => setFilter(key)}
              >
                <Text
                  style={[
                    styles.filterBtnText,
                    isSelected && styles.filterBtnTextActive,
                  ]}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Grade Items */}
        {filtered.length === 0 ? (
          <View style={styles.emptyCard}>
            <IconFileCertificate size={40} color={colors.grey[400]} />
            <Text style={styles.emptyTitle}>Belum Ada Nilai Masuk</Text>
            <Text style={styles.emptyDesc}>
              Nilai tugas dan ujian yang telah selesai dinilai oleh guru akan muncul di halaman ini.
            </Text>
          </View>
        ) : (
          filtered.map((item) => (
            <View key={item.id} style={styles.gradeCard}>
              <View style={styles.gradeHeader}>
                <View style={styles.typeBadge}>
                  {item.type === 'ASSIGNMENT' ? (
                    <IconClipboardList size={14} color={colors.primary.main} />
                  ) : (
                    <IconFileCheck size={14} color={colors.orange.main} />
                  )}
                  <Text style={styles.typeLabel}>{item.typeLabel}</Text>
                </View>
                <Text style={styles.dateText}>{item.date}</Text>
              </View>

              <Text style={styles.gradeTitle}>{item.title}</Text>
              <Text style={styles.gradeSubject}>{item.subject}</Text>

              <View style={styles.scoreRow}>
                <View style={styles.scoreBox}>
                  <Text style={styles.scoreNum}>{item.score}</Text>
                  <Text style={styles.scoreMax}>/{item.maxScore}</Text>
                </View>
                <View style={styles.feedbackWrap}>
                  <Text style={styles.feedbackLabel}>Catatan Guru:</Text>
                  <Text style={styles.feedbackVal}>{item.feedback}</Text>
                </View>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.grey[200],
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.grey[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  navTitle: {
    ...font(700, 16),
    color: colors.grey[900],
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  summaryCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.grey[200],
    padding: 18,
    marginBottom: 20,
    ...shadows.sm,
  },
  summaryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    ...font(500, 12),
    color: colors.grey[500],
  },
  summaryAvg: {
    ...font(700, 36),
    color: colors.grey[900],
    marginTop: 2,
    marginBottom: 6,
  },
  predicateBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.success.light,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  predicateText: {
    ...font(700, 11),
    color: colors.success.dark,
  },
  awardCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: colors.success.light,
    justifyContent: 'center',
    alignItems: 'center',
  },
  summaryDivider: {
    height: 1,
    backgroundColor: colors.grey[100],
    marginVertical: 16,
  },
  summaryStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  subStatLabel: {
    ...font(400, 11),
    color: colors.grey[500],
  },
  subStatVal: {
    ...font(700, 14),
    color: colors.grey[800],
    marginTop: 2,
  },
  filterRow: {
    flexDirection: 'row',
    backgroundColor: colors.grey[100],
    borderRadius: 10,
    padding: 3,
    marginBottom: 16,
  },
  filterBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  filterBtnActive: {
    backgroundColor: '#ffffff',
    ...shadows.sm,
  },
  filterBtnText: {
    ...font(500, 13),
    color: colors.grey[600],
  },
  filterBtnTextActive: {
    ...font(700, 13),
    color: colors.primary.main,
  },
  emptyCard: {
    backgroundColor: colors.grey[50],
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.grey[200],
    marginTop: 20,
    gap: 8,
  },
  emptyTitle: {
    ...font(700, 16),
    color: colors.grey[800],
    marginTop: 8,
  },
  emptyDesc: {
    ...font(400, 13, 20),
    color: colors.grey[500],
    textAlign: 'center',
  },
  gradeCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.grey[200],
    padding: 16,
    marginBottom: 12,
    ...shadows.sm,
  },
  gradeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.grey[100],
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  typeLabel: {
    ...font(600, 11),
    color: colors.grey[700],
  },
  dateText: {
    ...font(400, 11),
    color: colors.grey[500],
  },
  gradeTitle: {
    ...font(700, 15),
    color: colors.grey[900],
  },
  gradeSubject: {
    ...font(500, 12),
    color: colors.primary.main,
    marginTop: 2,
    marginBottom: 12,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.grey[50],
    borderRadius: 10,
    padding: 12,
  },
  scoreBox: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  scoreNum: {
    ...font(700, 24),
    color: colors.primary.main,
  },
  scoreMax: {
    ...font(500, 12),
    color: colors.grey[500],
  },
  feedbackWrap: {
    flex: 1,
  },
  feedbackLabel: {
    ...font(600, 11),
    color: colors.grey[600],
  },
  feedbackVal: {
    ...font(400, 12, 18),
    color: colors.grey[800],
    marginTop: 2,
  },
});

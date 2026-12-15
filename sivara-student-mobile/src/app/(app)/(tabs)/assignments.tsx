// src/app/(app)/(tabs)/assignments.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { colors } from '../../../theme/colors';
import { font } from '../../../theme/typography';
import { shadows } from '../../../theme/shadows';
import { assignmentsApi } from '../../../api/client';
import { formatRelativeDeadline } from '../../../lib/time';
import {
  TaskIllustration,
  GradeIllustration,
} from '../../../components/illustrations/MetricIllustrations';
import { useSession } from '../../../stores/session';
import {
  IconSearch,
  IconCheck,
  IconChevronRight,
  IconClock,
  IconAlertTriangle,
} from '@tabler/icons-react-native';

const FILTERS = [
  { key: 'ALL', label: 'Semua' },
  { key: 'PENDING', label: 'Perlu Dikerjakan' },
  { key: 'SUBMITTED', label: 'Terkirim' },
  { key: 'GRADED', label: 'Dinilai' },
];

export default function AssignmentsScreen() {
  const router = useRouter();
  const { user } = useSession();
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  const {
    data: assignments,
    isLoading: loadingAssignments,
    error: errorAssignments,
    refetch: refetchAssignments,
  } = useQuery({
    queryKey: ['assignments'],
    queryFn: assignmentsApi.getMyAssignments,
  });

  const {
    data: submissions,
    isLoading: loadingSubmissions,
    error: errorSubmissions,
    refetch: refetchSubmissions,
  } = useQuery({
    queryKey: ['submissions'],
    queryFn: assignmentsApi.getMySubmissions,
  });

  if (loadingAssignments || loadingSubmissions) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary.main} />
      </View>
    );
  }

  if (errorAssignments || errorSubmissions) {
    return (
      <View style={[styles.centerContainer, { padding: 24 }]}>
        <IconAlertTriangle size={48} color={colors.warning.main} />
        <Text style={[styles.title, { marginTop: 12, textAlign: 'center' }]}>
          Gagal Memuat Tugas
        </Text>
        <Text
          style={{
            ...font(400, 13),
            color: colors.grey[500],
            textAlign: 'center',
            marginTop: 4,
            marginBottom: 20,
          }}
        >
          Terjadi kesalahan saat memuat daftar tugas atau pengumpulan.
        </Text>
        <Pressable
          style={{
            backgroundColor: colors.primary.main,
            paddingHorizontal: 20,
            paddingVertical: 10,
            borderRadius: 10,
          }}
          onPress={() => {
            refetchAssignments();
            refetchSubmissions();
          }}
        >
          <Text style={{ ...font(600, 13), color: '#ffffff' }}>Coba Lagi</Text>
        </Pressable>
      </View>
    );
  }

  // Merge assignment + submission according to modules-spec.md §4.1
  const list = (assignments || []).map((a: any) => {
    const sub = submissions?.find(
      (s: any) => s.assignmentId === a.id || s.assignment?.id === a.id
    );
    const scoreVal = sub?.score ?? sub?.grade ?? null;
    const isGraded = !!sub && (sub.status === 'graded' || scoreVal != null);
    const isSubmitted = !!sub && !isGraded && sub.status !== 'not_submitted';
    const status = isGraded ? 'GRADED' : isSubmitted ? 'SUBMITTED' : 'PENDING';

    const due = new Date(a.dueDate);
    const isUrgent = status === 'PENDING' && due.getTime() - Date.now() < 3 * 86400000;

    return {
      id: a.id,
      title: a.title,
      subject: a.course?.name || 'Mata Pelajaran',
      dueDate: a.dueDate,
      maxScore: a.maxScore || 100,
      score: scoreVal,
      status,
      isUrgent,
      submissionId: sub?.id ?? null,
    };
  });

  const filteredList = list.filter((item: any) => {
    if (filter !== 'ALL' && item.status !== filter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const pendingCount = list.filter((i: any) => i.status === 'PENDING').length;
  const rawClass = user?.className || '';
  const classNameDisplay = rawClass
    ? (rawClass.toLowerCase().startsWith('kelas') ? rawClass : `Kelas ${rawClass}`)
    : 'Portal Siswa';

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>Tugas & Penugasan</Text>
          <Text style={styles.subtitle}>{classNameDisplay} • Penugasan Belajar</Text>
        </View>
        {pendingCount > 0 ? (
          <View style={styles.pendingBadge}>
            <Text style={styles.pendingBadgeText}>{pendingCount} Perlu Dikerjakan</Text>
          </View>
        ) : (
          <View style={styles.allDoneBadge}>
            <Text style={styles.allDoneBadgeText}>Semua Tuntas</Text>
          </View>
        )}
      </View>

      {/* Search Input */}
      <View style={styles.searchWrapper}>
        <IconSearch size={18} color={colors.grey[500]} />
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Cari judul tugas, mapel, atau topik..."
          placeholderTextColor={colors.grey[400]}
        />
      </View>

      {/* Filter Horizontal Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterPills}
      >
        {FILTERS.map((f) => {
          const count =
            f.key === 'ALL'
              ? list.length
              : list.filter((i: any) => i.status === f.key).length;
          const isSelected = filter === f.key;
          return (
            <Pressable
              key={f.key}
              style={[styles.filterPill, isSelected && styles.filterPillActive]}
              onPress={() => setFilter(f.key)}
            >
              <Text style={[styles.filterPillText, isSelected && styles.filterPillTextActive]}>
                {f.label} ({count})
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Assignment Cards with Clean Custom SVG illustrations */}
      {filteredList.length > 0 ? (
        filteredList.map((item: any) => (
          <Pressable
            key={item.id}
            style={({ pressed }) => [
              styles.card,
              item.isUrgent && styles.cardUrgent,
              pressed && { transform: [{ scale: 0.985 }] },
            ]}
            onPress={() => router.push(`/(app)/assignment/${item.id}`)}
          >
            <View style={styles.cardLeft}>
              <View style={styles.illustrationWrap}>
                {item.status === 'GRADED' ? (
                  <GradeIllustration size={44} />
                ) : (
                  <TaskIllustration
                    size={44}
                    color={{
                      main: item.status === 'SUBMITTED' ? colors.status.submittedText : colors.primary.main,
                    }}
                  />
                )}
              </View>

              <View style={{ flex: 1 }}>
                <View style={styles.cardSubjectRow}>
                  <Text style={styles.cardSubject}>{item.subject}</Text>
                  <Text style={styles.cardPoints}>• {item.maxScore} Poin</Text>
                </View>
                <Text style={styles.cardTitle} numberOfLines={2}>
                  {item.title}
                </Text>
                <Text style={styles.cardDue}>
                  {item.status === 'GRADED'
                    ? `Selesai Dinilai (${item.score}/${item.maxScore})`
                    : item.status === 'SUBMITTED'
                    ? 'Sudah dikumpulkan'
                    : `Tenggat: ${formatRelativeDeadline(item.dueDate)}`}
                </Text>
              </View>
            </View>

            <View style={styles.cardRight}>
              {item.status === 'GRADED' ? (
                <View style={styles.chipGraded}>
                  <Text style={styles.chipGradedText}>Nilai {item.score}</Text>
                </View>
              ) : item.status === 'SUBMITTED' ? (
                <View style={styles.chipSubmitted}>
                  <Text style={styles.chipSubmittedText}>Terkirim</Text>
                </View>
              ) : item.isUrgent ? (
                <View style={styles.chipUrgent}>
                  <Text style={styles.chipUrgentText}>Segera</Text>
                </View>
              ) : (
                <IconChevronRight size={18} color={colors.grey[400]} />
              )}
            </View>
          </Pressable>
        ))
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>Tidak Ada Tugas</Text>
          <Text style={styles.emptyDesc}>Tidak ada tugas yang cocok dengan filter ini.</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  scrollContent: {
    padding: 18,
    paddingBottom: 40,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  title: {
    ...font(700, 20),
    color: colors.grey[900],
  },
  subtitle: {
    ...font(400, 12),
    color: colors.grey[500],
    marginTop: 2,
  },
  pendingBadge: {
    backgroundColor: colors.orange.light,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  pendingBadgeText: {
    ...font(600, 11),
    color: colors.orange.dark,
  },
  allDoneBadge: {
    backgroundColor: colors.success.light,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  allDoneBadgeText: {
    ...font(600, 11),
    color: colors.success.dark,
  },
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.grey[50],
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.grey[300],
    paddingHorizontal: 12,
    height: 44,
    gap: 8,
    marginBottom: 14,
  },
  searchInput: {
    flex: 1,
    ...font(400, 14),
    color: colors.grey[900],
  },
  filterPills: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  filterPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: colors.grey[100],
  },
  filterPillActive: {
    backgroundColor: colors.primary.main,
  },
  filterPillText: {
    ...font(500, 12),
    color: colors.grey[700],
  },
  filterPillTextActive: {
    color: '#ffffff',
    ...font(600, 12),
  },
  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: 14,
    marginBottom: 12,
    ...shadows.sm,
  },
  cardUrgent: {
    borderColor: 'rgba(255, 107, 53, 0.4)',
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  illustrationWrap: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardSubjectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  cardSubject: {
    ...font(500, 11),
    color: colors.grey[500],
  },
  cardPoints: {
    ...font(500, 11),
    color: colors.primary.main,
  },
  cardTitle: {
    ...font(600, 13),
    color: colors.grey[900],
    marginTop: 2,
  },
  cardDue: {
    ...font(400, 11),
    color: colors.grey[600],
    marginTop: 3,
  },
  cardRight: {
    marginLeft: 10,
  },
  chipGraded: {
    backgroundColor: colors.success.light,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  chipGradedText: {
    ...font(600, 11),
    color: colors.success.dark,
  },
  chipSubmitted: {
    backgroundColor: colors.status.submittedBg,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  chipSubmittedText: {
    ...font(600, 11),
    color: colors.status.submittedText,
  },
  chipUrgent: {
    backgroundColor: colors.orange.light,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  chipUrgentText: {
    ...font(600, 11),
    color: colors.orange.dark,
  },
  emptyContainer: {
    padding: 24,
    alignItems: 'center',
    marginTop: 30,
  },
  emptyTitle: {
    ...font(600, 14),
    color: colors.grey[800],
  },
  emptyDesc: {
    ...font(400, 12),
    color: colors.grey[500],
    marginTop: 4,
  },
});

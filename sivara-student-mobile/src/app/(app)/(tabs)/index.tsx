// src/app/(app)/(tabs)/index.tsx
import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { colors } from '../../../theme/colors';
import { font } from '../../../theme/typography';
import { shadows } from '../../../theme/shadows';
import { dashboardApi } from '../../../api/client';
import { useSession } from '../../../stores/session';
import {
  AttendanceIllustration,
  TaskIllustration,
  BookIllustration,
  GradeIllustration,
} from '../../../components/illustrations/MetricIllustrations';
import {
  IconClock,
  IconCheck,
  IconChevronRight,
  IconMapPin,
  IconUser,
  IconAlertTriangle,
} from '@tabler/icons-react-native';

export default function DashboardScreen() {
  const router = useRouter();
  const { updateUser } = useSession();

  const { data, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['dashboard'],
    queryFn: dashboardApi.getStudentDashboard,
  });

  useEffect(() => {
    if (data?.student?.className) {
      updateUser({ className: data.student.className });
    }
  }, [data?.student?.className]);

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary.main} />
      </View>
    );
  }

  if (error || !data) {
    return (
      <View style={[styles.centerContainer, { padding: 24 }]}>
        <IconAlertTriangle size={48} color={colors.warning.main} />
        <Text style={[styles.sectionTitle, { marginTop: 12, textAlign: 'center' }]}>
          Gagal Memuat Dashboard
        </Text>
        <Text style={{ ...font(400, 13), color: colors.grey[500], textAlign: 'center', marginTop: 4, marginBottom: 20 }}>
          {(error as any)?.response?.data?.message || 'Terjadi kesalahan saat menghubungi server.'}
        </Text>
        <Pressable
          style={{
            backgroundColor: colors.primary.main,
            paddingHorizontal: 20,
            paddingVertical: 10,
            borderRadius: 10,
          }}
          onPress={() => refetch()}
        >
          <Text style={{ ...font(600, 13), color: '#ffffff' }}>Coba Lagi</Text>
        </Pressable>
      </View>
    );
  }

  const student = data?.student;
  const firstName = student?.fullName?.split(' ')[0] || 'Siswa';
  const stats = data?.stats;
  const activeClass = data?.todaySchedule?.find((s: any) => s.isLive);
  const deadlines = data?.upcomingDeadlines || [];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={isRefetching}
          onRefresh={() => {
            refetch();
          }}
          colors={[colors.primary.main]}
        />
      }
    >
      {/* 1. Greeting header */}
      <View style={styles.greetingSection}>
        <Text style={styles.greetingTitle}>Hai, {firstName}! 👋</Text>
        <Text style={styles.greetingSubtitle}>
          {student?.className} • NIS: {student?.studentNumber} • {data?.schoolName}
        </Text>
      </View>

      {/* 2. Live KBM Hero Card with proper clean spacing */}
      {activeClass ? (
        <View style={styles.heroCard}>
          <View style={styles.heroHeader}>
            <View style={styles.liveChip}>
              <View style={styles.liveIndicatorDot} />
              <Text style={styles.liveChipText}>Sedang Berlangsung</Text>
            </View>
            <Text style={styles.heroTime}>
              {activeClass.schedule.startTime} - {activeClass.schedule.endTime} WITA
            </Text>
          </View>

          <Text style={styles.heroSubject}>{activeClass.subjectName}</Text>
          <Text style={styles.heroTopic}>{activeClass.topic}</Text>

          {/* Clean meta stack without overlapping */}
          <View style={styles.heroMetaStack}>
            <View style={styles.heroMetaRow}>
              <IconMapPin size={14} color="rgba(255,255,255,0.85)" />
              <Text style={styles.heroMetaText}>{activeClass.schedule.room}</Text>
            </View>
            <View style={styles.heroMetaRow}>
              <IconUser size={14} color="rgba(255,255,255,0.85)" />
              <Text style={styles.heroMetaText}>{activeClass.teacherName}</Text>
            </View>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.heroBtn,
              pressed && { transform: [{ scale: 0.98 }] },
            ]}
            onPress={() => router.push('/(app)/(tabs)/classes')}
          >
            <Text style={styles.heroBtnText}>Lihat Kelas Tatap Muka →</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.emptyHeroCard}>
          <Text style={styles.emptyHeroTitle}>
            Tidak Ada Sesi KBM Sedang Berlangsung
          </Text>
          <Text style={styles.emptyHeroDesc}>
            Kamu dapat melihat jadwal pelajaran harian berikutnya di tab Jadwal.
          </Text>
        </View>
      )}

      {/* 3. Quick Menu with rich web-grade MetricIllustrations */}
      <Text style={styles.sectionTitle}>Menu Cepat</Text>
      <View style={styles.quickGrid}>
        {/* Jadwal KBM */}
        <Pressable
          style={({ pressed }) => [
            styles.quickCard,
            pressed && { transform: [{ scale: 0.98 }] },
          ]}
          onPress={() => router.push('/(app)/(tabs)/classes')}
        >
          <View style={styles.quickCardTop}>
            <AttendanceIllustration size={44} />
          </View>
          <Text style={styles.quickLabel}>Jadwal KBM</Text>
          <Text style={styles.quickDesc}>
            {data?.todaySchedule?.length || 0} Sesi Hari Ini
          </Text>
        </Pressable>

        {/* Tugas Saya */}
        <Pressable
          style={({ pressed }) => [
            styles.quickCard,
            pressed && { transform: [{ scale: 0.98 }] },
          ]}
          onPress={() => router.push('/(app)/(tabs)/assignments')}
        >
          <View style={styles.quickCardTop}>
            <TaskIllustration size={44} />
          </View>
          <Text style={styles.quickLabel}>Tugas Saya</Text>
          <Text style={styles.quickDesc}>
            {stats?.pendingAssignments || 0} Perlu Dikerjakan
          </Text>
        </Pressable>

        {/* Materi Belajar */}
        <Pressable
          style={({ pressed }) => [
            styles.quickCard,
            pressed && { transform: [{ scale: 0.98 }] },
          ]}
          onPress={() => router.push('/(app)/(tabs)/materials')}
        >
          <View style={styles.quickCardTop}>
            <BookIllustration size={44} />
          </View>
          <Text style={styles.quickLabel}>Materi Belajar</Text>
          <Text style={styles.quickDesc}>Bahan Ajar & Video</Text>
        </Pressable>

        {/* Nilai & Rapor */}
        <Pressable
          style={({ pressed }) => [
            styles.quickCard,
            pressed && { transform: [{ scale: 0.98 }] },
          ]}
          onPress={() => router.push('/(app)/grades')}
        >
          <View style={styles.quickCardTop}>
            <GradeIllustration size={44} />
          </View>
          <Text style={styles.quickLabel}>Nilai & Rapor</Text>
          <Text style={styles.quickDesc}>
            {stats?.averageScore ? `Rata-rata: ${stats.averageScore}` : 'Cek Capaian'}
          </Text>
        </Pressable>
      </View>

      {/* 4. Upcoming Deadlines */}
      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>Tenggat Tugas Terdekat</Text>
        <Pressable onPress={() => router.push('/(app)/(tabs)/assignments')}>
          <Text style={styles.seeAllText}>Lihat Semua →</Text>
        </Pressable>
      </View>

      {deadlines.length > 0 ? (
        deadlines.map((task: any) => (
          <Pressable
            key={task.id}
            style={({ pressed }) => [
              styles.deadlineCard,
              pressed && { transform: [{ scale: 0.98 }] },
            ]}
            onPress={() => router.push('/(app)/(tabs)/assignments')}
          >
            <View style={styles.deadlineLeft}>
              <View style={styles.deadlineIconBox}>
                <IconClock size={20} color={colors.orange.main} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.deadlineSubject}>{task.courseName}</Text>
                <Text style={styles.deadlineTaskTitle} numberOfLines={1}>
                  {task.title}
                </Text>
                <Text style={styles.deadlineDue}>
                  Tenggat: {task.daysRemaining} hari lagi
                </Text>
              </View>
            </View>
            <View style={styles.deadlineBadge}>
              <Text style={styles.deadlineBadgeText}>Kerjakan</Text>
            </View>
          </Pressable>
        ))
      ) : (
        <View style={styles.allDoneCard}>
          <IconCheck size={20} color={colors.success.main} />
          <Text style={styles.allDoneText}>Semua tugas tuntas dikerjakan! 🎉</Text>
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
  greetingSection: {
    marginBottom: 16,
  },
  greetingTitle: {
    ...font(700, 22),
    color: colors.grey[900],
  },
  greetingSubtitle: {
    ...font(400, 13),
    color: colors.grey[500],
    marginTop: 3,
  },
  heroCard: {
    backgroundColor: colors.primary.main,
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
    ...shadows.primaryHero,
  },
  heroHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  liveChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    gap: 6,
  },
  liveIndicatorDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#ffb74d',
  },
  liveChipText: {
    ...font(600, 11),
    color: '#ffffff',
  },
  heroTime: {
    ...font(500, 12),
    color: 'rgba(255, 255, 255, 0.9)',
  },
  heroSubject: {
    ...font(700, 20),
    color: '#ffffff',
    marginTop: 12,
  },
  heroTopic: {
    ...font(400, 13, 18),
    color: 'rgba(255, 255, 255, 0.85)',
    marginTop: 4,
  },
  heroMetaStack: {
    marginTop: 14,
    gap: 6,
  },
  heroMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  heroMetaText: {
    ...font(400, 12),
    color: 'rgba(255, 255, 255, 0.9)',
  },
  heroBtn: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    height: 42,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  heroBtnText: {
    ...font(600, 13),
    color: colors.primary.main,
  },
  emptyHeroCard: {
    backgroundColor: colors.grey[50],
    borderWidth: 1.5,
    borderColor: colors.grey[300],
    borderStyle: 'dashed',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    alignItems: 'center',
  },
  emptyHeroTitle: {
    ...font(600, 14),
    color: colors.grey[800],
    textAlign: 'center',
  },
  emptyHeroDesc: {
    ...font(400, 12),
    color: colors.grey[500],
    textAlign: 'center',
    marginTop: 4,
  },
  sectionTitle: {
    ...font(700, 16),
    color: colors.grey[900],
    marginBottom: 12,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 12,
  },
  seeAllText: {
    ...font(600, 13),
    color: colors.primary.main,
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  quickCard: {
    width: '48%',
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    ...shadows.sm,
  },
  quickCardTop: {
    marginBottom: 10,
    alignItems: 'flex-start',
  },
  quickLabel: {
    ...font(600, 14),
    color: colors.grey[900],
  },
  quickDesc: {
    ...font(400, 12),
    color: colors.grey[500],
    marginTop: 2,
  },
  deadlineCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 53, 0.3)',
    padding: 14,
    marginBottom: 12,
    ...shadows.sm,
  },
  deadlineLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  deadlineIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: colors.orange.light,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deadlineSubject: {
    ...font(500, 11),
    color: colors.grey[500],
  },
  deadlineTaskTitle: {
    ...font(600, 13),
    color: colors.grey[900],
    marginTop: 1,
  },
  deadlineDue: {
    ...font(400, 11),
    color: colors.orange.dark,
    marginTop: 2,
  },
  deadlineBadge: {
    backgroundColor: colors.orange.light,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginLeft: 8,
  },
  deadlineBadgeText: {
    ...font(600, 11),
    color: colors.orange.dark,
  },
  allDoneCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.success.light,
    borderRadius: 14,
    padding: 16,
    gap: 8,
  },
  allDoneText: {
    ...font(500, 13),
    color: colors.success.dark,
  },
});

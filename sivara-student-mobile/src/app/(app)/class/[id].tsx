// src/app/(app)/class/[id].tsx
import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { colors } from '../../../theme/colors';
import { font } from '../../../theme/typography';
import { coursesApi } from '../../../api/client';
import {
  IconX,
  IconClock,
  IconMapPin,
  IconBook,
  IconClipboardList,
  IconAlertTriangle,
} from '@tabler/icons-react-native';

export default function ClassDetailModal() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const { data: course, isLoading } = useQuery({
    queryKey: ['course', id],
    queryFn: () => coursesApi.getCourseById(id as string),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary.main} />
      </View>
    );
  }

  if (!course) {
    return (
      <View style={[styles.centerContainer, { padding: 24 }]}>
        <IconAlertTriangle size={48} color={colors.warning.main} />
        <Text style={styles.errorTitle}>Kelas Tidak Ditemukan</Text>
        <Pressable style={styles.closeModalBtn} onPress={() => router.back()}>
          <Text style={styles.closeModalBtnText}>Tutup</Text>
        </Pressable>
      </View>
    );
  }

  const courseName = course.name || course.subject?.name || 'Mata Pelajaran';
  const rawClass = course.class?.name || '';
  const classNameDisplay = rawClass
    ? (rawClass.toLowerCase().startsWith('kelas') ? rawClass : `Kelas ${rawClass}`)
    : 'Kelas Siswa';
  const academicYearName = course.academic_year?.name || 'Tahun Ajaran Aktif';
  const teacherName = course.teacher?.fullName || 'Guru Pengampu';
  const teacherInitial = teacherName.charAt(0).toUpperCase();
  const roomName = course.room || 'Ruang Belajar';
  const scheduleText = course.schedule || 'Jadwal Reguler';

  return (
    <View style={styles.container}>
      {/* Spacious Modal Header with centered drag handle & close button */}
      <View style={styles.modalHeader}>
        <View style={styles.dragHandle} />
        <Pressable
          onPress={() => router.back()}
          style={styles.closeBtn}
          hitSlop={12}
          accessibilityLabel="Tutup modal"
        >
          <IconX size={18} color={colors.grey[700]} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 28 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Status & Academic Year Row */}
        <View style={styles.topStatusRow}>
          <View style={styles.activeBadge}>
            <Text style={styles.activeBadgeText}>● Kelas Aktif</Text>
          </View>
          <Text style={styles.academicYearText}>{academicYearName}</Text>
        </View>

        {/* Title & Subtitle */}
        <Text style={styles.title}>{courseName}</Text>
        <Text style={styles.subtitle}>
          {classNameDisplay} • Semester Berjalan
        </Text>

        {course.description ? (
          <View style={styles.topicCard}>
            <Text style={styles.topicLabel}>DESKRIPSI KURSUS</Text>
            <Text style={styles.topicContent}>{course.description}</Text>
          </View>
        ) : null}

        {/* 2-Column Grid: Waktu & Ruang */}
        <View style={styles.grid2}>
          <View style={styles.infoBox}>
            <IconClock size={20} color={colors.primary.main} />
            <Text style={styles.infoLabel}>Waktu KBM</Text>
            <Text style={styles.infoVal}>{scheduleText}</Text>
          </View>
          <View style={styles.infoBox}>
            <IconMapPin size={20} color={colors.primary.main} />
            <Text style={styles.infoLabel}>Ruang Kelas</Text>
            <Text style={styles.infoVal}>{roomName}</Text>
          </View>
        </View>

        {/* Teacher Card */}
        <View style={styles.teacherCard}>
          <View style={styles.teacherAvatar}>
            <Text style={styles.teacherAvatarText}>{teacherInitial}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.teacherName}>{teacherName}</Text>
            <Text style={styles.teacherRole}>Guru Pengampu Mata Pelajaran</Text>
          </View>
        </View>

        {/* Action Shortcuts */}
        <Text style={styles.actionTitle}>Aktivitas & Modul Kelas</Text>
        <View style={styles.actionRow}>
          <Pressable
            style={({ pressed }) => [
              styles.actionCard,
              pressed && { transform: [{ scale: 0.98 }] },
            ]}
            onPress={() => {
              router.back();
              router.push('/(app)/(tabs)/materials');
            }}
          >
            <IconBook size={22} color={colors.primary.main} />
            <Text style={styles.actionCardTitle}>Bahan Ajar & Modul</Text>
            <Text style={styles.actionCardDesc}>Buka modul mapel ini</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.actionCard,
              pressed && { transform: [{ scale: 0.98 }] },
            ]}
            onPress={() => {
              router.back();
              router.push('/(app)/(tabs)/assignments');
            }}
          >
            <IconClipboardList size={22} color={colors.orange.main} />
            <Text style={styles.actionCardTitle}>Tugas & Latihan</Text>
            <Text style={styles.actionCardDesc}>Lihat tugas mapel ini</Text>
          </Pressable>
        </View>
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
  errorTitle: {
    ...font(700, 16),
    color: colors.grey[900],
    marginTop: 12,
    marginBottom: 16,
  },
  closeModalBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: colors.primary.main,
  },
  closeModalBtnText: {
    ...font(600, 13),
    color: '#ffffff',
  },
  modalHeader: {
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  dragHandle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.grey[300],
  },
  closeBtn: {
    position: 'absolute',
    right: 18,
    top: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.grey[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  topStatusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  activeBadge: {
    backgroundColor: colors.success.light,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  activeBadgeText: {
    ...font(700, 11),
    color: colors.success.dark,
  },
  academicYearText: {
    ...font(500, 12),
    color: colors.grey[500],
  },
  title: {
    ...font(700, 22, 28),
    color: colors.grey[900],
  },
  subtitle: {
    ...font(400, 13),
    color: colors.grey[600],
    marginTop: 4,
    marginBottom: 18,
  },
  topicCard: {
    backgroundColor: colors.grey[50],
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.grey[200],
    marginBottom: 16,
  },
  topicLabel: {
    ...font(700, 11),
    color: colors.primary.main,
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  topicContent: {
    ...font(500, 14, 20),
    color: colors.grey[800],
  },
  grid2: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  infoBox: {
    flex: 1,
    backgroundColor: colors.grey[50],
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.grey[200],
  },
  infoLabel: {
    ...font(400, 12),
    color: colors.grey[500],
    marginTop: 8,
  },
  infoVal: {
    ...font(600, 13),
    color: colors.grey[800],
    marginTop: 2,
  },
  teacherCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.grey[50],
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.grey[200],
    marginBottom: 24,
  },
  teacherAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary.light,
    justifyContent: 'center',
    alignItems: 'center',
  },
  teacherAvatarText: {
    ...font(700, 16),
    color: colors.primary.main,
  },
  teacherName: {
    ...font(600, 14),
    color: colors.grey[900],
  },
  teacherRole: {
    ...font(400, 12),
    color: colors.grey[500],
    marginTop: 2,
  },
  actionTitle: {
    ...font(700, 15),
    color: colors.grey[900],
    marginBottom: 12,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
  },
  actionCard: {
    flex: 1,
    backgroundColor: colors.grey[50],
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.grey[200],
  },
  actionCardTitle: {
    ...font(600, 13),
    color: colors.grey[900],
    marginTop: 8,
  },
  actionCardDesc: {
    ...font(400, 11),
    color: colors.grey[500],
    marginTop: 2,
  },
});

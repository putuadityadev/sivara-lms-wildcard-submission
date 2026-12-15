// src/app/(app)/(tabs)/classes.tsx
import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { colors } from '../../../theme/colors';
import { font } from '../../../theme/typography';
import { shadows } from '../../../theme/shadows';
import { coursesApi } from '../../../api/client';
import { useSession } from '../../../stores/session';
import { getSubjectIllustration } from '../../../components/illustrations/SubjectIllustrations';
import {
  IconCalendar,
  IconClock,
  IconMapPin,
  IconUser,
  IconAlertTriangle,
} from '@tabler/icons-react-native';

function getWeekDays() {
  const now = new Date();
  const currentDay = now.getDay(); // 0 is Sun, 1 is Mon
  const mondayDiff = currentDay === 0 ? -6 : 1 - currentDay;
  const monday = new Date(now);
  monday.setDate(now.getDate() + mondayDiff);

  const dayDefs = [
    { key: 'MONDAY', label: 'Sen' },
    { key: 'TUESDAY', label: 'Sel' },
    { key: 'WEDNESDAY', label: 'Rab' },
    { key: 'THURSDAY', label: 'Kam' },
    { key: 'FRIDAY', label: 'Jum' },
    { key: 'SATURDAY', label: 'Sab' },
  ];

  return dayDefs.map((d, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    const isToday =
      date.getDate() === now.getDate() &&
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear();

    return {
      key: d.key,
      label: d.label,
      dayNum: String(date.getDate()).padStart(2, '0'),
      isToday,
    };
  });
}

export default function ClassesScreen() {
  const router = useRouter();
  const { user } = useSession();
  const days = useMemo(() => getWeekDays(), []);
  const todayItem = days.find((d) => d.isToday);
  const [selectedDay, setSelectedDay] = useState(todayItem ? todayItem.key : 'MONDAY');

  const { data: courses, isLoading, error, refetch } = useQuery({
    queryKey: ['courses'],
    queryFn: coursesApi.getMyCourses,
  });

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary.main} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.centerContainer, { padding: 24 }]}>
        <IconAlertTriangle size={48} color={colors.warning.main} />
        <Text style={[styles.title, { marginTop: 12, textAlign: 'center' }]}>
          Gagal Memuat Jadwal
        </Text>
        <Text style={{ ...font(400, 13), color: colors.grey[500], textAlign: 'center', marginTop: 4, marginBottom: 20 }}>
          {(error as any)?.response?.data?.message || 'Terjadi kesalahan saat memuat data jadwal pelajaran.'}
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

  // Current real-time clock check
  const now = new Date();
  const daysMap = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
  const currentDayName = daysMap[now.getDay()];
  const currentTimeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  // Extract schedules for current selected day
  const dailyClasses: any[] = [];
  courses?.forEach((c: any) => {
    c.schedules?.forEach((s: any) => {
      if (s.dayOfWeek === selectedDay && s.isActive !== false) {
        const start = (s.startTime || '07:00').substring(0, 5);
        const end = (s.endTime || '08:30').substring(0, 5);
        const isLiveNow =
          selectedDay === currentDayName &&
          currentTimeStr >= start &&
          currentTimeStr <= end;

        dailyClasses.push({
          id: s.id,
          courseId: c.id,
          subject: c.subject?.name || c.name,
          teacher: c.teacher?.fullName || 'Guru Pengampu',
          startTime: start,
          endTime: end,
          room: s.room || c.room || 'Ruang Belajar',
          isLive: Boolean(c.is_live || isLiveNow),
          hasConflict: false,
          topic: c.description || 'KBM Tatap Muka Kurikulum Merdeka',
        });
      }
    });
  });

  dailyClasses.sort((a, b) => a.startTime.localeCompare(b.startTime));

  // Detect genuine overlapping time conflicts
  for (let i = 0; i < dailyClasses.length; i++) {
    for (let j = i + 1; j < dailyClasses.length; j++) {
      if (
        dailyClasses[i].startTime < dailyClasses[j].endTime &&
        dailyClasses[j].startTime < dailyClasses[i].endTime
      ) {
        dailyClasses[i].hasConflict = true;
        dailyClasses[j].hasConflict = true;
      }
    }
  }

  const rawClass = user?.className || '';
  const classNameDisplay = rawClass
    ? (rawClass.toLowerCase().startsWith('kelas') ? rawClass : `Kelas ${rawClass}`)
    : 'Jadwal Siswa';

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {/* Clean Header */}
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Jadwal Belajar</Text>
          <Text style={styles.subtitle}>{classNameDisplay} • Semester Berjalan</Text>
        </View>
        <Pressable
          style={styles.calendarIconBtn}
          onPress={() => router.push('/(app)/weekly-schedule')}
        >
          <IconCalendar size={20} color={colors.primary.main} />
        </Pressable>
      </View>

      {/* Day Selector Pills */}
      <View style={styles.pillsRow}>
        {days.map((day) => {
          const isSelected = selectedDay === day.key;
          return (
            <Pressable
              key={day.key}
              style={[
                styles.dayPill,
                isSelected && styles.dayPillActive,
                day.isToday && !isSelected && styles.dayPillToday,
              ]}
              onPress={() => setSelectedDay(day.key)}
            >
              <Text
                style={[
                  styles.dayLabel,
                  isSelected && styles.dayLabelActive,
                  day.isToday && !isSelected && { color: colors.primary.main },
                ]}
              >
                {day.label}
              </Text>
              <Text
                style={[
                  styles.dayNum,
                  isSelected && styles.dayNumActive,
                  day.isToday && !isSelected && { color: colors.primary.main },
                ]}
              >
                {day.dayNum}
              </Text>
              {day.isToday && (
                <View
                  style={[
                    styles.todayDot,
                    isSelected ? { backgroundColor: '#ffffff' } : { backgroundColor: colors.orange.main },
                  ]}
                />
              )}
            </Pressable>
          );
        })}
      </View>

      {/* Schedule List Header */}
      <View style={styles.listHeader}>
        <Text style={styles.listTitle}>
          Jadwal Hari {days.find((d) => d.key === selectedDay)?.label === 'Rab' ? 'Rabu' : days.find((d) => d.key === selectedDay)?.label === 'Sen' ? 'Senin' : days.find((d) => d.key === selectedDay)?.label === 'Sel' ? 'Selasa' : days.find((d) => d.key === selectedDay)?.label === 'Kam' ? 'Kamis' : days.find((d) => d.key === selectedDay)?.label === 'Jum' ? 'Jumat' : 'Sabtu'}
        </Text>
        <Text style={styles.listCount}>{dailyClasses.length} Mata Pelajaran</Text>
      </View>

      {/* Cards with Rich Subject Illustrations */}
      {dailyClasses.length > 0 ? (
        dailyClasses.map((item) => (
          <Pressable
            key={item.id}
            style={({ pressed }) => [
              styles.scheduleCard,
              item.isLive && styles.scheduleCardLive,
              pressed && { transform: [{ scale: 0.985 }] },
            ]}
            onPress={() => router.push(`/(app)/class/${item.courseId}`)}
          >
            {/* Top banner illustration with overlay chip */}
            <View style={styles.bannerWrapper}>
              {getSubjectIllustration(item.subject, 72)}
              <View style={styles.bannerOverlay}>
                {item.hasConflict ? (
                  <View style={styles.conflictBadge}>
                    <IconAlertTriangle size={13} color="#ffffff" />
                    <Text style={styles.conflictBadgeText}>Jadwal Bentrok</Text>
                  </View>
                ) : item.isLive ? (
                  <View style={styles.ongoingBadge}>
                    <Text style={styles.ongoingBadgeText}>● Sedang Berlangsung</Text>
                  </View>
                ) : (
                  <View style={styles.upcomingBadge}>
                    <Text style={styles.upcomingBadgeText}>Jadwal Nanti</Text>
                  </View>
                )}
              </View>
            </View>

            {/* Card Body */}
            <View style={styles.cardBody}>
              <Text style={styles.subjectText}>{item.subject}</Text>
              <Text style={styles.topicText}>{item.topic}</Text>

              <View style={styles.metaRow}>
                <View style={styles.metaItem}>
                  <IconClock size={15} color={colors.grey[500]} />
                  <Text style={styles.metaText}>
                    {item.startTime} - {item.endTime} WITA
                  </Text>
                </View>
                <View style={styles.metaItem}>
                  <IconMapPin size={15} color={colors.grey[500]} />
                  <Text style={styles.metaText}>{item.room}</Text>
                </View>
              </View>

              <View style={styles.teacherRow}>
                <IconUser size={15} color={colors.grey[500]} />
                <Text style={styles.teacherText}>{item.teacher}</Text>
              </View>
            </View>
          </Pressable>
        ))
      ) : (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Tidak Ada Jadwal KBM</Text>
          <Text style={styles.emptyDesc}>
            Hari ini bebas kelas tatap muka reguler. Siswa dapat menggunakan waktu untuk belajar mandiri.
          </Text>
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
    alignItems: 'center',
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
  calendarIconBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: colors.primary.light,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pillsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  dayPill: {
    width: 52,
    height: 64,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.grey[200],
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayPillActive: {
    backgroundColor: colors.primary.main,
    borderColor: colors.primary.main,
    transform: [{ translateY: -2 }],
    ...shadows.sm,
  },
  dayPillToday: {
    borderColor: colors.primary[200],
  },
  dayLabel: {
    ...font(600, 11),
    color: colors.grey[600],
  },
  dayLabelActive: {
    color: '#ffffff',
  },
  dayNum: {
    ...font(700, 16),
    color: colors.grey[900],
    marginTop: 2,
  },
  dayNumActive: {
    color: '#ffffff',
  },
  todayDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 4,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  listTitle: {
    ...font(700, 15),
    color: colors.grey[900],
  },
  listCount: {
    ...font(500, 12),
    color: colors.grey[500],
  },
  scheduleCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    overflow: 'hidden',
    marginBottom: 14,
    ...shadows.sm,
  },
  scheduleCardLive: {
    borderColor: colors.primary.main,
    borderWidth: 1.5,
  },
  bannerWrapper: {
    height: 72,
    width: '100%',
    position: 'relative',
  },
  bannerOverlay: {
    position: 'absolute',
    top: 10,
    right: 12,
  },
  conflictBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.error.main,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  conflictBadgeText: {
    ...font(600, 10),
    color: '#ffffff',
  },
  ongoingBadge: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  ongoingBadgeText: {
    ...font(700, 10),
    color: '#c2410c',
  },
  upcomingBadge: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  upcomingBadgeText: {
    ...font(600, 10),
    color: colors.grey[800],
  },
  cardBody: {
    padding: 16,
  },
  subjectText: {
    ...font(700, 16),
    color: colors.grey[900],
    marginBottom: 2,
  },
  topicText: {
    ...font(400, 13),
    color: colors.grey[600],
    marginBottom: 12,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 10,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    ...font(500, 12),
    color: colors.grey[700],
  },
  teacherRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.grey[100],
  },
  teacherText: {
    ...font(400, 12),
    color: colors.grey[600],
  },
  emptyCard: {
    backgroundColor: colors.grey[50],
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginTop: 20,
    borderWidth: 1,
    borderColor: colors.grey[200],
  },
  emptyTitle: {
    ...font(600, 14),
    color: colors.grey[800],
  },
  emptyDesc: {
    ...font(400, 12),
    color: colors.grey[500],
    textAlign: 'center',
    marginTop: 6,
  },
});

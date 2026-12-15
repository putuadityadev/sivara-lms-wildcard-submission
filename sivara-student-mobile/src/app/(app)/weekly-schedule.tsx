// src/app/(app)/weekly-schedule.tsx
import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../theme/colors';
import { font } from '../../theme/typography';
import { shadows } from '../../theme/shadows';
import { coursesApi } from '../../api/client';
import { useSession } from '../../stores/session';
import { IconX, IconClock, IconMapPin } from '@tabler/icons-react-native';

const DAY_LABELS: Record<string, string> = {
  MONDAY: 'Senin',
  TUESDAY: 'Selasa',
  WEDNESDAY: 'Rabu',
  THURSDAY: 'Kamis',
  FRIDAY: 'Jumat',
  SATURDAY: 'Sabtu',
};

export default function WeeklyScheduleModal() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useSession();

  const { data: courses } = useQuery({
    queryKey: ['courses'],
    queryFn: coursesApi.getMyCourses,
  });

  const daysOrder = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
  const rawClass = user?.className || '';
  const classNameDisplay = rawClass
    ? (rawClass.toLowerCase().startsWith('kelas') ? rawClass : `Kelas ${rawClass}`)
    : 'Jadwal Siswa';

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

      <View style={styles.headerTitleWrap}>
        <Text style={styles.title}>Jadwal Mingguan KBM</Text>
        <Text style={styles.subtitle}>{classNameDisplay} • Semester Berjalan</Text>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        {daysOrder.map((dayKey) => {
          const dayCourses: any[] = [];
          courses?.forEach((c: any) => {
            c.schedules?.forEach((s: any) => {
              if (s.dayOfWeek === dayKey && s.isActive !== false) {
                dayCourses.push({
                  id: s.id,
                  subject: c.subject?.name || c.name,
                  time: `${s.startTime.substring(0, 5)} - ${s.endTime.substring(0, 5)}`,
                  room: s.room || c.room || 'Ruang Belajar',
                  teacher: c.teacher?.fullName || 'Guru Pengampu',
                });
              }
            });
          });

          return (
            <View key={dayKey} style={styles.daySection}>
              <View style={styles.dayHeader}>
                <View style={styles.dayDot} />
                <Text style={styles.dayName}>{DAY_LABELS[dayKey]}</Text>
                <Text style={styles.dayCount}>{dayCourses.length} Mapel</Text>
              </View>

              {dayCourses.length > 0 ? (
                dayCourses.map((item) => (
                  <View key={item.id} style={styles.scheduleItem}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemSubject}>{item.subject}</Text>
                      <Text style={styles.itemTeacher}>{item.teacher}</Text>
                    </View>
                    <View style={styles.itemMeta}>
                      <View style={styles.metaRow}>
                        <IconClock size={13} color={colors.primary.main} />
                        <Text style={styles.itemTime}>{item.time}</Text>
                      </View>
                      <View style={styles.metaRow}>
                        <IconMapPin size={13} color={colors.grey[500]} />
                        <Text style={styles.itemRoom}>{item.room}</Text>
                      </View>
                    </View>
                  </View>
                ))
              ) : (
                <Text style={styles.emptyDayText}>Tidak ada jadwal tatap muka.</Text>
              )}
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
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
  headerTitleWrap: {
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.grey[100],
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
  scrollContent: {
    padding: 20,
  },
  daySection: {
    marginBottom: 20,
  },
  dayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  dayDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary.main,
  },
  dayName: {
    ...font(700, 15),
    color: colors.grey[900],
    flex: 1,
  },
  dayCount: {
    ...font(500, 12),
    color: colors.grey[500],
  },
  scheduleItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.grey[50],
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.grey[200],
    marginBottom: 8,
  },
  itemSubject: {
    ...font(600, 13),
    color: colors.grey[900],
  },
  itemTeacher: {
    ...font(400, 11),
    color: colors.grey[500],
    marginTop: 2,
  },
  itemMeta: {
    alignItems: 'flex-end',
    gap: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  itemTime: {
    ...font(600, 11),
    color: colors.primary.main,
  },
  itemRoom: {
    ...font(400, 11),
    color: colors.grey[600],
  },
  emptyDayText: {
    ...font(400, 12),
    color: colors.grey[400],
    fontStyle: 'italic',
    paddingLeft: 16,
  },
});

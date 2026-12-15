// src/app/(app)/(tabs)/materials.tsx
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
import { materialsApi } from '../../../api/client';
import { BookIllustration } from '../../../components/illustrations/MetricIllustrations';
import {
  IconSearch,
  IconCheck,
  IconEye,
  IconAlertTriangle,
} from '@tabler/icons-react-native';

const CATEGORIES = [
  { key: 'ALL', label: 'Semua' },
  { key: 'IN_PROGRESS', label: 'Sedang Ditonton' },
  { key: 'COMPLETED', label: 'Selesai' },
  { key: 'VIDEO', label: 'Video Belajar' },
  { key: 'PDF', label: 'E-Book / PDF' },
];

export default function MaterialsScreen() {
  const router = useRouter();
  const [selectedCat, setSelectedCat] = useState('ALL');
  const [search, setSearch] = useState('');

  const {
    data: materials,
    isLoading: loadingMaterials,
    error: errorMaterials,
    refetch: refetchMaterials,
  } = useQuery({
    queryKey: ['materials'],
    queryFn: () => materialsApi.getMaterials(),
  });

  const {
    data: progressMap,
    isLoading: loadingProgress,
    error: errorProgress,
    refetch: refetchProgress,
  } = useQuery({
    queryKey: ['materials-progress'],
    queryFn: materialsApi.getMaterialsProgress,
  });

  if (loadingMaterials || loadingProgress) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary.main} />
      </View>
    );
  }

  if (errorMaterials || errorProgress) {
    return (
      <View style={[styles.centerContainer, { padding: 24 }]}>
        <IconAlertTriangle size={48} color={colors.warning.main} />
        <Text style={[styles.title, { marginTop: 12, textAlign: 'center' }]}>
          Gagal Memuat Materi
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
          Terjadi kesalahan saat memuat bahan ajar belajar.
        </Text>
        <Pressable
          style={{
            backgroundColor: colors.primary.main,
            paddingHorizontal: 20,
            paddingVertical: 10,
            borderRadius: 10,
          }}
          onPress={() => {
            refetchMaterials();
            refetchProgress();
          }}
        >
          <Text style={{ ...font(600, 13), color: '#ffffff' }}>Coba Lagi</Text>
        </Pressable>
      </View>
    );
  }

  const scoped = materials || [];

  const mapped = scoped.map((m: any) => {
    const detail = m.materialDetails?.[0];
    const isVideo = detail?.content_type === 'youtube' || Boolean(detail?.youtube_url);
    const isPdf = detail?.content_type === 'pdf' || detail?.file_path?.endsWith('.pdf');
    const type = isVideo ? 'VIDEO' : isPdf ? 'PDF' : 'LINK';
    const status = (progressMap as Record<string, string>)?.[m.id] || 'NOT_STARTED';
    const teacher =
      m.creator?.fullName ||
      (typeof m.created_by === 'object' ? m.created_by?.fullName : null) ||
      'Guru Pengampu';

    return {
      id: m.id,
      title: m.title,
      subject: m.subject?.name || 'Mata Pelajaran',
      teacher,
      type,
      status,
      detail,
    };
  });

  const filtered = mapped.filter((item: any) => {
    if (selectedCat === 'IN_PROGRESS' && item.status !== 'IN_PROGRESS') return false;
    if (selectedCat === 'COMPLETED' && item.status !== 'COMPLETED') return false;
    if (selectedCat === 'VIDEO' && item.type !== 'VIDEO') return false;
    if (selectedCat === 'PDF' && item.type !== 'PDF') return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const completedCount = mapped.filter((m: any) => m.status === 'COMPLETED').length;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>Materi Belajar</Text>
          <Text style={styles.subtitle}>Bahan Ajar & Media Interaktif</Text>
        </View>
        <View style={styles.doneBadge}>
          <Text style={styles.doneBadgeText}>
            {completedCount}/{mapped.length} Selesai
          </Text>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchWrapper}>
        <IconSearch size={18} color={colors.grey[500]} />
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Cari materi atau mata pelajaran..."
          placeholderTextColor={colors.grey[400]}
        />
      </View>

      {/* Category Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.catPills}
      >
        {CATEGORIES.map((cat) => {
          const isSelected = selectedCat === cat.key;
          return (
            <Pressable
              key={cat.key}
              style={[styles.catPill, isSelected && styles.catPillActive]}
              onPress={() => setSelectedCat(cat.key)}
            >
              <Text style={[styles.catPillText, isSelected && styles.catPillTextActive]}>
                {cat.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Material Cards with BookIllustration */}
      {filtered.length > 0 ? (
        filtered.map((item: any) => (
          <Pressable
            key={item.id}
            style={({ pressed }) => [
              styles.card,
              pressed && { transform: [{ scale: 0.985 }] },
            ]}
            onPress={() => router.push(`/(app)/material/${item.id}`)}
          >
            <View style={styles.illustrationBox}>
              <BookIllustration
                size={46}
                color={{
                  main: item.type === 'VIDEO' ? '#e53935' : item.type === 'PDF' ? colors.orange.main : '#00897b',
                  light: '#ede7f6',
                }}
              />
            </View>

            <View style={{ flex: 1 }}>
              <View style={styles.cardHeaderRow}>
                <Text style={styles.subjectText}>{item.subject}</Text>
                {item.status === 'COMPLETED' ? (
                  <View style={styles.statusCompleted}>
                    <IconCheck size={12} color={colors.success.dark} />
                    <Text style={styles.statusCompletedText}>Selesai</Text>
                  </View>
                ) : item.status === 'IN_PROGRESS' ? (
                  <View style={styles.statusProgress}>
                    <IconEye size={12} color={colors.primary.main} />
                    <Text style={styles.statusProgressText}>Diputar</Text>
                  </View>
                ) : null}
              </View>

              <Text style={styles.cardTitle} numberOfLines={2}>
                {item.title}
              </Text>

              <View style={styles.metaRow}>
                <Text style={styles.typeBadge}>
                  {item.type === 'VIDEO' ? 'Video Belajar' : item.type === 'PDF' ? 'Dokumen PDF' : 'Tautan Ajar'}
                </Text>
                <Text style={styles.cardTeacher}>• {item.teacher}</Text>
              </View>
            </View>
          </Pressable>
        ))
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>Tidak Ada Materi</Text>
          <Text style={styles.emptyDesc}>Materi belum tersedia untuk kategori ini.</Text>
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
  doneBadge: {
    backgroundColor: colors.success.light,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  doneBadgeText: {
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
  catPills: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  catPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: colors.grey[100],
  },
  catPillActive: {
    backgroundColor: colors.primary.main,
  },
  catPillText: {
    ...font(500, 12),
    color: colors.grey[700],
  },
  catPillTextActive: {
    color: '#ffffff',
    ...font(600, 12),
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: 14,
    marginBottom: 12,
    gap: 12,
    ...shadows.sm,
  },
  illustrationBox: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  subjectText: {
    ...font(500, 11),
    color: colors.grey[500],
  },
  statusCompleted: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.success.light,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    gap: 3,
  },
  statusCompletedText: {
    ...font(600, 10),
    color: colors.success.dark,
  },
  statusProgress: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary.light,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    gap: 3,
  },
  statusProgressText: {
    ...font(600, 10),
    color: colors.primary.main,
  },
  cardTitle: {
    ...font(600, 14),
    color: colors.grey[900],
    marginTop: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  typeBadge: {
    ...font(500, 11),
    color: colors.primary.main,
  },
  cardTeacher: {
    ...font(400, 11),
    color: colors.grey[500],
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

// src/app/(app)/material/[id].tsx
import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Linking,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { colors } from '../../../theme/colors';
import { font } from '../../../theme/typography';
import { materialsApi, MaterialDetail } from '../../../api/client';
import { downloadAndOpen } from '../../../lib/fileDownload';
import { getYoutubeVideoId } from '../../../lib/youtube';
import { YoutubePlayer } from '../../../components/YoutubePlayer';
import {
  IconX,
  IconVideo,
  IconCheck,
  IconFileTypePdf,
  IconExternalLink,
  IconAlertTriangle,
  IconFileText,
  IconDownload,
  IconPlayerPlay,
  IconChevronUp,
} from '@tabler/icons-react-native';

type DetailKind = 'video' | 'file' | 'link' | 'none';

function detailKind(item: MaterialDetail): DetailKind {
  if (item.content_type === 'youtube' || item.youtube_url || item.youtube_video_id) return 'video';
  if (item.content_type === 'pdf' || item.file_path) return 'file';
  if (item.external_url) return 'link';
  return 'none';
}

export default function MaterialDetailModal() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  // Optimistic override; falls back to the server progress map.
  const [completedOverride, setCompleted] = useState<boolean | null>(null);
  const [updating, setUpdating] = useState(false);
  const [playingDetailId, setPlayingDetailId] = useState<string | null>(null);
  const [openingDetailId, setOpeningDetailId] = useState<string | null>(null);
  const startedRef = useRef(false);

  const { data: material, isLoading } = useQuery({
    queryKey: ['material', id],
    queryFn: () => materialsApi.getMaterialById(id as string),
    enabled: !!id,
  });

  const { data: progressMap, refetch: refetchProgress } = useQuery({
    queryKey: ['materials-progress'],
    queryFn: materialsApi.getMaterialsProgress,
  });

  const completed = completedOverride ?? (id ? progressMap?.[id as string] === 'COMPLETED' : false);

  const handleToggleCompleted = async () => {
    const prev = completed;
    const nextStatus = prev ? 'IN_PROGRESS' : 'COMPLETED';
    setCompleted(!prev);
    setUpdating(true);
    try {
      await materialsApi.updateMaterialProgress(id as string, nextStatus);
      refetchProgress();
    } catch {
      // Revert optimistic update on failure
      setCompleted(prev);
    } finally {
      setUpdating(false);
    }
  };

  /** First interaction with any content marks the material IN_PROGRESS (never downgrades COMPLETED). */
  const markStarted = () => {
    if (startedRef.current || !id || progressMap?.[id as string]) return;
    startedRef.current = true;
    materialsApi
      .updateMaterialProgress(id as string, 'IN_PROGRESS')
      .then(() => refetchProgress())
      .catch(() => {
        startedRef.current = false;
      });
  };

  const handleOpenDetail = async (item: MaterialDetail, kind: DetailKind) => {
    if (kind === 'video') {
      setPlayingDetailId((current) => (current === item.id ? null : item.id));
      markStarted();
      return;
    }
    if (kind === 'link' && item.external_url) {
      Linking.openURL(item.external_url).catch(() => {
        Alert.alert('Gagal Membuka', 'Tautan tidak dapat dibuka.');
      });
      markStarted();
      return;
    }
    if (kind === 'file') {
      setOpeningDetailId(item.id);
      try {
        await downloadAndOpen({
          path: `/material-details/${item.id}/download`,
          fileName: item.title || 'materi',
          mimeType: item.file_type || (item.content_type === 'pdf' ? 'application/pdf' : undefined),
        });
        markStarted();
      } catch {
        Alert.alert('Gagal Membuka', 'Berkas materi tidak dapat diunduh atau dibuka. Periksa koneksi lalu coba lagi.');
      } finally {
        setOpeningDetailId(null);
      }
    }
  };

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary.main} />
      </View>
    );
  }

  if (!material) {
    return (
      <View style={[styles.centerContainer, { padding: 24 }]}>
        <IconAlertTriangle size={48} color={colors.warning.main} />
        <Text style={styles.errorTitle}>Materi Tidak Ditemukan</Text>
        <Pressable style={styles.closeModalBtn} onPress={() => router.back()}>
          <Text style={styles.closeModalBtnText}>Tutup</Text>
        </Pressable>
      </View>
    );
  }

  const subjectName = material.subject?.name || material.course?.name || 'Materi Pelajaran';
  const authorName =
    material.creator?.fullName ||
    (typeof material.created_by === 'object' ? (material.created_by as any)?.fullName : null) ||
    'Guru Pengampu';
  const details = material.materialDetails || material.details || [];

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
        {/* Status Row */}
        <View style={styles.statusRow}>
          <Text style={styles.subjectText}>{subjectName}</Text>
          <View style={completed ? styles.chipCompleted : styles.chipActive}>
            <Text style={completed ? styles.chipCompletedText : styles.chipActiveText}>
              {completed ? 'Selesai Dipelajari' : 'Sedang Dipelajari'}
            </Text>
          </View>
        </View>

        {/* Title */}
        <Text style={styles.title}>{material.title}</Text>

        {/* Author info */}
        <Text style={styles.author}>
          Dibuat oleh: <Text style={{ ...font(600, 13) }}>{authorName}</Text>
        </Text>

        {/* Description from backend */}
        {material.description ? (
          <View style={styles.descCard}>
            <Text style={styles.descText}>{material.description}</Text>
          </View>
        ) : null}

        {/* Real Media & Attachments List (only shown if backend has details) */}
        {details.length > 0 ? (
          <View style={styles.detailsSection}>
            <Text style={styles.sectionHeading}>Lampiran & Konten Pembelajaran</Text>
            {details.map((item: MaterialDetail, idx: number) => {
              const kind = detailKind(item);
              const isPdf = item.content_type === 'pdf' || item.file_type === 'application/pdf';
              const videoId =
                kind === 'video' ? getYoutubeVideoId(item.youtube_url, item.youtube_video_id) : null;
              const isPlaying = kind === 'video' && playingDetailId === item.id;
              const isOpening = openingDetailId === item.id;
              const actionable =
                (kind === 'video' && (videoId || item.youtube_url)) ||
                kind === 'file' ||
                (kind === 'link' && Boolean(item.external_url));

              return (
                <View key={item.id || idx}>
                  <Pressable
                    style={({ pressed }) => [
                      styles.attachmentCard,
                      isPlaying && styles.attachmentCardActive,
                      pressed && { transform: [{ scale: 0.985 }] },
                    ]}
                    disabled={!actionable || isOpening}
                    onPress={() => {
                      // Unparseable YouTube URL: hand off to the browser/YouTube app.
                      if (kind === 'video' && !videoId && item.youtube_url) {
                        Linking.openURL(item.youtube_url).catch(() => {});
                        markStarted();
                        return;
                      }
                      handleOpenDetail(item, kind);
                    }}
                  >
                    <View style={[styles.attachmentIconBox, kind === 'video' && styles.iconBoxVideo]}>
                      {kind === 'video' ? (
                        <IconVideo size={22} color="#e53935" />
                      ) : isPdf ? (
                        <IconFileTypePdf size={22} color={colors.orange.main} />
                      ) : (
                        <IconFileText size={22} color={colors.primary.main} />
                      )}
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.attachmentTitle} numberOfLines={2}>
                        {item.title || `Lampiran ${idx + 1}`}
                      </Text>
                      <Text style={styles.attachmentSub}>
                        {kind === 'video'
                          ? isPlaying
                            ? 'Sedang diputar • ketuk untuk menutup'
                            : 'Video Pembelajaran (YouTube)'
                          : kind === 'file'
                          ? isOpening
                            ? 'Mengunduh…'
                            : isPdf
                            ? 'Dokumen Modul / PDF'
                            : 'Berkas Materi'
                          : 'Tautan Ajar Eksternal'}
                      </Text>
                    </View>
                    {actionable ? (
                      <View style={styles.openBtn}>
                        {isOpening ? (
                          <ActivityIndicator size="small" color={colors.primary.main} />
                        ) : kind === 'video' ? (
                          isPlaying ? (
                            <IconChevronUp size={16} color={colors.primary.main} />
                          ) : (
                            <IconPlayerPlay size={16} color={colors.primary.main} />
                          )
                        ) : kind === 'file' ? (
                          <IconDownload size={16} color={colors.primary.main} />
                        ) : (
                          <IconExternalLink size={16} color={colors.primary.main} />
                        )}
                      </View>
                    ) : null}
                  </Pressable>
                  {isPlaying && videoId ? (
                    <View style={styles.playerWrap}>
                      <YoutubePlayer videoId={videoId} />
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>
        ) : null}

        {/* Completion Toggle Button */}
        <Pressable
          style={[
            styles.toggleBtn,
            completed && styles.toggleBtnActive,
            updating && { opacity: 0.7 },
          ]}
          onPress={handleToggleCompleted}
          disabled={updating}
        >
          {updating ? (
            <ActivityIndicator size="small" color={completed ? '#ffffff' : colors.success.main} />
          ) : (
            <>
              <IconCheck size={18} color={completed ? '#ffffff' : colors.success.main} />
              <Text style={[styles.toggleBtnText, completed && styles.toggleBtnTextActive]}>
                {completed
                  ? 'Status: Selesai Dipelajari ✓'
                  : 'Tandai Telah Selesai Dipelajari'}
              </Text>
            </>
          )}
        </Pressable>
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
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  subjectText: {
    ...font(700, 13),
    color: colors.primary.main,
  },
  chipActive: {
    backgroundColor: colors.primary.light,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  chipActiveText: {
    ...font(600, 11),
    color: colors.primary.main,
  },
  chipCompleted: {
    backgroundColor: colors.success.light,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  chipCompletedText: {
    ...font(700, 11),
    color: colors.success.dark,
  },
  title: {
    ...font(700, 20, 28),
    color: colors.grey[900],
    marginBottom: 6,
  },
  author: {
    ...font(400, 13),
    color: colors.grey[600],
    marginBottom: 16,
  },
  descCard: {
    backgroundColor: colors.grey[50],
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.grey[200],
    marginBottom: 20,
  },
  descText: {
    ...font(400, 14, 22),
    color: colors.grey[800],
  },
  detailsSection: {
    gap: 10,
    marginBottom: 24,
  },
  sectionHeading: {
    ...font(700, 14),
    color: colors.grey[800],
    marginBottom: 4,
  },
  attachmentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.grey[50],
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.grey[200],
    gap: 12,
  },
  attachmentIconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: colors.primary.light,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconBoxVideo: {
    backgroundColor: '#ffebee',
  },
  attachmentCardActive: {
    borderColor: colors.primary[200],
    backgroundColor: colors.primary.light,
  },
  playerWrap: {
    marginTop: 8,
  },
  attachmentTitle: {
    ...font(600, 13),
    color: colors.grey[900],
  },
  attachmentSub: {
    ...font(400, 11),
    color: colors.grey[500],
    marginTop: 2,
  },
  openBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: colors.grey[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  toggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#ffffff',
    borderWidth: 1.5,
    borderColor: colors.success.main,
    borderRadius: 12,
    paddingVertical: 14,
    marginTop: 8,
  },
  toggleBtnActive: {
    backgroundColor: colors.success.main,
    borderColor: colors.success.main,
  },
  toggleBtnText: {
    ...font(600, 14),
    color: colors.success.main,
  },
  toggleBtnTextActive: {
    color: '#ffffff',
  },
});

// src/app/(app)/(tabs)/exams.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { colors } from '../../../theme/colors';
import { font } from '../../../theme/typography';
import { shadows } from '../../../theme/shadows';
import { examsApi } from '../../../api/client';
import {
  ExamIllustration,
  ActiveExamIllustration,
} from '../../../components/illustrations/MetricIllustrations';
import {
  IconClock,
  IconLock,
  IconFileCheck,
  IconAlertTriangle,
} from '@tabler/icons-react-native';

export default function ExamsScreen() {
  const router = useRouter();
  const [tokenModalVisible, setTokenModalVisible] = useState(false);
  const [selectedExam, setSelectedExam] = useState<any>(null);
  const [tokenInput, setTokenInput] = useState('');
  const [tokenError, setTokenError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);

  const { data: exams, isLoading, error, refetch } = useQuery({
    queryKey: ['exams'],
    queryFn: examsApi.getExamsWithStatus,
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
          Gagal Memuat Jadwal Ujian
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
          Terjadi kesalahan saat memuat data ujian CBT siswa.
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

  const handleStartExam = (exam: any) => {
    const isCompleted =
      exam.display_status === 'completed' ||
      exam.session?.status === 'completed' ||
      exam.session?.status === 'needs_grading';

    if (isCompleted) {
      alert('Anda telah menyelesaikan dan mengumpulkan ujian ini.');
      return;
    }
    if (exam.display_status === 'ongoing' || exam.session?.status === 'ongoing') {
      router.push(`/(app)/exam/${exam.id}`);
      return;
    }
    if (exam.has_token) {
      setSelectedExam(exam);
      setTokenInput('');
      setTokenError(null);
      setTokenModalVisible(true);
      return;
    }
    router.push(`/(app)/exam/${exam.id}`);
  };

  const handleVerifyToken = async () => {
    if (!tokenInput.trim()) {
      setTokenError('Silakan masukkan token ujian.');
      return;
    }
    setVerifying(true);
    setTokenError(null);
    try {
      await examsApi.startExam(selectedExam.id, tokenInput.trim());
      setTokenModalVisible(false);
      refetch();
      router.push(`/(app)/exam/${selectedExam.id}`);
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Token ujian tidak valid. Periksa token Anda.';
      setTokenError(typeof msg === 'string' ? msg : 'Token ujian tidak valid.');
    } finally {
      setVerifying(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>Ujian CBT Siswa</Text>
          <Text style={styles.subtitle}>Penilaian Sumatif & Formatif Komputer</Text>
        </View>
        <View style={styles.activeBadge}>
          <Text style={styles.activeBadgeText}>
            {exams?.filter((e: any) => e.display_status === 'active' || e.display_status === 'ongoing').length} Aktif
          </Text>
        </View>
      </View>

      {/* Simplified, uncluttered native mobile exam cards */}
      {exams?.map((exam: any) => {
        const isCompleted =
          exam.display_status === 'completed' ||
          exam.session?.status === 'completed' ||
          exam.session?.status === 'needs_grading';
        const isOngoing =
          !isCompleted &&
          (exam.display_status === 'ongoing' || exam.session?.status === 'ongoing');
        const isUpcoming = exam.display_status === 'upcoming';

        // Single primary status badge determination
        let statusBadgeText = 'Tersedia';
        let statusBadgeStyle: any = styles.badgeActive;
        let statusTextStyle: any = styles.badgeActiveText;

        if (isCompleted) {
          statusBadgeText = exam.session?.final_score != null ? `Nilai: ${exam.session.final_score}` : 'Selesai';
          statusBadgeStyle = styles.badgeCompleted;
          statusTextStyle = styles.badgeCompletedText;
        } else if (isOngoing) {
          statusBadgeText = 'Sedang Berjalan';
          statusBadgeStyle = styles.badgeOngoing;
          statusTextStyle = styles.badgeOngoingText;
        } else if (isUpcoming) {
          statusBadgeText = 'Mendatang';
          statusBadgeStyle = styles.badgeUpcoming;
          statusTextStyle = styles.badgeUpcomingText;
        }

        return (
          <View key={exam.id} style={styles.card}>
            {/* Top row with clean illustration + meta header */}
            <View style={styles.cardTopRow}>
              <View style={styles.illustrationWrap}>
                {isOngoing ? (
                  <ActiveExamIllustration size={44} />
                ) : (
                  <ExamIllustration
                    size={44}
                    color={{
                      main: isCompleted ? colors.success.main : colors.primary.main,
                    }}
                  />
                )}
              </View>

              <View style={{ flex: 1 }}>
                <View style={styles.cardHeader}>
                  <Text style={styles.subjectText}>{exam.subject?.name}</Text>
                  <View style={statusBadgeStyle}>
                    <Text style={statusTextStyle}>{statusBadgeText}</Text>
                  </View>
                </View>

                <Text style={styles.cardTitle} numberOfLines={2}>
                  {exam.title}
                </Text>
              </View>
            </View>

            {/* Bottom info row & action in a unified clean mobile block */}
            <View style={styles.metaRow}>
              <View style={styles.metaItem}>
                <IconClock size={14} color={colors.grey[500]} />
                <Text style={styles.metaText}>{exam.duration_minutes} Mnt</Text>
              </View>
              <View style={styles.metaItem}>
                <IconFileCheck size={14} color={colors.grey[500]} />
                <Text style={styles.metaText}>
                  {exam.questions?.total || 10} Soal
                </Text>
              </View>
              {exam.has_token && (
                <View style={styles.metaItem}>
                  <IconLock size={14} color={colors.orange.main} />
                  <Text style={[styles.metaText, { color: colors.orange.dark }]}>
                    Perlu Token
                  </Text>
                </View>
              )}
            </View>

            <Pressable
              style={({ pressed }) => [
                styles.actionBtn,
                isOngoing
                  ? styles.actionBtnOngoing
                  : isCompleted || isUpcoming
                  ? styles.actionBtnDisabled
                  : styles.actionBtnActive,
                pressed && !isCompleted && !isUpcoming && { transform: [{ scale: 0.985 }] },
              ]}
              onPress={() => handleStartExam(exam)}
              disabled={isCompleted || isUpcoming}
            >
              <Text
                style={[
                  styles.actionBtnText,
                  (isCompleted || isUpcoming) ? { color: colors.grey[500] } : undefined,
                ]}
              >
                {isOngoing
                  ? 'Lanjutkan Ujian →'
                  : isCompleted
                  ? 'Sudah Dikumpulkan ✓'
                  : isUpcoming
                  ? 'Belum Dimulai'
                  : 'Mulai Kerjakan Ujian →'}
              </Text>
            </Pressable>
          </View>
        );
      })}

      {/* Token Verification Modal */}
      <Modal
        visible={tokenModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setTokenModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.tokenIconCircle}>
              <IconLock size={28} color={colors.primary.main} />
            </View>
            <Text style={styles.modalTitle}>Masukkan Token Ujian</Text>
            <Text style={styles.modalDesc}>
              Ujian <Text style={{ ...font(600, 13) }}>{selectedExam?.title}</Text> memerlukan
              token otorisasi dari pengawas ujian.
            </Text>

            <TextInput
              style={styles.tokenInput}
              value={tokenInput}
              onChangeText={(t) => setTokenInput(t.toUpperCase())}
              placeholder="CONTOH: AB12"
              placeholderTextColor={colors.grey[400]}
              autoCapitalize="characters"
              autoCorrect={false}
              maxLength={10}
            />

            {tokenError && <Text style={styles.errorText}>{tokenError}</Text>}

            <View style={styles.modalBtnRow}>
              <Pressable
                style={styles.cancelBtn}
                onPress={() => setTokenModalVisible(false)}
              >
                <Text style={styles.cancelBtnText}>Batal</Text>
              </Pressable>
              <Pressable
                style={[styles.confirmBtn, verifying && { opacity: 0.7 }]}
                onPress={handleVerifyToken}
                disabled={verifying}
              >
                {verifying ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <Text style={styles.confirmBtnText}>Mulai Ujian</Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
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
  activeBadge: {
    backgroundColor: colors.primary.light,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  activeBadgeText: {
    ...font(600, 11),
    color: colors.primary.main,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: 16,
    marginBottom: 12,
    ...shadows.sm,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  illustrationWrap: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 3,
  },
  subjectText: {
    ...font(600, 11),
    color: colors.grey[500],
  },
  badgeCompleted: {
    backgroundColor: colors.success.light,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeCompletedText: {
    ...font(600, 10),
    color: colors.success.dark,
  },
  badgeOngoing: {
    backgroundColor: colors.orange.light,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeOngoingText: {
    ...font(600, 10),
    color: colors.orange.dark,
  },
  badgeUpcoming: {
    backgroundColor: '#e3f2fd',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeUpcomingText: {
    ...font(600, 10),
    color: '#1565c0',
  },
  badgeActive: {
    backgroundColor: colors.success.light,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeActiveText: {
    ...font(600, 10),
    color: colors.success.main,
  },
  cardTitle: {
    ...font(700, 15),
    color: colors.grey[900],
    lineHeight: 20,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginTop: 12,
    marginBottom: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.grey[100],
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  metaText: {
    ...font(500, 12),
    color: colors.grey[600],
  },
  actionBtn: {
    height: 42,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionBtnActive: {
    backgroundColor: colors.primary.main,
  },
  actionBtnOngoing: {
    backgroundColor: '#f57c00',
  },
  actionBtnDisabled: {
    backgroundColor: colors.grey[100],
  },
  actionBtnText: {
    ...font(600, 13),
    color: '#ffffff',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
  },
  tokenIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary.light,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalTitle: {
    ...font(700, 18),
    color: colors.grey[900],
    marginBottom: 6,
  },
  modalDesc: {
    ...font(400, 13, 18),
    color: colors.grey[600],
    textAlign: 'center',
    marginBottom: 18,
  },
  tokenInput: {
    width: '100%',
    height: 50,
    borderWidth: 1.5,
    borderColor: colors.primary.main,
    borderRadius: 12,
    textAlign: 'center',
    ...font(700, 18),
    color: colors.grey[900],
    backgroundColor: colors.grey[50],
    letterSpacing: 2,
  },
  errorText: {
    ...font(400, 12),
    color: colors.error.main,
    marginTop: 6,
  },
  modalBtnRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
    width: '100%',
  },
  cancelBtn: {
    flex: 1,
    height: 46,
    borderRadius: 10,
    backgroundColor: colors.grey[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelBtnText: {
    ...font(600, 13),
    color: colors.grey[700],
  },
  confirmBtn: {
    flex: 1,
    height: 46,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.primary.main,
  },
  confirmBtnText: {
    ...font(600, 13),
    color: '#ffffff',
  },
});

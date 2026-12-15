// src/app/(app)/assignment/[id].tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  ActivityIndicator,
  Alert,
  Image,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { colors } from '../../../theme/colors';
import { font } from '../../../theme/typography';
import { assignmentsApi } from '../../../api/client';
import { formatRelativeDeadline } from '../../../lib/time';
import {
  Attachment,
  AttachmentError,
  formatBytes,
  pickDocument,
  pickFromGallery,
  takePhoto,
} from '../../../lib/attachments';
import { downloadAndOpen } from '../../../lib/fileDownload';
import {
  IconX,
  IconPaperclip,
  IconCheck,
  IconClock,
  IconLink,
  IconAlertTriangle,
  IconCamera,
  IconPhoto,
  IconFileText,
  IconTrash,
  IconDownload,
} from '@tabler/icons-react-native';

type AttachSource = 'camera' | 'gallery' | 'document';

function fileNameFromPath(path: string): string {
  const clean = path.split('?')[0];
  return clean.substring(clean.lastIndexOf('/') + 1) || 'berkas-tugas';
}

export default function AssignmentDetailModal() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState<'INSTRUCTIONS' | 'SUBMISSION'>('INSTRUCTIONS');
  const [submissionText, setSubmissionText] = useState('');
  const [externalLink, setExternalLink] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedLocally, setIsSubmitted] = useState(false);
  const [attachment, setAttachment] = useState<Attachment | null>(null);
  const [attachBusy, setAttachBusy] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [openingFile, setOpeningFile] = useState(false);

  const { data: assignment, isLoading, refetch } = useQuery({
    queryKey: ['assignment', id],
    queryFn: () => assignmentsApi.getAssignmentById(id as string),
    enabled: !!id,
  });

  const { data: submissions } = useQuery({
    queryKey: ['submissions'],
    queryFn: assignmentsApi.getMySubmissions,
  });

  const mySub = (submissions || []).find(
    (s: any) => s.assignmentId === id || s.assignment?.id === id
  );

  const isSubmitted = submittedLocally || Boolean(mySub && mySub.status !== 'not_submitted');

  const handleAttach = async (source: AttachSource) => {
    setAttachBusy(true);
    try {
      const picked =
        source === 'camera'
          ? await takePhoto(id as string)
          : source === 'gallery'
          ? await pickFromGallery(id as string)
          : await pickDocument();
      if (picked) setAttachment(picked);
    } catch (err: any) {
      Alert.alert(
        'Lampiran Gagal',
        err instanceof AttachmentError ? err.message : 'Berkas tidak dapat diproses. Coba lagi.'
      );
    } finally {
      setAttachBusy(false);
    }
  };

  const handleSubmit = async () => {
    if (!submissionText.trim() && !externalLink.trim() && !attachment) {
      Alert.alert('Belum Ada Jawaban', 'Tuliskan jawaban, lampirkan berkas, atau isi tautan tugasmu.');
      return;
    }
    setSubmitting(true);
    setUploadProgress(attachment ? 0 : null);
    try {
      await assignmentsApi.submitAssignment(
        {
          assignmentId: id as string,
          submissionText: submissionText.trim() || undefined,
          externalLink: externalLink.trim() || undefined,
          remarks: 'Dikumpulkan via Sivara Mobile App',
          file: attachment,
        },
        attachment ? setUploadProgress : undefined
      );
      setIsSubmitted(true);
      setAttachment(null);
      refetch();
      queryClient.invalidateQueries({ queryKey: ['submissions'] });
      queryClient.invalidateQueries({ queryKey: ['assignments'] });
      Alert.alert('Berhasil', 'Tugas berhasil dikumpulkan ke guru pengampu! 🎉');
    } catch (err: any) {
      const message = !err.response
        ? 'Tidak ada koneksi ke server. Coba lagi saat online.'
        : err.response.status === 413
        ? 'Berkas terlalu besar (maks. 25 MB).'
        : err.response?.data?.message || 'Gagal mengumpulkan tugas ke server.';
      Alert.alert('Gagal Mengumpulkan', Array.isArray(message) ? message.join('\n') : message);
    } finally {
      setSubmitting(false);
      setUploadProgress(null);
    }
  };

  const handleOpenSubmittedFile = async () => {
    if (!mySub?.id || !mySub.filePath) return;
    setOpeningFile(true);
    try {
      await downloadAndOpen({
        path: `/assignment-submissions/${mySub.id}/download`,
        fileName: fileNameFromPath(mySub.filePath),
      });
    } catch {
      Alert.alert('Gagal Membuka', 'Berkas tidak dapat diunduh atau dibuka.');
    } finally {
      setOpeningFile(false);
    }
  };

  const myScore = mySub?.score ?? mySub?.grade ?? null;

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary.main} />
      </View>
    );
  }

  if (!assignment) {
    return (
      <View style={[styles.centerContainer, { padding: 24 }]}>
        <IconAlertTriangle size={48} color={colors.warning.main} />
        <Text style={styles.errorTitle}>Tugas Tidak Ditemukan</Text>
        <Pressable style={styles.closeModalBtn} onPress={() => router.back()}>
          <Text style={styles.closeModalBtnText}>Tutup</Text>
        </Pressable>
      </View>
    );
  }

  const courseName = assignment.course?.name || 'Mata Pelajaran';
  const dueDateStr = assignment.dueDate ? formatRelativeDeadline(assignment.dueDate) : '-';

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
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.subjectRow}>
          <Text style={styles.subjectText}>{courseName}</Text>
          <Text style={styles.pointsText}>• {assignment.maxScore || 100} Poin</Text>
        </View>

        <Text style={styles.title}>{assignment.title}</Text>

        <View style={styles.dueRow}>
          <IconClock size={15} color={colors.orange.main} />
          <Text style={styles.dueText}>Batas: {dueDateStr}</Text>
        </View>

        {/* 2-Segmented Switch Tab */}
        <View style={styles.tabContainer}>
          <Pressable
            style={[styles.tabBtn, activeTab === 'INSTRUCTIONS' && styles.tabBtnActive]}
            onPress={() => setActiveTab('INSTRUCTIONS')}
          >
            <Text
              style={[
                styles.tabBtnText,
                activeTab === 'INSTRUCTIONS' && styles.tabBtnTextActive,
              ]}
            >
              Instruksi
            </Text>
          </Pressable>

          <Pressable
            style={[styles.tabBtn, activeTab === 'SUBMISSION' && styles.tabBtnActive]}
            onPress={() => setActiveTab('SUBMISSION')}
          >
            <Text
              style={[
                styles.tabBtnText,
                activeTab === 'SUBMISSION' && styles.tabBtnTextActive,
              ]}
            >
              Pengumpulan {isSubmitted ? '✓' : ''}
            </Text>
          </Pressable>
        </View>

        {activeTab === 'INSTRUCTIONS' ? (
          <View style={styles.instructionBody}>
            {assignment.description ? (
              <>
                <Text style={styles.instHeading}>Deskripsi Tugas:</Text>
                <Text style={styles.instDesc}>{assignment.description}</Text>
              </>
            ) : null}

            {assignment.instructions ? (
              <>
                <Text style={[styles.instHeading, { marginTop: 16 }]}>Petunjuk Pengerjaan:</Text>
                <Text style={styles.instSteps}>{assignment.instructions}</Text>
              </>
            ) : null}

            <Pressable
              style={styles.primaryActionBtn}
              onPress={() => setActiveTab('SUBMISSION')}
            >
              <Text style={styles.primaryActionBtnText}>
                {isSubmitted ? 'Lihat Lembar Jawaban →' : 'Kumpulkan Tugas Ini →'}
              </Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.submissionBody}>
            {isSubmitted ? (
              <View style={styles.submittedBox}>
                <IconCheck size={36} color={colors.success.main} />
                <Text style={styles.submittedTitle}>Jawaban Telah Terkirim</Text>
                <Text style={styles.submittedDesc}>
                  Tugas Anda telah berhasil dikumpulkan ke server dan tercatat oleh guru pengampu.
                </Text>
                {myScore !== null && (
                  <View style={styles.scoreBadge}>
                    <Text style={styles.scoreText}>Nilai: {myScore} / {assignment.maxScore || 100}</Text>
                    {mySub?.feedback && <Text style={styles.feedbackText}>{mySub.feedback}</Text>}
                  </View>
                )}
                {mySub?.filePath ? (
                  <Pressable
                    style={[styles.openFileBtn, openingFile && { opacity: 0.7 }]}
                    onPress={handleOpenSubmittedFile}
                    disabled={openingFile}
                  >
                    {openingFile ? (
                      <ActivityIndicator size="small" color={colors.primary.main} />
                    ) : (
                      <IconDownload size={16} color={colors.primary.main} />
                    )}
                    <Text style={styles.openFileText} numberOfLines={1}>
                      Lihat Berkas Terkirim
                    </Text>
                  </Pressable>
                ) : null}
              </View>
            ) : (
              <>
                <Text style={styles.instHeading}>Jawaban / Catatan Tugas:</Text>
                <TextInput
                  style={styles.noteInput}
                  value={submissionText}
                  onChangeText={setSubmissionText}
                  placeholder="Ketikkan teks jawaban atau penjelasan tugasmu di sini..."
                  placeholderTextColor={colors.grey[400]}
                  multiline
                  numberOfLines={5}
                />

                <Text style={[styles.instHeading, { marginTop: 16 }]}>
                  Lampiran Berkas (Opsional):
                </Text>
                {attachment ? (
                  <View style={styles.attachmentCard}>
                    {attachment.isImage ? (
                      <Image source={{ uri: attachment.uri }} style={styles.attachmentThumb} />
                    ) : (
                      <View style={[styles.attachmentThumb, styles.attachmentIcon]}>
                        <IconFileText size={22} color={colors.primary.main} />
                      </View>
                    )}
                    <View style={{ flex: 1 }}>
                      <Text style={styles.attachmentName} numberOfLines={1}>
                        {attachment.name}
                      </Text>
                      <Text style={styles.attachmentMeta}>{formatBytes(attachment.size)}</Text>
                    </View>
                    <Pressable
                      onPress={() => setAttachment(null)}
                      hitSlop={10}
                      disabled={submitting}
                      accessibilityLabel="Hapus lampiran"
                      style={styles.attachmentRemove}
                    >
                      <IconTrash size={18} color={colors.error.main} />
                    </Pressable>
                  </View>
                ) : null}
                <View style={styles.attachRow}>
                  {([
                    { key: 'camera', label: 'Kamera', Icon: IconCamera },
                    { key: 'gallery', label: 'Galeri', Icon: IconPhoto },
                    { key: 'document', label: 'Dokumen', Icon: IconPaperclip },
                  ] as const).map(({ key, label, Icon }) => (
                    <Pressable
                      key={key}
                      style={({ pressed }) => [
                        styles.attachBtn,
                        pressed && { backgroundColor: colors.primary.light },
                        (attachBusy || submitting) && { opacity: 0.6 },
                      ]}
                      onPress={() => handleAttach(key)}
                      disabled={attachBusy || submitting}
                    >
                      <Icon size={20} color={colors.primary.main} />
                      <Text style={styles.attachBtnText}>{label}</Text>
                    </Pressable>
                  ))}
                </View>
                {attachBusy ? (
                  <Text style={styles.attachHint}>Memproses berkas…</Text>
                ) : (
                  <Text style={styles.attachHint}>
                    {attachment
                      ? 'Memilih berkas lain akan mengganti lampiran ini.'
                      : '1 berkas, maks. 25 MB. PDF, Word, Excel, PPT, TXT, gambar, atau ZIP.'}
                  </Text>
                )}

                <Text style={[styles.instHeading, { marginTop: 16 }]}>
                  Tautan Lampiran Dokumen (Google Drive / Cloud, Opsional):
                </Text>
                <View style={styles.linkRow}>
                  <IconLink size={18} color={colors.primary.main} />
                  <TextInput
                    style={styles.linkInput}
                    value={externalLink}
                    onChangeText={setExternalLink}
                    placeholder="https://drive.google.com/..."
                    placeholderTextColor={colors.grey[400]}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>

                <Pressable
                  style={[styles.primaryActionBtn, submitting && { opacity: 0.7 }]}
                  onPress={handleSubmit}
                  disabled={submitting}
                >
                  {submitting ? (
                    uploadProgress !== null ? (
                      <Text style={styles.primaryActionBtnText}>
                        Mengunggah… {Math.round(uploadProgress * 100)}%
                      </Text>
                    ) : (
                      <ActivityIndicator color="#ffffff" />
                    )
                  ) : (
                    <Text style={styles.primaryActionBtnText}>
                      Kumpulkan Tugas Sekarang ✓
                    </Text>
                  )}
                </Pressable>
              </>
            )}
          </View>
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
  subjectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  subjectText: {
    ...font(600, 13),
    color: colors.primary.main,
  },
  pointsText: {
    ...font(500, 12),
    color: colors.grey[500],
  },
  title: {
    ...font(700, 20, 28),
    color: colors.grey[900],
    marginBottom: 8,
  },
  dueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 18,
  },
  dueText: {
    ...font(500, 12),
    color: colors.orange.main,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: colors.grey[100],
    borderRadius: 10,
    padding: 3,
    marginBottom: 18,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  tabBtnActive: {
    backgroundColor: '#ffffff',
  },
  tabBtnText: {
    ...font(500, 13),
    color: colors.grey[600],
  },
  tabBtnTextActive: {
    ...font(700, 13),
    color: colors.primary.main,
  },
  instructionBody: {
    gap: 8,
  },
  instHeading: {
    ...font(700, 14),
    color: colors.grey[800],
    marginBottom: 4,
  },
  instDesc: {
    ...font(400, 14, 22),
    color: colors.grey[700],
  },
  instSteps: {
    ...font(400, 13, 22),
    color: colors.grey[700],
  },
  submissionBody: {
    gap: 12,
  },
  submittedBox: {
    backgroundColor: colors.success.light,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    gap: 8,
  },
  submittedTitle: {
    ...font(700, 16),
    color: colors.success.dark,
  },
  submittedDesc: {
    ...font(400, 13, 20),
    color: colors.success.dark,
    textAlign: 'center',
  },
  scoreBadge: {
    marginTop: 12,
    padding: 12,
    borderRadius: 10,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    width: '100%',
  },
  scoreText: {
    ...font(700, 16),
    color: colors.primary.main,
  },
  feedbackText: {
    ...font(400, 12),
    color: colors.grey[600],
    marginTop: 4,
    textAlign: 'center',
  },
  noteInput: {
    borderWidth: 1.5,
    borderColor: colors.grey[300],
    borderRadius: 12,
    padding: 12,
    ...font(400, 13, 20),
    color: colors.grey[900],
    backgroundColor: colors.grey[50],
    minHeight: 100,
    textAlignVertical: 'top',
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors.grey[300],
    borderRadius: 12,
    paddingHorizontal: 12,
    backgroundColor: colors.grey[50],
    gap: 8,
    height: 46,
  },
  linkInput: {
    flex: 1,
    ...font(400, 13),
    color: colors.grey[900],
  },
  attachRow: {
    flexDirection: 'row',
    gap: 8,
  },
  attachBtn: {
    flex: 1,
    height: 64,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.primary[200],
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ffffff',
  },
  attachBtnText: {
    ...font(600, 11),
    color: colors.primary.main,
  },
  attachHint: {
    ...font(400, 11),
    color: colors.grey[500],
  },
  attachmentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.grey[200],
    backgroundColor: colors.grey[50],
  },
  attachmentThumb: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: colors.grey[200],
  },
  attachmentIcon: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.primary.light,
  },
  attachmentName: {
    ...font(600, 13),
    color: colors.grey[900],
  },
  attachmentMeta: {
    ...font(400, 11),
    color: colors.grey[500],
    marginTop: 2,
  },
  attachmentRemove: {
    padding: 6,
  },
  openFileBtn: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
    height: 42,
    borderRadius: 10,
    backgroundColor: '#ffffff',
  },
  openFileText: {
    ...font(600, 13),
    color: colors.primary.main,
  },
  primaryActionBtn: {
    marginTop: 20,
    height: 48,
    borderRadius: 12,
    backgroundColor: colors.primary.main,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryActionBtnText: {
    ...font(700, 14),
    color: '#ffffff',
  },
});

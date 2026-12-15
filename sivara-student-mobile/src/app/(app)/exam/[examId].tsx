// src/app/(app)/exam/[examId].tsx
import React, { useState, useEffect } from 'react';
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
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { colors } from '../../../theme/colors';
import { font } from '../../../theme/typography';
import { examsApi } from '../../../api/client';
import {
  IconClock,
  IconLayoutGrid,
  IconFlag,
  IconCheck,
  IconAward,
  IconAlertTriangle,
} from '@tabler/icons-react-native';

export default function ExamRunnerScreen() {
  const { examId } = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [flags, setFlags] = useState<Record<string, boolean>>({});
  const [paletteVisible, setPaletteVisible] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(3600);

  // Fetch live exam questions
  const { data: examData, isLoading, error } = useQuery({
    queryKey: ['exam-questions', examId],
    queryFn: () => examsApi.getExamQuestions(examId as string),
    enabled: !!examId,
  });

  const questions: any[] = examData?.questions || [];
  const examInfo = examData?.exam;
  const sessionInfo = examData?.session;

  // Initialize questions and timer
  useEffect(() => {
    if (examData) {
      if (examInfo?.duration_minutes) {
        setSecondsRemaining(examInfo.duration_minutes * 60);
      }
      // Populate existing student answers if restored from server draft
      const initialAnswers: Record<string, string> = {};
      const initialFlags: Record<string, boolean> = {};
      questions.forEach((q: any) => {
        if (q.student_answer) {
          initialAnswers[q.id] = q.student_answer;
        }
        if (q.is_flagged) {
          initialFlags[q.id] = true;
        }
      });
      setAnswers(initialAnswers);
      setFlags(initialFlags);
    }
  }, [examData]);

  // Countdown timer
  useEffect(() => {
    if (isFinished) return;
    const interval = setInterval(() => {
      setSecondsRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [isFinished]);

  // CBT Auto-Submit when time reaches zero
  useEffect(() => {
    if (secondsRemaining === 0 && !isFinished && questions.length > 0 && !submitting) {
      handleSubmitExam();
    }
  }, [secondsRemaining, isFinished, questions.length, submitting]);

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary.main} />
        <Text style={styles.loadingText}>Memuat lembar soal CBT...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.centerContainer, { padding: 24 }]}>
        <IconAlertTriangle size={48} color={colors.warning.main} />
        <Text style={styles.errorTitle}>Gagal Memuat Soal</Text>
        <Text style={styles.errorDesc}>
          {(error as any)?.response?.data?.message ||
            'Soal ujian belum dapat diakses atau sesi belum dimulai dengan token yang sah.'}
        </Text>
        <Pressable
          style={styles.backHomeBtn}
          onPress={() => router.replace('/(app)/(tabs)/exams')}
        >
          <Text style={styles.backHomeBtnText}>Kembali ke Daftar Ujian</Text>
        </Pressable>
      </View>
    );
  }

  if (questions.length === 0) {
    return (
      <View style={[styles.centerContainer, { padding: 24 }]}>
        <IconAlertTriangle size={48} color={colors.warning.main} />
        <Text style={styles.errorTitle}>Soal Belum Tersedia</Text>
        <Text style={styles.errorDesc}>
          Guru pengampu belum mengunggah butir soal untuk lembar ujian ini.
        </Text>
        <Pressable
          style={styles.backHomeBtn}
          onPress={() => router.replace('/(app)/(tabs)/exams')}
        >
          <Text style={styles.backHomeBtnText}>Kembali ke Daftar Ujian</Text>
        </Pressable>
      </View>
    );
  }

  const currentQ = questions[currentIndex];
  const isLast = currentIndex === questions.length - 1;

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleSelectOption = async (optionId: string) => {
    setAnswers((prev) => ({ ...prev, [currentQ.id]: optionId }));
    try {
      await examsApi.syncDraft(examId as string, {
        question_id: currentQ.id,
        answer: optionId,
        is_flagged: !!flags[currentQ.id],
      });
    } catch {
      // Background sync non-blocking
    }
  };

  const handleEssayChange = (text: string) => {
    setAnswers((prev) => ({ ...prev, [currentQ.id]: text }));
  };

  const handleToggleFlag = async () => {
    const nextFlag = !flags[currentQ.id];
    setFlags((prev) => ({ ...prev, [currentQ.id]: nextFlag }));
    try {
      await examsApi.syncDraft(examId as string, {
        question_id: currentQ.id,
        answer: answers[currentQ.id] || '',
        is_flagged: nextFlag,
      });
    } catch {}
  };

  const handleSubmitExam = async () => {
    setSubmitting(true);
    try {
      const answersPayload = questions.map((q) => ({
        question_id: q.id,
        selected_option: answers[q.id] || '',
        answer: answers[q.id] || '',
        is_flagged: !!flags[q.id],
      }));
      await examsApi.submitExam(examId as string, answersPayload);
      queryClient.invalidateQueries({ queryKey: ['exams'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      setConfirmVisible(false);
      setIsFinished(true);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Gagal mengumpulkan ujian ke server.');
    } finally {
      setSubmitting(false);
    }
  };

  const answeredCount = Object.keys(answers).filter(
    (k) => answers[k] && answers[k].trim().length > 0
  ).length;

  if (isFinished) {
    return (
      <View
        style={[
          styles.finishedContainer,
          { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 20 },
        ]}
      >
        <View style={styles.awardCircle}>
          <IconAward size={64} color={colors.success.main} />
        </View>
        <Text style={styles.finishedTitle}>Ujian Selesai! 🎉</Text>
        <Text style={styles.finishedDesc}>
          Jawaban Anda telah berhasil dikumpulkan dan tercatat di server Sivara LMS.
        </Text>

        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Ujian</Text>
            <Text style={styles.summaryVal}>{examInfo?.title || 'CBT'}</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Total Soal Dijawab</Text>
            <Text style={styles.summaryVal}>
              {answeredCount} dari {questions.length} Butir
            </Text>
          </View>
        </View>

        <Pressable
          style={styles.backHomeBtn}
          onPress={() => router.replace('/(app)/(tabs)/exams')}
        >
          <Text style={styles.backHomeBtnText}>Kembali ke Menu Ujian</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.container,
        { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 12 },
      ]}
    >
      {/* Top Bar Runner */}
      <View style={styles.topBar}>
        <View style={{ flex: 1, paddingRight: 8 }}>
          <Text style={styles.topTitle} numberOfLines={1}>
            {examInfo?.title || 'Ujian CBT Siswa'}
          </Text>
          <Text style={styles.saveStatus}>
            {answeredCount}/{questions.length} soal terjawab
          </Text>
        </View>

        <View style={styles.topRightRow}>
          <View style={styles.timerBadge}>
            <IconClock size={16} color={colors.primary.main} />
            <Text style={styles.timerText}>{formatTimer(secondsRemaining)}</Text>
          </View>

          <Pressable
            style={styles.paletteBtn}
            onPress={() => setPaletteVisible(true)}
          >
            <IconLayoutGrid size={20} color={colors.grey[700]} />
          </Pressable>
        </View>
      </View>

      {/* Main Question Scroll */}
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.qHeader}>
          <View style={styles.qNumBadge}>
            <Text style={styles.qNumText}>Soal No. {currentIndex + 1}</Text>
          </View>
          <Text style={styles.qWeight}>{currentQ?.weight || 10} Poin</Text>
        </View>

        <Text style={styles.qText}>{currentQ?.text || currentQ?.question_text || 'Pertanyaan:'}</Text>

        {/* Options / Essay Input */}
        {currentQ?.type === 'multiple_choice' || currentQ?.type === 'MULTIPLE_CHOICE' ? (
          <View style={styles.optionsWrap}>
            {(currentQ?.options || []).map((opt: any) => {
              const optId = opt.id || opt.key || opt.text;
              const isSelected = answers[currentQ.id] === optId;
              return (
                <Pressable
                  key={optId}
                  style={[styles.optCard, isSelected && styles.optCardSelected]}
                  onPress={() => handleSelectOption(optId)}
                >
                  <View
                    style={[
                      styles.optCircle,
                      isSelected && styles.optCircleSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.optKey,
                        isSelected && styles.optKeySelected,
                      ]}
                    >
                      {(opt.id || opt.key || 'A').toUpperCase()}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.optText,
                      isSelected && styles.optTextSelected,
                    ]}
                  >
                    {opt.text}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ) : (
          <View style={styles.essayWrap}>
            <Text style={styles.essayNotice}>
              Ketikkan jawaban esai kamu secara lengkap di bawah ini:
            </Text>
            <TextInput
              style={styles.essayInput}
              value={answers[currentQ?.id] || ''}
              onChangeText={handleEssayChange}
              onBlur={() => {
                examsApi.syncDraft(examId as string, {
                  question_id: currentQ.id,
                  answer: answers[currentQ.id] || '',
                  is_flagged: !!flags[currentQ.id],
                }).catch(() => {});
              }}
              placeholder="Tulis jawaban esai di sini..."
              placeholderTextColor={colors.grey[400]}
              multiline
              numberOfLines={6}
            />
          </View>
        )}

        {/* Flag Doubt Button */}
        <Pressable
          style={[styles.flagBtn, flags[currentQ?.id] && styles.flagBtnActive]}
          onPress={handleToggleFlag}
        >
          <IconFlag
            size={18}
            color={flags[currentQ?.id] ? colors.orange.main : colors.grey[600]}
          />
          <Text
            style={[
              styles.flagText,
              flags[currentQ?.id] && styles.flagTextActive,
            ]}
          >
            {flags[currentQ?.id] ? 'Ragu-ragu (Ditandai)' : 'Ragu-ragu'}
          </Text>
        </Pressable>
      </ScrollView>

      {/* Bottom Nav Bar */}
      <View style={styles.bottomNav}>
        <Pressable
          style={[styles.navBtn, currentIndex === 0 && { opacity: 0.4 }]}
          onPress={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
          disabled={currentIndex === 0}
        >
          <Text style={styles.navBtnText}>← Sebelumnya</Text>
        </Pressable>

        {isLast ? (
          <Pressable
            style={styles.finishBtn}
            onPress={() => setConfirmVisible(true)}
          >
            <Text style={styles.finishBtnText}>Kumpulkan Ujian ✓</Text>
          </Pressable>
        ) : (
          <Pressable
            style={[styles.navBtn, styles.navBtnPrimary]}
            onPress={() =>
              setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1))
            }
          >
            <Text style={[styles.navBtnText, { color: '#ffffff' }]}>
              Selanjutnya →
            </Text>
          </Pressable>
        )}
      </View>

      {/* Palette Navigation Modal Sheet */}
      <Modal
        visible={paletteVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setPaletteVisible(false)}
      >
        <View style={styles.paletteModalOverlay}>
          <View style={styles.paletteCard}>
            <View style={styles.paletteHeader}>
              <Text style={styles.paletteTitle}>Navigasi Butir Soal</Text>
              <Pressable onPress={() => setPaletteVisible(false)}>
                <Text style={styles.paletteCloseText}>Tutup</Text>
              </Pressable>
            </View>

            <View style={styles.paletteGrid}>
              {questions.map((q, idx) => {
                const isAnswered =
                  answers[q.id] && answers[q.id].trim().length > 0;
                const isFlagged = flags[q.id];
                const isCurrent = idx === currentIndex;

                return (
                  <Pressable
                    key={q.id}
                    style={[
                      styles.paletteItem,
                      isAnswered && styles.paletteItemAnswered,
                      isFlagged && styles.paletteItemFlagged,
                      isCurrent && styles.paletteItemCurrent,
                    ]}
                    onPress={() => {
                      setCurrentIndex(idx);
                      setPaletteVisible(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.paletteItemText,
                        isAnswered && styles.paletteItemTextAnswered,
                        isFlagged && styles.paletteItemTextFlagged,
                        isCurrent && styles.paletteItemTextCurrent,
                      ]}
                    >
                      {idx + 1}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.legendRow}>
              <View style={styles.legendItem}>
                <View
                  style={[styles.legendBox, { backgroundColor: colors.primary.main }]}
                />
                <Text style={styles.legendLabel}>Terjawab</Text>
              </View>
              <View style={styles.legendItem}>
                <View
                  style={[styles.legendBox, { backgroundColor: colors.orange.main }]}
                />
                <Text style={styles.legendLabel}>Ragu-ragu</Text>
              </View>
              <View style={styles.legendItem}>
                <View
                  style={[
                    styles.legendBox,
                    {
                      backgroundColor: colors.grey[100],
                      borderColor: colors.grey[300],
                      borderWidth: 1,
                    },
                  ]}
                />
                <Text style={styles.legendLabel}>Kosong</Text>
              </View>
            </View>
          </View>
        </View>
      </Modal>

      {/* Confirmation Modal */}
      <Modal
        visible={confirmVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setConfirmVisible(false)}
      >
        <View style={styles.confirmOverlay}>
          <View style={styles.confirmCard}>
            <Text style={styles.confirmTitle}>Kumpulkan Ujian Sekarang?</Text>
            <Text style={styles.confirmDesc}>
              Anda telah menjawab {answeredCount} dari {questions.length} butir
              soal. Setelah dikumpulkan, jawaban tidak dapat diubah kembali.
            </Text>
            <View style={styles.confirmBtnRow}>
              <Pressable
                style={styles.cancelConfirmBtn}
                onPress={() => setConfirmVisible(false)}
                disabled={submitting}
              >
                <Text style={styles.cancelConfirmText}>Periksa Lagi</Text>
              </Pressable>
              <Pressable
                style={[styles.submitConfirmBtn, submitting && { opacity: 0.7 }]}
                onPress={handleSubmitExam}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <Text style={styles.submitConfirmText}>Ya, Kumpulkan</Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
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
  loadingText: {
    ...font(500, 14),
    color: colors.grey[600],
    marginTop: 12,
  },
  errorTitle: {
    ...font(700, 18),
    color: colors.grey[900],
    marginTop: 14,
    marginBottom: 6,
  },
  errorDesc: {
    ...font(400, 13, 20),
    color: colors.grey[600],
    textAlign: 'center',
    marginBottom: 20,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.grey[200],
  },
  topTitle: {
    ...font(700, 15),
    color: colors.grey[900],
  },
  saveStatus: {
    ...font(400, 11),
    color: colors.grey[500],
    marginTop: 2,
  },
  topRightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  timerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primary.light,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  timerText: {
    ...font(700, 13),
    color: colors.primary.main,
  },
  paletteBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.grey[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  qHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  qNumBadge: {
    backgroundColor: colors.primary.main,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 8,
  },
  qNumText: {
    ...font(700, 13),
    color: '#ffffff',
  },
  qWeight: {
    ...font(600, 13),
    color: colors.grey[500],
  },
  qText: {
    ...font(500, 15, 24),
    color: colors.grey[900],
    marginBottom: 20,
  },
  optionsWrap: {
    gap: 12,
    marginBottom: 24,
  },
  optCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.grey[200],
    backgroundColor: '#ffffff',
    gap: 12,
  },
  optCardSelected: {
    borderColor: colors.primary.main,
    backgroundColor: colors.primary.light,
  },
  optCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.grey[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  optCircleSelected: {
    backgroundColor: colors.primary.main,
  },
  optKey: {
    ...font(700, 13),
    color: colors.grey[700],
  },
  optKeySelected: {
    color: '#ffffff',
  },
  optText: {
    ...font(400, 14, 20),
    color: colors.grey[800],
    flex: 1,
  },
  optTextSelected: {
    ...font(600, 14, 20),
    color: colors.primary.dark,
  },
  essayWrap: {
    marginBottom: 24,
  },
  essayNotice: {
    ...font(500, 13),
    color: colors.grey[600],
    marginBottom: 8,
  },
  essayInput: {
    borderWidth: 1.5,
    borderColor: colors.grey[300],
    borderRadius: 12,
    padding: 14,
    ...font(400, 14, 22),
    color: colors.grey[900],
    backgroundColor: colors.grey[50],
    minHeight: 140,
    textAlignVertical: 'top',
  },
  flagBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: colors.grey[100],
  },
  flagBtnActive: {
    backgroundColor: '#fff7ed',
  },
  flagText: {
    ...font(600, 13),
    color: colors.grey[600],
  },
  flagTextActive: {
    color: colors.orange.main,
  },
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: colors.grey[200],
    gap: 12,
  },
  navBtn: {
    flex: 1,
    height: 46,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.grey[100],
  },
  navBtnPrimary: {
    backgroundColor: colors.primary.main,
  },
  navBtnText: {
    ...font(600, 13),
    color: colors.grey[800],
  },
  finishBtn: {
    flex: 1,
    height: 46,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.success.main,
  },
  finishBtnText: {
    ...font(700, 13),
    color: '#ffffff',
  },
  paletteModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  paletteCard: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '70%',
  },
  paletteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  paletteTitle: {
    ...font(700, 16),
    color: colors.grey[900],
  },
  paletteCloseText: {
    ...font(600, 14),
    color: colors.primary.main,
  },
  paletteGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  paletteItem: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: colors.grey[100],
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.grey[300],
  },
  paletteItemAnswered: {
    backgroundColor: colors.primary.main,
    borderColor: colors.primary.main,
  },
  paletteItemFlagged: {
    backgroundColor: colors.orange.main,
    borderColor: colors.orange.main,
  },
  paletteItemCurrent: {
    borderWidth: 2.5,
    borderColor: colors.primary.dark,
  },
  paletteItemText: {
    ...font(600, 14),
    color: colors.grey[800],
  },
  paletteItemTextAnswered: {
    color: '#ffffff',
  },
  paletteItemTextFlagged: {
    color: '#ffffff',
  },
  paletteItemTextCurrent: {
    ...font(700, 15),
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.grey[100],
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendBox: {
    width: 14,
    height: 14,
    borderRadius: 4,
  },
  legendLabel: {
    ...font(500, 12),
    color: colors.grey[600],
  },
  confirmOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  confirmCard: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
  },
  confirmTitle: {
    ...font(700, 18),
    color: colors.grey[900],
    marginBottom: 8,
  },
  confirmDesc: {
    ...font(400, 13, 20),
    color: colors.grey[600],
    textAlign: 'center',
    marginBottom: 20,
  },
  confirmBtnRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  cancelConfirmBtn: {
    flex: 1,
    height: 46,
    borderRadius: 10,
    backgroundColor: colors.grey[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelConfirmText: {
    ...font(600, 13),
    color: colors.grey[700],
  },
  submitConfirmBtn: {
    flex: 1,
    height: 46,
    borderRadius: 10,
    backgroundColor: colors.success.main,
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitConfirmText: {
    ...font(700, 13),
    color: '#ffffff',
  },
  finishedContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    paddingHorizontal: 24,
    justifyContent: 'center',
  },
  awardCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.success.light,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  finishedTitle: {
    ...font(700, 24),
    color: colors.grey[900],
    marginBottom: 8,
  },
  finishedDesc: {
    ...font(400, 14, 22),
    color: colors.grey[600],
    textAlign: 'center',
    marginBottom: 24,
  },
  summaryCard: {
    width: '100%',
    backgroundColor: colors.grey[50],
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.grey[200],
    marginBottom: 28,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  summaryDivider: {
    height: 1,
    backgroundColor: colors.grey[200],
  },
  summaryLabel: {
    ...font(500, 13),
    color: colors.grey[600],
  },
  summaryVal: {
    ...font(700, 13),
    color: colors.grey[900],
  },
  backHomeBtn: {
    width: '100%',
    height: 48,
    borderRadius: 12,
    backgroundColor: colors.primary.main,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backHomeBtnText: {
    ...font(700, 14),
    color: '#ffffff',
  },
});

// src/components/notifications/NotificationInboxModal.tsx
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  FlatList,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { colors } from '../../theme/colors';
import { font } from '../../theme/typography';
import { shadows } from '../../theme/shadows';
import { notificationsApi, NotificationItem } from '../../api/client';
import {
  IconX,
  IconBell,
  IconBellOff,
  IconClipboardList,
  IconFileCheck,
  IconClock,
  IconBook,
  IconAlertCircle,
  IconCalendarEvent,
  IconCheck,
} from '@tabler/icons-react-native';

interface NotificationInboxModalProps {
  visible: boolean;
  onClose: () => void;
}

export const NotificationInboxModal: React.FC<NotificationInboxModalProps> = ({
  visible,
  onClose,
}) => {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const queryClient = useQueryClient();

  const {
    data,
    isLoading,
    isRefetching,
    refetch,
  } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationsApi.getNotifications({ limit: 30 }),
    enabled: visible,
  });

  const markAsReadMutation = useMutation({
    mutationFn: (id: string) => notificationsApi.markAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['notifications', 'unread-count'] });
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: () => notificationsApi.markAllAsRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['notifications', 'unread-count'] });
    },
  });

  const handleNotificationPress = async (item: NotificationItem) => {
    if (!item.isRead) {
      markAsReadMutation.mutate(item.id);
    }
    onClose();

    if (item.data?.route) {
      try {
        router.push(item.data.route as any);
      } catch {
        // Fallback navigation
      }
    }
  };

  const renderIcon = (type: string) => {
    switch (type) {
      case 'ASSIGNMENT_NEW':
        return (
          <View style={[styles.iconBox, { backgroundColor: '#dcfce7' }]}>
            <IconClipboardList size={20} color="#16a34a" />
          </View>
        );
      case 'ASSIGNMENT_GRADED':
        return (
          <View style={[styles.iconBox, { backgroundColor: '#d1fae5' }]}>
            <IconFileCheck size={20} color="#059669" />
          </View>
        );
      case 'ASSIGNMENT_DUE_SOON':
        return (
          <View style={[styles.iconBox, { backgroundColor: '#fef3c7' }]}>
            <IconClock size={20} color="#d97706" />
          </View>
        );
      case 'MATERIAL_NEW':
        return (
          <View style={[styles.iconBox, { backgroundColor: '#dbeafe' }]}>
            <IconBook size={20} color="#2563eb" />
          </View>
        );
      case 'EXAM_SCHEDULED':
        return (
          <View style={[styles.iconBox, { backgroundColor: '#ffe4e6' }]}>
            <IconAlertCircle size={20} color="#e11d48" />
          </View>
        );
      case 'SCHEDULE_TODAY':
        return (
          <View style={[styles.iconBox, { backgroundColor: '#ede9fe' }]}>
            <IconCalendarEvent size={20} color="#7c3aed" />
          </View>
        );
      default:
        return (
          <View style={[styles.iconBox, { backgroundColor: '#f1f5f9' }]}>
            <IconBell size={20} color="#64748b" />
          </View>
        );
    }
  };

  const formatRelativeTime = (dateStr: string) => {
    const diffMs = Date.now() - new Date(dateStr).getTime();
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHours = Math.floor(diffMin / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMin < 1) return 'Baru saja';
    if (diffMin < 60) return `${diffMin} mnt lalu`;
    if (diffHours < 24) return `${diffHours} jam lalu`;
    if (diffDays === 1) return 'Kemarin';
    return `${diffDays} hari lalu`;
  };

  const notifications = data?.data || [];
  const unreadCount = data?.meta?.unreadCount || 0;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <View style={[styles.container, { paddingTop: Math.max(insets.top, 12) }]}>
        {/* Header Bar */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.headerTitle}>Pemberitahuan</Text>
            {unreadCount > 0 && (
              <View style={styles.unreadBadge}>
                <Text style={styles.unreadBadgeText}>{unreadCount} Baru</Text>
              </View>
            )}
          </View>

          <View style={styles.headerRight}>
            {unreadCount > 0 && (
              <Pressable
                style={({ pressed }) => [
                  styles.markAllBtn,
                  pressed && { opacity: 0.7 },
                ]}
                onPress={() => markAllReadMutation.mutate()}
                disabled={markAllReadMutation.isPending}
              >
                <IconCheck size={16} color={colors.primary.main} />
                <Text style={styles.markAllText}>Tandai Dibaca</Text>
              </Pressable>
            )}

            <Pressable
              style={({ pressed }) => [
                styles.closeBtn,
                pressed && { backgroundColor: '#f1f5f9' },
              ]}
              onPress={onClose}
            >
              <IconX size={22} color={colors.grey[600]} />
            </Pressable>
          </View>
        </View>

        {/* Content List */}
        {isLoading ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color={colors.primary.main} />
            <Text style={styles.loadingText}>Memuat pemberitahuan...</Text>
          </View>
        ) : notifications.length === 0 ? (
          <View style={styles.centerContainer}>
            <View style={styles.emptyIconCircle}>
              <IconBellOff size={42} color="#94a3b8" />
            </View>
            <Text style={styles.emptyTitle}>Belum Ada Pemberitahuan</Text>
            <Text style={styles.emptySubtitle}>
              Semua info penting seputar tugas baru, nilai rilis, materi pelajaran, dan jadwal ujian akan muncul di sini.
            </Text>
          </View>
        ) : (
          <FlatList
            data={notifications}
            keyExtractor={(item) => item.id}
            contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 20 }]}
            refreshControl={
              <RefreshControl
                refreshing={isRefetching}
                onRefresh={() => {
                  refetch();
                }}
                colors={[colors.primary.main]}
              />
            }
            renderItem={({ item }) => (
              <Pressable
                style={({ pressed }) => [
                  styles.card,
                  !item.isRead && styles.cardUnread,
                  pressed && { opacity: 0.9, backgroundColor: '#f8fafc' },
                ]}
                onPress={() => handleNotificationPress(item)}
              >
                {renderIcon(item.type)}

                <View style={styles.cardContent}>
                  <View style={styles.cardHeaderRow}>
                    <Text
                      style={[
                        styles.cardTitle,
                        !item.isRead && styles.cardTitleUnread,
                      ]}
                      numberOfLines={1}
                    >
                      {item.title}
                    </Text>
                    <Text style={styles.cardTime}>
                      {formatRelativeTime(item.createdAt)}
                    </Text>
                  </View>

                  <Text
                    style={styles.cardBody}
                    numberOfLines={2}
                  >
                    {item.body}
                  </Text>
                </View>

                {!item.isRead && <View style={styles.unreadDot} />}
              </Pressable>
            )}
          />
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    ...font(700, 20),
    color: colors.grey[900],
  },
  unreadBadge: {
    backgroundColor: '#fee2e2',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  unreadBadgeText: {
    ...font(600, 11),
    color: '#ef4444',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  markAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#eff6ff',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  markAllText: {
    ...font(600, 12),
    color: colors.primary.main,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    padding: 16,
    gap: 10,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 14,
    borderRadius: 14,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#f1f5f9',
    gap: 12,
  },
  cardUnread: {
    backgroundColor: '#f8fafc',
    borderColor: '#e2e8f0',
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardContent: {
    flex: 1,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  cardTitle: {
    ...font(600, 14),
    color: colors.grey[900],
    flex: 1,
    marginRight: 6,
  },
  cardTitleUnread: {
    ...font(700, 14),
    color: '#0f172a',
  },
  cardTime: {
    ...font(400, 11),
    color: '#94a3b8',
  },
  cardBody: {
    ...font(400, 13),
    color: colors.grey[600],
    lineHeight: 18,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary.main,
    marginTop: 6,
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  loadingText: {
    ...font(500, 14),
    color: colors.grey[600],
    marginTop: 12,
  },
  emptyIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#f8fafc',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    ...font(700, 17),
    color: colors.grey[900],
    marginBottom: 6,
    textAlign: 'center',
  },
  emptySubtitle: {
    ...font(400, 13),
    color: colors.grey[600],
    textAlign: 'center',
    lineHeight: 20,
  },
});


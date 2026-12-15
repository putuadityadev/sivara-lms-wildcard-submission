// src/components/navigation/StudentMobileHeader.tsx
import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Modal } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { colors } from '../../theme/colors';
import { font } from '../../theme/typography';
import { useSession } from '../../stores/session';
import { notificationsApi } from '../../api/client';
import { NotificationInboxModal } from '../notifications/NotificationInboxModal';
import { IconUser, IconLogout, IconSchool, IconBell } from '@tabler/icons-react-native';

export const StudentMobileHeader: React.FC = () => {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, school, deviceToken, logout, resetTenant } = useSession();
  const [menuVisible, setMenuVisible] = useState(false);
  const [notificationVisible, setNotificationVisible] = useState(false);

  const { data: unreadData } = useQuery({
    queryKey: ['notifications', 'unread-count'],
    queryFn: notificationsApi.getUnreadCount,
    refetchInterval: 30000,
  });

  const unreadCount = unreadData?.unreadCount || 0;
  const initial = user?.fullName ? user.fullName.charAt(0).toUpperCase() : 'S';

  const handleLogout = async () => {
    setMenuVisible(false);
    if (deviceToken) {
      try {
        await notificationsApi.deregisterDeviceToken(deviceToken);
      } catch {
        // Continue logout even if deregister fails
      }
    }
    logout();
  };

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 12) }]}>
      <View style={styles.content}>
        {/* Brand Logo & Name */}
        <View style={styles.brandRow}>
          <View style={styles.logoBadge}>
            <Text style={styles.logoBadgeText}>S</Text>
          </View>
          <View>
            <Text style={styles.brandTitle}>SIVARA</Text>
            <Text style={styles.schoolSubtitle} numberOfLines={1}>
              {school?.schoolName || 'LMS Siswa'}
            </Text>
          </View>
        </View>

        <View style={styles.rightActionsRow}>
          {/* Notification Bell Button */}
          <Pressable
            style={({ pressed }) => [
              styles.bellBtn,
              pressed && { transform: [{ scale: 0.95 }] },
            ]}
            onPress={() => setNotificationVisible(true)}
          >
            <IconBell size={22} color={colors.grey[600]} />
            {unreadCount > 0 && (
              <View style={styles.bellBadge}>
                <Text style={styles.bellBadgeText}>
                  {unreadCount > 9 ? '9+' : unreadCount}
                </Text>
              </View>
            )}
          </Pressable>

          {/* User Initial Avatar Button */}
          <Pressable
            style={({ pressed }) => [
              styles.avatarBtn,
              pressed && { transform: [{ scale: 0.95 }] },
            ]}
            onPress={() => setMenuVisible(true)}
          >
            <Text style={styles.avatarText}>{initial}</Text>
          </Pressable>
        </View>
      </View>

      {/* Notification Inbox Modal */}
      <NotificationInboxModal
        visible={notificationVisible}
        onClose={() => setNotificationVisible(false)}
      />

      {/* User Dropdown / Modal Menu */}
      <Modal
        visible={menuVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setMenuVisible(false)}
        >
          <View style={[styles.menuCard, { top: insets.top + 55 }]}>
            <View style={styles.menuUserInfo}>
              <Text style={styles.userName}>{user?.fullName}</Text>
              <Text style={styles.userDetail}>
                NIS: {user?.IDNumber || '-'} • Kelas {user?.className || '7A'}
              </Text>
            </View>

            <View style={styles.menuDivider} />

            <Pressable
              style={styles.menuItem}
              onPress={() => {
                setMenuVisible(false);
                router.push('/(app)/profile');
              }}
            >
              <IconUser size={18} color={colors.grey[700]} />
              <Text style={styles.menuItemText}>Profil & Akun</Text>
            </Pressable>

            <Pressable
              style={styles.menuItem}
              onPress={() => {
                setMenuVisible(false);
                resetTenant();
                router.replace('/(auth)/school');
              }}
            >
              <IconSchool size={18} color={colors.grey[700]} />
              <Text style={styles.menuItemText}>Ganti Sekolah</Text>
            </Pressable>

            <View style={styles.menuDivider} />

            <Pressable
              style={styles.menuItem}
              onPress={() => {
                handleLogout();
                router.replace('/(auth)/login');
              }}
            >
              <IconLogout size={18} color={colors.error.main} />
              <Text style={[styles.menuItemText, { color: colors.error.main }]}>
                Keluar / Logout
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(255, 255, 255, 0.97)',
    borderBottomWidth: 1,
    borderBottomColor: colors.grey[200],
    paddingHorizontal: 18,
    paddingBottom: 10,
    zIndex: 100,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoBadge: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: colors.primary.main,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoBadgeText: {
    ...font(700, 16),
    color: '#ffffff',
  },
  brandTitle: {
    ...font(700, 15),
    color: colors.primary.main,
    letterSpacing: 0.5,
  },
  schoolSubtitle: {
    ...font(400, 11),
    color: colors.grey[500],
    maxWidth: 220,
  },
  rightActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  bellBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  bellBadge: {
    position: 'absolute',
    top: -2,
    right: -4,
    backgroundColor: '#ef4444',
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
    borderWidth: 1.5,
    borderColor: '#ffffff',
  },
  bellBadgeText: {
    ...font(700, 9),
    color: '#ffffff',
  },
  avatarBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary.main,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: colors.primary.main,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  avatarText: {
    ...font(600, 15),
    color: '#ffffff',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  menuCard: {
    position: 'absolute',
    right: 18,
    width: 250,
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  menuUserInfo: {
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  userName: {
    ...font(600, 14),
    color: colors.grey[900],
  },
  userDetail: {
    ...font(400, 12),
    color: colors.grey[500],
    marginTop: 2,
  },
  menuDivider: {
    height: 1,
    backgroundColor: colors.grey[100],
    marginVertical: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 6,
    gap: 10,
    borderRadius: 8,
  },
  menuItemText: {
    ...font(500, 13),
    color: colors.grey[800],
  },
});

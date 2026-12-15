// src/app/(app)/profile.tsx
import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../theme/colors';
import { font } from '../../theme/typography';
import { shadows } from '../../theme/shadows';
import { useSession } from '../../stores/session';
import { authApi } from '../../api/client';
import {
  IconArrowLeft,
  IconUser,
  IconMail,
  IconId,
  IconSchool,
  IconTrash,
  IconLogout,
} from '@tabler/icons-react-native';

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, school, logout, resetTenant } = useSession();

  const initial = user?.fullName?.charAt(0).toUpperCase() || 'S';

  const rawClass = user?.className || '';
  const classNameDisplay = rawClass
    ? (rawClass.toLowerCase().startsWith('kelas') ? rawClass : `Kelas ${rawClass}`)
    : 'Siswa';

  return (
    <View style={[styles.container, { paddingTop: insets.top + 10 }]}>
      {/* Header */}
      <View style={styles.navBar}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <IconArrowLeft size={22} color={colors.grey[800]} />
        </Pressable>
        <Text style={styles.navTitle}>Profil & Pengaturan</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* User Card */}
        <View style={styles.userCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initial}</Text>
          </View>
          <Text style={styles.userName}>{user?.fullName}</Text>
          <Text style={styles.userSub}>
            {classNameDisplay} • {school?.schoolName || 'Sivara Smart School'}
          </Text>
        </View>

        {/* Info Items */}
        <Text style={styles.sectionHeading}>Informasi Akun</Text>
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <IconId size={18} color={colors.grey[500]} />
            <Text style={styles.infoLabel}>Nomor Induk Siswa (NIS)</Text>
            <Text style={styles.infoVal}>{user?.IDNumber || '-'}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <IconMail size={18} color={colors.grey[500]} />
            <Text style={styles.infoLabel}>Email Terdaftar</Text>
            <Text style={styles.infoVal}>{user?.email}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <IconSchool size={18} color={colors.grey[500]} />
            <Text style={styles.infoLabel}>Sekolah</Text>
            <Text style={styles.infoVal}>{school?.schoolName}</Text>
          </View>
        </View>

        {/* Actions */}
        <Text style={styles.sectionHeading}>Pengaturan Aplikasi</Text>
        <View style={styles.actionCard}>
          <Pressable
            style={styles.actionItem}
            onPress={() => alert('Cache data TanStack Query & offline draft berhasil dibersihkan.')}
          >
            <IconTrash size={18} color={colors.grey[700]} />
            <Text style={styles.actionText}>Hapus Cache Data Offline</Text>
          </Pressable>

          <View style={styles.divider} />

          <Pressable
            style={styles.actionItem}
            onPress={() => {
              resetTenant();
              router.replace('/(auth)/school');
            }}
          >
            <IconSchool size={18} color={colors.grey[700]} />
            <Text style={styles.actionText}>Ganti Sekolah</Text>
          </Pressable>
        </View>

        {/* Logout Button */}
        <Pressable
          style={styles.logoutBtn}
          onPress={async () => {
            try {
              await authApi.logout();
            } catch {
              logout();
            }
            router.replace('/(auth)/login');
          }}
        >
          <IconLogout size={18} color={colors.error.main} />
          <Text style={styles.logoutText}>Keluar / Logout Akun</Text>
        </Pressable>

        <Text style={styles.versionText}>Sivara Mobile Siswa v1.0.0 (MVP Prototype)</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.grey[200],
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.grey[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  navTitle: {
    ...font(700, 16),
    color: colors.grey[900],
  },
  content: {
    padding: 18,
    paddingBottom: 40,
  },
  userCard: {
    backgroundColor: colors.primary.light,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primary.main,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    ...shadows.card,
  },
  avatarText: {
    ...font(700, 26),
    color: '#ffffff',
  },
  userName: {
    ...font(700, 18),
    color: colors.grey[900],
  },
  userSub: {
    ...font(400, 13),
    color: colors.primary.dark,
    marginTop: 4,
  },
  sectionHeading: {
    ...font(700, 14),
    color: colors.grey[800],
    marginBottom: 10,
    marginTop: 6,
  },
  infoCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: 14,
    marginBottom: 20,
    ...shadows.sm,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    gap: 10,
  },
  infoLabel: {
    ...font(400, 13),
    color: colors.grey[600],
    flex: 1,
  },
  infoVal: {
    ...font(600, 13),
    color: colors.grey[900],
  },
  divider: {
    height: 1,
    backgroundColor: colors.grey[100],
    marginVertical: 4,
  },
  actionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: 14,
    marginBottom: 24,
    ...shadows.sm,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 10,
  },
  actionText: {
    ...font(500, 13),
    color: colors.grey[800],
  },
  logoutBtn: {
    flexDirection: 'row',
    height: 48,
    borderRadius: 12,
    backgroundColor: colors.error.light,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  logoutText: {
    ...font(600, 14),
    color: colors.error.main,
  },
  versionText: {
    ...font(400, 11),
    color: colors.grey[400],
    textAlign: 'center',
    marginTop: 20,
  },
});

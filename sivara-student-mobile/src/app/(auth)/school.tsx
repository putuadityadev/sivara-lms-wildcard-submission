// src/app/(auth)/school.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../theme/colors';
import { font } from '../../theme/typography';
import { useSession } from '../../stores/session';
import { authApi, API_BASE_URL } from '../../api/client';
import { IconQrcode, IconBuildingStore } from '@tabler/icons-react-native';

export default function SchoolScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { setTenant, slug: currentSlug } = useSession();
  const [slug, setSlug] = useState(currentSlug || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleContinue = async () => {
    const trimmed = slug.trim().toLowerCase();
    if (!trimmed) {
      setError('Silakan masukkan kode sekolah.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await authApi.getSchoolPublic(trimmed);
      setTenant(trimmed, {
        schoolName: data.schoolName,
        city: data.city,
        province: data.province,
        logoUrl: data.logoUrl,
      });
      router.push('/(auth)/login');
    } catch (err: any) {
      if (!err.response) {
        setError(
          `Tidak dapat terhubung ke server (${API_BASE_URL}). Pastikan WiFi ponsel sama dengan komputer dan backend aktif.`
        );
      } else {
        setError(
          err.response?.data?.message || 'Kode sekolah tidak ditemukan di server.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: Math.max(insets.top + 20, 40), paddingBottom: insets.bottom + 20 },
        ]}
      >
        <View style={styles.brandHero}>
          <View style={styles.logoBadge}>
            <Text style={styles.logoBadgeText}>S</Text>
          </View>
          <Text style={styles.title}>Temukan Sekolah Kamu</Text>
          <Text style={styles.subtitle}>
            Masukkan kode sekolah atau pindai QR dari kartu siswa / sekolahmu.
          </Text>
        </View>

        <View style={styles.formCard}>
          <Text style={styles.label}>Kode Sekolah (Subdomain / Slug)</Text>
          <View style={styles.inputWrapper}>
            <IconBuildingStore size={20} color={colors.grey[500]} />
            <TextInput
              style={styles.input}
              value={slug}
              onChangeText={setSlug}
              placeholder="contoh: spensixkita"
              placeholderTextColor={colors.grey[400]}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          {error && <Text style={styles.errorText}>{error}</Text>}

          <Pressable
            style={({ pressed }) => [
              styles.primaryBtn,
              pressed && { transform: [{ scale: 0.98 }] },
              loading && { opacity: 0.7 },
            ]}
            onPress={handleContinue}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={styles.primaryBtnText}>Lanjutkan →</Text>
            )}
          </Pressable>

          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>ATAU</Text>
            <View style={styles.dividerLine} />
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.outlineBtn,
              pressed && { backgroundColor: colors.primary.light },
            ]}
            onPress={() => router.push('/(auth)/scan')}
          >
            <IconQrcode size={20} color={colors.primary.main} />
            <Text style={styles.outlineBtnText}>Pindai QR Code Sekolah</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
  },
  brandHero: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logoBadge: {
    width: 60,
    height: 60,
    borderRadius: 16,
    backgroundColor: colors.primary.main,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  logoBadgeText: {
    ...font(700, 28),
    color: '#ffffff',
  },
  title: {
    ...font(700, 22),
    color: colors.grey[900],
    textAlign: 'center',
  },
  subtitle: {
    ...font(400, 14, 20),
    color: colors.grey[500],
    textAlign: 'center',
    marginTop: 8,
    paddingHorizontal: 12,
  },
  formCard: {
    backgroundColor: '#ffffff',
  },
  label: {
    ...font(600, 13),
    color: colors.grey[700],
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.grey[300],
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 50,
    backgroundColor: colors.grey[50],
    gap: 10,
  },
  input: {
    flex: 1,
    ...font(400, 15),
    color: colors.grey[900],
  },
  errorText: {
    ...font(400, 12),
    color: colors.error.main,
    marginTop: 6,
  },
  primaryBtn: {
    height: 50,
    backgroundColor: colors.primary.main,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  primaryBtnText: {
    ...font(600, 15),
    color: '#ffffff',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
    gap: 12,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.grey[200],
  },
  dividerText: {
    ...font(600, 11),
    color: colors.grey[400],
  },
  outlineBtn: {
    flexDirection: 'row',
    height: 50,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.primary.main,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  outlineBtnText: {
    ...font(600, 14),
    color: colors.primary.main,
  },
});

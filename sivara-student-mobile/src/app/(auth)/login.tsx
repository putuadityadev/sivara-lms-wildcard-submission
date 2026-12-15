// src/app/(auth)/login.tsx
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
import { IconMail, IconLock, IconEye, IconEyeOff } from '@tabler/icons-react-native';

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { school, setAuth, resetTenant } = useSession();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Email dan kata sandi wajib diisi.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await authApi.login(email.trim(), password);
      if (res.user.role !== 'STUDENT') {
        setError('Akun ini bukan akun siswa. Aplikasi ini dikhususkan untuk portal siswa.');
        return;
      }
      const resolvedClass =
        res.user.profile?.class?.name ||
        res.user.profile?.className ||
        res.user.className ||
        res.user.enrollments?.[0]?.class?.name ||
        '';

      setAuth(res.access_token, res.refresh_token, {
        id: res.user.id,
        fullName: res.user.fullName,
        email: res.user.email,
        role: res.user.role,
        IDNumber: res.user.IDNumber,
        avatarUrl: res.user.avatarUrl,
        className: resolvedClass,
      });
      router.replace('/(app)/(tabs)');
    } catch (err: any) {
      if (!err.response) {
        setError(
          `Tidak dapat terhubung ke server (${API_BASE_URL}). Pastikan WiFi ponsel sama dengan komputer dan backend aktif.`
        );
      } else {
        const msg = err.response?.data?.message || 'Email atau kata sandi salah.';
        setError(typeof msg === 'string' ? msg : 'Gagal masuk. Periksa kredensial Anda.');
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
        <View style={styles.header}>
          <View style={styles.schoolBadge}>
            <Text style={styles.schoolBadgeText}>
              {school?.schoolName?.charAt(0) || 'S'}
            </Text>
          </View>
          <Text style={styles.schoolName}>
            {school?.schoolName || 'Sivara Smart School'}
          </Text>
          <Pressable onPress={() => { resetTenant(); router.replace('/(auth)/school'); }}>
            <Text style={styles.changeSchool}>Ganti Sekolah</Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          <Text style={styles.formTitle}>Masuk ke Akun Siswa</Text>
          <Text style={styles.formDesc}>
            Gunakan akun siswa resmi yang diberikan pihak sekolah.
          </Text>

          {/* Email input */}
          <Text style={styles.label}>Email Siswa</Text>
          <View style={styles.inputWrapper}>
            <IconMail size={20} color={colors.grey[500]} />
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="farhan@sekolah.sch.id"
              placeholderTextColor={colors.grey[400]}
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </View>

          {/* Password input */}
          <Text style={[styles.label, { marginTop: 14 }]}>Kata Sandi</Text>
          <View style={styles.inputWrapper}>
            <IconLock size={20} color={colors.grey[500]} />
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              placeholderTextColor={colors.grey[400]}
              secureTextEntry={!showPassword}
            />
            <Pressable onPress={() => setShowPassword(!showPassword)}>
              {showPassword ? (
                <IconEyeOff size={20} color={colors.grey[500]} />
              ) : (
                <IconEye size={20} color={colors.grey[500]} />
              )}
            </Pressable>
          </View>

          {error && <Text style={styles.errorText}>{error}</Text>}

          <Pressable
            style={({ pressed }) => [
              styles.loginBtn,
              pressed && { transform: [{ scale: 0.98 }] },
              loading && { opacity: 0.7 },
            ]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={styles.loginBtnText}>Masuk Sekarang →</Text>
            )}
          </Pressable>

          <Text style={styles.helpText}>
            Lupa kata sandi? Hubungi wali kelas atau operator sekolahmu.
          </Text>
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
  header: {
    alignItems: 'center',
    marginBottom: 28,
  },
  schoolBadge: {
    width: 54,
    height: 54,
    borderRadius: 14,
    backgroundColor: colors.primary.light,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.primary[200],
  },
  schoolBadgeText: {
    ...font(700, 24),
    color: colors.primary.main,
  },
  schoolName: {
    ...font(700, 18),
    color: colors.grey[900],
    textAlign: 'center',
  },
  changeSchool: {
    ...font(600, 13),
    color: colors.primary.main,
    marginTop: 6,
  },
  card: {
    backgroundColor: '#ffffff',
  },
  formTitle: {
    ...font(700, 20),
    color: colors.grey[900],
    marginBottom: 4,
  },
  formDesc: {
    ...font(400, 13),
    color: colors.grey[500],
    marginBottom: 20,
  },
  label: {
    ...font(600, 13),
    color: colors.grey[700],
    marginBottom: 6,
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
    marginTop: 8,
  },
  loginBtn: {
    height: 50,
    backgroundColor: colors.primary.main,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
  },
  loginBtnText: {
    ...font(600, 15),
    color: '#ffffff',
  },
  helpText: {
    ...font(400, 12, 18),
    color: colors.grey[500],
    textAlign: 'center',
    marginTop: 20,
  },
});

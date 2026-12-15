// src/app/(auth)/scan.tsx
import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions, BarcodeScanningResult } from 'expo-camera';
import { StatusBar } from 'expo-status-bar';
import { colors } from '../../theme/colors';
import { font } from '../../theme/typography';
import { useSession } from '../../stores/session';
import { authApi, API_BASE_URL } from '../../api/client';
import { parseSchoolQr } from '../../lib/schoolQr';
import { IconArrowLeft, IconCameraOff, IconKeyboard } from '@tabler/icons-react-native';

const FINDER_SIZE = 240;
const MASK = 'rgba(0,0,0,0.6)';

export default function ScanScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { setTenant } = useSession();
  const [permission, requestPermission] = useCameraPermissions();

  const lockRef = useRef(false);
  const [validating, setValidating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/(auth)/school'));

  const resolveSlug = async (slug: string) => {
    setValidating(true);
    setError(null);
    try {
      const data = await authApi.getSchoolPublic(slug);
      setTenant(slug, {
        schoolName: data.schoolName,
        city: data.city,
        province: data.province,
        logoUrl: data.logoUrl,
      });
      router.replace('/(auth)/login');
    } catch (err: any) {
      setError(
        !err.response
          ? `Tidak dapat terhubung ke server (${API_BASE_URL}).`
          : err.response?.data?.message || `Sekolah dengan kode "${slug}" tidak ditemukan.`
      );
    } finally {
      setValidating(false);
    }
  };

  const handleScanned = ({ data }: BarcodeScanningResult) => {
    // onBarcodeScanned fires repeatedly while the code is in view; only handle the first hit.
    if (lockRef.current) return;
    lockRef.current = true;

    const slug = parseSchoolQr(data);
    if (!slug) {
      setError('QR ini bukan QR sekolah Sivara. Coba pindai QR lain.');
      return;
    }
    resolveSlug(slug);
  };

  const rescan = () => {
    setError(null);
    lockRef.current = false;
  };

  const header = (
    <View style={[styles.navBar, { paddingTop: insets.top + 12 }]}>
      <Pressable onPress={goBack} style={styles.backBtn} hitSlop={8} accessibilityLabel="Kembali">
        <IconArrowLeft size={22} color={colors.grey[800]} />
      </Pressable>
      <Text style={[styles.navTitle, permission?.granted && { color: '#ffffff' }]}>
        Pindai QR Sekolah
      </Text>
      <View style={{ width: 36 }} />
    </View>
  );

  // Permission still loading
  if (!permission) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator color={colors.primary.main} />
      </View>
    );
  }

  // Permission not granted
  if (!permission.granted) {
    return (
      <View style={[styles.container, { paddingBottom: insets.bottom + 16 }]}>
        <StatusBar style="dark" />
        {header}
        <View style={styles.permissionBody}>
          <View style={styles.permissionIcon}>
            <IconCameraOff size={40} color={colors.primary.main} />
          </View>
          <Text style={styles.permissionTitle}>Izin Kamera Diperlukan</Text>
          <Text style={styles.permissionDesc}>
            Sivara memerlukan kamera untuk memindai QR Code sekolahmu. Kamu juga bisa memasukkan
            kode sekolah secara manual.
          </Text>
          {permission.canAskAgain ? (
            <Pressable style={styles.primaryBtn} onPress={requestPermission}>
              <Text style={styles.primaryBtnText}>Izinkan Kamera</Text>
            </Pressable>
          ) : (
            <Pressable style={styles.primaryBtn} onPress={() => Linking.openSettings()}>
              <Text style={styles.primaryBtnText}>Buka Pengaturan</Text>
            </Pressable>
          )}
          <Pressable style={styles.outlineBtn} onPress={goBack}>
            <IconKeyboard size={18} color={colors.primary.main} />
            <Text style={styles.outlineBtnText}>Masukkan Kode Manual</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const scanningActive = !validating && !error;

  return (
    <View style={styles.cameraContainer}>
      <StatusBar style="light" />
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={scanningActive ? handleScanned : undefined}
      />

      {/* Mask with a transparent square viewfinder */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <View style={[styles.maskFill]} />
        <View style={styles.maskRow}>
          <View style={styles.maskFill} />
          <View style={styles.finder}>
            <View style={[styles.corner, styles.cornerTL]} />
            <View style={[styles.corner, styles.cornerTR]} />
            <View style={[styles.corner, styles.cornerBL]} />
            <View style={[styles.corner, styles.cornerBR]} />
          </View>
          <View style={styles.maskFill} />
        </View>
        <View style={[styles.maskFill, styles.maskBottom]}>
          <Text style={styles.instruction}>Arahkan kamera ke QR Code sekolahmu</Text>
        </View>
      </View>

      {header}

      <View style={[styles.footer, { paddingBottom: insets.bottom + 20 }]}>
        {validating ? (
          <View style={styles.statusCard}>
            <ActivityIndicator color={colors.primary.main} />
            <Text style={styles.statusText}>Memeriksa sekolah…</Text>
          </View>
        ) : error ? (
          <View style={styles.statusCard}>
            <Text style={styles.errorText}>{error}</Text>
            <Pressable style={styles.primaryBtn} onPress={rescan}>
              <Text style={styles.primaryBtnText}>Pindai Ulang</Text>
            </Pressable>
          </View>
        ) : null}

        <Pressable style={styles.manualBtn} onPress={goBack}>
          <IconKeyboard size={18} color="#ffffff" />
          <Text style={styles.manualBtnText}>Masukkan Kode Manual</Text>
        </Pressable>

        {__DEV__ ? (
          <Pressable
            style={styles.devBtn}
            onPress={() => {
              lockRef.current = true;
              resolveSlug('spensixkita');
            }}
          >
            <Text style={styles.devBtnText}>[DEV] Simulasikan QR spensixkita</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const CORNER = 28;
const CORNER_W = 4;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraContainer: {
    flex: 1,
    backgroundColor: '#000000',
  },
  navBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
    ...font(600, 16),
    color: colors.grey[900],
  },
  maskFill: {
    flex: 1,
    backgroundColor: MASK,
  },
  maskRow: {
    flexDirection: 'row',
    height: FINDER_SIZE,
  },
  maskBottom: {
    alignItems: 'center',
    paddingTop: 24,
    paddingHorizontal: 32,
  },
  finder: {
    width: FINDER_SIZE,
    height: FINDER_SIZE,
  },
  corner: {
    position: 'absolute',
    width: CORNER,
    height: CORNER,
    borderColor: colors.primary.main,
  },
  cornerTL: { top: 0, left: 0, borderTopWidth: CORNER_W, borderLeftWidth: CORNER_W, borderTopLeftRadius: 16 },
  cornerTR: { top: 0, right: 0, borderTopWidth: CORNER_W, borderRightWidth: CORNER_W, borderTopRightRadius: 16 },
  cornerBL: { bottom: 0, left: 0, borderBottomWidth: CORNER_W, borderLeftWidth: CORNER_W, borderBottomLeftRadius: 16 },
  cornerBR: { bottom: 0, right: 0, borderBottomWidth: CORNER_W, borderRightWidth: CORNER_W, borderBottomRightRadius: 16 },
  instruction: {
    ...font(500, 14, 20),
    color: '#ffffff',
    textAlign: 'center',
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 20,
    gap: 12,
  },
  statusCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    gap: 10,
  },
  statusText: {
    ...font(500, 13),
    color: colors.grey[700],
  },
  errorText: {
    ...font(500, 13, 19),
    color: colors.error.main,
    textAlign: 'center',
  },
  manualBtn: {
    flexDirection: 'row',
    height: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  manualBtnText: {
    ...font(600, 14),
    color: '#ffffff',
  },
  devBtn: {
    alignItems: 'center',
    paddingVertical: 6,
  },
  devBtnText: {
    ...font(500, 12),
    color: 'rgba(255,255,255,0.75)',
  },
  permissionBody: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 28,
    gap: 12,
  },
  permissionIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary.light,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  permissionTitle: {
    ...font(700, 18),
    color: colors.grey[900],
  },
  permissionDesc: {
    ...font(400, 14, 20),
    color: colors.grey[600],
    textAlign: 'center',
    marginBottom: 8,
  },
  primaryBtn: {
    alignSelf: 'stretch',
    height: 48,
    backgroundColor: colors.primary.main,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryBtnText: {
    ...font(600, 14),
    color: '#ffffff',
  },
  outlineBtn: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    height: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.primary.main,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  outlineBtnText: {
    ...font(600, 14),
    color: colors.primary.main,
  },
});

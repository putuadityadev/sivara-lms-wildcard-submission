// src/lib/notifications.ts
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Set foreground notification appearance
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export interface PushTokenRegistrationData {
  fcmToken: string;
  platform: 'android' | 'ios' | 'web';
  deviceModel?: string;
  osVersion?: string;
  appVersion?: string;
}

/**
 * Configure Android notification channels with distinct importance and sounds
 */
export async function setupNotificationChannels(): Promise<void> {
  if (Platform.OS !== 'android') return;

  await Notifications.setNotificationChannelAsync('sivara_exams', {
    name: 'Jadwal & Pengingat Ujian',
    importance: Notifications.AndroidImportance.MAX,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: '#ef4444',
    sound: 'default',
  });

  await Notifications.setNotificationChannelAsync('sivara_assignments', {
    name: 'Tugas & Nilai Siswa',
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 200, 200, 200],
    lightColor: '#16a34a',
    sound: 'default',
  });

  await Notifications.setNotificationChannelAsync('sivara_materials', {
    name: 'Materi & Modul Belajar',
    importance: Notifications.AndroidImportance.DEFAULT,
    lightColor: '#3b82f6',
    sound: 'default',
  });

  await Notifications.setNotificationChannelAsync('sivara_schedules', {
    name: 'Jadwal KBM Hari Ini',
    importance: Notifications.AndroidImportance.DEFAULT,
    lightColor: '#8b5cf6',
    sound: 'default',
  });

  await Notifications.setNotificationChannelAsync('sivara_general', {
    name: 'Pemberitahuan Umum',
    importance: Notifications.AndroidImportance.DEFAULT,
    lightColor: '#64748b',
    sound: 'default',
  });
}

/**
 * Request notification permissions and obtain the device push token
 * Supports both Expo Go (via Expo Push Token) and standalone/development builds (via Native FCM)
 */
export async function registerForPushNotificationsAsync(): Promise<PushTokenRegistrationData | null> {
  await setupNotificationChannels();

  // Android emulators with Google Play services can receive FCM, so only skip iOS simulators.
  if (!Device.isDevice && Platform.OS !== 'android') {
    console.log('[Push] Running on simulator; push token registration skipped.');
    return null;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    console.log('[Push] Notification permission not granted by user.');
    return null;
  }

  try {
    let tokenString = '';
    const isExpoGo = (Constants as any).appOwnership === 'expo';

    if (isExpoGo) {
      // In Expo Go, prioritize Expo Push Token if EAS projectId exists, otherwise use device token
      try {
        const projectId =
          Constants.expoConfig?.extra?.eas?.projectId ||
          Constants.easConfig?.projectId;

        if (projectId) {
          const expoToken = await Notifications.getExpoPushTokenAsync({ projectId });
          tokenString = expoToken.data;
          console.log('[Push] Registered Expo Go Push Token:', tokenString);
        } else {
          const deviceToken = await Notifications.getDevicePushTokenAsync();
          tokenString = deviceToken.data;
          console.log('[Push] Registered Device Push Token:', tokenString);
        }
      } catch (expoErr: any) {
        console.log('[Push] Token registration fallback:', expoErr?.message || expoErr);
        const deviceToken = await Notifications.getDevicePushTokenAsync();
        tokenString = deviceToken.data;
      }
    } else {
      // In standalone / APK / development build, prioritize native FCM token
      try {
        const deviceToken = await Notifications.getDevicePushTokenAsync();
        tokenString = deviceToken.data;
        console.log('[Push] Registered Native FCM Token:', tokenString);
      } catch (deviceErr: any) {
        console.warn('[Push] Native device token failed, falling back to Expo token:', deviceErr?.message);
        const expoToken = await Notifications.getExpoPushTokenAsync();
        tokenString = expoToken.data;
      }
    }

    if (!tokenString) return null;

    const platform = Platform.OS === 'ios' ? 'ios' : 'android';
    const deviceModel = Device.modelName || undefined;
    const osVersion = Device.osVersion || undefined;

    return {
      fcmToken: tokenString,
      platform,
      deviceModel,
      osVersion,
      appVersion: '1.0.0',
    };
  } catch (err: any) {
    console.warn('[Push] Error getting push token:', err?.message || err);
    return null;
  }
}

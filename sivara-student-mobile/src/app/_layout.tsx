// src/app/_layout.tsx
import React, { useEffect } from 'react';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as Notifications from 'expo-notifications';
import {
  useFonts,
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
} from '@expo-google-fonts/poppins';
import { View, ActivityIndicator } from 'react-native';
import { QueryClient, QueryClientProvider, useQueryClient } from '@tanstack/react-query';
import { colors } from '../theme/colors';
import { useSession } from '../stores/session';
import { registerForPushNotificationsAsync } from '../lib/notifications';
import { notificationsApi } from '../api/client';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function NotificationSyncManager({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const qc = useQueryClient();
  const { isAuthenticated, slug, setDeviceToken } = useSession();

  // Register push token when logged in
  useEffect(() => {
    if (isAuthenticated && slug) {
      registerForPushNotificationsAsync().then(async (tokenData) => {
        if (tokenData?.fcmToken) {
          setDeviceToken(tokenData.fcmToken);
          try {
            await notificationsApi.registerDeviceToken(tokenData);
          } catch (err: any) {
            console.log('[Push] Registration sync error:', err?.message || err);
          }
        }
      });
    }
  }, [isAuthenticated, slug]);

  // Set up listeners for foreground push and tap deep link
  useEffect(() => {
    const notifSub = Notifications.addNotificationReceivedListener(() => {
      qc.invalidateQueries({ queryKey: ['notifications'] });
      qc.invalidateQueries({ queryKey: ['notifications', 'unread-count'] });
    });

    const responseSub = Notifications.addNotificationResponseReceivedListener((response) => {
      const route = response.notification.request.content.data?.route;
      if (route) {
        try {
          router.push(route as any);
        } catch (err: any) {
          console.log('[Push] Deep link navigation error:', err?.message || err);
        }
      }
    });

    return () => {
      notifSub.remove();
      responseSub.remove();
    };
  }, [router, qc]);

  // Live in-app notification sync for Expo Go & active session
  const lastNotifIdRef = React.useRef<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated || !slug) return;

    const interval = setInterval(async () => {
      try {
        const res = await notificationsApi.getNotifications({ limit: 1 });
        if (res.data && res.data.length > 0) {
          const latest = res.data[0];
          if (
            !latest.isRead &&
            lastNotifIdRef.current !== null &&
            lastNotifIdRef.current !== latest.id
          ) {
            lastNotifIdRef.current = latest.id;
            await Notifications.scheduleNotificationAsync({
              content: {
                title: latest.title,
                body: latest.body,
                data: latest.data || {},
                sound: 'default',
              },
              trigger: null,
            });
            qc.invalidateQueries({ queryKey: ['notifications'] });
            qc.invalidateQueries({ queryKey: ['notifications', 'unread-count'] });
          } else if (lastNotifIdRef.current === null) {
            lastNotifIdRef.current = latest.id;
          }
        }
      } catch {
        // Silent fail on background poll
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [isAuthenticated, slug, qc]);

  return <>{children}</>;
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });

  if (!fontsLoaded && !fontError) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: '#ffffff',
        }}
      >
        <ActivityIndicator size="large" color={colors.primary.main} />
      </View>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <NotificationSyncManager>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          <Stack.Screen name="(app)" options={{ headerShown: false }} />
        </Stack>
      </NotificationSyncManager>
    </QueryClientProvider>
  );
}

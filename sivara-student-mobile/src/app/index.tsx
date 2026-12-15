// src/app/index.tsx
import React from 'react';
import { Redirect } from 'expo-router';
import { useSession } from '../stores/session';
import { View, ActivityIndicator } from 'react-native';
import { colors } from '../theme/colors';

export default function Index() {
  const { isHydrated, hasTenant, isAuthenticated, setHydrated } = useSession();

  // Safety fallback: if hydration takes more than 400ms, force setHydrated(true) so the app never hangs
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setHydrated(true);
    }, 400);
    return () => clearTimeout(timer);
  }, []);

  if (!isHydrated) {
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

  if (!hasTenant) {
    return <Redirect href="/(auth)/school" />;
  }

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  return <Redirect href="/(app)/(tabs)" />;
}


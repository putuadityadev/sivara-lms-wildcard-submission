// src/app/(auth)/_layout.tsx
import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="school" />
      <Stack.Screen name="scan" />
      <Stack.Screen name="login" />
    </Stack>
  );
}

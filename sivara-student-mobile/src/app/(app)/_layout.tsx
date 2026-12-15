// src/app/(app)/_layout.tsx
import React from 'react';
import { Stack } from 'expo-router';

const sheetOptions = {
  presentation: 'formSheet' as const,
  sheetGrabberVisible: false,
  sheetCornerRadius: 24,
  sheetAllowedDetents: [0.7, 0.95] as number[],
  headerShown: false,
};

export default function AppLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="class/[id]" options={sheetOptions} />
      <Stack.Screen name="weekly-schedule" options={sheetOptions} />
      <Stack.Screen name="assignment/[id]" options={sheetOptions} />
      <Stack.Screen name="material/[id]" options={sheetOptions} />
      <Stack.Screen
        name="exam/[examId]"
        options={{
          presentation: 'fullScreenModal',
          headerShown: false,
          gestureEnabled: false,
        }}
      />
      <Stack.Screen name="grades" options={{ headerShown: false }} />
      <Stack.Screen name="profile" options={{ headerShown: false }} />
    </Stack>
  );
}

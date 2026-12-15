// src/app/(app)/(tabs)/_layout.tsx
import React from 'react';
import { Tabs } from 'expo-router';
import { View, StyleSheet, Platform } from 'react-native';
import { colors } from '../../../theme/colors';
import { font } from '../../../theme/typography';
import { StudentMobileHeader } from '../../../components/navigation/StudentMobileHeader';
import {
  IconHome,
  IconHomeFilled,
  IconCalendarEvent,
  IconCalendarFilled,
  IconClipboardList,
  IconClipboardListFilled,
  IconBook,
  IconBookFilled,
  IconFileCheck,
  IconFileCheckFilled,
} from '@tabler/icons-react-native';

export default function TabsLayout() {
  return (
    <View style={styles.container}>
      <StudentMobileHeader />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.nav.active,
          tabBarInactiveTintColor: colors.nav.inactive,
          tabBarStyle: {
            backgroundColor: 'rgba(255, 255, 255, 0.96)',
            borderTopWidth: 1,
            borderTopColor: 'rgba(226, 232, 240, 0.85)',
            height: Platform.OS === 'ios' ? 84 : 64,
            paddingBottom: Platform.OS === 'ios' ? 24 : 8,
            paddingTop: 8,
          },
          tabBarLabelStyle: {
            ...font(600, 11),
            marginTop: 2,
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Beranda',
            tabBarIcon: ({ color, focused }) =>
              focused ? (
                <IconHomeFilled size={22} color={color} />
              ) : (
                <IconHome size={22} color={color} />
              ),
          }}
        />
        <Tabs.Screen
          name="classes"
          options={{
            title: 'Jadwal',
            tabBarIcon: ({ color, focused }) =>
              focused ? (
                <IconCalendarFilled size={22} color={color} />
              ) : (
                <IconCalendarEvent size={22} color={color} />
              ),
          }}
        />
        <Tabs.Screen
          name="assignments"
          options={{
            title: 'Tugas',
            tabBarIcon: ({ color, focused }) => (
              <View>
                {focused ? (
                  <IconClipboardListFilled size={22} color={color} />
                ) : (
                  <IconClipboardList size={22} color={color} />
                )}
                {/* 6px orange badge dot when pending assignments exist */}
                <View style={styles.badgeDot} />
              </View>
            ),
          }}
        />
        <Tabs.Screen
          name="materials"
          options={{
            title: 'Materi',
            tabBarIcon: ({ color, focused }) =>
              focused ? (
                <IconBookFilled size={22} color={color} />
              ) : (
                <IconBook size={22} color={color} />
              ),
          }}
        />
        <Tabs.Screen
          name="exams"
          options={{
            title: 'Ujian',
            tabBarIcon: ({ color, focused }) =>
              focused ? (
                <IconFileCheckFilled size={22} color={color} />
              ) : (
                <IconFileCheck size={22} color={color} />
              ),
          }}
        />
      </Tabs>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  badgeDot: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.orange.main,
    borderWidth: 1.5,
    borderColor: '#ffffff',
  },
});

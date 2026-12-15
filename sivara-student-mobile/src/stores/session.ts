// src/stores/session.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  role: string;
  IDNumber?: string;
  avatarUrl?: string | null;
  className?: string;
}

export interface SchoolProfile {
  schoolName: string;
  city?: string;
  province?: string;
  logoUrl?: string | null;
}

interface SessionState {
  slug: string | null;
  school: SchoolProfile | null;
  accessToken: string | null;
  refreshToken: string | null;
  user: UserProfile | null;
  deviceToken: string | null;
  isAuthenticated: boolean;
  hasTenant: boolean;
  isHydrated: boolean;

  setTenant: (slug: string, school: SchoolProfile) => void;
  setAuth: (access: string, refresh: string, user: UserProfile) => void;
  setAccessToken: (access: string) => void;
  setDeviceToken: (token: string | null) => void;
  updateUser: (user: Partial<UserProfile>) => void;
  logout: () => void;
  resetTenant: () => void;
  setHydrated: (val: boolean) => void;
}

export const useSession = create<SessionState>()(
  persist(
    (set) => ({
      slug: null,
      school: null,
      accessToken: null,
      refreshToken: null,
      user: null,
      deviceToken: null,
      isAuthenticated: false,
      hasTenant: false,
      isHydrated: false,

      setTenant: (slug, school) =>
        set({
          slug,
          school,
          hasTenant: true,
        }),

      setAuth: (accessToken, refreshToken, user) =>
        set({
          accessToken,
          refreshToken,
          user,
          isAuthenticated: true,
        }),

      setAccessToken: (accessToken) =>
        set({
          accessToken,
        }),

      setDeviceToken: (deviceToken) =>
        set({
          deviceToken,
        }),

      updateUser: (partialUser) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...partialUser } : null,
        })),

      logout: () =>
        set({
          accessToken: null,
          refreshToken: null,
          user: null,
          deviceToken: null,
          isAuthenticated: false,
        }),

      resetTenant: () =>
        set({
          slug: null,
          school: null,
          hasTenant: false,
          accessToken: null,
          refreshToken: null,
          user: null,
          isAuthenticated: false,
        }),

      setHydrated: (isHydrated) => set({ isHydrated }),
    }),
    {
      name: 'sivara-student-session',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
      partialize: (state) => ({
        slug: state.slug,
        school: state.school,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        hasTenant: state.hasTenant,
      }),
    }
  )
);

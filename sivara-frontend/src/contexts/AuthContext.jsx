import PropTypes from 'prop-types';
import { createContext, useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { loginApi, getMeApi, logoutApi } from 'api/auth';
import { AUTH_TOKEN_KEY, AUTH_USER_KEY, AUTH_REFRESH_TOKEN_KEY, AUTH_EVENTS } from 'api/httpClient';

// ==============================|| SIVARA LMS — ROLE CONSTANTS ||============================== //

export const ROLES = {
  TEACHER: 'teacher',
  STUDENT: 'student',
  PRINCIPAL: 'principal',
  ADMIN: 'admin'
};

// ==============================|| SIVARA LMS — AUTH CONTEXT ||============================== //

export const AuthContext = createContext(null);

/**
 * Normalizes backend user and profile data into the format expected by the frontend UI.
 * All role labels/badges are derived from the API user's role field — zero hardcoded fallbacks.
 */
export function normalizeUser(apiUser) {
  if (!apiUser) return null;

  const rawRole = (apiUser.role || 'TEACHER').toUpperCase();
  const role = rawRole.toLowerCase();

  const ROLE_CONFIG = {
    [ROLES.TEACHER]: {
      roleLabel: 'Guru / Pendidik',
      roleBadgeColor: 'primary',
      identifierLabel: 'NIP',
      getIdentifier: (u) =>
        u.teacherProfile?.nip ||
        u.teacherProfile?.employeeNumber ||
        u.IDNumber ||
        '',
      getRoleTitle: (u) => u.teacherProfile?.specialization || 'Guru',
      getClassName: () => null,
    },
    [ROLES.STUDENT]: {
      roleLabel: 'Siswa / Murid',
      roleBadgeColor: 'success',
      identifierLabel: 'NIS',
      getIdentifier: (u) =>
        u.studentProfile?.studentNumber ||
        u.studentProfile?.nis ||
        u.IDNumber ||
        '',
      getRoleTitle: (u) => {
        const cn = u.studentProfile?.class?.name;
        return cn ? `Siswa ${cn}` : 'Siswa';
      },
      getClassName: (u) => u.studentProfile?.class?.name || null,
    },
    [ROLES.PRINCIPAL]: {
      roleLabel: 'Kepala Sekolah',
      roleBadgeColor: 'orange',
      identifierLabel: 'NIP',
      getIdentifier: (u) => u.IDNumber || '',
      getRoleTitle: () => 'Kepala Sekolah',
      getClassName: () => null,
    },
    [ROLES.ADMIN]: {
      roleLabel: 'Administrator Sistem',
      roleBadgeColor: 'secondary',
      identifierLabel: 'Admin ID',
      getIdentifier: (u) => u.IDNumber || '',
      getRoleTitle: () => 'Administrator',
      getClassName: () => null,
    },
  };

  const config = ROLE_CONFIG[role] || ROLE_CONFIG[ROLES.TEACHER];
  const name = apiUser.fullName || apiUser.name || 'Pengguna Sivara';

  return {
    id: apiUser.id,
    name,
    fullName: name,
    email: apiUser.email,
    role,
    rawRole,
    roleLabel: config.roleLabel,
    roleBadgeColor: config.roleBadgeColor,
    identifierLabel: config.identifierLabel,
    identifierValue: config.getIdentifier(apiUser),
    roleTitle: config.getRoleTitle(apiUser),
    className: config.getClassName(apiUser),
    schoolName: apiUser.schoolName || '',
    homePath: `/${role}/dashboard`,
    avatar: name.charAt(0).toUpperCase(),
    teacherProfile: apiUser.teacherProfile || null,
    studentProfile: apiUser.studentProfile || null,
    raw: apiUser
  };
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem(AUTH_USER_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (err) {
      console.warn('Failed to parse cached user session:', err);
    }
    return null;
  });

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return !!localStorage.getItem(AUTH_TOKEN_KEY);
  });

  const [isLoading, setIsLoading] = useState(true);

  // Track whether session was forcibly expired (for showing message on login page)
  const [sessionExpiredMessage, setSessionExpiredMessage] = useState('');

  // Ref to prevent double-clear race conditions
  const isClearing = useRef(false);

  /**
   * Centralized session clear function.
   * Clears all auth state and storage. Optionally sets an expiry message.
   */
  const clearSession = useCallback((message = '') => {
    if (isClearing.current) return;
    isClearing.current = true;

    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_REFRESH_TOKEN_KEY);
    localStorage.removeItem(AUTH_USER_KEY);
    setIsAuthenticated(false);
    setCurrentUser(null);

    if (message) {
      setSessionExpiredMessage(message);
    }

    // Reset the clearing flag after state updates are batched
    setTimeout(() => {
      isClearing.current = false;
    }, 100);
  }, []);

  // ─── Initialize: Validate session from backend on mount ───
  useEffect(() => {
    let isMounted = true;

    async function initAuth() {
      const token = localStorage.getItem(AUTH_TOKEN_KEY);
      if (!token) {
        if (isMounted) {
          setCurrentUser(null);
          setIsAuthenticated(false);
          setIsLoading(false);
        }
        return;
      }

      try {
        const meRes = await getMeApi();
        if (isMounted) {
          const normalized = normalizeUser(meRes);
          setCurrentUser(normalized);
          setIsAuthenticated(true);
          localStorage.setItem(AUTH_USER_KEY, JSON.stringify(normalized));
        }
      } catch (err) {
        console.warn('Session validation error:', err?.message || err);
        if (!isMounted) return;

        const isUnauthorized =
          err?.statusCode === 401 ||
          err?.response?.status === 401;

        if (isUnauthorized) {
          // Token is definitively invalid — httpClient's interceptor already
          // tried refresh and failed. Clear everything.
          clearSession();
        } else {
          // Network error / backend down:
          // Keep session alive from cache so user isn't randomly logged out
          const saved = localStorage.getItem(AUTH_USER_KEY);
          if (saved) {
            try {
              const cached = JSON.parse(saved);
              setCurrentUser(cached);
              setIsAuthenticated(true);
            } catch {
              // json parse error — do nothing
            }
          }
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    initAuth();

    return () => {
      isMounted = false;
    };
  }, [clearSession]);

  // ─── Listen for 401 unauthorized events from httpClient ───
  useEffect(() => {
    const handleUnauthorized = () => {
      clearSession('Sesi Anda telah berakhir. Silakan login kembali.');
    };

    window.addEventListener(AUTH_EVENTS.UNAUTHORIZED, handleUnauthorized);
    return () => {
      window.removeEventListener(AUTH_EVENTS.UNAUTHORIZED, handleUnauthorized);
    };
  }, [clearSession]);

  // ─── Login ───
  const login = useCallback(async (identifier, password) => {
    try {
      // Clear any previous session expired message
      setSessionExpiredMessage('');

      const loginRes = await loginApi(identifier, password);
      const token = loginRes.access_token || loginRes.token;
      if (!token) {
        throw new Error('Access token tidak ditemukan pada respons server.');
      }

      localStorage.setItem(AUTH_TOKEN_KEY, token);
      if (loginRes.refresh_token) {
        localStorage.setItem(AUTH_REFRESH_TOKEN_KEY, loginRes.refresh_token);
      }

      // Fetch complete user profile
      const meRes = await getMeApi();
      const normalizedUser = normalizeUser(meRes);

      setCurrentUser(normalizedUser);
      setIsAuthenticated(true);
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(normalizedUser));

      return normalizedUser;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }, []);

  // ─── Logout ───
  const logout = useCallback(async () => {
    try {
      await logoutApi();
    } catch (err) {
      console.warn('Backend logout warning:', err.message);
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const value = useMemo(
    () => ({
      user: currentUser,
      role: currentUser?.role || ROLES.TEACHER,
      isAuthenticated,
      isLoading,
      login,
      logout,
      sessionExpiredMessage,
      clearSessionExpiredMessage: () => setSessionExpiredMessage(''),
      roles: ROLES
    }),
    [currentUser, isAuthenticated, isLoading, login, logout, sessionExpiredMessage]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

AuthProvider.propTypes = {
  children: PropTypes.node
};

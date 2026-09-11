import PropTypes from 'prop-types';
import { createContext, useState, useEffect, useMemo, useCallback } from 'react';
import { MOCK_ROLES, MOCK_USERS } from './mockUsers';
import { loginApi, getMeApi, logoutApi } from 'api/auth';
import { AUTH_TOKEN_KEY, AUTH_USER_KEY, AUTH_REFRESH_TOKEN_KEY } from 'api/httpClient';


// ==============================|| SIVARA LMS — ENTERPRISE AUTH CONTEXT ||============================== //

export const AuthContext = createContext(null);

/**
 * Normalizes backend user and profile data into the format expected by the frontend UI
 */
export function normalizeUser(apiUser) {
  if (!apiUser) return null;

  const rawRole = (apiUser.role || 'TEACHER').toUpperCase();
  const role = rawRole.toLowerCase();

  let roleLabel = 'Pengguna';
  let roleBadgeColor = 'primary';
  let identifierLabel = 'ID';
  let identifierValue = apiUser.IDNumber || '';
  let roleTitle = 'Pengguna Sivara';
  let className = null;

  if (role === MOCK_ROLES.TEACHER) {
    roleLabel = 'Guru / Pendidik';
    roleBadgeColor = 'primary';
    identifierLabel = 'NIP';
    identifierValue =
      apiUser.teacherProfile?.nip ||
      apiUser.teacherProfile?.employeeNumber ||
      apiUser.IDNumber ||
      '';
    roleTitle = apiUser.teacherProfile?.specialization || 'Guru PJOK (Fase D)';
  } else if (role === MOCK_ROLES.STUDENT) {
    roleLabel = 'Siswa / Murid';
    roleBadgeColor = 'success';
    identifierLabel = 'NIS';
    identifierValue =
      apiUser.studentProfile?.studentNumber ||
      apiUser.studentProfile?.nis ||
      apiUser.IDNumber ||
      '';
    className = apiUser.studentProfile?.class?.name || 'Kelas 7A';
    roleTitle = `Siswa ${className}`;
  } else if (role === MOCK_ROLES.PRINCIPAL) {
    roleLabel = 'Kepala Sekolah';
    roleBadgeColor = 'orange';
    identifierLabel = 'NIP';
    identifierValue = apiUser.IDNumber || '198507152010011005';
    roleTitle = 'Kepala Sekolah SMPN 6 Denpasar';
  } else if (role === MOCK_ROLES.ADMIN) {
    roleLabel = 'Administrator Sistem';
    roleBadgeColor = 'secondary';
    identifierLabel = 'Admin ID';
    identifierValue = apiUser.IDNumber || 'ADM-SPENSIX-01';
    roleTitle = 'Administrator Lembaga';
  }

  const name = apiUser.fullName || apiUser.name || 'Pengguna Sivara';

  return {
    id: apiUser.id,
    name,
    fullName: name,
    email: apiUser.email,
    role,
    rawRole,
    roleLabel,
    roleBadgeColor,
    identifierLabel,
    identifierValue,
    roleTitle,
    className,
    schoolName: 'SMP Negeri 6 Denpasar',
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

  // Initialize and validate session from backend if token exists in storage
  useEffect(() => {
    async function initAuth() {
      const token = localStorage.getItem(AUTH_TOKEN_KEY);
      if (!token) {
        setCurrentUser(null);
        setIsAuthenticated(false);
        setIsLoading(false);
        return;
      }

      try {
        const meRes = await getMeApi();
        const normalized = normalizeUser(meRes);
        setCurrentUser(normalized);
        setIsAuthenticated(true);
        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(normalized));
      } catch (err) {
        console.warn('Session validation check error:', err?.message || err);
        const isUnauthorized = err.statusCode === 401 || err.response?.status === 401;
        if (isUnauthorized) {
          console.warn('[Auth] Token expired or invalid (401). Clearing session...');
          localStorage.removeItem(AUTH_TOKEN_KEY);
          localStorage.removeItem(AUTH_REFRESH_TOKEN_KEY);
          localStorage.removeItem(AUTH_USER_KEY);
          setCurrentUser(null);
          setIsAuthenticated(false);
        } else {
          // Network error, ECONNREFUSED, or backend restarting:
          // Keep session active from cached AUTH_USER_KEY instead of logging out
          const saved = localStorage.getItem(AUTH_USER_KEY);
          if (saved) {
            try {
              const cached = JSON.parse(saved);
              setCurrentUser(cached);
              setIsAuthenticated(true);
            } catch {
              // ignore json parse error
            }
          }
        }
      } finally {
        setIsLoading(false);
      }
    }

    initAuth();

    // Listen for global 401 unauthorized events
    const handleUnauthorized = () => {
      setIsAuthenticated(false);
      setCurrentUser(null);
      localStorage.removeItem(AUTH_TOKEN_KEY);
      localStorage.removeItem(AUTH_REFRESH_TOKEN_KEY);
      localStorage.removeItem(AUTH_USER_KEY);
    };

    window.addEventListener('sivara:auth:unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('sivara:auth:unauthorized', handleUnauthorized);
    };
  }, []);

  // Standard Login via Real API
  const login = useCallback(async (email, password, preferredRole) => {
    try {
      const loginRes = await loginApi(email, password);
      const token = loginRes.access_token || loginRes.token;
      if (!token) {
        throw new Error('Access token tidak ditemukan pada respons server.');
      }

      localStorage.setItem(AUTH_TOKEN_KEY, token);
      // Persist refresh token for session renewal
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


  // Fast 1-Click Role Login for Dev/Demo
  const loginWithRole = useCallback(
    async (role = MOCK_ROLES.TEACHER) => {
      const targetUser = MOCK_USERS[role] || MOCK_USERS[MOCK_ROLES.TEACHER];
      try {
        const loggedInUser = await login(
          targetUser.email,
          targetUser.defaultPassword,
          role
        );
        return loggedInUser;
      } catch (err) {
        console.warn(`Fast login for role ${role} failed against API:`, err.message);
        // Resilient fallback to mock representation
        setCurrentUser(targetUser);
        setIsAuthenticated(true);
        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(targetUser));
        return targetUser;
      }
    },
    [login]
  );

  // Switch Role
  const switchRole = useCallback(
    async (targetRole) => {
      return await loginWithRole(targetRole);
    },
    [loginWithRole]
  );

  // Logout
  const logout = useCallback(async () => {
    try {
      await logoutApi();
    } catch (err) {
      console.warn('Backend logout warning:', err.message);
    } finally {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      localStorage.removeItem(AUTH_REFRESH_TOKEN_KEY);
      localStorage.removeItem(AUTH_USER_KEY);
      setIsAuthenticated(false);
      setCurrentUser(null);
    }
  }, []);


  const value = useMemo(
    () => ({
      user: currentUser,
      role: currentUser?.role || MOCK_ROLES.TEACHER,
      isAuthenticated,
      isLoading,
      loginWithRole,
      login,
      logout,
      switchRole,
      allMockUsers: MOCK_USERS,
      roles: MOCK_ROLES
    }),
    [currentUser, isAuthenticated, isLoading, loginWithRole, login, logout, switchRole]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

AuthProvider.propTypes = {
  children: PropTypes.node
};

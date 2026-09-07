import PropTypes from 'prop-types';
import { createContext, useState, useEffect, useMemo, useCallback } from 'react';
import { MOCK_ROLES, MOCK_USERS } from './mockUsers';

// ==============================|| SIVARA LMS — AUTH CONTEXT ||============================== //

export const AuthContext = createContext(null);

const AUTH_STORAGE_KEY = 'sivara_active_user_session';

export function AuthProvider({ children }) {
  // Initialize from localStorage or default to Teacher
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem(AUTH_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // Fallback
    }
    return MOCK_USERS[MOCK_ROLES.TEACHER];
  });

  const [isAuthenticated, setIsAuthenticated] = useState(true);

  // Sync to localStorage
  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(currentUser));
      }
    } catch {
      // Ignore
    }
  }, [currentUser]);

  // Fast Login / Role Switcher
  const loginWithRole = useCallback((role = MOCK_ROLES.TEACHER) => {
    const selectedUser = MOCK_USERS[role] || MOCK_USERS[MOCK_ROLES.TEACHER];
    setCurrentUser(selectedUser);
    setIsAuthenticated(true);
    return selectedUser;
  }, []);

  const login = useCallback((email, password, preferredRole) => {
    let matchedUser = null;

    if (preferredRole && MOCK_USERS[preferredRole]) {
      matchedUser = MOCK_USERS[preferredRole];
    } else {
      matchedUser =
        Object.values(MOCK_USERS).find(
          (u) => u.email.toLowerCase() === (email || '').toLowerCase()
        ) || MOCK_USERS[MOCK_ROLES.TEACHER];
    }

    setCurrentUser(matchedUser);
    setIsAuthenticated(true);
    return matchedUser;
  }, []);

  const logout = useCallback(() => {
    setIsAuthenticated(false);
    // Keep user state for fast dev relogin, or reset to teacher
  }, []);

  const switchRole = useCallback((targetRole) => {
    if (MOCK_USERS[targetRole]) {
      setCurrentUser(MOCK_USERS[targetRole]);
    }
  }, []);

  const value = useMemo(
    () => ({
      user: currentUser,
      role: currentUser?.role || MOCK_ROLES.TEACHER,
      isAuthenticated,
      loginWithRole,
      login,
      logout,
      switchRole,
      allMockUsers: MOCK_USERS,
      roles: MOCK_ROLES
    }),
    [currentUser, isAuthenticated, loginWithRole, login, logout, switchRole]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

AuthProvider.propTypes = {
  children: PropTypes.node
};

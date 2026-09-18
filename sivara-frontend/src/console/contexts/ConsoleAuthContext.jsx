import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import consoleApiClient, {
  CONSOLE_TOKEN_KEY,
  CONSOLE_REFRESH_TOKEN_KEY,
  CONSOLE_USER_KEY,
  CONSOLE_AUTH_EVENTS,
} from '../api/consoleApiClient';

const ConsoleAuthContext = createContext(null);

export const ConsoleAuthProvider = ({ children }) => {
  const [superAdmin, setSuperAdmin] = useState(() => {
    try {
      const stored = localStorage.getItem(CONSOLE_USER_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem(CONSOLE_TOKEN_KEY) || null);
  const [isLoading, setIsLoading] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem(CONSOLE_TOKEN_KEY);
    localStorage.removeItem(CONSOLE_REFRESH_TOKEN_KEY);
    localStorage.removeItem(CONSOLE_USER_KEY);
    setToken(null);
    setSuperAdmin(null);
  }, []);

  // Listen for global unauthorized events
  useEffect(() => {
    const handleUnauthorized = () => {
      logout();
    };

    window.addEventListener(CONSOLE_AUTH_EVENTS.UNAUTHORIZED, handleUnauthorized);
    return () => {
      window.removeEventListener(CONSOLE_AUTH_EVENTS.UNAUTHORIZED, handleUnauthorized);
    };
  }, [logout]);

  // Initial session check
  useEffect(() => {
    const initSession = async () => {
      const currentToken = localStorage.getItem(CONSOLE_TOKEN_KEY);
      if (!currentToken) {
        setIsLoading(false);
        return;
      }

      try {
        const response = await consoleApiClient.get('/auth/me');
        if (response?.success && response?.data) {
          const userObj = {
            id: response.data.id,
            email: response.data.email,
            role: response.data.role || 'SUPER_ADMIN',
            fullName: response.data.fullName || 'Super Admin',
          };
          setSuperAdmin(userObj);
          localStorage.setItem(CONSOLE_USER_KEY, JSON.stringify(userObj));
        }
      } catch (err) {
        // Token might be expired, interceptor will attempt refresh
      } finally {
        setIsLoading(false);
      }
    };

    initSession();
  }, []);

  const login = async (email, password) => {
    const response = await consoleApiClient.post('/auth/login', {
      email,
      password,
    });

    if (response?.access_token) {
      const accessToken = response.access_token;
      const refreshToken = response.refresh_token;
      const user = response.user;

      localStorage.setItem(CONSOLE_TOKEN_KEY, accessToken);
      if (refreshToken) {
        localStorage.setItem(CONSOLE_REFRESH_TOKEN_KEY, refreshToken);
      }
      if (user) {
        localStorage.setItem(CONSOLE_USER_KEY, JSON.stringify(user));
        setSuperAdmin(user);
      }

      setToken(accessToken);
      return response;
    }

    throw new Error(response?.message || 'Login failed');
  };

  const value = {
    superAdmin,
    token,
    isAuthenticated: !!token,
    isLoading,
    login,
    logout,
  };

  return (
    <ConsoleAuthContext.Provider value={value}>
      {children}
    </ConsoleAuthContext.Provider>
  );
};

export const useConsoleAuth = () => {
  const context = useContext(ConsoleAuthContext);
  if (!context) {
    throw new Error('useConsoleAuth must be used within a ConsoleAuthProvider');
  }
  return context;
};


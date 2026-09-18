import axios from 'axios';

export const CONSOLE_TOKEN_KEY = 'sivara_console_token';
export const CONSOLE_REFRESH_TOKEN_KEY = 'sivara_console_refresh_token';
export const CONSOLE_USER_KEY = 'sivara_console_user';

export const CONSOLE_AUTH_EVENTS = {
  UNAUTHORIZED: 'sivara:console:unauthorized',
};

const consoleApiClient = axios.create({
  baseURL: '/api/console',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// Request interceptor: attach Super Admin Bearer token
consoleApiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(CONSOLE_TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor: unwraps response or handles 401
consoleApiClient.interceptors.response.use(
  (response) => {
    return response.data;
  },
  async (error) => {
    const originalRequest = error.config;

    // Avoid infinite loop on auth endpoints
    if (originalRequest.url?.includes('/auth/login') || originalRequest.url?.includes('/auth/refresh')) {
      return Promise.reject(error.response?.data || error);
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem(CONSOLE_REFRESH_TOKEN_KEY);

      if (refreshToken) {
        try {
          const res = await axios.post('/api/console/auth/refresh', {
            refresh_token: refreshToken,
          });

          const newToken = res.data?.access_token;
          if (newToken) {
            localStorage.setItem(CONSOLE_TOKEN_KEY, newToken);
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return consoleApiClient(originalRequest);
          }
        } catch (refreshErr) {
          // Token refresh failed, purge credentials and notify
          localStorage.removeItem(CONSOLE_TOKEN_KEY);
          localStorage.removeItem(CONSOLE_REFRESH_TOKEN_KEY);
          localStorage.removeItem(CONSOLE_USER_KEY);
          window.dispatchEvent(new CustomEvent(CONSOLE_AUTH_EVENTS.UNAUTHORIZED));
        }
      } else {
        localStorage.removeItem(CONSOLE_TOKEN_KEY);
        localStorage.removeItem(CONSOLE_USER_KEY);
        window.dispatchEvent(new CustomEvent(CONSOLE_AUTH_EVENTS.UNAUTHORIZED));
      }
    }

    return Promise.reject(error.response?.data || error);
  },
);

export default consoleApiClient;


/**
 * SIVARA LMS — Central HTTP Client (Axios Transport Layer)
 *
 * Multi-tenant Architecture:
 * ---------------------------
 * In DEVELOPMENT:
 *   - Frontend: http://spensixkita.localhost:3000
 *   - All /api/* requests are intercepted by the Vite dev server proxy (vite.config.mjs)
 *   - Proxy forwards to localhost:3001 AND injects 'x-tenant-context' header from subdomain
 *   - No CORS preflight ever hits the browser because the proxy is same-origin
 *
 * In PRODUCTION:
 *   - A real reverse proxy (Nginx / Caddy) does the same job:
 *       spensixkita.sivara.id → proxy_pass to backend + add_header x-tenant-context spensixkita
 *
 * WHAT THIS FILE MUST NOT DO:
 *   - Must NOT use an absolute cross-origin URL (e.g., http://localhost:3001/api)
 *     when the proxy handles all routing. Using '/api' (relative) is correct and portable.
 *   - Must NOT inject x-tenant-id or x-tenant-context headers here.
 *     This is the proxy's responsibility. The proxy reads the Host subdomain
 *     and injects the correct tenant header server-side.
 *
 * Best Practice Features:
 * 1. Same-origin base URL (/api) → Zero CORS issues
 * 2. Dynamic JWT Bearer Authorization header
 * 3. Automatic Standard Envelope Unwrapping ({ success: true, data: T })
 * 4. Uniform Error Normalization (ApiError class)
 * 5. Silent Token Refresh with concurrent request queuing
 * 6. Definitive 401 → redirect to /login with session expired state
 */

import axios from 'axios';

// ==============================|| STORAGE KEYS ||============================== //

export const AUTH_TOKEN_KEY = 'sivara_access_token';
export const AUTH_REFRESH_TOKEN_KEY = 'sivara_refresh_token';
export const AUTH_USER_KEY = 'sivara_active_user_session';
export const ACADEMIC_YEAR_STORAGE_KEY = 'sivara_active_academic_year_id';

// ==============================|| AUTH EVENTS ||============================== //

/**
 * Custom events dispatched by httpClient to communicate auth state changes.
 * These events are consumed by AuthContext to update React state.
 *
 * - sivara:auth:unauthorized → Session is definitively expired (no refresh possible)
 * - sivara:auth:session-expired → Informational: redirect to login with message
 */
export const AUTH_EVENTS = {
  UNAUTHORIZED: 'sivara:auth:unauthorized',
  SESSION_EXPIRED: 'sivara:auth:session-expired',
};

// ==============================|| CONFIGURATION ||============================== //

/**
 * Base URL strategy:
 * - Use '/api' (relative, same-origin) so all requests go through the Vite reverse proxy
 *   in development, and through Nginx/Caddy in production.
 * - An absolute URL like 'http://localhost:3001/api' would bypass the proxy and
 *   cause CORS errors when frontend runs on spensixkita.localhost:3000.
 */
const BASE_URL = '/api';

// ==============================|| ERROR CLASS ||============================== //

export class ApiError extends Error {
  constructor(message, statusCode, originalError = null, errors = null) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.status = statusCode;
    this.originalError = originalError;
    this.errors = errors;
    this.response = originalError?.response;
  }
}

// ==============================|| AXIOS INSTANCE ||============================== //

const httpClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json'
  }
});

// ==============================|| REQUEST INTERCEPTOR ||============================== //

httpClient.interceptors.request.use(
  (config) => {
    // Inject Authorization Bearer Token from localStorage.
    // NOTE: Tenant identification is handled exclusively by the reverse proxy
    //       (Vite proxy in dev, Nginx in prod) via x-tenant-context header injected
    //       from the subdomain. We intentionally do NOT inject any tenant header here.
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Inject Academic Year Context header if present in localStorage
    const activeYearId = localStorage.getItem(ACADEMIC_YEAR_STORAGE_KEY);
    if (activeYearId && !config.headers['X-Academic-Year-Id']) {
      config.headers['X-Academic-Year-Id'] = activeYearId;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ==============================|| SILENT REFRESH QUEUE ||============================== //

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

/**
 * Clears all auth data from localStorage and dispatches session events.
 * This is the single source of truth for "logging out from http layer".
 */
function clearSessionAndNotify() {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(AUTH_REFRESH_TOKEN_KEY);
  localStorage.removeItem(AUTH_USER_KEY);
  localStorage.removeItem(ACADEMIC_YEAR_STORAGE_KEY);
  window.dispatchEvent(new CustomEvent(AUTH_EVENTS.UNAUTHORIZED));
}

// ==============================|| RESPONSE INTERCEPTOR ||============================== //

httpClient.interceptors.response.use(
  (response) => {
    // Standard Envelope Unwrapping
    // Backend standard: { success: true, message: "...", data: { ... }, timestamp, statusCode }
    if (response.data && typeof response.data === 'object' && 'data' in response.data) {
      return response.data.data;
    }
    // Fallback for responses without nested data (e.g., login returns tokens at root level)
    return response.data;
  },
  async (error) => {
    const originalRequest = error.config;
    const statusCode = error.response?.status || 0;
    const responseData = error.response?.data;

    // Identify auth endpoints that should NOT trigger refresh logic
    const isAuthEndpoint =
      originalRequest?.url?.includes('/auth/login') ||
      originalRequest?.url?.includes('/auth/refresh');

    // ─── Handle 401 Unauthorized — Attempt Silent Token Refresh ───
    if (statusCode === 401 && !isAuthEndpoint && originalRequest && !originalRequest._retry) {
      const refreshToken = localStorage.getItem(AUTH_REFRESH_TOKEN_KEY);

      if (refreshToken) {
        // If a refresh is already in progress, queue this request to retry later
        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          })
            .then((newToken) => {
              originalRequest.headers.Authorization = `Bearer ${newToken}`;
              return httpClient(originalRequest);
            })
            .catch((err) => Promise.reject(err));
        }

        originalRequest._retry = true;
        isRefreshing = true;

        try {
          // Use raw axios instance to bypass interceptor recursion
          const refreshRes = await axios.post(`${BASE_URL}/auth/refresh`, {
            refresh_token: refreshToken
          });

          // Unpack new token from refresh response
          const newAccessToken =
            refreshRes.data?.data?.access_token ||
            refreshRes.data?.access_token;

          if (newAccessToken) {
            localStorage.setItem(AUTH_TOKEN_KEY, newAccessToken);

            // Also store new refresh token if backend rotates it
            const newRefreshToken =
              refreshRes.data?.data?.refresh_token ||
              refreshRes.data?.refresh_token;
            if (newRefreshToken) {
              localStorage.setItem(AUTH_REFRESH_TOKEN_KEY, newRefreshToken);
            }

            originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
            processQueue(null, newAccessToken);
            return httpClient(originalRequest);
          }

          // Token refresh returned but no access_token — treat as failed
          throw new Error('Refresh response missing access_token');
        } catch (refreshErr) {
          console.warn('[Auth] Refresh token expired or rejected. Logging out...', refreshErr?.message);
          processQueue(refreshErr, null);
          clearSessionAndNotify();

          // Return a clear error instead of cascading the refresh error
          return Promise.reject(
            new ApiError(
              'Sesi Anda telah berakhir. Silakan login kembali.',
              401,
              refreshErr
            )
          );
        } finally {
          isRefreshing = false;
        }
      } else {
        // No refresh token available, session is completely expired
        clearSessionAndNotify();

        return Promise.reject(
          new ApiError(
            'Sesi Anda telah berakhir. Silakan login kembali.',
            401,
            error
          )
        );
      }
    }

    // ─── Extract human-readable error message from backend envelope ───
    let message = 'Terjadi kesalahan pada sistem.';
    const errorsList = responseData?.errors || (Array.isArray(responseData?.message) ? responseData.message : null);

    if (responseData) {
      if (typeof responseData.message === 'string') {
        message = responseData.message;
      } else if (Array.isArray(responseData.message)) {
        message = responseData.message.join(', ');
      } else if (responseData.error) {
        message = responseData.error;
      }
    } else if (error.code === 'ECONNABORTED') {
      message = 'Koneksi ke server timeout. Coba lagi nanti.';
    } else if (!error.response) {
      message = 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.';
    } else if (error.message) {
      message = error.message;
    }

    // Translate raw technical messages to user-friendly Indonesian
    const combined = Array.isArray(errorsList) && errorsList.length > 0
      ? errorsList.join('; ')
      : typeof message === 'string'
        ? message
        : '';
    const lower = combined.toLowerCase();

    let friendlyMessage = message;
    if (lower.includes('should not exist')) {
      friendlyMessage = 'Format data tidak sesuai (terdapat parameter yang tidak dikenali).';
    } else if (lower.includes('cannot delete your own account')) {
      friendlyMessage = 'Anda tidak dapat menghapus akun Anda sendiri.';
    } else if (lower.includes('already exists') || lower.includes('duplicate key') || lower.includes('duplicate entry')) {
      if (lower.includes('email')) {
        friendlyMessage = 'Alamat email tersebut sudah terdaftar di sistem.';
      } else if (lower.includes('idnumber') || lower.includes('nip') || lower.includes('nis')) {
        friendlyMessage = 'Nomor identitas (NIP/NIS) sudah terdaftar di sistem.';
      } else {
        friendlyMessage = 'Data dengan identitas tersebut sudah terdaftar di sistem.';
      }
    } else if (lower.includes('must have at least 2 characters') || lower.includes('name cannot be empty')) {
      friendlyMessage = 'Nama lengkap wajib diisi minimal 2 karakter.';
    } else if (lower.includes('please provide valid email') || lower.includes('must be an email')) {
      friendlyMessage = 'Format alamat email tidak valid.';
    } else if (lower.includes('password must contain') || lower.includes('password cannot be empty')) {
      friendlyMessage = 'Kata sandi harus minimal 8 karakter dengan kombinasi huruf besar, huruf kecil, angka, dan karakter khusus.';
    } else if (lower.includes('forbidden') || statusCode === 403) {
      friendlyMessage = 'Anda tidak memiliki hak akses untuk melakukan tindakan ini.';
    } else if (statusCode === 404) {
      friendlyMessage = 'Data tidak ditemukan di server.';
    } else if (statusCode >= 500) {
      friendlyMessage = 'Terjadi kendala pada server. Silakan coba beberapa saat lagi.';
    }

    return Promise.reject(
      new ApiError(friendlyMessage, statusCode, error, errorsList)
    );
  }
);

export default httpClient;

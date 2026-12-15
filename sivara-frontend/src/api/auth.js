/**
 * SIVARA LMS — Authentication API Service
 * 
 * Endpoints:
 * - POST /auth/login
 * - GET  /auth/me
 * - POST /auth/refresh
 * - POST /auth/logout
 */

import httpClient from './httpClient';

/**
 * Perform login using email & password.
 * 
 * The backend LoginDto expects exactly: { email: string, password: string }
 * For NIP/NIS login, the identifier is passed as-is in the email field —
 * the backend's findByEmail handles the lookup.
 * 
 * @param {string} identifier - Email, NIP, or NIS
 * @param {string} password - User password
 * @returns {Promise<{ access_token: string, refresh_token: string, user: object, expires_in: number }>}
 */
export async function loginApi(identifier, password) {
  const response = await httpClient.post('/auth/login', {
    email: identifier,
    password: password
  });
  return response;
}

/**
 * Fetch authenticated user profile with attached teacher/student profile
 * @returns {Promise<object>} User entity with profiles
 */
export async function getMeApi() {
  const response = await httpClient.get('/auth/me');
  return response;
}

/**
 * Refresh access token
 * @param {string} refreshToken
 * @returns {Promise<{ access_token: string }>}
 */
export async function refreshTokenApi(refreshToken) {
  const response = await httpClient.post('/auth/refresh', {
    refresh_token: refreshToken
  });
  return response;
}

/**
 * Logout authenticated user.
 * Token cleanup is handled by AuthContext — this just calls the server endpoint.
 * @returns {Promise<{ email: string }>}
 */
export async function logoutApi() {
  const response = await httpClient.post('/auth/logout');
  return response;
}

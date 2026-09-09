/**
 * SIVARA LMS — Authentication API Service
 * 
 * Endpoints:
 * - POST /auth/login
 * - GET  /auth/me
 * - POST /auth/refresh
 * - POST /auth/logout
 */

import httpClient, { AUTH_TOKEN_KEY } from './httpClient';

/**
 * Perform login using email/IDNumber & password
 * @param {string} identifier - Email or IDNumber
 * @param {string} password - User password
 * @returns {Promise<{ access_token: string, refresh_token: string, user: object, expires_in: number }>}
 */
export async function loginApi(identifier, password) {
  const payload = {
    password: password
  };

  if (identifier.includes('@')) {
    payload.email = identifier;
  } else {
    payload.IDNumber = identifier;
  }

  const response = await httpClient.post('/auth/login', payload);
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
 * Logout authenticated user
 * @returns {Promise<{ email: string }>}
 */
export async function logoutApi() {
  try {
    const response = await httpClient.post('/auth/logout');
    return response;
  } finally {
    localStorage.removeItem(AUTH_TOKEN_KEY);
  }
}

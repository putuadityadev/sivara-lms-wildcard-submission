/**
 * SIVARA LMS — Admin School Settings API Services
 * Handles school profile configuration and media uploads (logo and background).
 */

import httpClient from './httpClient';

/**
 * Fetch public school settings (no authentication required)
 * Used by login page and global header/sidebar branding
 * @returns {Promise<object>}
 */
export async function getPublicSchoolSettingsApi() {
  return await httpClient.get('/school/public');
}

/**
 * Fetch school settings and identity profile
 * @returns {Promise<object>}
 */
export async function getSchoolSettingsApi() {
  return await httpClient.get('/school/settings');
}

/**
 * Update school settings and identity profile
 * @param {object} data
 * @returns {Promise<object>}
 */
export async function updateSchoolSettingsApi(data) {
  return await httpClient.patch('/school/settings', data);
}

/**
 * Upload school logo or background image
 * @param {File} file
 * @param {'logo' | 'background'} type
 * @returns {Promise<{ url: string, type: string }>}
 */
export async function uploadSchoolMediaApi(file, type = 'logo') {
  const formData = new FormData();
  formData.append('file', file);

  return await httpClient.post(`/school/settings/media?type=${type}`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
}

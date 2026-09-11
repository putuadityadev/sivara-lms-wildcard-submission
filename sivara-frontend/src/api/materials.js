/**
 * SIVARA LMS — Materials API Service
 * 
 * Endpoints:
 * - GET    /materials/course/:courseId  (Get materials for course + global subject materials)
 * - GET    /materials                   (Get all materials with optional query filters)
 * - GET    /materials/:id               (Get single material with details)
 * - POST   /materials                   (Create new material)
 * - PATCH  /materials/:id               (Update material)
 * - DELETE /materials/:id               (Delete material)
 * - POST   /courses/sessions/:id/materials (Link material to a course session)
 * - DELETE /courses/sessions/:id/materials/:materialId (Unlink material from session)
 */

import httpClient from './httpClient';

/**
 * Get all materials for a course (scoped + subject global)
 * @param {string} courseId - Course UUID
 * @returns {Promise<Array>} Materials array with details
 */
export async function getMaterialsByCourseApi(courseId) {
  const response = await httpClient.get(`/materials/course/${courseId}`);
  return response;
}

/**
 * Get all materials with optional filters
 * @param {object} params - { subject_id, course_id, created_by }
 * @returns {Promise<Array>}
 */
export async function getAllMaterialsApi(params = {}) {
  const response = await httpClient.get('/materials', { params });
  return response;
}

/**
 * Get material by ID
 * @param {string} id - Material UUID
 * @returns {Promise<object>}
 */
export async function getMaterialByIdApi(id) {
  const response = await httpClient.get(`/materials/${id}`);
  return response;
}

/**
 * Create new learning material
 * @param {{
 *   title: string,
 *   description?: string,
 *   subject_id: string,
 *   course_id?: string,
 *   status?: string
 * }} payload
 * @returns {Promise<object>}
 */
export async function createMaterialApi(payload) {
  const response = await httpClient.post('/materials', payload);
  return response;
}

/**
 * Update material by ID
 * @param {string} id - Material UUID
 * @param {object} payload
 * @returns {Promise<object>}
 */
export async function updateMaterialApi(id, payload) {
  const response = await httpClient.patch(`/materials/${id}`, payload);
  return response;
}

/**
 * Delete material by ID
 * @param {string} id - Material UUID
 * @returns {Promise<void>}
 */
export async function deleteMaterialApi(id) {
  const response = await httpClient.delete(`/materials/${id}`);
  return response;
}

/**
 * Link material to a specific course session
 * @param {string} sessionId - Course session UUID
 * @param {string} materialId - Material UUID
 * @param {string} [courseId] - Course UUID
 * @returns {Promise<object>}
 */
export async function linkMaterialToSessionApi(sessionId, materialId, courseId = '') {
  const targetCourseId = courseId || 'course';
  const response = await httpClient.post(`/courses/${targetCourseId}/sessions/${sessionId}/materials`, {
    materialId
  });
  return response;
}

/**
 * Unlink material from a specific course session
 * @param {string} sessionId - Course session UUID
 * @param {string} materialId - Material UUID
 * @param {string} [courseId] - Course UUID
 * @returns {Promise<object>}
 */
export async function unlinkMaterialFromSessionApi(sessionId, materialId, courseId = '') {
  const targetCourseId = courseId || 'course';
  const response = await httpClient.delete(`/courses/${targetCourseId}/sessions/${sessionId}/materials/${materialId}`);
  return response;
}

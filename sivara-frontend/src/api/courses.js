/**
 * SIVARA LMS — Course & Session API Services
 * 
 * Endpoints:
 * - GET /courses
 * - GET /courses/my-courses
 * - GET /courses/:id
 * - GET /courses/:courseId/sessions
 * - GET /courses/:courseId/sessions/:id
 */

import httpClient from './httpClient';

/**
 * Get all courses for current authenticated user (teacher, student, principal)
 * @returns {Promise<Array<object>>}
 */
export async function getMyCoursesApi() {
  return await httpClient.get('/courses/my-courses');
}

/**
 * Get all courses (with optional relations)
 * @param {boolean} includeRelations
 * @returns {Promise<Array<object>>}
 */
export async function getAllCoursesApi(includeRelations = true) {
  return await httpClient.get(`/courses?include_relations=${includeRelations}`);
}

/**
 * Get course details by ID
 * @param {string} courseId
 * @returns {Promise<object>}
 */
export async function getCourseByIdApi(courseId) {
  return await httpClient.get(`/courses/${courseId}`);
}

/**
 * Get course details with enrolled students
 * @param {string} courseId
 * @returns {Promise<object>}
 */
export async function getCourseWithStudentsApi(courseId) {
  return await httpClient.get(`/courses/${courseId}/with-students`);
}

/**
 * Get all sessions timeline for a course (e.g. 14 semester sessions)
 * @param {string} courseId
 * @returns {Promise<Array<object>>}
 */
export async function getCourseSessionsApi(courseId) {
  return await httpClient.get(`/courses/${courseId}/sessions`);
}

/**
 * Get single session detail by ID
 * @param {string} courseId
 * @param {string} sessionId
 * @returns {Promise<object>}
 */
export async function getSessionDetailApi(courseId, sessionId) {
  return await httpClient.get(`/courses/${courseId}/sessions/${sessionId}`);
}

/**
 * Auto-generate 14 semester sessions matching course weekly routine schedules
 * @param {string} courseId
 * @param {object} [data] { startDate, totalSessions, skipHolidays }
 * @returns {Promise<Array<object>>}
 */
export async function generateCourseSessionsApi(courseId, data = {}) {
  const res = await httpClient.post(`/courses/${courseId}/sessions/generate`, data);
  return res?.data || res;
}

/**
 * Create a single custom course session manually
 * @param {string} courseId
 * @param {object} sessionData
 * @returns {Promise<object>}
 */
export async function createCourseSessionApi(courseId, sessionData) {
  const res = await httpClient.post(`/courses/${courseId}/sessions`, sessionData);
  return res?.data || res;
}

/**
 * Update session details (topic, TP, date, time, room, notes)
 * @param {string} courseId
 * @param {string} sessionId
 * @param {object} updateData
 * @returns {Promise<object>}
 */
export async function updateCourseSessionApi(courseId, sessionId, updateData) {
  const res = await httpClient.patch(`/courses/${courseId}/sessions/${sessionId}`, updateData);
  return res?.data || res;
}

/**
 * Complete a session with teacher journal notes
 * @param {string} courseId
 * @param {string} sessionId
 * @param {string} [journalNotes]
 * @returns {Promise<object>}
 */
export async function completeCourseSessionApi(courseId, sessionId, journalNotes = '') {
  const res = await httpClient.patch(`/courses/${courseId}/sessions/${sessionId}/complete`, { journalNotes });
  return res?.data || res;
}

/**
 * Delete a course session
 * @param {string} courseId
 * @param {string} sessionId
 * @returns {Promise<object>}
 */
export async function deleteCourseSessionApi(courseId, sessionId) {
  const res = await httpClient.delete(`/courses/${courseId}/sessions/${sessionId}`);
  return res?.data || res;
}

/**
 * Link learning material to a specific course session
 * @param {string} courseId
 * @param {string} sessionId
 * @param {string} materialId
 * @returns {Promise<object>}
 */
export async function linkMaterialToCourseSessionApi(courseId, sessionId, materialId) {
  const res = await httpClient.post(`/courses/${courseId}/sessions/${sessionId}/materials`, { materialId });
  return res?.data || res;
}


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

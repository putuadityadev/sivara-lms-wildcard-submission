/**
 * SIVARA LMS — Academic Supervision API Service
 * 
 * Endpoints:
 * - GET  /supervision                   (Get all supervisions with filters & pagination)
 * - GET  /supervision/:id               (Get supervision by ID with full relations & template)
 * - POST /supervision                   (Create new supervision - Principal)
 * - PUT  /supervision/:id               (Update supervision)
 * - POST /supervision/:id/responses     (Save indicator checklist responses)
 * - POST /supervision/:id/submit        (Finalize & submit supervision evaluation)
 */

import httpClient from './httpClient';

/**
 * Get all supervisions
 * @param {object} [params] - { teacherId, principalId, status, page, limit, search }
 * @returns {Promise<{ data: Array, total: number, page: number, limit: number }>}
 */
export async function getSupervisionsApi(params = {}) {
  const response = await httpClient.get('/supervision', { params });
  return response;
}

/**
 * Get single supervision by ID
 * @param {string} id - Supervision UUID
 * @returns {Promise<object>}
 */
export async function getSupervisionByIdApi(id) {
  const response = await httpClient.get(`/supervision/${id}`);
  return response;
}

/**
 * Create a new supervision record (Principal only)
 * @param {object} payload
 * @returns {Promise<object>}
 */
export async function createSupervisionApi(payload) {
  const response = await httpClient.post('/supervision', payload);
  return response;
}

/**
 * Update supervision record
 * @param {string} id - Supervision UUID
 * @param {object} payload
 * @returns {Promise<object>}
 */
export async function updateSupervisionApi(id, payload) {
  const response = await httpClient.put(`/supervision/${id}`, payload);
  return response;
}

/**
 * Save evaluation responses
 * @param {string} id - Supervision UUID
 * @param {{ responses: Array<{ indicatorId: string, responseValue: any, responseScore: number }> }} payload
 * @returns {Promise<object>}
 */
export async function saveSupervisionResponsesApi(id, payload) {
  const response = await httpClient.post(`/supervision/${id}/responses`, payload);
  return response;
}

/**
 * Submit and finalize supervision
 * @param {string} id - Supervision UUID
 * @param {object} payload - { feedback, actionPlan, followUpRequired }
 * @returns {Promise<object>}
 */
export async function submitSupervisionApi(id, payload) {
  const response = await httpClient.post(`/supervision/${id}/submit`, payload);
  return response;
}

/**
 * Delete supervision record
 * @param {string} id - Supervision UUID
 * @returns {Promise<object>}
 */
export async function deleteSupervisionApi(id) {
  const response = await httpClient.delete(`/supervision/${id}`);
  return response;
}

/**
 * Update lesson plan status (Principal review)
 * @param {string} id - Lesson plan UUID
 * @param {{ status: 'PENDING' | 'VERIFIED' | 'REJECTED', feedback?: string }} payload
 * @returns {Promise<object>}
 */
export async function updateLessonPlanStatusApi(id, payload) {
  const response = await httpClient.patch(`/supervision/lesson-plans/${id}/status`, payload);
  return response;
}

/**
 * Get all lesson plans with optional filters
 * @param {object} [params] - { teacherId, subjectId, academicYearId, page, limit }
 * @returns {Promise<object>}
 */
export async function getLessonPlansApi(params = {}) {
  const response = await httpClient.get('/supervision/lesson-plans', { params });
  return response;
}

/**
 * Get all teaching evidence (photos / videos) for a supervision
 * @param {string} supervisionId - Supervision UUID
 * @returns {Promise<Array<object>>}
 */
export async function getTeachingEvidenceApi(supervisionId) {
  const response = await httpClient.get(`/supervisions/${supervisionId}/evidence`);
  return response;
}

/**
 * Upload photo evidence for a supervision (stored in bucket R2/R3)
 * @param {string} supervisionId - Supervision UUID
 * @param {FormData} formData - FormData containing file and description
 * @returns {Promise<object>}
 */
export async function uploadTeachingEvidencePhotoApi(supervisionId, formData) {
  const response = await httpClient.post(`/supervisions/${supervisionId}/evidence/upload`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response;
}


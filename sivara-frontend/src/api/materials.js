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
 * Toggle material completion status
 * @param {string} id - Material UUID
 * @returns {Promise<object>}
 */
export async function toggleMaterialCompletionApi(id) {
  const response = await httpClient.patch(`/materials/${id}/toggle-completion`);
  return response;
}

/**
 * Get current student's material learning progress from database (ISS-011)
 * @returns {Promise<Record<string, string>>}
 */
export async function getStudentMaterialProgressApi() {
  const response = await httpClient.get('/materials/progress/my');
  return response;
}

/**
 * Persist student's material learning progress to database (ISS-011)
 * @param {string} id - Material UUID
 * @param {'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED'} status
 * @returns {Promise<object>}
 */
export async function updateMaterialProgressApi(id, status) {
  const response = await httpClient.post(`/materials/${id}/progress`, { status });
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

/**
 * Upload PDF file for a material detail
 * @param {FormData} formData - Contains file, material_id, title, description
 * @returns {Promise<object>}
 */
export async function uploadMaterialPdfApi(formData) {
  const response = await httpClient.post('/material-details/upload-pdf', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response;
}

/**
 * Create material detail (YouTube or external link)
 * @param {object} payload - { material_id, content_type, title, description, youtube_url, external_url }
 * @returns {Promise<object>}
 */
export async function createMaterialDetailApi(payload) {
  const response = await httpClient.post('/material-details', payload);
  return response;
}

/**
 * Trigger genuine download for a material file (PDF / DOC / DOCX / etc.)
 * Uses authenticated Blob download to ensure JWT + Tenant context are preserved.
 * @param {object} mat - Material object
 */
export async function downloadMaterialFile(mat) {
  if (!mat) return;

  // 1. YouTube video - open in new tab
  if (mat.type === 'YOUTUBE' || mat.youtubeUrl) {
    const ytUrl = mat.youtubeUrl || mat.fileUrl || mat.url;
    if (ytUrl && ytUrl !== '#') {
      window.open(ytUrl, '_blank', 'noopener,noreferrer');
      return;
    }
  }

  // 2. External link - open in new tab
  if (mat.type === 'EXTERNAL_LINK' || mat.type === 'LINK' || (mat.externalUrl && !mat.fileUrl)) {
    const extUrl = mat.externalUrl || mat.url;
    if (extUrl && extUrl !== '#') {
      window.open(extUrl, '_blank', 'noopener,noreferrer');
      return;
    }
  }

  // 3. Document / File download
  const detailId = mat.detailId || (mat.materialDetails && mat.materialDetails[0]?.id) || (mat.details && mat.details[0]?.id);
  const downloadEndpoint = detailId ? `/material-details/${detailId}/download` : (mat.fileUrl?.startsWith('/api') ? mat.fileUrl.replace('/api', '') : mat.fileUrl);

  if (downloadEndpoint && downloadEndpoint.startsWith('/')) {
    const response = await httpClient.get(downloadEndpoint, {
      responseType: 'blob'
    });
    const blob = new Blob([response]);
    const blobUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;

    const originalPath = mat.fileUrl || mat.url || '';
    const matchExt = originalPath.match(/\.[0-9a-z]+$/i);
    const ext = matchExt ? matchExt[0] : (mat.type?.toLowerCase() === 'pdf' ? '.pdf' : '');
    const rawTitle = (mat.title || 'berkas_materi').replace(/[/\\?%*:|"<>]/g, '_').trim();
    const filename = rawTitle.endsWith(ext) ? rawTitle : `${rawTitle}${ext}`;

    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(blobUrl);
    return;
  }

  // Fallback for public CDN / direct URL
  if (mat.fileUrl && mat.fileUrl.startsWith('http')) {
    window.open(mat.fileUrl, '_blank', 'noopener,noreferrer');
    return;
  }

  throw new Error('Berkas materi belum tersedia untuk diunduh.');
}


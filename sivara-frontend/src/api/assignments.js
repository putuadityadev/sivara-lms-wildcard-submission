/**
 * SIVARA LMS — Assignments & Submissions API Service
 * 
 * Endpoints:
 * - GET    /assignments/course/:courseId              (Get assignments for a course)
 * - GET    /assignments/my-assignments                (Get student's own assignments)
 * - GET    /assignments/:id                           (Get single assignment details)
 * - POST   /assignments                               (Create new assignment)
 * - PATCH  /assignments/:id                           (Update assignment)
 * - DELETE /assignments/:id                           (Delete assignment)
 * - GET    /assignment-submissions/assignment/:id     (Get submissions for an assignment)
 * - PATCH  /assignment-submissions/:id/grade          (Grade a student submission)
 * - POST   /assignment-submissions                    (Submit assignment by student)
 * - GET    /assignment-submissions/my-submissions     (Get student's submission history)
 */

import httpClient from './httpClient';

/**
 * Get all assignments for a specific course
 * @param {string} courseId - UUID of the course
 * @param {string} [sessionId] - Optional course session UUID
 * @returns {Promise<Array>}
 */
export async function getAssignmentsByCourseApi(courseId, sessionId) {
  const params = sessionId ? { sessionId } : {};
  const response = await httpClient.get(`/assignments/course/${courseId}`, { params });
  return response;
}

/**
 * Get assignments for the currently logged-in student
 * @returns {Promise<Array>}
 */
export async function getMyAssignmentsApi() {
  const response = await httpClient.get('/assignments/my-assignments');
  return response;
}

/**
 * Get single assignment details by ID
 * @param {string} id - Assignment UUID
 * @returns {Promise<object>}
 */
export async function getAssignmentByIdApi(id) {
  const response = await httpClient.get(`/assignments/${id}`);
  return response;
}

/**
 * Create a new assignment
 * @param {{
 *   title: string,
 *   description?: string,
 *   courseId: string,
 *   sessionId?: string,
 *   dueDate: string,
 *   maxScore?: number,
 *   instructions?: string,
 *   submissionType?: string
 * }} payload
 * @returns {Promise<object>}
 */
export async function createAssignmentApi(payload) {
  const response = await httpClient.post('/assignments', payload);
  return response;
}

/**
 * Update assignment by ID
 * @param {string} id - Assignment UUID
 * @param {object} payload
 * @returns {Promise<object>}
 */
export async function updateAssignmentApi(id, payload) {
  const response = await httpClient.patch(`/assignments/${id}`, payload);
  return response;
}

/**
 * Delete assignment by ID
 * @param {string} id - Assignment UUID
 * @returns {Promise<void>}
 */
export async function deleteAssignmentApi(id) {
  const response = await httpClient.delete(`/assignments/${id}`);
  return response;
}

/**
 * Get all student submissions for a specific assignment
 * @param {string} assignmentId - Assignment UUID
 * @returns {Promise<Array>} Submissions list with student profiles
 */
export async function getAssignmentSubmissionsApi(assignmentId) {
  const response = await httpClient.get(`/assignment-submissions/assignment/${assignmentId}`);
  return response;
}

/**
 * Grade a student's submission
 * @param {string} submissionId - Submission UUID
 * @param {{ score: number, feedback?: string, remarks?: string, status?: string }} gradeData
 * @returns {Promise<object>} Updated submission
 */
export async function gradeSubmissionApi(submissionId, gradeData) {
  const payload = {
    score: Number(gradeData.score),
    feedback: gradeData.feedback || '',
    remarks: gradeData.remarks || '',
    status: gradeData.status || 'graded'
  };
  const response = await httpClient.patch(`/assignment-submissions/${submissionId}/grade`, payload);
  return response;
}

/**
 * Student submits an assignment
 * @param {FormData|object} payload - Submission payload with assignmentId, file or notes
 * @returns {Promise<object>}
 */
export async function submitAssignmentApi(payload) {
  let headers = {};
  if (payload instanceof FormData) {
    headers = { 'Content-Type': 'multipart/form-data' };
  }
  const response = await httpClient.post('/assignment-submissions', payload, { headers });
  return response;
}

const SUBMISSION_MIME_BY_EXT = {
  pdf: 'application/pdf',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  txt: 'text/plain'
};

/**
 * Infer a MIME type from a file name (the backend stream does not set Content-Type).
 * @param {string} fileName
 * @returns {string}
 */
export function getSubmissionFileMime(fileName = '') {
  const ext = (fileName.split('?')[0].match(/\.([0-9a-z]+)$/i)?.[1] || '').toLowerCase();
  return SUBMISSION_MIME_BY_EXT[ext] || 'application/octet-stream';
}

/**
 * Fetch a submission's attached file as a typed Blob (authenticated: JWT + tenant headers).
 * @param {string} submissionId - Submission UUID
 * @param {string} fileName - Used to infer the MIME type for inline preview
 * @returns {Promise<Blob>}
 */
export async function getSubmissionFileBlobApi(submissionId, fileName) {
  const data = await httpClient.get(`/assignment-submissions/${submissionId}/view`, {
    responseType: 'blob'
  });
  return new Blob([data], { type: getSubmissionFileMime(fileName) });
}

/**
 * Download a submission's attached file to the user's device.
 * @param {string} submissionId - Submission UUID
 * @param {string} fileName - Download file name
 */
export async function downloadSubmissionFileApi(submissionId, fileName) {
  const blob = await getSubmissionFileBlobApi(submissionId, fileName);
  const blobUrl = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.setAttribute('download', fileName || 'jawaban_siswa');
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(blobUrl);
}

/**
 * Get current student's submissions history
 * @returns {Promise<Array>}
 */
export async function getMySubmissionsApi() {
  const response = await httpClient.get('/assignment-submissions/my-submissions');
  return response;
}

/**
 * Bulk grade student submissions for an assignment in 1 atomic request
 * @param {string} assignmentId - Assignment UUID
 * @param {Array<{ submissionId: string, score: number, feedback?: string, status?: string }>} grades
 * @returns {Promise<{ message: string, gradedCount: number }>}
 */
export async function bulkGradeSubmissionsApi(assignmentId, grades) {
  const payload = {
    grades: grades.map((g) => ({
      submissionId: g.submissionId,
      score: Number(g.score),
      feedback: g.feedback || '',
      status: g.status || 'graded'
    }))
  };
  const response = await httpClient.patch(
    `/assignment-submissions/assignment/${assignmentId}/bulk-grade`,
    payload
  );
  return response;
}


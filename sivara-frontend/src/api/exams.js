/**
 * SIVARA LMS — Exams & Quizzes API Service
 *
 * Endpoints:
 * - GET    /teacher/exams                       (Get all exams for teacher)
 * - GET    /teacher/exams/:id                   (Get exam detail)
 * - POST   /teacher/exams                       (Create exam)
 * - PATCH  /teacher/exams/:id                   (Update exam)
 * - POST   /teacher/exams/:id/publish           (Publish exam)
 * - GET    /teacher/exams/:id/results           (Get exam results)
 * - GET    /student-exams/with-status           (Get student exams with status & remaining time)
 * - POST   /student-exams/start-by-token        (Start exam using token)
 * - GET    /student-exams/:id/questions         (Get exam questions)
 * - PATCH  /student-exams/:id/draft-sync        (Sync student's draft answers)
 * - POST   /student-exams/:id/submit            (Submit student's exam answers)
 */

import httpClient from './httpClient';

/**
 * Get all exams created by teachers
 * @returns {Promise<Array>}
 */
export async function getTeacherExamsApi() {
  const response = await httpClient.get('/teacher/exams');
  return response;
}

/**
 * Get single teacher exam detail by ID
 * @param {string} id - Exam UUID
 * @returns {Promise<object>}
 */
export async function getTeacherExamByIdApi(id) {
  const response = await httpClient.get(`/teacher/exams/${id}`);
  return response;
}

/**
 * Create a new exam
 * @param {object} payload
 * @returns {Promise<object>}
 */
export async function createTeacherExamApi(payload) {
  const response = await httpClient.post('/teacher/exams', payload);
  return response;
}

/**
 * Update an existing exam
 * @param {string} id - Exam UUID
 * @param {object} payload
 * @returns {Promise<object>}
 */
export async function updateTeacherExamApi(id, payload) {
  const response = await httpClient.patch(`/teacher/exams/${id}`, payload);
  return response;
}

/**
 * Delete an exam
 * @param {string} id - Exam UUID
 * @returns {Promise<object>}
 */
export async function deleteTeacherExamApi(id) {
  const response = await httpClient.delete(`/teacher/exams/${id}`);
  return response;
}

/**
 * Publish an exam
 * @param {string} id - Exam UUID
 * @returns {Promise<object>}
 */
export async function publishExamApi(id) {
  const response = await httpClient.post(`/teacher/exams/${id}/publish`);
  return response;
}

/**
 * Get teacher exam questions
 * @param {string} id - Exam UUID
 * @returns {Promise<Array>}
 */
export async function getTeacherExamQuestionsApi(id) {
  const response = await httpClient.get(`/teacher/exams/${id}/questions`);
  return response;
}

/**
 * Add a question to an exam
 * @param {string} id - Exam UUID
 * @param {object} payload
 * @returns {Promise<object>}
 */
export async function addExamQuestionApi(id, payload) {
  const response = await httpClient.post(`/teacher/exams/${id}/questions`, payload);
  return response;
}

/**
 * Update an exam question
 * @param {string} examId
 * @param {string} questionId
 * @param {object} payload
 * @returns {Promise<object>}
 */
export async function updateExamQuestionApi(examId, questionId, payload) {
  const response = await httpClient.patch(`/teacher/exams/${examId}/questions/${questionId}`, payload);
  return response;
}

/**
 * Delete an exam question
 * @param {string} examId
 * @param {string} questionId
 * @returns {Promise<object>}
 */
export async function deleteExamQuestionApi(examId, questionId) {
  const response = await httpClient.delete(`/teacher/exams/${examId}/questions/${questionId}`);
  return response;
}

/**
 * Get student's published exams with remaining time and status
 * @returns {Promise<Array>}
 */
export async function getStudentExamsApi() {
  const response = await httpClient.get('/student-exams/with-status');
  return response;
}

/**
 * Start exam with entrance token (e.g. SPX01)
 * @param {string} token
 * @returns {Promise<object>}
 */
export async function startExamByTokenApi(token) {
  const response = await httpClient.post('/student-exams/start-by-token', { token });
  return response;
}

/**
 * Start a specific student exam with entrance token
 * @param {string} examId
 * @param {string} token
 * @returns {Promise<object>}
 */
export async function startStudentExamApi(examId, token = '') {
  const response = await httpClient.post(`/student-exams/${examId}/start`, { token });
  return response;
}

/**
 * Get exam questions for student
 * @param {string} examId
 * @returns {Promise<object>}
 */
export async function getExamQuestionsApi(examId) {
  const response = await httpClient.get(`/student-exams/${examId}/questions`);
  return response;
}

/**
 * Sync student's draft answers in real-time
 * @param {string} examId
 * @param {object} answers
 * @returns {Promise<object>}
 */
export async function syncExamDraftApi(examId, answers) {
  const response = await httpClient.patch(`/student-exams/${examId}/draft-sync`, answers);
  return response;
}

/**
 * Finalize and submit student's exam
 * @param {string} examId
 * @param {object} payload
 * @returns {Promise<object>}
 */
export async function submitStudentExamApi(examId, payload = {}) {
  const response = await httpClient.post(`/student-exams/${examId}/submit`, payload);
  return response;
}

/**
 * Get student exam results for an exam (teacher view)
 * @param {string} id - Exam UUID
 * @returns {Promise<Array>}
 */
export async function getTeacherExamResultsApi(id) {
  const response = await httpClient.get(`/teacher/exams/${id}/results`);
  return response;
}

/**
 * Submit manual essay grades for a student's exam session (teacher view)
 * @param {string} examId - Exam UUID
 * @param {string} sessionId - ExamSession UUID
 * @param {Array<{ question_id: string, score: number }>} grades
 * @returns {Promise<object>}
 */
export async function submitExamGradeApi(examId, sessionId, grades) {
  const response = await httpClient.post(`/teacher/exams/${examId}/sessions/${sessionId}/grade`, { grades });
  return response;
}

/**
 * Reset a student's exam session (allows student to retake if teacher approves)
 * @param {string} examId - Exam UUID
 * @param {string} sessionId - ExamSession UUID
 * @param {string} reason
 * @returns {Promise<object>}
 */
export async function resetExamSessionApi(examId, sessionId, reason = '') {
  const response = await httpClient.post(`/teacher/exams/${examId}/sessions/${sessionId}/reset`, { reason });
  return response;
}

/**
 * Create exam batch simultaneously for multiple rombels (with optional shared token)
 * @param {object} payload
 * @returns {Promise<{ group?: object, exams: Array }>}
 */
export async function createTeacherExamBatchApi(payload) {
  const response = await httpClient.post('/teacher/exams/batch', payload);
  return response;
}

/**
 * Check grading readiness and pending essay count before exporting exam results
 * @param {string} examId - Exam UUID
 * @returns {Promise<object>}
 */
export async function getExamExportReadinessApi(examId) {
  const response = await httpClient.get(`/teacher/exams/${examId}/results/export-readiness`);
  return response;
}

/**
 * Download structured CSV file for exam results
 * @param {string} examId - Exam UUID
 * @param {object} params - { delimiter, require_complete, include_absent, scope }
 * @returns {Promise<Blob>}
 */
export async function exportExamResultsCsvApi(examId, params = {}) {
  const response = await httpClient.get(`/teacher/exams/${examId}/results/export`, {
    params,
    responseType: 'blob'
  });
  return response;
}

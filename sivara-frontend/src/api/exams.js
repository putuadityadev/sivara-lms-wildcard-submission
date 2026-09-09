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
 * Publish an exam
 * @param {string} id - Exam UUID
 * @returns {Promise<object>}
 */
export async function publishExamApi(id) {
  const response = await httpClient.post(`/teacher/exams/${id}/publish`);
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
 * @returns {Promise<object>}
 */
export async function submitStudentExamApi(examId) {
  const response = await httpClient.post(`/student-exams/${examId}/submit`);
  return response;
}

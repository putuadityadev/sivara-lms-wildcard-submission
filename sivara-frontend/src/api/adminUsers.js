/**
 * SIVARA LMS — Admin User Management API Services
 * Handles CRUD operations for Students, Teachers, and Staff + Password Resets.
 */

import httpClient from './httpClient';

// ==============================|| 1. STUDENT APIs ||============================== //

/**
 * Fetch students with pagination, search, and grade filter
 * @param {object} params - { page, limit, search, grade, enrollmentStatus, sortBy, sortOrder }
 * @returns {Promise<{ data: Array<object>, meta: object } | Array<object>>}
 */
export async function getStudentsApi(params = {}) {
  const query = new URLSearchParams();
  if (params.page !== undefined) query.set('page', params.page);
  if (params.limit !== undefined) query.set('limit', params.limit);
  if (params.search) query.set('search', params.search);
  if (params.grade && params.grade !== 'all') query.set('grade', params.grade);
  if (params.enrollmentStatus && params.enrollmentStatus !== 'all') {
    query.set('enrollmentStatus', params.enrollmentStatus);
  }
  if (params.sortBy) query.set('sortBy', params.sortBy);
  if (params.sortOrder) query.set('sortOrder', params.sortOrder);

  const queryString = query.toString();
  const res = await httpClient.get(`/student${queryString ? `?${queryString}` : ''}`);
  return res;
}

/**
 * Bulk import students via CSV data
 * @param {Array<object>} students
 * @returns {Promise<object>}
 */
export async function bulkCreateStudentsApi(students) {
  return await httpClient.post('/student/bulk-create', { students });
}

/**
 * Get student detail by ID
 * @param {string} id
 * @returns {Promise<object>}
 */
export async function getStudentByIdApi(id) {
  return await httpClient.get(`/student/${id}`);
}

/**
 * Create a new student with login account and student profile
 * @param {object} data
 * @returns {Promise<object>}
 */
export async function createStudentApi(data) {
  return await httpClient.post('/student', data);
}

/**
 * Update student profile and account
 * @param {string} id
 * @param {object} data
 * @returns {Promise<object>}
 */
export async function updateStudentApi(id, data) {
  return await httpClient.patch(`/student/${id}`, data);
}

/**
 * Delete student account
 * @param {string} id
 * @returns {Promise<void>}
 */
export async function deleteStudentApi(id) {
  return await httpClient.delete(`/student/${id}`);
}

// ==============================|| 2. TEACHER APIs ||============================== //

/**
 * Fetch all teachers
 * @returns {Promise<Array<object>>}
 */
export async function getTeachersApi() {
  const res = await httpClient.get('/teacher/all');
  return Array.isArray(res) ? res : res?.data || [];
}

/**
 * Get teacher detail by ID
 * @param {string} id
 * @returns {Promise<object>}
 */
export async function getTeacherByIdApi(id) {
  return await httpClient.get(`/teacher/${id}`);
}

/**
 * Create a new teacher with login account and details
 * @param {object} data
 * @returns {Promise<object>}
 */
export async function createTeacherApi(data) {
  return await httpClient.post('/teacher', data);
}

/**
 * Update teacher account and profile
 * @param {string} id
 * @param {object} data
 * @returns {Promise<object>}
 */
export async function updateTeacherApi(id, data) {
  return await httpClient.patch(`/teacher/${id}`, data);
}

/**
 * Delete teacher account
 * @param {string} id
 * @returns {Promise<void>}
 */
export async function deleteTeacherApi(id) {
  return await httpClient.delete(`/teacher/${id}`);
}

/**
 * Bulk import teachers via CSV data
 * @param {Array<object>} teachers
 * @returns {Promise<object>}
 */
export async function bulkCreateTeachersApi(teachers) {
  return await httpClient.post('/teacher/bulk-create', { teachers });
}

// ==============================|| 3. STAFF / TENDIK APIs ||============================== //

/**
 * Fetch all administrative staff (role = ADMIN)
 * @returns {Promise<Array<object>>}
 */
export async function getStaffApi() {
  const res = await httpClient.get('/user?role=ADMIN');
  return Array.isArray(res) ? res : res?.data || [];
}

/**
 * Create a new staff account
 * @param {object} data
 * @returns {Promise<object>}
 */
export async function createStaffApi(data) {
  return await httpClient.post('/user', {
    ...data,
    role: 'ADMIN',
  });
}

/**
 * Update staff account
 * @param {string} id
 * @param {object} data
 * @returns {Promise<object>}
 */
export async function updateStaffApi(id, data) {
  return await httpClient.patch(`/user/${id}`, data);
}

/**
 * Delete staff account
 * @param {string} id
 * @returns {Promise<void>}
 */
export async function deleteStaffApi(id) {
  return await httpClient.delete(`/user/${id}`);
}

/**
 * Bulk import staff via CSV data
 * @param {Array<object>} users
 * @returns {Promise<object>}
 */
export async function bulkCreateStaffApi(users) {
  return await httpClient.post('/user/bulk-create', { users });
}

// ==============================|| 4. PRINCIPAL / KEPALA SEKOLAH APIs ||============================== //

/**
 * Fetch all principals (role = PRINCIPAL)
 * @returns {Promise<Array<object>>}
 */
export async function getPrincipalsApi() {
  const res = await httpClient.get('/user?role=PRINCIPAL');
  return Array.isArray(res) ? res : res?.data || [];
}

/**
 * Create a new principal account
 * @param {object} data
 * @returns {Promise<object>}
 */
export async function createPrincipalApi(data) {
  return await httpClient.post('/user', {
    ...data,
    role: 'PRINCIPAL',
  });
}

/**
 * Update principal account
 * @param {string} id
 * @param {object} data
 * @returns {Promise<object>}
 */
export async function updatePrincipalApi(id, data) {
  return await httpClient.patch(`/user/${id}`, data);
}

/**
 * Delete principal account
 * @param {string} id
 * @returns {Promise<void>}
 */
export async function deletePrincipalApi(id) {
  return await httpClient.delete(`/user/${id}`);
}

// ==============================|| 5. AUTH & PASSWORD RESET APIs ||============================== //

/**
 * Reset user password by admin
 * @param {string} userId
 * @param {string} newPassword
 * @returns {Promise<{ temporaryPassword: string }>}
 */
export async function resetUserPasswordApi(userId, newPassword) {
  return await httpClient.post(`/user/${userId}/reset-password`, {
    password: newPassword,
  });
}


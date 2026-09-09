/**
 * SIVARA LMS — Dashboard API Services
 * 
 * Endpoints:
 * - GET /dashboard/teacher
 * - GET /dashboard/student
 * - GET /dashboard/principal
 */

import httpClient from './httpClient';

/**
 * Fetch unified teacher dashboard data
 * @returns {Promise<{
 *   teacher: object,
 *   stats: object,
 *   todaySchedule: Array<object>,
 *   recentCourses: Array<object>
 * }>}
 */
export async function getTeacherDashboardApi() {
  const response = await httpClient.get('/dashboard/teacher');
  return response;
}

/**
 * Fetch unified student dashboard data
 * @returns {Promise<{
 *   student: object,
 *   stats: object,
 *   todaySchedule: Array<object>,
 *   upcomingDeadlines: Array<object>,
 *   recentGrades: Array<object>
 * }>}
 */
export async function getStudentDashboardApi() {
  const response = await httpClient.get('/dashboard/student');
  return response;
}

/**
 * Fetch unified principal dashboard data
 * @returns {Promise<{
 *   overview: object,
 *   kbmProgress: object,
 *   supervision: object,
 *   teacherPerformance: Array<object>
 * }>}
 */
export async function getPrincipalDashboardApi() {
  const response = await httpClient.get('/dashboard/principal');
  return response;
}

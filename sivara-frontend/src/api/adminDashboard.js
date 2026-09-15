/**
 * SIVARA LMS — Admin Dashboard API Services
 * Endpoints:
 * - GET /dashboard/admin
 */

import httpClient from './httpClient';

/**
 * Fetch unified admin dashboard data (readiness stats, todos, recent activities)
 * @returns {Promise<{
 *   admin: object,
 *   readinessStats: object,
 *   adminTodos: Array<object>,
 *   recentActivities: Array<object>
 * }>}
 */
export async function getAdminDashboardApi() {
  return await httpClient.get('/dashboard/admin');
}

/**
 * SIVARA LMS — Attendance API Service
 * 
 * Endpoints:
 * - GET  /courses/:courseId/sessions/:sessionId/attendance  (Get roster with attendance status)
 * - POST /courses/:courseId/sessions/:sessionId/attendance/bulk (Bulk mark attendance)
 * - GET  /courses/:courseId/attendance/summary (Course attendance aggregation per student)
 */

import httpClient from './httpClient';

/**
 * Attendance Status Enum Mapping
 * Backend: PRESENT | ABSENT | SICK | EXCUSED | LATE
 * Frontend: Hadir | Sakit | Izin | Alpa
 */
export const ATTENDANCE_STATUS = {
  PRESENT: 'PRESENT',
  ABSENT: 'ABSENT',
  SICK: 'SICK',
  EXCUSED: 'EXCUSED',
  LATE: 'LATE'
};

export const STATUS_MAP_BACKEND_TO_UI = {
  PRESENT: 'Hadir',
  LATE: 'Hadir', // Lateness is counted as present with note
  SICK: 'Sakit',
  EXCUSED: 'Izin',
  ABSENT: 'Alpa'
};

export const STATUS_MAP_UI_TO_BACKEND = {
  Hadir: 'PRESENT',
  Sakit: 'SICK',
  Izin: 'EXCUSED',
  Alpa: 'ABSENT'
};

/**
 * Fetch roster with attendance records for a specific course session
 * @param {string} courseId - UUID of the course
 * @param {string} sessionId - UUID of the course session
 * @returns {Promise<Array<{
 *   studentId: string,
 *   studentName: string,
 *   idNumber: string|null,
 *   status: string,
 *   notes: string|null,
 *   markedAt: string|null,
 *   markedBy: string|null,
 *   isMarked: boolean
 * }>>}
 */
export async function getSessionAttendanceApi(courseId, sessionId) {
  const response = await httpClient.get(`/courses/${courseId}/sessions/${sessionId}/attendance`);
  return response;
}

/**
 * Submit bulk attendance records for a specific course session
 * @param {string} courseId - UUID of the course
 * @param {string} sessionId - UUID of the session
 * @param {Array<{ studentId: string, status: string, notes?: string }>} records
 * @returns {Promise<{ message: string, recordsUpdated: number }>}
 */
export async function recordBulkAttendanceApi(courseId, sessionId, records) {
  const payload = {
    records: records.map((rec) => ({
      studentId: rec.studentId,
      status: STATUS_MAP_UI_TO_BACKEND[rec.status] || rec.status || 'PRESENT',
      notes: rec.notes || undefined
    }))
  };

  const response = await httpClient.post(
    `/courses/${courseId}/sessions/${sessionId}/attendance/bulk`,
    payload
  );
  return response;
}

/**
 * Fetch course attendance summary across all sessions
 * @param {string} courseId - UUID of the course
 * @returns {Promise<object>}
 */
export async function getCourseAttendanceSummaryApi(courseId) {
  const response = await httpClient.get(`/courses/${courseId}/attendance/summary`);
  return response;
}

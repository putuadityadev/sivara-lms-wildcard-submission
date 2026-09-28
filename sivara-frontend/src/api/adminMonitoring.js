import httpClient from './httpClient';

/**
 * ============================================================================
 * SIVARA LMS V2 — ADMIN OPERATIONAL CONTROL SUITE API SERVICES
 * ============================================================================
 */

// ─── 1. Monitoring KBM (14 Sesi) ─────────────────────────────────────────────

/**
 * Mengambil semua course KBM yang aktif untuk disaring (Tingkat, Rombel, Mapel)
 */
export const getMonitoringCoursesApi = async (params = {}) => {
  return await httpClient.get('/courses', { params });
};

/**
 * Mengambil 14 Sesi KBM beserta status jurnal dan presensi untuk suatu course
 */
export const getCourseSessionsApi = async (courseId) => {
  return await httpClient.get(`/courses/${courseId}/sessions`);
};

/**
 * Otomatis generate 14 sesi KBM semester untuk suatu course
 */
export const generateCourseSessionsApi = async (courseId, data = {}) => {
  const res = await httpClient.post(`/courses/${courseId}/sessions/generate`, data);
  return res?.data || res;
};

/**
 * Mengambil detail 1 sesi tertentu (berdasarkan courseId dan sessionId)
 */
export const getSessionDetailApi = async (courseId, sessionId) => {
  if (courseId) {
    return await httpClient.get(`/courses/${courseId}/sessions/${sessionId}`);
  }
  return await httpClient.get(`/course-sessions/${sessionId}`);
};

/**
 * Mengambil detail 1 sesi langsung berdasarkan sessionId
 */
export const getCourseSessionDirectApi = async (sessionId) => {
  return await httpClient.get(`/course-sessions/${sessionId}`);
};

/**
 * Mengambil daftar presensi seluruh siswa pada sesi tertentu
 */
export const getCourseSessionAttendanceApi = async (courseId, sessionId) => {
  return await httpClient.get(`/courses/${courseId}/sessions/${sessionId}/attendance`);
};


// ─── 2. Rekapitulasi Presensi Sekolah ────────────────────────────────────────

/**
 * Mengambil ringkasan agregat presensi untuk suatu course (rekap per siswa)
 */
export const getCourseAttendanceSummaryApi = async (courseId) => {
  return await httpClient.get(`/courses/${courseId}/attendance/summary`);
};

/**
 * Mengambil riwayat detail kehadiran 14 sesi seorang siswa pada suatu mata pelajaran
 */
export const getStudentAttendanceHistoryApi = async (studentId, courseId) => {
  return await httpClient.get(`/attendance/student/${studentId}`, {
    params: { courseId }
  });
};

/**
 * Mengambil data presensi per sesi tertentu
 */
export const getSessionAttendanceApi = async (courseId, sessionDate) => {
  return await httpClient.get(`/attendance/session/${courseId}`, {
    params: { date: sessionDate }
  });
};

// ─── 3. Live Ujian CBT & Reset Sesi ──────────────────────────────────────────

/**
 * Mengambil daftar seluruh ujian (termasuk yang sedang aktif/published)
 */
export const getAdminExamsApi = async (params = {}) => {
  return await httpClient.get('/teacher/exams', { params });
};

/**
 * Mengambil live data peserta dan hasil ujian tertentu
 */
export const getAdminExamLiveResultsApi = async (examId) => {
  return await httpClient.get(`/teacher/exams/${examId}/results`);
};

/**
 * Melakukan reset sesi ujian peserta yang mengalami kendala teknis
 */
export const resetExamSessionApi = async (examId, sessionId, reason = '') => {
  return await httpClient.post(`/teacher/exams/${examId}/sessions/${sessionId}/reset`, {
    reason
  });
};

// ─── 4. Konsol Audit Supervisi Guru ──────────────────────────────────────────

/**
 * Mengambil daftar rekapitulasi supervisi klinis guru
 */
export const getAdminSupervisionsApi = async (params = {}) => {
  return await httpClient.get('/supervision', { params });
};

/**
 * Mengambil detail instrumen dan penilaian supervisi
 */
export const getAdminSupervisionDetailApi = async (id) => {
  return await httpClient.get(`/supervision/${id}`);
};

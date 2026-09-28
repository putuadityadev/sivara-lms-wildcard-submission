/**
 * SIVARA LMS — Admin Academic Management API Services
 * Handles Academic Years, Classes/Rombel, Subjects, and Course Matrix Plotting.
 */

import httpClient from './httpClient';

// ==============================|| 1. ACADEMIC YEARS ||============================== //

export async function getAcademicYearsApi() {
  const res = await httpClient.get('/academic-years');
  return Array.isArray(res) ? res : res?.data || [];
}

export async function getActiveAcademicYearApi() {
  const res = await httpClient.get('/academic-years/active');
  return res?.data !== undefined ? res.data : res;
}

export async function createAcademicYearApi(data) {
  return await httpClient.post('/academic-years', data);
}

export async function updateAcademicYearApi(id, data) {
  return await httpClient.patch(`/academic-years/${id}`, data);
}

export async function activateAcademicYearApi(id) {
  return await httpClient.patch(`/academic-years/${id}/activate`);
}

export async function updateAcademicYearStatusApi(id, status) {
  return await httpClient.patch(`/academic-years/${id}/status`, { status });
}

export async function deleteAcademicYearApi(id) {
  return await httpClient.delete(`/academic-years/${id}`);
}

// ==============================|| 1.1 GRADEBOOK & RAPOR DIGITAL ||============================== //

export async function freezeGradesApi(academicYearId) {
  const res = await httpClient.post(`/academic-years/${academicYearId}/freeze-grades`);
  return res?.data !== undefined ? res.data : res;
}

export async function getStudentReportCardApi(academicYearId, studentId) {
  const res = await httpClient.get(`/academic-years/${academicYearId}/report-cards/student/${studentId}`);
  return res?.data !== undefined ? res.data : res;
}

export async function getClassGradebookApi(academicYearId, classId) {
  const res = await httpClient.get(`/academic-years/${academicYearId}/grades/class/${classId}`);
  return res?.data !== undefined ? res.data : res;
}

// ==============================|| 1.2 CLASS PROMOTION ENGINE ||============================== //

export async function getPromotionEligibilityApi(academicYearId) {
  const res = await httpClient.get(`/academic-years/${academicYearId}/promotion/eligibility`);
  return res?.data !== undefined ? res.data : res;
}

export async function executePromotionApi(academicYearId, payload) {
  const res = await httpClient.post(`/academic-years/${academicYearId}/promotion/execute`, payload);
  return res?.data !== undefined ? res.data : res;
}

// ==============================|| 2. CLASSES / ROMBEL ||============================== //

export async function getClassesApi(params = {}) {
  const res = await httpClient.get('/classes', {
    params: {
      all: true,
      include_relations: true,
      ...params
    }
  });
  const data = res?.data !== undefined ? res.data : res;
  return Array.isArray(data) ? data : data?.data || [];
}

export async function createClassApi(data) {
  return await httpClient.post('/classes', data);
}

export async function updateClassApi(id, data) {
  return await httpClient.patch(`/classes/${id}`, data);
}

export async function deleteClassApi(id) {
  return await httpClient.delete(`/classes/${id}`);
}

export async function getClassEnrollmentsApi(classId) {
  const res = await httpClient.get(`/class-enrollments/class/${classId}`);
  const data = res?.data !== undefined ? res.data : res;
  return Array.isArray(data) ? data : data?.data || [];
}

export async function getEligibleStudentsForClassApi(classId) {
  const res = await httpClient.get(`/class-enrollments/class/${classId}/eligible-students`);
  const data = res?.data !== undefined ? res.data : res;
  return Array.isArray(data) ? data : data?.data || [];
}

export async function createClassEnrollmentApi(data) {
  const res = await httpClient.post('/class-enrollments', data);
  return res?.data !== undefined ? res.data : res;
}

export async function deleteClassEnrollmentApi(id) {
  return await httpClient.delete(`/class-enrollments/${id}`);
}

export async function getClassEnrollmentsByStudentApi(studentId) {
  const res = await httpClient.get(`/class-enrollments/student/${studentId}`);
  const data = res?.data !== undefined ? res.data : res;
  return Array.isArray(data) ? data : data?.data || [];
}

// ==============================|| 3. SUBJECTS / MAPEL ||============================== //

export async function getSubjectsApi() {
  const res = await httpClient.get('/subjects');
  return Array.isArray(res) ? res : res?.data || [];
}

export async function createSubjectApi(data) {
  return await httpClient.post('/subjects', data);
}

export async function updateSubjectApi(id, data) {
  return await httpClient.patch(`/subjects/${id}`, data);
}

export async function deleteSubjectApi(id) {
  return await httpClient.delete(`/subjects/${id}`);
}

export async function seedKurikulumMerdekaApi() {
  return await httpClient.post('/subjects/seed-kurikulum-merdeka');
}

// ==============================|| 4. MATRIX COURSE PLOTTING & SCHEDULES ||============================== //

export async function getCoursesByAcademicYearApi(academicYearId) {
  if (!academicYearId) return [];
  const res = await httpClient.get(`/courses/academic-year/${academicYearId}`);
  return Array.isArray(res) ? res : res?.data || [];
}

export async function assignCoursePlottingApi(payload) {
  return await httpClient.post('/courses/plotting', payload);
}

export async function batchAssignPlottingApi(payload) {
  return await httpClient.post('/courses/batch-assign', payload);
}

export async function deleteCourseApi(courseId) {
  return await httpClient.delete(`/courses/${courseId}`);
}

export async function getCourseSchedulesApi(courseId) {
  const res = await httpClient.get(`/courses/${courseId}/schedules`);
  return res?.data !== undefined ? res.data : res;
}

export async function createCourseScheduleApi(courseId, data) {
  const res = await httpClient.post(`/courses/${courseId}/schedules`, data);
  return res?.data !== undefined ? res.data : res;
}

export async function updateCourseScheduleApi(courseId, scheduleId, data) {
  const res = await httpClient.patch(`/courses/${courseId}/schedules/${scheduleId}`, data);
  return res?.data !== undefined ? res.data : res;
}

export async function deleteCourseScheduleApi(courseId, scheduleId) {
  const res = await httpClient.delete(`/courses/${courseId}/schedules/${scheduleId}`);
  return res?.data !== undefined ? res.data : res;
}


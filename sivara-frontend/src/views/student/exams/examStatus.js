// ==============================|| STUDENT EXAM STATUS HELPERS ||============================== //
// Single source of truth for mapping backend exam/session status to UI state.
// Backend display_status: upcoming | active | ongoing | late_submitted | needs_grading |
//                         completed | completed_hidden | expired
// Backend session.status: not_started | ongoing | needs_grading | completed

const SUBMITTED_DISPLAY = new Set(['late_submitted', 'needs_grading', 'completed', 'completed_hidden']);
const SUBMITTED_SESSION = new Set(['needs_grading', 'completed']);
const UNAVAILABLE_DISPLAY = new Set(['upcoming', 'expired']);

/**
 * @param {object} exam - item from GET /student-exams/with-status
 * @returns {'ongoing' | 'submitted' | 'available' | 'unavailable'}
 */
export function getStudentExamState(exam) {
  const display = String(exam?.display_status || '').toLowerCase();
  const session = String(exam?.session?.status || '').toLowerCase();

  // Ongoing wins: a reset session is ongoing even if a stale display flag says otherwise.
  if (display === 'ongoing' || session === 'ongoing') return 'ongoing';
  if (SUBMITTED_DISPLAY.has(display) || SUBMITTED_SESSION.has(session)) return 'submitted';
  if (UNAVAILABLE_DISPLAY.has(display)) return 'unavailable';
  return 'available';
}

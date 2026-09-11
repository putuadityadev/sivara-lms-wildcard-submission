/**
 * SIVARA LMS — Course Schedule Utilities
 * 
 * Functions for formatting recurring course schedules and detecting
 * whether a course has a class session scheduled today.
 */

export const DAY_NAMES_INDO = {
  MONDAY: 'Senin',
  TUESDAY: 'Selasa',
  WEDNESDAY: 'Rabu',
  THURSDAY: 'Kamis',
  FRIDAY: 'Jumat',
  SATURDAY: 'Sabtu',
  SUNDAY: 'Minggu'
};

const DAY_NAMES_ENUM = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];

/**
 * Format recurring schedule time string (e.g. "Senin • 07:30 - 09:00 WITA")
 * @param {Array<object>} schedules - Course schedules from backend
 * @param {string} defaultTime - Fallback time if schedule is missing
 * @returns {string}
 */
export function formatCourseScheduleTime(schedules, defaultTime = '07:30 - 09:00 WITA') {
  if (!Array.isArray(schedules) || schedules.length === 0) {
    return defaultTime;
  }
  const primary = schedules[0];
  const dayLabel = primary?.dayOfWeek ? (DAY_NAMES_INDO[primary.dayOfWeek] || primary.dayOfWeek) : '';
  const startTime = primary?.startTime?.substring(0, 5) || '07:30';
  const endTime = primary?.endTime?.substring(0, 5) || '09:00';

  if (dayLabel) {
    return `${dayLabel} • ${startTime} - ${endTime} WITA`;
  }
  return `${startTime} - ${endTime} WITA`;
}

/**
 * Check if the course has an active scheduled meeting today
 * @param {Array<object>} schedules - Course schedules from backend
 * @returns {boolean}
 */
export function isCourseScheduledToday(schedules) {
  if (!Array.isArray(schedules) || schedules.length === 0) {
    return false;
  }
  const todayDayEnum = DAY_NAMES_ENUM[new Date().getDay()];
  return schedules.some((s) => s.dayOfWeek === todayDayEnum && s.isActive !== false);
}

/**
 * Check if a date string or Date object matches today's calendar date in local timezone
 * @param {string|Date} dateInput
 * @returns {boolean}
 */
export function isDateToday(dateInput) {
  if (!dateInput) return false;
  // Handle ISO string or date-only YYYY-MM-DD
  const parts = typeof dateInput === 'string' && dateInput.includes('-') && !dateInput.includes('T')
    ? dateInput.split('-').map(Number)
    : null;
  
  const now = new Date();
  if (parts && parts.length === 3) {
    return (
      parts[0] === now.getFullYear() &&
      parts[1] === now.getMonth() + 1 &&
      parts[2] === now.getDate()
    );
  }

  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return false;
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

/**
 * Check if a date is strictly in the past (before today 00:00:00 local time)
 * @param {string|Date} dateInput
 * @returns {boolean}
 */
export function isDatePast(dateInput) {
  if (!dateInput) return false;
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(d);
  target.setHours(0, 0, 0, 0);
  return target.getTime() < today.getTime();
}

/**
 * Format date string into Indonesian locale (e.g. "Kamis, 10 September 2026")
 * @param {string|Date} dateInput
 * @returns {string}
 */
export function formatIndoDate(dateInput) {
  if (!dateInput) return '-';
  try {
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) return String(dateInput);
    return d.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  } catch {
    return String(dateInput);
  }
}

/**
 * Get current Indonesian day name (e.g. "Senin", "Kamis")
 * @returns {string}
 */
export function getTodayDayNameIndo() {
  const dayEnum = DAY_NAMES_ENUM[new Date().getDay()];
  return DAY_NAMES_INDO[dayEnum] || 'Hari Ini';
}

/**
 * Get today's full Indonesian date string (e.g. "Kamis, 10 September 2026")
 * @returns {string}
 */
export function getTodayFormattedIndo() {
  return formatIndoDate(new Date());
}

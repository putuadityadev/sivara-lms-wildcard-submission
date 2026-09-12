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

export const INDO_DAY_TO_ENUM = {
  senin: 'MONDAY',
  selasa: 'TUESDAY',
  rabu: 'WEDNESDAY',
  kamis: 'THURSDAY',
  jumat: 'FRIDAY',
  sabtu: 'SATURDAY',
  minggu: 'SUNDAY',
  monday: 'MONDAY',
  tuesday: 'TUESDAY',
  wednesday: 'WEDNESDAY',
  thursday: 'THURSDAY',
  friday: 'FRIDAY',
  saturday: 'SATURDAY',
  sunday: 'SUNDAY'
};

/**
 * Parse string schedule e.g. "Sabtu 07:30-09:00" or "Senin • 07:30 - 09:00 WITA"
 * @param {string} scheduleStr
 * @returns {object|null}
 */
export function parseScheduleString(scheduleStr) {
  if (!scheduleStr || typeof scheduleStr !== 'string') return null;
  const cleaned = scheduleStr.trim();
  const match = cleaned.match(/^([A-Za-z]+)(?:\s*•\s*|\s+)(\d{1,2}[:.]\d{2})\s*[-–—]\s*(\d{1,2}[:.]\d{2})/);
  if (match) {
    const rawDay = match[1].toLowerCase();
    const dayOfWeek = INDO_DAY_TO_ENUM[rawDay] || null;
    const dayLabel = dayOfWeek ? DAY_NAMES_INDO[dayOfWeek] : match[1];
    const startTime = match[2].replace('.', ':');
    const endTime = match[3].replace('.', ':');
    return {
      dayOfWeek,
      dayLabel,
      startTime,
      endTime,
      formatted: `${dayLabel} • ${startTime} - ${endTime} WITA`
    };
  }

  const dayOnlyMatch = cleaned.match(/^([A-Za-z]+)/);
  if (dayOnlyMatch) {
    const rawDay = dayOnlyMatch[1].toLowerCase();
    const dayOfWeek = INDO_DAY_TO_ENUM[rawDay] || null;
    if (dayOfWeek) {
      return {
        dayOfWeek,
        dayLabel: DAY_NAMES_INDO[dayOfWeek],
        startTime: null,
        endTime: null,
        formatted: `${DAY_NAMES_INDO[dayOfWeek]} • 07:30 - 09:00 WITA`
      };
    }
  }

  return null;
}

/**
 * Format recurring schedule time string (e.g. "Sabtu • 07:30 - 09:00 WITA")
 * Supports either schedules array, fallback schedule string, or both.
 * @param {Array<object>|string} schedules - Course schedules from backend, or schedule string
 * @param {string} fallbackScheduleStr - Fallback schedule string from course.schedule
 * @param {string} defaultTime - Ultimate fallback time if schedule is completely missing
 * @returns {string}
 */
export function formatCourseScheduleTime(schedules, fallbackScheduleStr = '', defaultTime = '07:30 - 09:00 WITA') {
  if (typeof schedules === 'string' && !fallbackScheduleStr) {
    fallbackScheduleStr = schedules;
    schedules = null;
  }

  const parsedStr = parseScheduleString(fallbackScheduleStr);

  if (Array.isArray(schedules) && schedules.length > 0) {
    const primary = schedules[0];
    const scheduleDay = primary?.dayOfWeek;
    
    // If fallbackScheduleStr explicitly provided a day and contradicts schedules array (e.g. direct DB edit),
    // prioritize the explicit string
    if (parsedStr && parsedStr.dayOfWeek && parsedStr.dayOfWeek !== scheduleDay) {
      return parsedStr.formatted;
    }

    const dayLabel = scheduleDay ? (DAY_NAMES_INDO[scheduleDay] || scheduleDay) : (parsedStr?.dayLabel || '');
    const startTime = primary?.startTime?.substring(0, 5) || parsedStr?.startTime || '07:30';
    const endTime = primary?.endTime?.substring(0, 5) || parsedStr?.endTime || '09:00';

    if (dayLabel) {
      return `${dayLabel} • ${startTime} - ${endTime} WITA`;
    }
    return `${startTime} - ${endTime} WITA`;
  }

  if (parsedStr) {
    return parsedStr.formatted;
  }

  return defaultTime;
}

/**
 * Check if the course has an active scheduled meeting today
 * @param {Array<object>|string} schedules - Course schedules from backend
 * @param {string} fallbackScheduleStr - Fallback schedule string e.g. course.schedule
 * @returns {boolean}
 */
export function isCourseScheduledToday(schedules, fallbackScheduleStr = '') {
  if (typeof schedules === 'string' && !fallbackScheduleStr) {
    fallbackScheduleStr = schedules;
    schedules = null;
  }

  const todayDayEnum = DAY_NAMES_ENUM[new Date().getDay()];

  const parsedStr = parseScheduleString(fallbackScheduleStr);
  if (parsedStr && parsedStr.dayOfWeek) {
    if (parsedStr.dayOfWeek === todayDayEnum) {
      return true;
    }
    if (!Array.isArray(schedules) || schedules.length === 0) {
      return false;
    }
  }

  if (Array.isArray(schedules) && schedules.length > 0) {
    return schedules.some((s) => s.dayOfWeek === todayDayEnum && s.isActive !== false);
  }

  return false;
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

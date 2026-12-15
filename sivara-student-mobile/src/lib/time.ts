// src/lib/time.ts
// School timezone handling for Sivara LMS (Asia/Makassar, UTC+8)
export const SCHOOL_TZ = 'Asia/Makassar';

export function nowInSchool(): Date {
  return new Date();
}

export function formatTimeWita(dateStringOrDate: string | Date | null | undefined): string {
  if (!dateStringOrDate) return '-';
  try {
    const d = typeof dateStringOrDate === 'string' ? new Date(dateStringOrDate) : dateStringOrDate;
    return d.toLocaleTimeString('id-ID', {
      timeZone: SCHOOL_TZ,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  } catch {
    return '-';
  }
}

export function formatDateWita(dateStringOrDate: string | Date | null | undefined): string {
  if (!dateStringOrDate) return '-';
  try {
    const d = typeof dateStringOrDate === 'string' ? new Date(dateStringOrDate) : dateStringOrDate;
    return d.toLocaleDateString('id-ID', {
      timeZone: SCHOOL_TZ,
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '-';
  }
}

export function formatRelativeDeadline(dueDateStr: string): string {
  try {
    const now = new Date();
    const due = new Date(dueDateStr);
    const diffMs = due.getTime() - now.getTime();
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    const timeStr = formatTimeWita(due);

    if (diffDays <= 0) {
      return `Hari ini, ${timeStr} WITA`;
    } else if (diffDays === 1) {
      return `Besok, ${timeStr} WITA`;
    } else if (diffDays <= 3) {
      return `${diffDays} hari lagi (${timeStr} WITA)`;
    } else {
      return `${formatDateWita(due)}, ${timeStr} WITA`;
    }
  } catch {
    return formatDateWita(dueDateStr);
  }
}

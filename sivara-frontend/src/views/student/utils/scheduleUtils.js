// ==============================|| SIVARA LMS — STUDENT SCHEDULE UTILITIES ||============================== //

/**
 * Calculates current week days (Senin - Sabtu) with real calendar dates and today indicator.
 * @returns {Array<object>}
 */
export function getWeeklyDays() {
  const now = new Date();
  const currentDayIndex = now.getDay(); // 0 is Sunday, 1 is Monday, ... 6 is Saturday
  
  // Distance from Monday (if Sunday, map to past Monday of the week)
  const distToMonday = currentDayIndex === 0 ? -6 : 1 - currentDayIndex;
  
  const monday = new Date(now);
  monday.setDate(now.getDate() + distToMonday);

  const daysConfig = [
    { key: 'senin', label: 'Senin', shortLabel: 'Sen', dayOffset: 0 },
    { key: 'selasa', label: 'Selasa', shortLabel: 'Sel', dayOffset: 1 },
    { key: 'rabu', label: 'Rabu', shortLabel: 'Rab', dayOffset: 2 },
    { key: 'kamis', label: 'Kamis', shortLabel: 'Kam', dayOffset: 3 },
    { key: 'jumat', label: 'Jumat', shortLabel: 'Jum', dayOffset: 4 },
    { key: 'sabtu', label: 'Sabtu', shortLabel: 'Sab', dayOffset: 5 }
  ];

  const todayKeyMap = {
    1: 'senin',
    2: 'selasa',
    3: 'rabu',
    4: 'kamis',
    5: 'jumat',
    6: 'sabtu',
    0: 'minggu'
  };
  const todayKey = todayKeyMap[currentDayIndex];

  return daysConfig.map((d) => {
    const dDate = new Date(monday);
    dDate.setDate(monday.getDate() + d.dayOffset);
    const dateNumber = String(dDate.getDate()).padStart(2, '0');
    return {
      key: d.key,
      label: d.label,
      shortLabel: d.shortLabel,
      dateNumber,
      fullDate: dDate,
      isToday: d.key === todayKey,
      hasClass: false
    };
  });
}

/**
 * Maps raw backend course response array to day-by-day weekly schedules.
 * @param {Array<object>} courses
 * @returns {Record<string, Array<object>>}
 */
export function mapCoursesToSchedulesByDay(courses = []) {
  const scheduleByDay = {
    senin: [],
    selasa: [],
    rabu: [],
    kamis: [],
    jumat: [],
    sabtu: []
  };

  const dayEnumToKey = {
    MONDAY: 'senin',
    TUESDAY: 'selasa',
    WEDNESDAY: 'rabu',
    THURSDAY: 'kamis',
    FRIDAY: 'jumat',
    SATURDAY: 'sabtu'
  };

  const now = new Date();
  const currentHours = String(now.getHours()).padStart(2, '0');
  const currentMinutes = String(now.getMinutes()).padStart(2, '0');
  const currentTime = `${currentHours}:${currentMinutes}`;
  const currentDayIndex = now.getDay();
  const todayKeyMap = {
    1: 'senin',
    2: 'selasa',
    3: 'rabu',
    4: 'kamis',
    5: 'jumat',
    6: 'sabtu'
  };
  const todayKey = todayKeyMap[currentDayIndex];

  courses.forEach((course) => {
    const schedules = course.schedules || [];
    schedules.forEach((sch) => {
      if (sch.isActive === false) return;
      const dayKey = dayEnumToKey[sch.dayOfWeek?.toUpperCase()];
      if (!dayKey || !scheduleByDay[dayKey]) return;

      const startTime = sch.startTime ? sch.startTime.substring(0, 5) : '07:30';
      const endTime = sch.endTime ? sch.endTime.substring(0, 5) : '09:00';
      const isCurrentDay = dayKey === todayKey;

      let status = 'upcoming';
      if (isCurrentDay) {
        if (currentTime >= startTime && currentTime <= endTime) {
          status = 'active';
        } else if (currentTime > endTime) {
          status = 'attended';
        }
      }

      scheduleByDay[dayKey].push({
        id: `${course.id}-${sch.id || dayKey}`,
        courseId: course.id,
        subjectId: course.subject_id || course.subject?.id,
        subject: course.subject?.name || course.name || 'Mata Pelajaran',
        shortSubject: course.subject?.code || course.subject?.name || course.name,
        teacher: course.teacher?.fullName || 'Guru Pengampu',
        teacherAvatar: course.teacher?.fullName ? course.teacher.fullName.charAt(0).toUpperCase() : 'G',
        className: course.class?.name || 'Kelas Siswa',
        room: sch.room || course.room || course.class?.name || 'R. Kelas',
        timeSlot: `${startTime} - ${endTime} WITA`,
        startTime,
        endTime,
        period: 'KBM Tatap Muka',
        topic: course.description || 'KBM Tatap Muka Kurikulum Merdeka',
        status,
        color: '#673ab7',
        bgColor: '#ede7f6'
      });
    });
  });

  // Sort each day's schedule chronologically by startTime
  Object.keys(scheduleByDay).forEach((key) => {
    scheduleByDay[key].sort((a, b) => a.startTime.localeCompare(b.startTime));
  });

  // Detect time slot conflicts between schedules on the same day (ISS-023)
  Object.keys(scheduleByDay).forEach((key) => {
    const list = scheduleByDay[key];
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i];
        const b = list[j];
        if (a.startTime < b.endTime && b.startTime < a.endTime) {
          a.hasConflict = true;
          a.conflictWith = a.conflictWith ? [...a.conflictWith, b.subject] : [b.subject];
          b.hasConflict = true;
          b.conflictWith = b.conflictWith ? [...b.conflictWith, a.subject] : [a.subject];
        }
      }
    }
  });

  return scheduleByDay;
}

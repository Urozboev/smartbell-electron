import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';
import isBetween from 'dayjs/plugin/isBetween';

// Dayjs pluginlarini expand qilish
dayjs.extend(duration);
dayjs.extend(isBetween);

/**
 * Calculate school bell schedule based on shift settings
 * @param {Object} settings - Schedule settings
 * @param {string} settings.morningStart - Morning shift start time (HH:mm)
 * @param {string} settings.afternoonStart - Afternoon shift start time (HH:mm)
 * @param {number} settings.lessonsPerShift - Number of lessons per shift
 * @param {number} settings.lessonDuration - Lesson duration in minutes
 * @param {number} settings.shortBreak - Short break duration in minutes
 * @param {number} settings.longBreak - Long break duration in minutes
 * @param {number[]} settings.longBreakAfter - Lesson numbers after which long break occurs
 * @returns {Array} - Array of bell events
 */
export const calculateSchedule = (settings) => {
  const {
    morningStart,
    afternoonStart,
    lessonsPerShift,
    lessonDuration,
    shortBreak,
    longBreak,
    longBreakAfter = []
  } = settings;

  const schedules = [];
  
  // Morning shiftni qayta ishlash
  if (morningStart && morningStart.trim()) {
    schedules.push(...calculateShiftSchedule(
      'Morning',
      morningStart,
      lessonsPerShift,
      lessonDuration,
      shortBreak,
      longBreak,
      longBreakAfter
    ));
  }
  
  // Afternoon shiftni qayta ishlash
  if (afternoonStart && afternoonStart.trim()) {
    schedules.push(...calculateShiftSchedule(
      'Afternoon',
      afternoonStart,
      lessonsPerShift,
      lessonDuration,
      shortBreak,
      longBreak,
      longBreakAfter
    ));
  }
  
  // Vaqt bo'yicha tartiblash
  return schedules.sort((a, b) => {
    if (a.shift !== b.shift) {
      return a.shift === 'Morning' ? -1 : 1;
    }
    return a.timestamp.isBefore(b.timestamp) ? -1 : 1;
  });
};

/**
 * Calculate schedule for a single shift
 */
const calculateShiftSchedule = (shiftName, startTime, lessonsCount, lessonDuration, shortBreak, longBreak, longBreakAfter) => {
  const events = [];
  
  // Vaqtni to'g'ri formatda olish
  let currentTime;
  try {
    // Bugungi sana bilan vaqtni yaratish
    const today = dayjs().format('YYYY-MM-DD');
    currentTime = dayjs(`${today} ${startTime}`);
    
    // Agar vaqt noto'g'ri bo'lsa
    if (!currentTime.isValid()) {
      console.warn(`Invalid time format for ${shiftName} shift: ${startTime}`);
      return events;
    }
  } catch (error) {
    console.error(`Error parsing time for ${shiftName} shift:`, error);
    return events;
  }
  
  for (let lesson = 1; lesson <= lessonsCount; lesson++) {
    const lessonStart = currentTime;
    const lessonEnd = lessonStart.add(lessonDuration, 'minute');
    
    // Dars boshlanishi signalini qo'shish
    events.push({
      id: `${shiftName}-${lesson}-start-${lessonStart.valueOf()}`,
      type: 'Lesson Start',
      time: lessonStart.format('HH:mm'),
      lessonNumber: lesson,
      shift: shiftName,
      timestamp: lessonStart,
      description: `Lesson ${lesson} starts`,
      soundType: 'lesson_start',
      priority: 1
    });
    
    // Dars tugash signalini qo'shish
    events.push({
      id: `${shiftName}-${lesson}-end-${lessonEnd.valueOf()}`,
      type: 'Lesson End',
      time: lessonEnd.format('HH:mm'),
      lessonNumber: lesson,
      shift: shiftName,
      timestamp: lessonEnd,
      description: `Lesson ${lesson} ends`,
      soundType: 'lesson_end',
      priority: 1
    });
    
    // Agar bu oxirgi dars bo'lmasa, tanaffus qo'shish
    if (lesson < lessonsCount) {
      // Tanaffus davomiyligini aniqlash
      const isLongBreak = longBreakAfter.includes(lesson);
      const breakDuration = isLongBreak ? longBreak : shortBreak;
      
      const breakStart = lessonEnd;
      const breakEnd = breakStart.add(breakDuration, 'minute');
      
      // Tanaffus boshlanishi signalini qo'shish
      events.push({
        id: `${shiftName}-${lesson}-break-start-${breakStart.valueOf()}`,
        type: 'Break Start',
        time: breakStart.format('HH:mm'),
        lessonNumber: '-',
        shift: shiftName,
        timestamp: breakStart,
        description: `${isLongBreak ? 'Long' : 'Short'} break starts`,
        soundType: 'break_start',
        priority: 2
      });
      
      // Tanaffus tugashi signalini qo'shish
      events.push({
        id: `${shiftName}-${lesson}-break-end-${breakEnd.valueOf()}`,
        type: 'Break End',
        time: breakEnd.format('HH:mm'),
        lessonNumber: '-',
        shift: shiftName,
        timestamp: breakEnd,
        description: `${isLongBreak ? 'Long' : 'Short'} break ends`,
        soundType: 'break_end',
        priority: 2
      });
      
      // Keyingi dars uchun vaqtni yangilash
      currentTime = breakEnd;
    }
  }
  
  return events;
};

/**
 * Check if current time matches any bell time and return the event
 * @param {Array} schedule - Array of bell events
 * @param {number} toleranceSeconds - Time tolerance in seconds (default: 30)
 * @returns {Object|null} - Matching bell event or null
 */
export const getCurrentBellEvent = (schedule, toleranceSeconds = 30) => {
  if (!schedule || schedule.length === 0) return null;
  
  const now = dayjs();
  const tolerance = dayjs.duration(toleranceSeconds, 'seconds');
  
  for (const event of schedule) {
    const eventTime = event.timestamp;
    
    // Vaqtni tekshirish (tolerance bilan)
    const timeDiff = Math.abs(now.diff(eventTime, 'second'));
    
    if (timeDiff <= toleranceSeconds) {
      return {
        ...event,
        exactMatch: timeDiff === 0,
        timeDiff: timeDiff
      };
    }
  }
  
  return null;
};

/**
 * Get upcoming bell events (next N events)
 * @param {Array} schedule - Array of bell events
 * @param {number} count - Number of upcoming events to return
 * @returns {Array} - Upcoming events
 */
export const getUpcomingEvents = (schedule, count = 5) => {
  if (!schedule || schedule.length === 0) return [];
  
  const now = dayjs();
  const upcoming = schedule.filter(event => 
    event.timestamp.isAfter(now)
  );
  
  return upcoming.slice(0, count);
};

/**
 * Get current lesson based on schedule
 * @param {Array} schedule - Array of bell events
 * @returns {Object|null} - Current lesson info or null
 */
export const getCurrentLesson = (schedule) => {
  if (!schedule || schedule.length === 0) return null;
  
  const now = dayjs();
  const lessonEvents = schedule.filter(event => 
    event.type.includes('Lesson') && !event.type.includes('End')
  );
  
  for (let i = lessonEvents.length - 1; i >= 0; i--) {
    const lessonStart = lessonEvents[i].timestamp;
    const lessonDuration = 45; // Default, settings dan olish kerak
    const lessonEnd = lessonStart.add(lessonDuration, 'minute');
    
    if (now.isBetween(lessonStart, lessonEnd)) {
      return {
        lessonNumber: lessonEvents[i].lessonNumber,
        shift: lessonEvents[i].shift,
        startTime: lessonStart.format('HH:mm'),
        endTime: lessonEnd.format('HH:mm'),
        timeRemaining: lessonEnd.diff(now, 'minute')
      };
    }
  }
  
  return null;
};

/**
 * Validate schedule settings
 * @param {Object} settings - Schedule settings
 * @returns {Object} - Validation result
 */
export const validateSettings = (settings) => {
  const errors = [];
  const warnings = [];
  
  // Morning shift tekshirish
  if (settings.morningStart) {
    if (!isValidTime(settings.morningStart)) {
      errors.push('Morning start time is invalid');
    }
  }
  
  // Afternoon shift tekshirish
  if (settings.afternoonStart) {
    if (!isValidTime(settings.afternoonStart)) {
      errors.push('Afternoon start time is invalid');
    }
  }
  
  // Darslar soni tekshirish
  if (settings.lessonsPerShift < 1 || settings.lessonsPerShift > 12) {
    errors.push('Lessons per shift must be between 1 and 12');
  }
  
  // Davomiylik tekshirish
  if (settings.lessonDuration < 5 || settings.lessonDuration > 120) {
    errors.push('Lesson duration must be between 5 and 120 minutes');
  }
  
  if (settings.shortBreak < 1 || settings.shortBreak > 30) {
    errors.push('Short break must be between 1 and 30 minutes');
  }
  
  if (settings.longBreak < 1 || settings.longBreak > 60) {
    errors.push('Long break must be between 1 and 60 minutes');
  }
  
  // Uzoq tanaffuslar tekshirish
  if (settings.longBreakAfter) {
    settings.longBreakAfter.forEach((lesson, index) => {
      if (lesson < 1 || lesson > settings.lessonsPerShift) {
        errors.push(`Long break after lesson ${lesson} is invalid`);
      }
    });
    
    // Takroriy qiymatlarni tekshirish
    const uniqueLessons = [...new Set(settings.longBreakAfter)];
    if (uniqueLessons.length !== settings.longBreakAfter.length) {
      warnings.push('Duplicate long break lessons detected');
    }
  }
  
  // Vaqtlar conflict ini tekshirish
  if (settings.morningStart && settings.afternoonStart) {
    const morningTime = dayjs(`2000-01-01 ${settings.morningStart}`);
    const afternoonTime = dayjs(`2000-01-01 ${settings.afternoonStart}`);
    
    if (afternoonTime.isBefore(morningTime.add(6, 'hour'))) {
      warnings.push('Afternoon shift starts too close to morning shift');
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    warnings
  };
};

/**
 * Vaqtni tekshirish
 */
const isValidTime = (timeString) => {
  if (!timeString || typeof timeString !== 'string') return false;
  
  const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
  if (!timeRegex.test(timeString)) return false;
  
  try {
    const [hours, minutes] = timeString.split(':').map(Number);
    return hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59;
  } catch {
    return false;
  }
};

/**
 * Calculate total shift duration
 */
export const calculateShiftDuration = (settings, shift = 'morning') => {
  const startTime = shift === 'morning' ? settings.morningStart : settings.afternoonStart;
  
  if (!startTime) return null;
  
  const totalLessonsDuration = settings.lessonsPerShift * settings.lessonDuration;
  const totalBreaksDuration = calculateTotalBreaksDuration(settings);
  
  return totalLessonsDuration + totalBreaksDuration;
};

/**
 * Calculate total breaks duration
 */
const calculateTotalBreaksDuration = (settings) => {
  const totalBreaks = settings.lessonsPerShift - 1;
  const longBreaksCount = settings.longBreakAfter ? settings.longBreakAfter.length : 0;
  const shortBreaksCount = totalBreaks - longBreaksCount;
  
  return (longBreaksCount * settings.longBreak) + (shortBreaksCount * settings.shortBreak);
};

/**
 * Export schedule to various formats
 */
export const exportSchedule = {
  toCSV: (schedule) => {
    const headers = ['Shift', 'Type', 'Time', 'Lesson', 'Description'];
    const rows = schedule.map(event => [
      event.shift,
      event.type,
      event.time,
      event.lessonNumber,
      event.description
    ]);
    
    return [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');
  },
  
  toJSON: (schedule) => {
    return JSON.stringify(schedule, null, 2);
  },
  
  toHTML: (schedule) => {
    const grouped = schedule.reduce((acc, event) => {
      if (!acc[event.shift]) acc[event.shift] = [];
      acc[event.shift].push(event);
      return acc;
    }, {});
    
    let html = '<!DOCTYPE html><html><head><title>SmartBell Schedule</title>';
    html += '<style>table { border-collapse: collapse; width: 100%; } th, td { border: 1px solid #ddd; padding: 8px; text-align: left; } th { background-color: #f2f2f2; }</style>';
    html += '</head><body><h1>SmartBell Schedule</h1>';
    
    for (const [shift, events] of Object.entries(grouped)) {
      html += `<h2>${shift} Shift</h2>`;
      html += '<table><tr><th>Time</th><th>Type</th><th>Lesson</th><th>Description</th></tr>';
      
      events.forEach(event => {
        html += `<tr>
          <td>${event.time}</td>
          <td>${event.type}</td>
          <td>${event.lessonNumber}</td>
          <td>${event.description}</td>
        </tr>`;
      });
      
      html += '</table>';
    }
    
    html += '</body></html>';
    return html;
  }
};
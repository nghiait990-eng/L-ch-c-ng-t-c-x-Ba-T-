/**
 * Date utility functions for UBND Xã Ba Tơ Weekly Schedule
 */

export function getWeekNumber(date: Date = new Date()): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
}

export function formatDateVN(date: Date): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

export interface DayDetail {
  dayName: string; // 'Thứ Hai', 'Thứ Ba', ...
  dateStr: string; // '03/11/2026'
  fullLabel: string; // 'Thứ Hai, 03/11/2026'
  formDisplay: string; // 'Thứ Hai\nngày 03/11/2026'
  dateObj: Date;
}

/**
 * Calculates start date, end date, and detail for each day of any given week of any year
 */
export function getWeekDates(year: number, weekNumber: number): {
  startDate: string;
  endDate: string;
  days: DayDetail[];
} {
  // ISO-8601 week calculation:
  // Jan 4th is always in week 1
  const simple = new Date(Date.UTC(year, 0, 4));
  const dayOfWeek = simple.getUTCDay() || 7;
  // Monday of Week 1
  const week1Monday = new Date(simple.getTime() - (dayOfWeek - 1) * 86400000);
  // Monday of target week
  const targetMonday = new Date(week1Monday.getTime() + (weekNumber - 1) * 7 * 86400000);

  const dayNames = [
    'Thứ Hai',
    'Thứ Ba',
    'Thứ Tư',
    'Thứ Năm',
    'Thứ Sáu',
    'Thứ Bảy',
    'Chủ Nhật'
  ];

  const days: DayDetail[] = [];

  for (let i = 0; i < 7; i++) {
    const curDate = new Date(targetMonday.getTime() + i * 86400000);
    const day = String(curDate.getUTCDate()).padStart(2, '0');
    const month = String(curDate.getUTCMonth() + 1).padStart(2, '0');
    const y = curDate.getUTCFullYear();
    const dateFormatted = `${day}/${month}/${y}`;

    days.push({
      dayName: dayNames[i],
      dateStr: dateFormatted,
      fullLabel: `${dayNames[i]}, ${dateFormatted}`,
      formDisplay: `${dayNames[i]}\nngày ${dateFormatted}`,
      dateObj: curDate
    });
  }

  return {
    startDate: days[0].dateStr,
    endDate: days[6].dateStr,
    days
  };
}

export function getWeekKey(year: number, weekNumber: number): string {
  return `${year}-W${weekNumber}`;
}

export interface WeekOption {
  key: string;
  year: number;
  weekNumber: number;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
}

/**
 * Returns a list of week options centered around current week or specified week
 */
export function getWeekOptions(yearOrDate: number | Date = new Date(), countAround: number = 10): WeekOption[] {
  let targetYear: number;
  let currentWeekNum: number;

  const now = new Date();
  const currentWeek = getWeekNumber(now);
  const currentYear = now.getFullYear();

  if (typeof yearOrDate === 'number') {
    targetYear = yearOrDate;
    currentWeekNum = targetYear === currentYear ? currentWeek : 44;
  } else {
    targetYear = yearOrDate.getFullYear();
    currentWeekNum = getWeekNumber(yearOrDate);
  }

  const options: WeekOption[] = [];
  const startWeek = Math.max(1, currentWeekNum - Math.floor(countAround / 2));
  const endWeek = Math.min(52, startWeek + countAround - 1);

  for (let w = startWeek; w <= endWeek; w++) {
    const info = getWeekDates(targetYear, w);
    options.push({
      key: getWeekKey(targetYear, w),
      year: targetYear,
      weekNumber: w,
      startDate: info.startDate,
      endDate: info.endDate,
      isCurrent: targetYear === currentYear && w === currentWeek
    });
  }

  return options;
}

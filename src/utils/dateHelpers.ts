import { Weekday } from '../types/habit';

export const ALL_WEEKDAYS: Weekday[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const WORKDAYS: Weekday[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const WEEKDAY_LONG = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const WEEKDAY_SHORT: Weekday[] = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function formatIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y || 2026, (m || 1) - 1, d || 1);
}

export function getTodayIso(): string {
  return formatIsoDate(new Date());
}

export function addDaysIso(iso: string, deltaDays: number): string {
  const date = parseIsoDate(iso);
  date.setDate(date.getDate() + deltaDays);
  return formatIsoDate(date);
}

export function getWeekdayShort(iso: string): Weekday {
  return WEEKDAY_SHORT[parseIsoDate(iso).getDay()];
}

export function formatFullDisplayDate(iso: string): string {
  const date = parseIsoDate(iso);
  return `${WEEKDAY_LONG[date.getDay()]}, ${MONTH_NAMES[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

export function formatShortDisplayDate(iso: string): string {
  const date = parseIsoDate(iso);
  return `${WEEKDAY_LONG[date.getDay()]}, ${MONTH_NAMES[date.getMonth()].slice(0, 3)} ${date.getDate()}, ${date.getFullYear()}`;
}

export function getMonthYearLabel(year: number, monthIndex: number): string {
  return `${MONTH_NAMES[monthIndex]} ${year}`;
}

export function getShortMonthLabel(monthIndex: number): string {
  return MONTH_NAMES[monthIndex].slice(0, 3);
}

export function getGreetingByTime(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

/**
 * Returns the Monday..Sunday 7-day window containing the given ISO date.
 */
export function getWeekDatesForIso(anchorIso: string): { label: Weekday; iso: string }[] {
  const anchor = parseIsoDate(anchorIso);
  const mondayOffset = (anchor.getDay() + 6) % 7; // 0 for Mon .. 6 for Sun
  const monday = new Date(anchor);
  monday.setDate(anchor.getDate() - mondayOffset);

  return ALL_WEEKDAYS.map((label, idx) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + idx);
    return { label, iso: formatIsoDate(d) };
  });
}

export function formatWeekRangeLabel(weekDates: { iso: string }[]): string {
  if (weekDates.length === 0) return '';
  const start = parseIsoDate(weekDates[0].iso);
  const end = parseIsoDate(weekDates[weekDates.length - 1].iso);
  const startMonth = MONTH_NAMES[start.getMonth()].slice(0, 3);
  const endMonth = MONTH_NAMES[end.getMonth()].slice(0, 3);
  if (startMonth === endMonth) {
    return `${startMonth} ${start.getDate()} – ${end.getDate()}`;
  }
  return `${startMonth} ${start.getDate()} – ${endMonth} ${end.getDate()}`;
}

/**
 * The times the studio offers for a call, before any calendar is asked:
 * working days at 10:00, 13:00 and 17:00 Belgrade time, starting two days
 * after today. Used by the browser (src/scripts/slots.ts) and by the server
 * (src/lib/calendar.ts), so both always offer the same grid. No Node imports.
 */

export const STUDIO_TZ = 'Europe/Belgrade';
export const HOURS = [10, 13, 17];
/** How many days of times the visitor is shown. */
export const DAYS = 5;
/** A call takes up to an hour, so a time is free only if the whole hour is. */
export const SLOT_MINUTES = 60;

/**
 * Calendar days between the day the visitor opens the site and the first
 * bookable day: two days for the specialist to read what was sent, review files
 * and prepare a draft for the call.
 */
export const LEAD_DAYS = 2;

/**
 * Serbian public holidays on which the studio does not take calls
 * (non-working days by law; Orthodox Easter dates per year).
 * Extend every year.
 */
const HOLIDAYS = new Set([
  '2026-12-31', // not a holiday, but no calls on New Year's Eve
  '2027-01-01', '2027-01-02', '2027-01-07',
  '2027-02-15', '2027-02-16',
  '2027-04-30', '2027-05-01', '2027-05-02', '2027-05-03',
  '2027-11-11',
  '2028-01-01', '2028-01-02', '2028-01-07',
]);

/** Date in Belgrade as YYYY-MM-DD. */
function belgradeDay(date: Date) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: STUDIO_TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
}

/** A calendar day in Belgrade, as a UTC midnight, so stepping by days ignores the visitor's time zone. */
type Day = Date;
const dayKey = (d: Day) => d.toISOString().slice(0, 10);
function isWorkingDay(day: Day) {
  const weekday = day.getUTCDay();
  return weekday !== 0 && weekday !== 6 && !HOLIDAYS.has(dayKey(day));
}

/** UTC instant of a wall-clock time in a given time zone. */
function zonedTime(y: number, m: number, d: number, h: number, tz: string) {
  const guess = Date.UTC(y, m, d, h);
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
  }).formatToParts(new Date(guess));
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'));
  return new Date(guess - (asUtc - guess));
}

/**
 * The next `count` working days of call times, each day a list of start
 * instants. The first day is two days from today as it is in Belgrade,
 * wherever the visitor is; weekends and holidays are skipped from there.
 */
export function gridDays(now: Date, count: number = DAYS): Date[][] {
  const days: Date[][] = [];
  const [y, m, d] = belgradeDay(now).split('-').map(Number);
  const cursor: Day = new Date(Date.UTC(y, m - 1, d + LEAD_DAYS));
  while (days.length < count) {
    if (isWorkingDay(cursor)) {
      days.push(HOURS.map((h) => zonedTime(cursor.getUTCFullYear(), cursor.getUTCMonth(), cursor.getUTCDate(), h, STUDIO_TZ)));
    }
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return days;
}

/**
 * What the times on screen are:
 *   live       free in the consultant's calendar when the page asked
 *   example    no calendar is connected: the plain grid
 *   unchecked  a calendar is connected but could not be read just now: the plain grid
 *   full       the calendar has no free time in the weeks ahead: the plain grid, as a wish
 */
export type SlotState = 'live' | 'example' | 'unchecked' | 'full';

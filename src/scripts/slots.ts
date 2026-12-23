/**
 * Time-slot picker for "Book a call".
 *
 * The calendar is not connected yet, so `getAvailability()` returns EXAMPLE
 * slots: working days at 10:00, 13:00 and 17:00 Belgrade time, shown in the
 * visitor's own time zone. When a booking provider is connected, replace
 * `getAvailability()` with a call to it and keep the rest.
 *
 * Preparation time: the first slot is two days after the day the visitor
 * opens the site (`LEAD_DAYS`), so the specialist can read what was sent and
 * come to the call with a draft.
 */

export interface Slot {
  start: Date;
}

const STUDIO_TZ = 'Europe/Belgrade';
const HOURS = [10, 13, 17];
const DAYS = 5;

/**
 * Serbian public holidays on which the studio does not take calls
 * (non-working days by law; Orthodox Easter dates per year).
 * Extend every year, or let the booking provider's calendar handle it.
 */
const HOLIDAYS = new Set([
  '2026-12-31', // not a holiday, but no calls on New Year's Eve
  '2027-01-01', '2027-01-02', '2027-01-07',
  '2027-02-15', '2027-02-16',
  '2027-04-30', '2027-05-01', '2027-05-02', '2027-05-03',
  '2027-11-11',
  '2028-01-01', '2028-01-02', '2028-01-07',
]);

/**
 * Calendar days between the day the visitor opens the site and the first
 * bookable day: two days for the specialist to read what was sent, review files
 * and prepare a draft for the call.
 */
export const LEAD_DAYS = 2;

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

export async function getAvailability(_family: string): Promise<{ example: boolean; days: Slot[][] }> {
  const days: Slot[][] = [];
  // The first day is two days from today, as it is in Belgrade wherever the
  // visitor is; weekends and holidays are skipped from there.
  const [y, m, d] = belgradeDay(new Date()).split('-').map(Number);
  const cursor: Day = new Date(Date.UTC(y, m - 1, d + LEAD_DAYS));
  const step = () => cursor.setUTCDate(cursor.getUTCDate() + 1);
  while (days.length < DAYS) {
    if (isWorkingDay(cursor)) {
      days.push(HOURS.map((h) => ({ start: zonedTime(cursor.getUTCFullYear(), cursor.getUTCMonth(), cursor.getUTCDate(), h, STUDIO_TZ) })));
    }
    step();
  }
  return { example: true, days };
}

export function visitorTimeZone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone.replace(/_/g, ' ');
}

export function formatSlot(slot: Slot, locale: string) {
  return new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(slot.start);
}

/**
 * Renders day columns with time buttons into `root` (a radio group).
 * Calls `onPick` with the chosen slot.
 */
export async function renderSlots(
  root: HTMLElement,
  opts: { family: string; locale: string; name: string },
  onPick: (slot: Slot) => void,
) {
  const { days } = await getAvailability(opts.family);
  const dayFmt = new Intl.DateTimeFormat(opts.locale, { weekday: 'short', day: 'numeric', month: 'short' });
  const timeFmt = new Intl.DateTimeFormat(opts.locale, { hour: '2-digit', minute: '2-digit' });
  root.replaceChildren();
  days.forEach((day, di) => {
    const col = document.createElement('div');
    col.className = 'slot-day';
    const head = document.createElement('p');
    head.className = 'slot-date';
    head.textContent = dayFmt.format(day[0].start);
    col.append(head);
    day.forEach((slot, si) => {
      const id = `${opts.name}-${di}-${si}`;
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = opts.name;
      input.id = id;
      input.value = slot.start.toISOString();
      input.className = 'visually-hidden';
      input.addEventListener('change', () => onPick(slot));
      const label = document.createElement('label');
      label.htmlFor = id;
      label.className = 'slot';
      label.textContent = timeFmt.format(slot.start);
      label.setAttribute('aria-label', `${dayFmt.format(slot.start)} ${timeFmt.format(slot.start)}`);
      col.append(input, label);
    });
    root.append(col);
  });
}

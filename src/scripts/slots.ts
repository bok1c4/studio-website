/**
 * Time-slot picker for "Book a call".
 *
 * The times come from GET /api/slots/, which leaves out the hours when the
 * consultant for that area is busy in Google Calendar (src/lib/calendar.ts).
 * Without a connected calendar, or when the server cannot be reached, the
 * plain grid is shown (src/lib/slot-grid.ts) and the note above the times says
 * what they are. Times are shown in the visitor's own time zone.
 */
import { gridDays, LEAD_DAYS, type SlotState } from '../lib/slot-grid';

export { LEAD_DAYS, type SlotState };

export interface Slot {
  start: Date;
}

const STATES: SlotState[] = ['live', 'example', 'unchecked', 'full'];

export async function getAvailability(family: string): Promise<{ state: SlotState; days: Slot[][] }> {
  try {
    const res = await fetch(`/api/slots/?area=${encodeURIComponent(family)}`, { headers: { accept: 'application/json' } });
    if (res.ok) {
      const data = (await res.json()) as { state?: SlotState; days?: string[][] };
      const days = (data.days ?? []).map((day) => day.map((iso) => ({ start: new Date(iso) })).filter((slot) => !Number.isNaN(slot.start.getTime()))).filter((day) => day.length > 0);
      if (days.length > 0 && data.state && STATES.includes(data.state)) return { state: data.state, days };
    }
  } catch {
    // Offline or the server is down: fall through to the plain grid.
  }
  return { state: 'example', days: gridDays(new Date()).map((day) => day.map((start) => ({ start }))) };
}

export function visitorTimeZone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone.replace(/_/g, ' ');
}

export function formatSlot(slot: Slot, locale: string) {
  return new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(slot.start);
}

/**
 * Renders day columns with time buttons into `root` (a radio group).
 * Calls `onPick` with the chosen slot and returns what the times are.
 */
export async function renderSlots(
  root: HTMLElement,
  opts: { family: string; locale: string; name: string; note?: HTMLElement | null },
  onPick: (slot: Slot) => void,
): Promise<SlotState> {
  const { state, days } = await getAvailability(opts.family);
  // The note above the times carries one text per state (data-live, data-example, ...).
  const text = opts.note?.dataset[state];
  if (opts.note && text) opts.note.textContent = text;
  // Free times are good news, not a warning.
  opts.note?.classList.toggle('notice-live', state === 'live');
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
  return state;
}

/**
 * Free and busy times from Google Calendar, read-only.
 *
 * The server asks Google when the consultants are busy and leaves those times
 * out of the booking form. It reads only "busy from, busy to": no event titles,
 * no guests. Nothing about the visitor is sent to Google, and nothing is
 * written to any calendar. The request still goes to Discord and a person
 * confirms the time by email.
 *
 * Which calendar is asked depends on the area of the request:
 *   CALENDAR_SOFTWARE_IDS   software engineering, and "not sure yet"
 *   CALENDAR_CREATIVE_IDS   design and branding, video, photography
 * Each is one calendar ID or several separated by commas; with several, a time
 * is offered only when all of them are free.
 *
 * The Google service account key (JSON) comes from one of two settings:
 *   GOOGLE_CALENDAR_KEY_JSON   the content of the key file, as it is or in base64
 *                              (for a host with variables and no files, such as Railway)
 *   GOOGLE_CALENDAR_KEY_FILE   the path of the key file
 * The first one that is set is used.
 * Each calendar is shared with that account's address as "See only free/busy".
 * Off until a key and at least one calendar ID are set (docs/CALENDAR.md).
 */
import fs from 'node:fs';
import crypto from 'node:crypto';
import { env } from './env';
import { DAYS, SLOT_MINUTES, gridDays, type SlotState } from './slot-grid';

const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const FREEBUSY_URL = 'https://www.googleapis.com/calendar/v3/freeBusy';
const SCOPE = 'https://www.googleapis.com/auth/calendar.freebusy';
/**
 * How long an answer from Google is reused, so visitors cannot make the server
 * ask it on every page view: five minutes, or CALENDAR_CACHE_SECONDS (0 to 3600).
 */
function cacheMs() {
  const seconds = Number(env('CALENDAR_CACHE_SECONDS') ?? 300);
  return Number.isFinite(seconds) && seconds >= 0 && seconds <= 3600 ? seconds * 1000 : 300_000;
}
/** Working days searched for free times before the calendar counts as full. */
const HORIZON_DAYS = 15;
const TIMEOUT_MS = 8000;

const CREATIVE = new Set(['design-branding', 'video-editing', 'photography']);
type Group = 'software' | 'creative';
const groupOf = (area: string): Group => (CREATIVE.has(area) ? 'creative' : 'software');

function calendarIds(group: Group): string[] {
  const raw = env(group === 'creative' ? 'CALENDAR_CREATIVE_IDS' : 'CALENDAR_SOFTWARE_IDS') ?? '';
  return raw
    .split(',')
    .map((id) => id.trim())
    .filter((id) => id.length > 0 && id.length <= 200 && !/\s/.test(id));
}

interface Key {
  email: string;
  privateKey: string;
}
/**
 * The two fields the server needs from a key file's text. A host's variable
 * editor may turn the "\n" inside the private key into real line breaks, which
 * is no longer JSON, so when the text does not parse the fields are picked out.
 */
function parseKey(text: string): Key | null {
  let email: unknown;
  let privateKey: unknown;
  try {
    ({ client_email: email, private_key: privateKey } = JSON.parse(text) as { client_email?: unknown; private_key?: unknown });
  } catch {
    email = /"client_email"\s*:\s*"([^"\s]+)"/.exec(text)?.[1];
    privateKey = /"private_key"\s*:\s*"(-----BEGIN [A-Z ]*PRIVATE KEY-----[^"]+?-----END [A-Z ]*PRIVATE KEY-----(?:\\n|\s)*)"/.exec(text)?.[1]?.replace(/\\n/g, '\n');
  }
  return typeof email === 'string' && typeof privateKey === 'string' ? { email, privateKey } : null;
}

let key: { source: string; value: Key | null } | null = null;
/** Reads the service account key once. The key itself is never logged. */
function serviceKey(): Key | null {
  const inline = env('GOOGLE_CALENDAR_KEY_JSON');
  const file = env('GOOGLE_CALENDAR_KEY_FILE');
  if (!inline && !file) return null;
  const source = inline ? `variable:${crypto.createHash('sha256').update(inline).digest('hex')}` : `file:${file}`;
  if (key?.source === source) return key.value;
  const name = inline ? 'GOOGLE_CALENDAR_KEY_JSON' : 'the key file';
  let value: Key | null = null;
  try {
    const text = inline ? (inline.startsWith('{') ? inline : Buffer.from(inline, 'base64').toString('utf8')) : fs.readFileSync(file as string, 'utf8');
    value = parseKey(text);
    if (!value) console.error(`calendar: ${name} has no client_email or private_key`);
  } catch {
    console.error(`calendar: ${name} could not be read`);
  }
  key = { source, value };
  return value;
}

/** True when a calendar is connected for this area. */
export function calendarOn(area: string): boolean {
  return calendarIds(groupOf(area)).length > 0 && serviceKey() !== null;
}

const b64 = (data: string | Buffer) => Buffer.from(data).toString('base64url');
let token: { value: string; until: number; email: string } | null = null;
async function accessToken(k: Key): Promise<string> {
  const now = Date.now();
  if (token && token.email === k.email && token.until > now + 60_000) return token.value;
  const iat = Math.floor(now / 1000);
  const unsigned = `${b64(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))}.${b64(JSON.stringify({ iss: k.email, scope: SCOPE, aud: TOKEN_URL, iat, exp: iat + 3600 }))}`;
  const assertion = `${unsigned}.${b64(crypto.sign('RSA-SHA256', Buffer.from(unsigned), k.privateKey))}`;
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`token ${res.status}`);
  const data = (await res.json()) as { access_token?: unknown; expires_in?: unknown };
  if (typeof data.access_token !== 'string') throw new Error('token missing');
  const seconds = typeof data.expires_in === 'number' && data.expires_in > 0 ? data.expires_in : 3600;
  token = { value: data.access_token, until: now + seconds * 1000, email: k.email };
  return token.value;
}

/** A busy period as [start, end) in milliseconds. */
type Busy = [number, number];
const cache = new Map<Group, { at: number; from: number; to: number; busy: Busy[] }>();

/**
 * Busy periods of every calendar of a group between two instants. Throws when
 * Google cannot be reached or does not know one of the calendars: a calendar
 * that was never shared must not look like a free one.
 */
async function busyTimes(group: Group, from: number, to: number): Promise<Busy[]> {
  const hit = cache.get(group);
  if (hit && Date.now() - hit.at < cacheMs() && hit.from <= from && hit.to >= to) return hit.busy;
  const k = serviceKey();
  const ids = calendarIds(group);
  if (!k || ids.length === 0) throw new Error('off');
  const res = await fetch(FREEBUSY_URL, {
    method: 'POST',
    headers: { authorization: `Bearer ${await accessToken(k)}`, 'content-type': 'application/json' },
    body: JSON.stringify({ timeMin: new Date(from).toISOString(), timeMax: new Date(to).toISOString(), items: ids.map((id) => ({ id })) }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`freeBusy ${res.status}`);
  const data = (await res.json()) as { calendars?: Record<string, { busy?: { start?: string; end?: string }[]; errors?: { reason?: string }[] }> };
  const busy: Busy[] = [];
  for (const id of ids) {
    const calendar = data.calendars?.[id];
    if (!calendar || calendar.errors?.length) throw new Error(`calendar ${calendar?.errors?.[0]?.reason ?? 'missing'}`);
    for (const period of calendar.busy ?? []) {
      const start = Date.parse(period.start ?? '');
      const end = Date.parse(period.end ?? '');
      if (Number.isFinite(start) && Number.isFinite(end) && end > start) busy.push([start, end]);
    }
  }
  cache.set(group, { at: Date.now(), from, to, busy });
  return busy;
}

const SLOT_MS = SLOT_MINUTES * 60 * 1000;
const isFree = (start: number, busy: Busy[]) => !busy.some(([from, to]) => start < to && start + SLOT_MS > from);
let lastError = 0;
/** Logs a failure at most once a minute, without any key or calendar address. */
function note(err: unknown) {
  if (Date.now() - lastError < 60_000) return;
  lastError = Date.now();
  console.error(`calendar: could not read free times (${err instanceof Error ? err.message : 'error'})`);
}

/** The times to offer for an area, as ISO instants per day, and what they are. */
export async function availability(area: string, now = new Date()): Promise<{ state: SlotState; days: string[][] }> {
  const plain = (state: SlotState) => ({ state, days: gridDays(now, DAYS).map((day) => day.map((t) => t.toISOString())) });
  if (!calendarOn(area)) return plain('example');
  const grid = gridDays(now, HORIZON_DAYS);
  try {
    const busy = await busyTimes(groupOf(area), grid[0][0].getTime(), grid[grid.length - 1].at(-1)!.getTime() + SLOT_MS);
    const days = grid
      .map((day) => day.filter((t) => isFree(t.getTime(), busy)).map((t) => t.toISOString()))
      .filter((day) => day.length > 0)
      .slice(0, DAYS);
    return days.length > 0 ? { state: 'live', days } : plain('full');
  } catch (err) {
    note(err);
    return plain('unchecked');
  }
}

/**
 * Whether a chosen time is still free, for the note the team reads with a
 * request: 'off' when no calendar is connected, 'unknown' when it could not be read.
 */
export async function slotCheck(area: string, iso: string): Promise<'free' | 'busy' | 'unknown' | 'off'> {
  if (!calendarOn(area)) return 'off';
  const start = Date.parse(iso);
  if (!Number.isFinite(start)) return 'unknown';
  try {
    // Asked fresh for this one hour, so a time taken in the last minutes shows as busy.
    cache.delete(groupOf(area));
    return isFree(start, await busyTimes(groupOf(area), start, start + SLOT_MS)) ? 'free' : 'busy';
  } catch (err) {
    note(err);
    return 'unknown';
  }
}

/**
 * Keeps large files inside the free tier of object storage without anyone
 * watching it. R2 has no spending cap, so every limit is enforced here, before
 * an upload address is given out (src/pages/api/upload.ts):
 *
 * 1. The fuller the bucket, the smaller the files it takes: the full limit
 *    below half of the cap, half of it up to 80 %, a quarter above that, and
 *    nothing at the cap.
 * 2. Addresses already given out count as used until they expire, so many
 *    requests at once cannot overshoot the cap together.
 * 3. One visitor and the whole site each have a daily amount.
 * 4. The team gets a Discord post when the bucket passes 50 %, 80 % and 100 %,
 *    at most once a day per level.
 *
 * Counters are in memory: they reset on restart and are not shared between
 * servers (same as the request limits in limits.ts). The cap itself is read
 * from the bucket, so a restart never loses it.
 */
import { discordConfig, sendPost } from './discord';

const MB = 1024 * 1024;
const DAY = 24 * 60 * 60 * 1000;
/** As long as an upload address is valid. */
const RESERVE_MS = 30 * 60 * 1000;
export const VISITOR_DAILY = 400 * MB;
export const SITE_DAILY = 2048 * MB;

export type Level = 0 | 50 | 80 | 100;

/** How full the bucket is, as the highest threshold passed. */
export function levelOf(used: number, cap: number): Level {
  const part = used / cap;
  return part >= 1 ? 100 : part >= 0.8 ? 80 : part >= 0.5 ? 50 : 0;
}

/** The largest single file accepted at this level. */
export function fileLimitAt(level: Level, maxFile: number) {
  return level === 100 ? 0 : level === 80 ? Math.floor(maxFile / 4) : level === 50 ? Math.floor(maxFile / 2) : maxFile;
}

interface Entry {
  at: number;
  bytes: number;
  who: string;
  /** Object keys this grant covers, with their sizes. */
  keys: Map<string, number>;
}
let reserved: Entry[] = [];
let granted: Entry[] = [];

function prune(now: number) {
  reserved = reserved.filter((e) => e.at + RESERVE_MS > now);
  granted = granted.filter((e) => e.at + DAY > now);
}
const sum = (list: Entry[]) => list.reduce((n, e) => n + e.bytes, 0);

/** Bytes promised to uploads that may still be on their way: granted, not expired and not in the bucket yet. */
export function reservedBytes(stored: Set<string>, now = Date.now()) {
  prune(now);
  let total = 0;
  for (const e of reserved) for (const [key, size] of e.keys) if (!stored.has(key)) total += size;
  return total;
}

/** Whether this visitor, or the site, has used up today's amount. */
export function overDaily(who: string, bytes: number, now = Date.now()) {
  prune(now);
  return sum(granted.filter((e) => e.who === who)) + bytes > VISITOR_DAILY || sum(granted) + bytes > SITE_DAILY;
}

/** Records what was just granted. */
export function record(who: string, files: { key: string; size: number }[], now = Date.now()) {
  const entry = { at: now, bytes: files.reduce((n, f) => n + f.size, 0), who, keys: new Map(files.map((f) => [f.key, f.size])) };
  reserved.push(entry);
  granted.push(entry);
}

const warned = new Map<Level, number>();
const gb = (n: number) => (n / 1024 / MB).toFixed(1).replace('.', ',');

/** Tells the team once a day per level that the bucket is filling up. Never throws. */
export async function warnTeam(level: Level, used: number, cap: number, maxFile: number, now = Date.now()) {
  if (level === 0 || (warned.get(level) ?? 0) + DAY > now) return;
  const cfg = discordConfig();
  if (!cfg) return;
  warned.set(level, now);
  const limit = fileLimitAt(level, maxFile);
  const state =
    level === 100
      ? 'Novi veliki fajlovi se odbijaju dok se nešto ne obriše. Posetilac dobija poruku da podeli link.'
      : `Dok se ne isprazni, najveći fajl koji primamo je ${Math.round(limit / MB)} MB.`;
  try {
    await sendPost(cfg, {
      kind: 'system',
      title: `Skladište za velike fajlove: ${level} %`,
      summary: [
        `**Skladište za velike fajlove je prešlo ${level} %**`,
        `Zauzeto: ${gb(used)} GB od ${gb(cap)} GB (besplatno je 10 GB).`,
        state,
        'Fajlovi se sami brišu posle 14 dana. Ako treba prostor ranije, obrišite stare fajlove u Cloudflare R2.',
      ].join('\n'),
      messages: [],
      uploads: [],
    });
  } catch {
    warned.delete(level);
    console.error('r2: the storage warning could not be posted');
  }
}

/** For tests. */
export function resetBudget() {
  reserved = [];
  granted = [];
  warned.clear();
}

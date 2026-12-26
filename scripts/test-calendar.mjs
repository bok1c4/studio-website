// Free times from Google Calendar (src/lib/calendar.ts, GET /api/slots/),
// against the built server with a fake Google and a fake Discord. No real key
// and no network: the service account key is made here and thrown away.
//
//   npm run build && node scripts/test-calendar.mjs
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { freePort } from './free-port.mjs';

const PORT = await freePort(5900, 400);
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'calendar-test-'));
const FORUM = '100000000000000001';
const SOFT = 'software@example.test';
const DAVID = 'creative-lead@example.test';
const CREW = 'creative-team@group.calendar.example.test';
const ACCOUNT = 'reader@test-project.iam.example.test';

const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
const KEY_FILE = path.join(TMP, 'key.json');
fs.writeFileSync(KEY_FILE, JSON.stringify({ type: 'service_account', client_email: ACCOUNT, private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }) }));
const BROKEN_KEY = path.join(TMP, 'broken.json');
fs.writeFileSync(BROKEN_KEY, '{"client_email": 1}');

Object.assign(process.env, {
  HOST: '127.0.0.1',
  PORT,
  GOOGLE_CALENDAR_KEY_FILE: KEY_FILE,
  CALENDAR_SOFTWARE_IDS: SOFT,
  CALENDAR_CREATIVE_IDS: `${DAVID}, ${CREW}`,
  CALENDAR_CACHE_SECONDS: '0',
  DISCORD_BOT_TOKEN: 'test-token-not-real',
  DISCORD_BRIEFS_CHANNEL_ID: FORUM,
  FILES_DIR: path.join(TMP, 'uploads'),
  FILES_SECRET: crypto.randomBytes(32).toString('hex'),
  SITE_URL: 'https://studio.test',
  // Placeholders, so real values from a local .env are never picked up.
  TURNSTILE_SITE_KEY: 'off',
  TURNSTILE_SECRET_KEY: '',
});

const realFetch = globalThis.fetch;
const google = { tokens: [], asks: [], down: false, unknown: new Set(), busy: {} };
const discord = [];
globalThis.fetch = async (input, init = {}) => {
  const url = new URL(typeof input === 'string' ? input : input.url);
  if (url.hostname === '127.0.0.1') return realFetch(input, init);
  const reply = (status, data) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } });
  if (url.href === 'https://oauth2.googleapis.com/token') {
    const form = new URLSearchParams(String(init.body));
    assert.equal(form.get('grant_type'), 'urn:ietf:params:oauth:grant-type:jwt-bearer');
    const [head, claims, signature] = form.get('assertion').split('.');
    const ok = crypto.verify('RSA-SHA256', Buffer.from(`${head}.${claims}`), publicKey, Buffer.from(signature, 'base64url'));
    google.tokens.push({ header: JSON.parse(Buffer.from(head, 'base64url')), claims: JSON.parse(Buffer.from(claims, 'base64url')), ok });
    return ok ? reply(200, { access_token: 'fake-access-token', expires_in: 3600, token_type: 'Bearer' }) : reply(400, { error: 'invalid_grant' });
  }
  if (url.href === 'https://www.googleapis.com/calendar/v3/freeBusy') {
    const body = JSON.parse(String(init.body));
    google.asks.push({ auth: new Headers(init.headers).get('authorization'), body });
    if (google.down) return reply(500, { error: 'down' });
    const calendars = {};
    for (const { id } of body.items) calendars[id] = google.unknown.has(id) ? { errors: [{ domain: 'global', reason: 'notFound' }], busy: [] } : { busy: google.busy[id] ?? [] };
    return reply(200, { kind: 'calendar#freeBusy', timeMin: body.timeMin, timeMax: body.timeMax, calendars });
  }
  assert.equal(url.origin, 'https://discord.com', `unexpected outside request to ${url.origin}`);
  const p = url.pathname.replace('/api/v10', '');
  const call = { method: init.method ?? 'GET', path: p, json: init.body instanceof FormData ? JSON.parse(String(init.body.get('payload_json'))) : init.body ? JSON.parse(String(init.body)) : null };
  discord.push(call);
  if (call.method === 'GET' && p === `/channels/${FORUM}`) return reply(200, { type: 15 });
  if (/\/threads$/.test(p)) return reply(201, { id: String(500000000000000000n + BigInt(discord.length)), type: 11 });
  if (/\/messages$/.test(p)) return reply(200, { id: String(600000000000000000n + BigInt(discord.length)) });
  return reply(404, { code: 10003, message: 'Unknown Channel' });
};

await import('../dist/server/entry.mjs');
const base = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 50; i++) {
  try {
    await realFetch(`${base}/en/`);
    break;
  } catch {
    await new Promise((r) => setTimeout(r, 100));
  }
}

let visitor = 0;
async function slots(area) {
  visitor += 1;
  const res = await realFetch(`${base}/api/slots/${area === undefined ? '' : `?area=${encodeURIComponent(area)}`}`, { headers: { 'x-forwarded-for': `10.1.0.${visitor}` } });
  return { status: res.status, cache: res.headers.get('cache-control'), ...(await res.json()) };
}
async function book(service, slot) {
  visitor += 1;
  const f = new FormData();
  const fields = { kind: 'booking', service, audience: 'business', description: 'We need a booking app for our gym, with a calendar and payments.', name: 'Test Visitor', email: 'visitor@example.org', language: 'sr', page: 'sr', slot, tz: 'Europe/Belgrade', website: '' };
  for (const [k, v] of Object.entries(fields)) f.append(k, v);
  const from = discord.length;
  const res = await realFetch(`${base}/api/brief/`, { method: 'POST', body: f, headers: { origin: base, 'x-forwarded-for': `10.2.0.${visitor}` } });
  return { status: res.status, text: discord.slice(from).filter((c) => c.json?.content || c.json?.message?.content).map((c) => c.json.content ?? c.json.message.content).join('\n') };
}
const hour = 3600_000;
const at = (iso, minutes = 0) => new Date(Date.parse(iso) + minutes * 60_000).toISOString();
const flat = (days) => days.flat();
const passed = (what) => console.log(`ok  ${what}`);

try {
  // 1. No calendar for the area: the plain grid, marked as an example.
  const savedSoft = process.env.CALENDAR_SOFTWARE_IDS;
  process.env.CALENDAR_SOFTWARE_IDS = '';
  let r = await slots('software-engineering');
  assert.equal(r.status, 200);
  assert.equal(r.cache, 'no-store');
  assert.equal(r.state, 'example');
  assert.equal(r.days.length, 5);
  assert.ok(r.days.every((day) => day.length === 3));
  assert.equal(google.asks.length, 0, 'Google is not asked when no calendar is set');
  const grid = r.days;
  // The first time is at least a day ahead and every time is on a weekday in Belgrade.
  assert.ok(Date.parse(grid[0][0]) - Date.now() > 20 * hour);
  for (const iso of flat(grid)) {
    const weekday = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Belgrade', weekday: 'short' }).format(new Date(iso));
    assert.ok(!['Sat', 'Sun'].includes(weekday), `${iso} is on a ${weekday}`);
    const h = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Belgrade', hour: '2-digit', hourCycle: 'h23' }).format(new Date(iso)));
    assert.ok([10, 13, 17].includes(h), `${iso} is at ${h}:00 in Belgrade`);
  }
  process.env.CALENDAR_SOFTWARE_IDS = savedSoft;
  passed('no calendar: plain grid, marked as an example, Google not asked');

  // 2. Free calendar: the same grid, now live. One signed token request.
  r = await slots('software-engineering');
  assert.equal(r.state, 'live');
  assert.deepEqual(r.days, grid);
  assert.equal(google.tokens.length, 1);
  const t = google.tokens[0];
  assert.ok(t.ok, 'the token request is signed with the key from the file');
  assert.deepEqual(t.header, { alg: 'RS256', typ: 'JWT' });
  assert.equal(t.claims.iss, ACCOUNT);
  assert.equal(t.claims.scope, 'https://www.googleapis.com/auth/calendar.freebusy');
  assert.equal(t.claims.aud, 'https://oauth2.googleapis.com/token');
  assert.ok(t.claims.exp - t.claims.iat <= 3600 && t.claims.exp > t.claims.iat);
  const ask = google.asks.at(-1);
  assert.equal(ask.auth, 'Bearer fake-access-token');
  assert.deepEqual(Object.keys(ask.body).sort(), ['items', 'timeMax', 'timeMin'], 'only the time range and the calendars go to Google');
  assert.deepEqual(ask.body.items, [{ id: SOFT }]);
  assert.ok(Date.parse(ask.body.timeMin) <= Date.parse(grid[0][0]) && Date.parse(ask.body.timeMax) >= Date.parse(grid[4][2]) + hour);
  passed('free calendar: live grid, signed read-only token, nothing about the visitor sent');

  // 3. Busy times are left out: any overlap with the hour of the call counts.
  google.busy[SOFT] = [
    { start: at(grid[0][0], -30), end: at(grid[0][0], 30) }, // covers the start of 10:00
    { start: at(grid[0][1], 45), end: at(grid[0][1], 90) }, // starts inside the 13:00 hour
    { start: at(grid[0][2], -120), end: at(grid[0][2], 0) }, // ends exactly at 17:00: still free
    { start: at(grid[1][0], 60), end: at(grid[1][0], 120) }, // starts exactly when the 10:00 call ends: still free
  ];
  r = await slots('software-engineering');
  assert.equal(r.state, 'live');
  assert.deepEqual(r.days[0], [grid[0][2]]);
  assert.deepEqual(r.days[1], grid[1]);
  assert.equal(r.days.length, 5);
  passed('busy hours left out, times that only touch a busy period kept');

  // 4. A day with nothing free is dropped and a later day takes its place.
  google.busy[SOFT] = [{ start: at(grid[0][0], -60), end: at(grid[0][2], 120) }];
  r = await slots('software-engineering');
  assert.equal(r.days.length, 5);
  assert.deepEqual(r.days.slice(0, 4), grid.slice(1));
  assert.ok(Date.parse(r.days[4][0]) > Date.parse(grid[4][2]));
  passed('a full day is skipped and the next working day is offered');

  // 5. Each area asks its own calendars; with two, a time must be free in both.
  google.busy = { [DAVID]: [{ start: grid[0][0], end: at(grid[0][0], 60) }], [CREW]: [{ start: grid[0][1], end: at(grid[0][1], 30) }] };
  for (const area of ['design-branding', 'video-editing', 'photography']) {
    r = await slots(area);
    assert.equal(r.state, 'live');
    assert.deepEqual(r.days[0], [grid[0][2]], area);
    assert.deepEqual(google.asks.at(-1).body.items, [{ id: DAVID }, { id: CREW }], area);
  }
  for (const area of ['software-engineering', 'unsure', 'any', 'no-such-area', undefined]) {
    r = await slots(area);
    assert.deepEqual(r.days, grid, String(area));
    assert.deepEqual(google.asks.at(-1).body.items, [{ id: SOFT }], String(area));
  }
  passed('creative areas ask the creative calendars, everything else the software one');

  // 6. A calendar Google does not know (never shared): not shown as free.
  google.busy = {};
  google.unknown.add(CREW);
  r = await slots('photography');
  assert.equal(r.state, 'unchecked');
  assert.deepEqual(r.days, grid);
  google.unknown.clear();
  passed('a calendar that was never shared gives unchecked times, not free ones');

  // 7. Google is down: unchecked, the form still works.
  google.down = true;
  r = await slots('software-engineering');
  assert.equal(r.state, 'unchecked');
  assert.deepEqual(r.days, grid);
  google.down = false;
  passed('Google down: plain grid marked unchecked');

  // 8. Nothing free in the weeks ahead: the plain grid, marked full.
  google.busy[SOFT] = [{ start: at(grid[0][0], -24 * 60), end: at(grid[0][0], 60 * 24 * 60) }];
  r = await slots('software-engineering');
  assert.equal(r.state, 'full');
  assert.deepEqual(r.days, grid);
  google.busy = {};
  passed('a calendar with no free time gives the plain grid marked full');

  // 9. Answers are reused for a while, and the token for its lifetime.
  let before = google.asks.length;
  await slots('software-engineering');
  assert.equal(google.asks.length - before, 1);
  process.env.CALENDAR_CACHE_SECONDS = '300';
  for (const area of ['software-engineering', 'software-engineering', 'unsure']) {
    r = await slots(area);
    assert.equal(r.state, 'live');
    assert.deepEqual(r.days, grid);
  }
  assert.equal(google.asks.length - before, 1, 'one question to Google for four page views');
  process.env.CALENDAR_CACHE_SECONDS = '0';
  assert.equal(google.tokens.length, 1, 'the access token is reused');
  passed('Google is asked once for several page views, with one token');

  // 10. The request to the team says whether the chosen time was free.
  google.busy[SOFT] = [{ start: grid[1][1], end: at(grid[1][1], 60) }];
  let b = await book('software-engineering', grid[1][0]);
  assert.equal(b.status, 200);
  assert.match(b.text, /U kalendaru je taj termin bio slobodan u trenutku slanja/);
  b = await book('software-engineering', grid[1][1]);
  assert.match(b.text, /PAŽNJA: u kalendaru je taj termin zauzet/);
  b = await book('photography', grid[1][1]);
  assert.match(b.text, /bio slobodan/, 'the photography request is checked against the creative calendars');
  google.down = true;
  b = await book('unsure', grid[1][0]);
  assert.equal(b.status, 200, 'the request still goes through when Google is down');
  assert.match(b.text, /Kalendar nije mogao da se pročita/);
  google.down = false;
  google.busy = {};
  passed('Discord post: free, busy and unreadable calendar are each said plainly');

  // 11. A key file that cannot be used switches the calendar off, without an error.
  process.env.GOOGLE_CALENDAR_KEY_FILE = BROKEN_KEY;
  before = google.asks.length;
  r = await slots('software-engineering');
  assert.equal(r.state, 'example');
  process.env.GOOGLE_CALENDAR_KEY_FILE = path.join(TMP, 'missing.json');
  r = await slots('design-branding');
  assert.equal(r.state, 'example');
  b = await book('software-engineering', grid[1][0]);
  assert.match(b.text, /Kalendar još nije povezan/);
  assert.equal(google.asks.length, before);
  process.env.GOOGLE_CALENDAR_KEY_FILE = KEY_FILE;
  passed('unusable key file: calendar off, example times, Google not asked');

  // 12. The key as a variable (a host with no files): as JSON, in base64, and
  //     with the line breaks of the private key made real by a variable editor.
  //     Each has its own account address, so each must get its own token.
  const pem = privateKey.export({ type: 'pkcs8', format: 'pem' });
  const inline = (email) => JSON.stringify({ type: 'service_account', client_email: email, private_key: pem }, null, 2);
  const forms = {
    'as-json@test-project.iam.example.test': (t) => t,
    'in-base64@test-project.iam.example.test': (t) => Buffer.from(t).toString('base64'),
    'real-breaks@test-project.iam.example.test': (t) => t.replaceAll('\\n', '\n'),
  };
  process.env.GOOGLE_CALENDAR_KEY_FILE = path.join(TMP, 'missing.json');
  for (const [email, form] of Object.entries(forms)) {
    process.env.GOOGLE_CALENDAR_KEY_JSON = form(inline(email));
    r = await slots('software-engineering');
    assert.equal(r.state, 'live', email);
    assert.equal(google.tokens.at(-1).claims.iss, email);
    assert.equal(google.tokens.at(-1).ok, true, `${email}: the request is signed with the key`);
  }
  process.env.GOOGLE_CALENDAR_KEY_JSON = '{"client_email": 1}';
  r = await slots('software-engineering');
  assert.equal(r.state, 'example');
  process.env.GOOGLE_CALENDAR_KEY_JSON = '';
  process.env.GOOGLE_CALENDAR_KEY_FILE = KEY_FILE;
  r = await slots('software-engineering');
  assert.equal(r.state, 'live', 'back to the key file');
  passed('key from a variable: JSON, base64 and real line breaks; a broken one switches the calendar off');

  console.log('\nall calendar tests passed');
} finally {
  fs.rmSync(TMP, { recursive: true, force: true });
}
process.exit(0);

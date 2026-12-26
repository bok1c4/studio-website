// Large files through object storage (src/lib/r2.ts), with a fake R2 and a
// fake Discord. No real keys and no network: requests to
// *.r2.cloudflarestorage.com and discord.com are answered here, and any other
// outside request fails the test.
//
//   npm run build && node scripts/test-upload.mjs
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { freePort } from './free-port.mjs';

const PORT = await freePort(4900, 90);
const ACCOUNT = 'a'.repeat(32);
const BUCKET = 'kibnet-briefs';
const HOST = `${ACCOUNT}.r2.cloudflarestorage.com`;
const FORUM = '100000000000000001';

Object.assign(process.env, {
  HOST: '127.0.0.1',
  PORT,
  DISCORD_BOT_TOKEN: 'test-token-not-real',
  // No calendar here: a path that does not exist keeps a local .env from switching it on.
  GOOGLE_CALENDAR_KEY_FILE: 'off',
  DISCORD_BRIEFS_CHANNEL_ID: FORUM,
  FILES_SECRET: crypto.randomBytes(32).toString('hex'),
  FILES_DIR: '/nonexistent-not-used',
  SITE_URL: 'https://studio.test',
  R2_ACCOUNT_ID: ACCOUNT,
  R2_ACCESS_KEY_ID: 'test-access-key',
  R2_SECRET_ACCESS_KEY: 'test-secret-key-not-real',
  R2_BUCKET: BUCKET,
  R2_MAX_TOTAL_MB: '2000',
});

const realFetch = globalThis.fetch;
/** The fake bucket: key -> { head (first bytes), size, modified }. */
const bucket = new Map();
const discord = [];
let r2Down = false;

const xml = (s) => new Response(s, { status: 200, headers: { 'content-type': 'application/xml' } });
globalThis.fetch = async (input, init = {}) => {
  const url = new URL(typeof input === 'string' ? input : input.url);
  if (url.hostname === '127.0.0.1') return realFetch(input, init);
  if (url.origin === 'https://discord.com') {
    const body = init.body instanceof FormData ? JSON.parse(String(init.body.get('payload_json'))) : init.body ? JSON.parse(String(init.body)) : null;
    discord.push({ path: url.pathname, json: body });
    const reply = (status, data) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } });
    if ((init.method ?? 'GET') === 'GET') return reply(200, { type: 15 });
    return reply(200, { id: String(500000000000000000n + BigInt(discord.length)) });
  }
  assert.equal(url.hostname, HOST, `unexpected outside request to ${url.origin}`);
  if (r2Down) return new Response('down', { status: 503 });
  // Every request must be signed, not expired, and for this bucket.
  const q = url.searchParams;
  assert.equal(q.get('X-Amz-Algorithm'), 'AWS4-HMAC-SHA256');
  assert.match(q.get('X-Amz-Signature') ?? '', /^[a-f0-9]{64}$/);
  assert.match(q.get('X-Amz-Credential') ?? '', /^test-access-key\/\d{8}\/auto\/s3\/aws4_request$/);
  assert.ok(url.pathname === `/${BUCKET}` || url.pathname.startsWith(`/${BUCKET}/`), url.pathname);
  const key = decodeURIComponent(url.pathname.slice(BUCKET.length + 2));
  const method = init.method ?? 'GET';
  if (method === 'GET' && !key) {
    const prefix = q.get('prefix') ?? '';
    const items = [...bucket].filter(([k]) => k.startsWith(prefix));
    return xml(
      `<?xml version="1.0"?><ListBucketResult>${items
        .map(([k, o]) => `<Contents><Key>${k}</Key><LastModified>${new Date(o.modified).toISOString()}</LastModified><Size>${o.size}</Size></Contents>`)
        .join('')}</ListBucketResult>`,
    );
  }
  if (method === 'GET') {
    const o = bucket.get(key);
    if (!o) return new Response('', { status: 404 });
    return new Response(o.head, { status: 206, headers: { 'content-range': `bytes 0-${o.head.length - 1}/${o.size}` } });
  }
  if (method === 'DELETE') {
    bucket.delete(key);
    return new Response(null, { status: 204 });
  }
  throw new Error(`fake R2: ${method} not expected from the server`);
};

/** What the browser does with a granted address: PUT the bytes. The size is part of the signature. */
function browserPut(grant, head) {
  const url = new URL(grant.url);
  assert.equal(url.hostname, HOST);
  assert.equal(url.searchParams.get('X-Amz-SignedHeaders'), 'content-length;host', 'the address is bound to the size');
  assert.equal(url.searchParams.get('X-Amz-Expires'), '1800');
  bucket.set(decodeURIComponent(url.pathname.slice(BUCKET.length + 2)), { head: Uint8Array.from(head), size: grant.size, modified: Date.now() });
}

const { signedUrl } = await import('../src/lib/s3-sign.mjs');
// An old file from before this server started: cleaning on start must remove it.
const OLD = `${'D'.repeat(22)}/left-behind.mov`;
bucket.set(OLD, { head: new Uint8Array(16), size: 5, modified: Date.now() - 15 * 86400000 });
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
const ask = async (files, same = false) => {
  if (!same) visitor += 1;
  const res = await realFetch(`${base}/api/upload/`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: base, 'x-forwarded-for': `10.1.0.${visitor}` },
    body: JSON.stringify({ files }),
  });
  return { status: res.status, data: await res.json() };
};
const book = async (uploads) => {
  visitor += 1;
  const f = new FormData();
  const fields = {
    kind: 'booking',
    service: 'video-editing',
    audience: 'business',
    description: 'We want a short series for our bakery. A reference clip is attached.',
    name: 'Test Visitor',
    email: 'visitor@example.org',
    language: 'sr',
    page: 'sr',
    slot: new Date(Date.now() + 3 * 86400000).toISOString(),
    tz: 'Europe/Belgrade',
    website: '',
  };
  for (const [k, v] of Object.entries(fields)) f.append(k, v);
  if (uploads) f.append('uploads', JSON.stringify(uploads));
  const res = await realFetch(`${base}/api/brief/`, { method: 'POST', body: f, headers: { origin: base, 'x-forwarded-for': `10.2.0.${visitor}` } });
  return { status: res.status, data: await res.json() };
};
const passed = (what) => console.log(`ok  ${what}`);
const MB = 1024 * 1024;

// 0. The signing itself, against the example in the S3 documentation
//    ("Authenticating Requests: Using Query Parameters").
{
  const url = signedUrl({
    host: 'examplebucket.s3.amazonaws.com',
    path: '/test.txt',
    region: 'us-east-1',
    accessKey: 'AKIAIOSFODNN7EXAMPLE',
    secretKey: 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY',
    method: 'GET',
    seconds: 86400,
    now: new Date('2013-05-24T00:00:00Z'),
  });
  assert.ok(url.endsWith('X-Amz-Signature=aeeed9bbccd4d02ee5c0109b86d86835f995330da4c265957d157751f604d404'), url);
  passed('signature matches the S3 documentation example');
}

// 1. A reference clip: granted, uploaded by the "browser", confirmed, linked in Discord.
let r = await ask([{ name: 'Referenca šef (1).mp4', size: 40 * MB }]);
assert.equal(r.status, 200, JSON.stringify(r.data));
const [grant] = r.data.files;
assert.match(grant.key, /^[A-Za-z0-9_-]{22}\/Referenca-sef-1-\.mp4$|^[A-Za-z0-9_-]{22}\/Referenca-sef-1.mp4$/);
browserPut(grant, [0, 0, 0, 0x18, 0x66, 0x74, 0x79, 0x70]); // "ftyp", an MP4
// The first request loaded the upload code, which cleans on start.
await new Promise((r) => setTimeout(r, 300));
assert.ok(!bucket.has(OLD), 'a file older than 14 days is deleted on start');
assert.ok(bucket.has(grant.key), 'a fresh file stays');
r = await book([{ key: grant.key, size: grant.size, ticket: grant.ticket, name: 'Referenca šef (1).mp4' }]);
assert.equal(r.status, 200, JSON.stringify(r.data));
let text = discord.map((c) => c.json?.content ?? c.json?.message?.content ?? '').join('\n');
assert.match(text, /\*\*Veliki fajlovi:\*\* 1 u skladištu/);
const link = text.match(/<(https:\/\/studio\.test\/files\/r2\/[A-Za-z0-9_-]{22}\/\?e=\d+&k=[A-Za-z0-9_-]+)>/)?.[1];
assert.ok(link, 'the post links to the private page');
assert.ok(!text.includes(HOST), 'no storage address and no key in Discord');
passed('large file granted, confirmed and linked in the Discord post; old file cleaned on start');

// 2. The private link: correct one redirects to a short download address; wrong ones are 404.
const path = link.replace('https://studio.test', '');
let res = await realFetch(base + path, { redirect: 'manual' });
assert.equal(res.status, 302);
const to = new URL(res.headers.get('location'));
assert.equal(to.hostname, HOST);
assert.equal(to.searchParams.get('X-Amz-Expires'), '300');
assert.match(to.searchParams.get('response-content-disposition'), /^attachment; filename="/);
assert.equal(res.headers.get('cache-control'), 'no-store');
for (const bad of [path.replace(/k=.{4}/, 'k=AAAA'), path.replace(/e=\d/, 'e=9'), path.replace(/r2\/.{22}/, 'r2/AAAAAAAAAAAAAAAAAAAAAA'), '/files/r2/..%2F..%2Fetc/?e=1&k=x']) {
  res = await realFetch(base + bad, { redirect: 'manual' });
  assert.ok(res.status === 404 || res.status === 400, `${bad} -> ${res.status}`);
}
passed('private link redirects for five minutes; tampered and foreign links are refused');

// 3. Claims this server did not grant are not linked.
const before = discord.length;
r = await book([{ key: grant.key, size: grant.size + 1, ticket: grant.ticket, name: 'x.mp4' }]);
assert.equal(r.status, 200);
r = await book([{ key: `${'B'.repeat(22)}/never-uploaded.mp4`, size: 5, ticket: 'A'.repeat(43), name: 'never-uploaded.mp4' }]);
assert.equal(r.status, 200);
text = discord.slice(before).map((c) => c.json?.content ?? c.json?.message?.content ?? '').join('\n');
assert.ok(!text.includes('/files/r2/'), 'no link for a forged claim');
assert.match(text, /nije stigao ili nije prošao proveru/);
passed('forged size or ticket gets no link, the team is told to ask for the file');

// 4. A program renamed to a video is deleted, not linked.
r = await ask([{ name: 'promo.mp4', size: 1024 }]);
const [bad] = r.data.files;
browserPut(bad, [0x4d, 0x5a, 0x90, 0]);
r = await book([{ key: bad.key, size: bad.size, ticket: bad.ticket, name: 'promo.mp4' }]);
assert.equal(r.status, 200);
assert.ok(!bucket.has(bad.key), 'the program is removed from storage');
passed('a program under a video name is deleted');

// 5. Limits: type, size per file, size per request.
assert.deepEqual((await ask([{ name: 'setup.exe', size: MB }])).data.error, 'unsupported');
assert.deepEqual((await ask([{ name: 'raw.mov', size: 101 * MB }])).data.error, 'too_big');
assert.deepEqual((await ask([{ name: 'a.mov', size: 70 * MB }, { name: 'b.mov', size: 70 * MB }, { name: 'c.mov', size: 70 * MB }])).data.error, 'too_big');
assert.equal((await ask(Array.from({ length: 6 }, (_, i) => ({ name: `${i}.pdf`, size: MB })))).status, 400);
passed('type, per-file and per-request limits');

// 5b. The fuller the bucket, the smaller the files. The cap is 2000 MB here.
const fill = (mb) => bucket.set(`${'C'.repeat(22)}/other.mov`, { head: new Uint8Array(16), size: mb * MB, modified: Date.now() });
const warnings = () => discord.filter((c) => /Skladište za velike fajlove/.test(c.json?.name ?? '')).map((c) => c.json.name);
fill(970); // with the 40 MB clip: 1010 of 2000, past 50 %
r = await ask([{ name: 'big.mov', size: 60 * MB }]);
assert.equal(r.data.error, 'too_big');
assert.equal(r.data.maxBytes, 50 * MB, 'half the limit past 50 %');
assert.equal((await ask([{ name: 'ok.mov', size: 45 * MB }])).status, 200);
// The 45 MB just granted is on its way and counts.
fill(1520); // 40 + 1520 + 45 reserved = 1605 of 2000, past 80 %
r = await ask([{ name: 'mid.mov', size: 30 * MB }]);
assert.equal(r.data.maxBytes, 25 * MB, 'a quarter of the limit past 80 %');
assert.equal((await ask([{ name: 'small.mov', size: 20 * MB }])).status, 200);
fill(1900); // 40 + 1900 + 65 reserved: over the cap
r = await ask([{ name: 'tiny.mov', size: MB }]);
assert.equal(r.status, 507);
assert.equal(r.data.error, 'full');
await new Promise((res) => setTimeout(res, 200));
assert.deepEqual(warnings(), ['Skladište za velike fajlove: 50 %', 'Skladište za velike fajlove: 80 %', 'Skladište za velike fajlove: 100 %'], 'one warning per level');
await ask([{ name: 'tiny.mov', size: MB }]);
await new Promise((res) => setTimeout(res, 200));
assert.equal(warnings().length, 3, 'no repeat within a day');
bucket.delete(`${'C'.repeat(22)}/other.mov`);
passed('limit shrinks at 50 % and 80 %, nothing at the cap, reserved uploads count, team warned once per level');

// 5c. One visitor's daily amount: 400 MB.
visitor += 1;
const day = [];
for (let i = 0; i < 5; i++) day.push((await ask([{ name: 'a.mov', size: 45 * MB }, { name: 'b.mov', size: 45 * MB }], true)).status);
assert.deepEqual(day, [200, 200, 200, 200, 429]);
passed('daily amount per visitor');

// 6. Storage unreachable or not set up: a clear answer, and the form can fall back to a link.
r2Down = true;
assert.equal((await ask([{ name: 'a.mp4', size: MB }])).status, 502);
r2Down = false;
visitor += 1;
const statuses = [];
for (let i = 0; i < 7; i++) statuses.push((await ask([{ name: 'a.mp4', size: MB }], true)).status);
assert.deepEqual(statuses, [200, 200, 200, 200, 200, 200, 429]);
delete process.env.R2_BUCKET;
assert.equal((await ask([{ name: 'a.mp4', size: MB }])).status, 503);
passed('unreachable storage 502, rate limit 429, not configured 503');

console.log('\nall upload tests passed');
process.exit(0);

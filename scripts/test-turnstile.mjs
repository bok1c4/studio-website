// Cloudflare Turnstile on the booking, contact, file reading and demo endpoints,
// against the built server with a fake Cloudflare check. No real keys, no network.
//
//   npm run build && node scripts/test-turnstile.mjs
import assert from 'node:assert/strict';
import { freePort } from './free-port.mjs';

const PORT = await freePort(5400, 400);
const GOOD = 'token-good';

Object.assign(process.env, {
  HOST: '127.0.0.1',
  PORT,
  TURNSTILE_SITE_KEY: '1x00000000000000000000AA',
  TURNSTILE_SECRET_KEY: 'test-secret-not-real',
  DEMO_AI_PROVIDER: 'openai',
  DEMO_AI_MODEL: 'mock-model',
  OPENAI_BASE_URL: 'https://ai.mock/v1',
});
// Placeholders, so real values from a local .env are never picked up: an
// invalid channel ID switches Discord off, and the model key is a fake one.
Object.assign(process.env, { DISCORD_BOT_TOKEN: 'off', DISCORD_BRIEFS_CHANNEL_ID: 'off', OPENAI_API_KEY: 'test-not-real', DEMO_AI: 'auto', GOOGLE_CALENDAR_KEY_FILE: 'off' });

const realFetch = globalThis.fetch;
const checks = [];
let cloudflareDown = false;
globalThis.fetch = async (input, init = {}) => {
  const url = new URL(typeof input === 'string' ? input : input.url);
  if (url.hostname === '127.0.0.1') return realFetch(input, init);
  if (url.href === 'https://challenges.cloudflare.com/turnstile/v0/siteverify') {
    const form = new URLSearchParams(String(init.body));
    checks.push(Object.fromEntries(form));
    if (cloudflareDown) return new Response('down', { status: 500 });
    const token = form.get('response');
    const ok = form.get('secret') === 'test-secret-not-real' && token.startsWith(GOOD);
    return Response.json({ success: ok, action: ok ? token.slice(GOOD.length + 1) : undefined });
  }
  // The fake model always fails, so an accepted demo request ends in 502.
  if (url.origin === 'https://ai.mock') return new Response('no', { status: 500 });
  throw new Error(`unexpected outside request to ${url.origin}`);
};

await import('../dist/server/entry.mjs');
const base = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 50; i++) {
  try {
    await realFetch(`${base}/api/turnstile/`);
    break;
  } catch {
    await new Promise((r) => setTimeout(r, 100));
  }
}

const results = [];
async function test(name, fn) {
  try {
    await fn();
    results.push(true);
    console.log(`ok  ${name}`);
  } catch (err) {
    results.push(false);
    console.log(`not ok  ${name}\n   ${err.message}`);
  }
}
const headers = { origin: base };
const question = (token) => {
  const f = new FormData();
  f.set('kind', 'question');
  f.set('name', 'Test');
  f.set('email', 'test@example.test');
  f.set('topic', 'general');
  f.set('message', 'Pitanje za test.');
  f.set('page', 'sr');
  if (token) f.set('cf-turnstile-response', token);
  return f;
};
const demo = (turnstile) =>
  JSON.stringify({ kind: 'payments', lang: 'sr', stage: 'questions', slug: 'online-payments', guided: true, brief: 'Prodajemo proizvode na sajtu, kupci su u Srbiji i plaćaju karticom.', turnstile });
const fileForm = (token) => {
  const f = new FormData();
  f.append('files', new Blob(['ime,termin\nAna,10:00\n'], { type: 'text/csv' }), 'termini.csv');
  if (token) f.set('cf-turnstile-response', token);
  return f;
};

await test('site key is given to the browser only when both keys are set', async () => {
  const r = await realFetch(`${base}/api/turnstile/`);
  assert.deepEqual(await r.json(), { siteKey: '1x00000000000000000000AA' });
});

await test('contact without a token is refused before anything else', async () => {
  const r = await realFetch(`${base}/api/brief/`, { method: 'POST', headers, body: question() });
  assert.equal(r.status, 403);
  assert.equal((await r.json()).error, 'challenge');
});

await test('contact with a token Cloudflare rejects is refused', async () => {
  const r = await realFetch(`${base}/api/brief/`, { method: 'POST', headers, body: question('token-bad') });
  assert.equal(r.status, 403);
  assert.equal(checks.at(-1).remoteip, '127.0.0.1');
});

await test('contact with a token for another form is refused', async () => {
  const r = await realFetch(`${base}/api/brief/`, { method: 'POST', headers, body: question(`${GOOD}-demo`) });
  assert.equal(r.status, 403);
});

await test('contact with a good token passes the check (then stops: no Discord here)', async () => {
  const r = await realFetch(`${base}/api/brief/`, { method: 'POST', headers, body: question(`${GOOD}-brief`) });
  assert.equal(r.status, 503);
  assert.equal((await r.json()).error, 'not_configured');
});

await test('file reading needs a token, and reads with a good one', async () => {
  let r = await realFetch(`${base}/api/files/`, { method: 'POST', headers, body: fileForm() });
  assert.equal(r.status, 403);
  r = await realFetch(`${base}/api/files/`, { method: 'POST', headers, body: fileForm(`${GOOD}-files`) });
  assert.equal(r.status, 200);
  assert.equal((await r.json()).files[0].ok, true);
});

await test('demo needs a token; a good one reaches the model', async () => {
  const h = { ...headers, 'content-type': 'application/json' };
  let r = await realFetch(`${base}/api/demo/`, { method: 'POST', headers: h, body: demo() });
  assert.equal(r.status, 403);
  r = await realFetch(`${base}/api/demo/`, { method: 'POST', headers: h, body: demo(`${GOOD}-demo`) });
  assert.equal(r.status, 502);
});

await test('Cloudflare not answering gives 503, not a pass', async () => {
  cloudflareDown = true;
  const r = await realFetch(`${base}/api/brief/`, { method: 'POST', headers, body: question(`${GOOD}-brief`) });
  cloudflareDown = false;
  assert.equal(r.status, 503);
  assert.equal((await r.json()).error, 'challenge_unavailable');
});

await test('the secret key never reaches the browser', async () => {
  const r = await realFetch(`${base}/api/turnstile/`);
  assert.ok(!(await r.text()).includes('test-secret'));
});

if (results.every(Boolean)) {
  console.log('all turnstile tests passed');
  process.exit(0);
}
process.exit(1);

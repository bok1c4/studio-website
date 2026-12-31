// The site assistant's AI step: the gateway, the per-visitor limits, the checks
// on a model's answer and the API, against the built server with a fake model
// and a fake Cloudflare check. No real keys, no network.
//
//   npm run build && node scripts/test-assistant-ai.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { freePort } from './free-port.mjs';

const PORT = await freePort(5900, 300);
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'assistant-ai-test-'));
const GOOD = 'token-good';

Object.assign(process.env, {
  HOST: '127.0.0.1',
  PORT,
  ASSISTANT_AI: 'on',
  ASSISTANT_AI_BASE_URL: 'https://ai.mock/v1/',
  ASSISTANT_AI_KEY: 'test-not-real',
  ASSISTANT_AI_MODEL: 'mock-model',
  ASSISTANT_AI_2_BASE_URL: 'https://reserve.mock/v1',
  ASSISTANT_AI_2_KEY: 'test-not-real-two',
  ASSISTANT_AI_2_MODEL: 'mock-reserve',
  ASSISTANT_SECRET: 'test-test-test-test-test',
  ASSISTANT_DB: path.join(dir, 'assistant.sqlite'),
  TURNSTILE_SITE_KEY: '1x00000000000000000000AA',
  TURNSTILE_SECRET_KEY: 'test-secret-not-real',
});
// Placeholders, so real values from a local .env are never picked up.
Object.assign(process.env, { DISCORD_BOT_TOKEN: 'off', DISCORD_BRIEFS_CHANNEL_ID: 'off', DEMO_AI: 'off', GOOGLE_CALENDAR_KEY_FILE: 'off' });

const realFetch = globalThis.fetch;
/** What the fake models answer; a number is an HTTP status. */
const model = { first: 'ok', reserve: 'ok' };
const sent = [];
globalThis.fetch = async (input, init = {}) => {
  const url = new URL(typeof input === 'string' ? input : input.url);
  if (url.hostname === '127.0.0.1') return realFetch(input, init);
  if (url.href === 'https://challenges.cloudflare.com/turnstile/v0/siteverify') {
    const token = new URLSearchParams(String(init.body)).get('response');
    const ok = token.startsWith(GOOD);
    return Response.json({ success: ok, action: ok ? token.slice(GOOD.length + 1) : undefined });
  }
  const which = { 'https://ai.mock': 'first', 'https://reserve.mock': 'reserve' }[url.origin];
  if (which && url.pathname === '/v1/chat/completions') {
    sent.push({ which, auth: init.headers.authorization, body: JSON.parse(init.body) });
    const reply = model[which];
    if (typeof reply === 'number') return new Response('no', { status: reply });
    return Response.json({ choices: [{ message: { content: reply } }] });
  }
  throw new Error(`unexpected outside request to ${url.href}`);
};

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

// ---------- the parts on their own ----------
const { createGateway, providersFromEnv, GatewayError } = await import('../src/lib/ai-gateway.mjs');
const { createVisitorLimits } = await import('../src/lib/visitor-limits.mjs');
const { guard, eligible, notesFor, buildPrompt, languageOf, contextFor, listsFor, splitLink, asksAdvice } = await import('../src/lib/assistant-ai.mjs');
const { decide } = await import('../src/lib/assistant-match.mjs');
const load = (lang) => JSON.parse(fs.readFileSync(new URL(`../dist/client/${lang}/knowledge.json`, import.meta.url), 'utf8'));
const kb = { sr: load('sr'), en: load('en') };

await test('no AI provider is read from the settings unless ASSISTANT_AI=on', () => {
  const full = { ASSISTANT_AI_BASE_URL: 'https://x.test/v1', ASSISTANT_AI_MODEL: 'm', ASSISTANT_AI_KEY: 'k' };
  assert.deepEqual(providersFromEnv(full), []);
  assert.deepEqual(providersFromEnv({ ...full, ASSISTANT_AI: 'off' }), []);
  assert.equal(providersFromEnv({ ...full, ASSISTANT_AI: 'on' }).length, 1);
  assert.deepEqual(providersFromEnv({ ASSISTANT_AI: 'on' }), [], 'a switch without a provider is still off');
});

await test('the gateway moves to the reserve when the first provider is over its limit, down or silent', async () => {
  for (const bad of [429, 500, 401, 'timeout', 'empty']) {
    const calls = [];
    const gateway = createGateway({
      providers: [
        { name: 'first', baseUrl: 'https://a.test/v1', model: 'a', key: 'ka', daily: 5 },
        { name: 'reserve', baseUrl: 'https://b.test/v1', model: 'b', key: 'kb', daily: 5 },
      ],
      fetch: async (url) => {
        calls.push(url);
        if (url.startsWith('https://b.test')) return Response.json({ choices: [{ message: { content: ' from reserve ' } }] });
        if (bad === 'timeout') throw new DOMException('timed out', 'TimeoutError');
        if (bad === 'empty') return Response.json({ choices: [{ message: { content: '  ' } }] });
        return new Response('no', { status: bad });
      },
    });
    const out = await gateway.complete({ system: 's', user: 'u' });
    assert.deepEqual(out, { text: 'from reserve', provider: 'reserve' }, String(bad));
    assert.deepEqual(calls, ['https://a.test/v1/chat/completions', 'https://b.test/v1/chat/completions'], 'each provider is tried once');
  }
});

await test('the gateway stops at each provider\'s daily number and starts again the next day', async () => {
  let now = Date.UTC(2027, 0, 10, 12);
  let calls = 0;
  const gateway = createGateway({
    providers: [{ name: 'first', baseUrl: 'https://a.test/v1', model: 'a', key: '', daily: 2 }],
    fetch: async () => (calls++, Response.json({ choices: [{ message: { content: 'yes' } }] })),
    now: () => now,
  });
  assert.equal(gateway.left(), 2);
  await gateway.complete({ system: 's', user: 'u' });
  await gateway.complete({ system: 's', user: 'u' });
  assert.equal(gateway.left(), 0);
  await assert.rejects(gateway.complete({ system: 's', user: 'u' }), (e) => e instanceof GatewayError && e.code === 'unavailable');
  assert.equal(calls, 2, 'nothing is sent once the day is spent');
  now += 24 * 60 * 60 * 1000;
  assert.equal(gateway.left(), 2);
  await assert.rejects(createGateway({ providers: [] }).complete({ system: 's', user: 'u' }), (e) => e.code === 'not_configured');
});

await test('a visitor gets 10 answers a day and 3 a minute, counted on a keyed hash that changes every day', () => {
  let now = Date.UTC(2027, 0, 10, 8);
  const limits = createVisitorLimits({ secret: 'unit-unit-unit-unit-unit', file: ':memory:', now: () => now });
  for (let i = 0; i < 3; i++) assert.equal(limits.take('203.0.113.7').ok, true);
  const fast = limits.take('203.0.113.7');
  assert.deepEqual([fast.ok, fast.reason], [false, 'minute']);
  assert.ok(fast.retryAfter > 0 && fast.retryAfter <= 60);
  assert.equal(limits.take('203.0.113.8').ok, true, 'another visitor is not held back');
  for (let i = 3; i < 10; i++) {
    now += 61_000;
    assert.equal(limits.take('203.0.113.7').ok, true, `answer ${i + 1}`);
  }
  now += 61_000;
  const spent = limits.take('203.0.113.7');
  assert.deepEqual([spent.ok, spent.reason], [false, 'day']);
  limits.refund('203.0.113.7');
  assert.equal(limits.take('203.0.113.7').ok, true, 'an answer given back can be used again');

  const { uses } = limits.rows();
  assert.ok(uses.every((r) => /^[0-9a-f]{64}$/.test(r.visitor)), 'only hashes are stored');
  assert.ok(!JSON.stringify(uses).includes('203.0.113'), 'no address is stored');
  assert.ok(uses.every((r) => r.expires_at - r.at === 24 * 60 * 60 * 1000), 'every row expires after 24 hours');
  const today = limits.visitorKey('203.0.113.7');
  now += 24 * 60 * 60 * 1000;
  assert.notEqual(limits.visitorKey('203.0.113.7'), today, 'the same visitor has another key the next day');
  assert.equal(limits.take('203.0.113.7').ok, true, 'and a fresh allowance');
  assert.equal(limits.rows().uses.length, 1, 'rows past their time are deleted');
  assert.throws(() => createVisitorLimits({ secret: 'short', file: ':memory:' }));
  limits.close();
});

await test('a remembered answer is found for 24 hours and stored under a hash of the question', () => {
  let now = Date.UTC(2027, 0, 10, 8);
  const limits = createVisitorLimits({ secret: 'unit-unit-unit-unit-unit', file: ':memory:', now: () => now });
  const key = limits.questionKey('sr', 'da li radite vikendom', 'v1');
  assert.equal(limits.cached(key), null);
  limits.remember(key, 'Odgovor.');
  assert.equal(limits.cached(key), 'Odgovor.');
  assert.notEqual(limits.questionKey('sr', 'da li radite vikendom', 'v2'), key, 'changed notes mean a new answer');
  assert.ok(!JSON.stringify(limits.rows().answers).includes('vikendom'));
  now += 24 * 60 * 60 * 1000 + 1;
  assert.equal(limits.cached(key), null);
  limits.close();
});

await test('an answer with an amount, a link, a phone number, the wrong language or "I do not know" is not shown', () => {
  const ok = 'Hitnu pomoć radimo kada sistem padne ili je napadnut. Javite nam se i dogovorićemo sledeći korak.';
  assert.equal(guard(ok, 'sr'), ok);
  assert.equal(guard(`**${ok}** [1]`, 'sr'), ok, 'formatting and note marks are removed');
  for (const bad of [
    'NE_ZNAM',
    'Ne znam odgovor na to pitanje.',
    'To košta oko 500 EUR mesečno.',
    'Cena je 1.200 € za ceo projekat.',
    'It is $40 an hour for that kind of work.',
    'Pišite nam na info@example.com za više detalja.',
    'Pogledajte https://example.com za više detalja.',
    'Pozovite nas na 062 000 0000 da se dogovorimo.',
    'Хитну помоћ радимо када систем падне.',
    'We do urgent help when a system is down and we can start the same day.',
    '',
    42,
  ])
    assert.equal(guard(bad, 'sr'), null, String(bad));
  assert.equal(guard(ok, 'en'), null, 'a Serbian answer to an English question');
  assert.equal(languageOf('We can start when you are ready.'), 'en');
  const long = guard(`${'Ovo je jedna rečenica koja je tu da popuni mesto. '.repeat(20)}`, 'sr');
  assert.ok(long.length <= 600 && long.endsWith('.'), 'a long answer is cut at the end of a sentence');
});

await test('a model is asked only when the matcher is unsure, never about a price, a greeting or one word', () => {
  const ask = (lang, q) => {
    const d = decide(kb[lang], q);
    return eligible(d, q) && notesFor(kb[lang], d, q).length > 0;
  };
  assert.equal(ask('sr', 'Sta se desava ako projekat kasni?'), true);
  assert.equal(ask('en', 'Do you issue invoices to foreign companies?'), true);
  // The knowledge base answers this one itself since 28 Dec 2026, so no model is asked.
  assert.equal(ask('en', 'Do you sign a non-disclosure agreement?'), false);
  for (const [lang, q] of [
    ['sr', 'Zdravo'],
    ['sr', 'Koliko košta sajt?'],
    ['sr', 'Koliko bi koštalo da radite vikendom ako je hitno?'],
    ['en', 'How much is a website?'],
    ['sr', 'Ko je u timu?'],
    ['sr', 'test'],
    ['sr', 'radno vreme'],
    ['en', 'Who owns the code when you finish?'],
  ])
    assert.equal(ask(lang, q), false, q);
  const d = decide(kb.sr, 'Sta se desava ako projekat kasni?');
  const notes = notesFor(kb.sr, d, 'Sta se desava ako projekat kasni?');
  assert.ok(notes.length <= 5 && notes.every((n) => !n.repository));
  const prompt = buildPrompt('sr', 'Sta se desava ako projekat kasni?', notes);
  assert.match(prompt.system, /NE_ZNAM/);
  assert.match(prompt.system, /Never state a price/);
  assert.ok(prompt.user.includes(notes[0].a) && prompt.user.endsWith('Question: Sta se desava ako projekat kasni?'));
});

await test('the model also gets the pages and services of the site, and what the visitor asked before, without questions about a price', () => {
  const q = 'Sta se desava ako projekat kasni?';
  const d = decide(kb.sr, q);
  const notes = notesFor(kb.sr, d, q);
  assert.ok(notes.every((n) => n.kind !== 'page'), 'a page is never a note');
  const lists = listsFor(kb.sr);
  assert.ok(lists.pages.length >= 14 && lists.pages.every((e) => e.kind === 'page'));
  assert.ok(lists.services.length >= 20 && lists.services.every((e) => e.kind === 'service'));
  // What the visitor was shown for an earlier question comes from our own entries, picked on the server.
  const context = contextFor(kb.sr, ['Koliko košta sajt?', 'Da li potpisujete NDA?', 'Zdravo']);
  assert.deepEqual(context.earlier, ['Da li potpisujete NDA?', 'Zdravo'], 'a question about a price is left out');
  assert.deepEqual(context.entries.map((e) => e.id), ['nda']);
  assert.deepEqual(contextFor(kb.sr, undefined), { earlier: [], entries: [] });
  const prompt = buildPrompt('sr', q, notes, { earlier: context.earlier, ...lists });
  assert.ok(prompt.user.includes('page:contact | Kontakt'), 'the pages, by id and name');
  assert.ok(prompt.user.includes('service:websites | '), 'the services, by id and name');
  assert.ok(prompt.user.includes('Da li potpisujete NDA?') && !prompt.user.includes('Koliko košta sajt?'));
  assert.ok(prompt.user.endsWith(`Question: ${q}`), 'the question stays last');
  assert.ok(!/https?:|\/sr\//.test(prompt.user), 'no address is given to the model');
  assert.match(prompt.system, /LINK: /);
  assert.match(prompt.system, /Never write an address/);
  // Without lists and history the prompt is the one it was.
  assert.ok(!buildPrompt('sr', q, notes).user.includes('Pages'));
});

await test('a page or service the model points to is taken by its id from our lists, never as an address', () => {
  const ids = new Set(['page:contact', 'service:websites']);
  assert.deepEqual(splitLink('Možete nam pisati preko formulara.\nLINK: page:contact', ids), { text: 'Možete nam pisati preko formulara.', id: 'page:contact' });
  assert.deepEqual(splitLink('Tekst.\n\nLINK: service:websites\n', ids), { text: 'Tekst.', id: 'service:websites' });
  assert.deepEqual(splitLink('Tekst.\nLINK: page:secret', ids), { text: 'Tekst.', id: null }, 'an id that is not in the lists');
  assert.deepEqual(splitLink('Tekst. LINK: https://evil.test', ids), { text: 'Tekst.', id: null }, 'an address is not an id');
  assert.deepEqual(splitLink('Tekst bez linka.', ids), { text: 'Tekst bez linka.', id: null });
  assert.deepEqual(splitLink('LINK: page:contact', ids), { text: '', id: 'page:contact' });
  assert.equal(guard(splitLink('Pogledajte https://evil.test\nLINK: page:contact', ids).text, 'sr'), null, 'an address in the text still drops the answer');
});

await test('a visitor who asks what would suit them is a question for the model even with no note; an unrelated one is not', () => {
  for (const q of ['I run a small restaurant, what would you suggest for me?', 'Which of your services fits a law office?', 'I own a bakery, what do you recommend?', 'Where should we start?'])
    assert.equal(asksAdvice(q), true, q);
  for (const q of ['Imam mali restoran, šta biste mi predložili?', 'Imam pekaru, šta mi preporučujete?', 'Koja usluga odgovara advokatskoj kancelariji?', 'Odakle da počnemo?'])
    assert.equal(asksAdvice(q), true, q);
  for (const q of ['What is the capital of Australia?', 'Sta se desava ako projekat kasni?', 'Do you sign a non-disclosure agreement?']) assert.equal(asksAdvice(q), false, q);
});

await test('the privacy page says what goes to the model: earlier questions of the chat and the names of pages and services', () => {
  const page = (lang) => fs.readFileSync(new URL(`../dist/client/${lang}/privacy/index.html`, import.meta.url), 'utf8');
  assert.match(page('en'), /up to three questions you asked before it in the same chat/);
  assert.match(page('en'), /the names of our pages and services/);
  assert.match(page('sr'), /najviše tri pitanja koja ste pre toga postavili u istom razgovoru/);
  assert.match(page('sr'), /nazivi naših stranica i usluga/);
});

// ---------- the API on the built server ----------
await import('../dist/server/entry.mjs');
const base = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 50; i++) {
  try {
    await realFetch(`${base}/api/assistant/`);
    break;
  } catch {
    await new Promise((r) => setTimeout(r, 100));
  }
}
const ask = async (question, { lang = 'sr', token, history } = {}) => {
  const res = await realFetch(`${base}/api/assistant/`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: base },
    body: JSON.stringify({ lang, question, ...(history ? { history } : {}), ...(token ? { turnstile: `${GOOD}:${token}` } : {}) }),
  });
  return { status: res.status, body: await res.json(), retry: res.headers.get('retry-after') };
};
const LATE = 'Sta se desava ako projekat kasni?';
const ANSWER = 'Rok se dogovara u pisanom obimu posle prvog razgovora. Ako se nešto promeni, javljamo vam odmah.';

await test('the API says it is on, and answers a question the matcher knows without asking a model', async () => {
  assert.deepEqual(await (await realFetch(`${base}/api/assistant/`)).json(), { enabled: true });
  for (const q of ['Koliko košta sajt?', 'Zdravo', 'Ko je u timu?']) {
    const r = await ask(q);
    assert.deepEqual([r.status, r.body], [200, { answer: null, reason: 'internal' }], q);
  }
  assert.equal(sent.length, 0);
  assert.equal((await ask('x'.repeat(501))).status, 400);
  assert.equal((await ask(LATE, { lang: 'de' })).status, 400);
  assert.equal((await ask(LATE, { history: ['a', 'b', 'c', 'd'] })).status, 400, 'more than three earlier questions');
  assert.equal((await ask(LATE, { history: ['x'.repeat(501)] })).status, 400, 'an earlier question that is too long');
  // A request to open a page is answered by the matcher too.
  assert.deepEqual((await ask('odvedi me na stranicu sa cenama')).body, { answer: null, reason: 'internal' });
  assert.equal(sent.length, 0);
});

await test('a visitor\'s first AI answer needs proof of a person; then the model gets the notes and the question, nothing else', async () => {
  model.first = ANSWER;
  assert.equal((await ask(LATE)).status, 403);
  assert.equal((await ask(LATE, { token: 'brief' })).status, 403, 'a token made for another form');
  assert.equal(sent.length, 0);
  const r = await ask(LATE, { token: 'assistant' });
  assert.deepEqual([r.status, r.body], [200, { answer: ANSWER, left: 9 }]);
  assert.equal(sent.length, 1);
  const [call] = sent;
  assert.equal(call.which, 'first');
  assert.equal(call.auth, 'Bearer test-not-real');
  assert.equal(call.body.model, 'mock-model');
  assert.deepEqual(call.body.messages.map((m) => m.role), ['system', 'user']);
  assert.ok(call.body.messages[1].content.includes(`Question: ${LATE}`));
  assert.ok(call.body.messages[1].content.includes('page:contact | Kontakt') && call.body.messages[1].content.includes('service:websites | '), 'the pages and services of the site go along');
  assert.ok(!call.body.messages[1].content.includes('Earlier'), 'no earlier questions were sent, so none are given');
  assert.ok(call.body.max_tokens <= 300);
  assert.ok(!JSON.stringify(call.body).includes('127.0.0.1'), 'the visitor\'s address is not sent to the model');
});

await test('the same question again is answered from memory: no model, no count, no check', async () => {
  const r = await ask('sta se desava ako PROJEKAT kasni');
  assert.deepEqual([r.status, r.body], [200, { answer: ANSWER }]);
  assert.equal(sent.length, 1);
});

await test('when no provider can answer, the visitor gets no AI answer and their allowance back', async () => {
  model.first = 500;
  model.reserve = 500;
  const r = await ask('Mozete li da napisete tekstove za moj sajt?');
  assert.deepEqual([r.status, r.body], [200, { answer: null, reason: 'unavailable' }]);
  assert.deepEqual(sent.slice(1).map((c) => c.which), ['first', 'reserve'], 'each provider was tried once');
});

await test('when the first provider is over its limit, the reserve answers', async () => {
  model.first = 429;
  model.reserve = `${ANSWER}\nLINK: page:contact`;
  // The visitor asked two things before; the one about a price is not passed on.
  const history = ['Koliko košta sajt?', 'Da li potpisujete NDA?'];
  const r = await ask('Nasa stara aplikacija pada kad ima puno korisnika', { history });
  // 8 left, not 7: the answer nobody could give was not counted. The page the model named comes back as our own address.
  assert.deepEqual([r.status, r.body], [200, { answer: ANSWER, link: { url: '/sr/contact/', label: 'Kontakt' }, left: 8 }]);
  assert.deepEqual([sent.at(-1).which, sent.at(-1).auth, sent.at(-1).body.model], ['reserve', 'Bearer test-not-real-two', 'mock-reserve']);
  const user = sent.at(-1).body.messages[1].content;
  assert.ok(user.includes('Da li potpisujete NDA?') && !user.includes('Koliko košta sajt?'), 'earlier questions, without the one about a price');
  assert.ok(user.includes(kb.sr.find((e) => e.id === 'nda').a), 'what the visitor was shown for the earlier question is among the notes');
  // The same question after the same earlier ones is remembered, link included.
  const calls = sent.length;
  const again = await ask('Nasa stara aplikacija pada kad ima puno korisnika', { history });
  assert.deepEqual([again.status, again.body], [200, { answer: ANSWER, link: { url: '/sr/contact/', label: 'Kontakt' } }]);
  assert.equal(sent.length, calls);
});

await test('an answer that names an amount is dropped and not remembered', async () => {
  model.first = 'Hitna pomoć vikendom košta 300 EUR po izlasku.';
  const priced = await ask('Ukraden mi je novi telefon, sta da radim?');
  assert.deepEqual([priced.status, priced.body], [200, { answer: null, reason: 'no_answer', left: 7 }]);
  assert.equal(sent.length, 6);
});

await test('more than 3 AI answers in a minute are refused with the time to wait', async () => {
  model.first = ANSWER;
  const r = await ask('Da li izdajete fakture stranim firmama?');
  assert.deepEqual([r.status, r.body], [429, { error: 'limit', reason: 'minute' }]);
  assert.ok(Number(r.retry) >= 1 && Number(r.retry) <= 60);
  assert.equal(sent.length, 6, 'the model is not asked');
  // "What would suit me?" reaches the same limit although no note fits it: the lists of pages and services are enough to ask.
  const advice = 'Imam pekaru, šta mi preporučujete?';
  assert.equal(notesFor(kb.sr, decide(kb.sr, advice), advice).length, 0, 'no note fits the question');
  assert.equal((await ask(advice)).status, 429);
  // A question with no note that asks for no advice is not sent at all.
  const r2 = await ask('Koji je glavni grad Australije?');
  assert.deepEqual([r2.status, r2.body], [200, { answer: null, reason: 'no_notes' }]);
  assert.equal(sent.length, 6);
});

await test('the file holds hashes only, and only its owner can read it', () => {
  const file = process.env.ASSISTANT_DB;
  assert.equal(fs.statSync(file).mode & 0o777, 0o600);
  const raw = Buffer.concat(fs.readdirSync(dir).map((f) => fs.readFileSync(path.join(dir, f)))).toString('latin1');
  assert.ok(!raw.includes('127.0.0.1') && !raw.includes('kasni'), 'no address and no question text');
  assert.ok(raw.includes('Rok se dogovara'), 'the remembered answer is there');
});

fs.rmSync(dir, { recursive: true, force: true });
if (results.every(Boolean)) {
  console.log('all assistant AI tests passed');
  process.exit(0);
}
process.exit(1);

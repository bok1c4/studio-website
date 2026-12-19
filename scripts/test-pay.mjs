// Payment links, the payment page, the Discord commands and the BTCPay
// webhook, against the built server with fake Discord and BTCPay APIs.
// No real keys, no network, no real bank details: the account number is a
// made-up one with a valid control number.
//
//   npm run build && node scripts/test-pay.mjs
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const PORT = String(4900 + Math.floor(Math.random() * 500));
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'pay-test-'));
const THREAD = '100000000000000011';
const GUILD = '100000000000000099';

// A made-up account: bank 160, account 0000000012345, control computed.
const first16 = '1600000000012345';
const control = String(98 - Number((BigInt(first16) * 100n) % 97n)).padStart(2, '0');
const ACCOUNT = first16 + control;

const keys = crypto.generateKeyPairSync('ed25519');
const PUBLIC_HEX = keys.publicKey.export({ format: 'der', type: 'spki' }).subarray(12).toString('hex');
const WEBHOOK_SECRET = crypto.randomBytes(24).toString('hex');

Object.assign(process.env, {
  HOST: '127.0.0.1',
  PORT,
  PAY_DIR: path.join(TMP, 'invoices'),
  SITE_URL: 'https://studio.test',
  PAY_RECIPIENT: 'Test Primalac',
  PAY_ACCOUNT_RSD: ACCOUNT,
  PAY_IBAN: 'RS35 1600 0000 0001 2345 67',
  PAY_SWIFT: 'TESTRSBG',
  PAY_PAYPAL_ME: 'testkibnet',
  PAY_CASH_ENABLED: 'false',
  BTCPAY_URL: 'https://btcpay.test',
  BTCPAY_STORE_ID: 'store1',
  BTCPAY_API_KEY: 'test-key-not-real',
  BTCPAY_WEBHOOK_SECRET: WEBHOOK_SECRET,
  DISCORD_BOT_TOKEN: 'test-token-not-real',
  DISCORD_BRIEFS_CHANNEL_ID: '100000000000000001',
  DISCORD_PUBLIC_KEY: PUBLIC_HEX,
  DISCORD_GUILD_ID: GUILD,
  DISCORD_STATUS_TAGS: 'billing:200000000000000010,paid:200000000000000011',
});

const realFetch = globalThis.fetch;
const calls = [];
globalThis.fetch = async (input, init = {}) => {
  const url = new URL(typeof input === 'string' ? input : input.url);
  if (url.hostname === '127.0.0.1') return realFetch(input, init);
  const reply = (status, data) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } });
  const call = { origin: url.origin, method: init.method ?? 'GET', path: url.pathname.replace('/api/v10', ''), json: init.body ? JSON.parse(String(init.body)) : null };
  calls.push(call);
  if (url.origin === 'https://btcpay.test') {
    if (call.method === 'POST') return reply(200, { id: 'bp1', checkoutLink: 'https://btcpay.test/i/bp1' });
    return reply(404, {});
  }
  assert.equal(url.origin, 'https://discord.com', `unexpected outside request to ${url.origin}`);
  if (call.method === 'GET' && call.path === `/channels/${THREAD}`) return reply(200, { id: THREAD, type: 11, name: '[Novo] Test posao', applied_tags: ['200000000000000001'] });
  if (call.method === 'PATCH') return reply(200, {});
  if (/\/messages$/.test(call.path)) return reply(200, { id: '1' });
  return reply(404, { code: 10003 });
};

const { createInvoice, readInvoice } = await import('../src/lib/invoices.mjs');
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
const passed = (what) => console.log(`ok  ${what}`);
const page = async (id) => {
  const r = await realFetch(`${base}/pay/${id}/`);
  return { status: r.status, html: await r.text(), headers: r.headers };
};
const interact = (body, { sign = true, age = 0 } = {}) => {
  const text = JSON.stringify(body);
  const ts = String(Math.floor(Date.now() / 1000) - age);
  const sig = crypto.sign(null, Buffer.from(ts + text), keys.privateKey).toString('hex');
  return realFetch(`${base}/api/discord/`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-signature-ed25519': sign ? sig : '00'.repeat(64), 'x-signature-timestamp': ts },
    body: text,
  });
};
const command = (name, options) => ({ type: 2, guild_id: GUILD, channel: { id: THREAD, type: 11 }, channel_id: THREAD, data: { name, options } });

try {
  // 1. Private person, dinars: IPS QR, no cash while it is off, no PayPal for RSD.
  const person = createInvoice({ number: '2026-014', amount: 24000, currency: 'RSD', client: 'person', purpose: 'Izrada sajta', lang: 'sr' });
  let r = await page(person.id);
  assert.equal(r.status, 200);
  assert.match(r.html, /<svg[^>]*>/);
  assert.match(r.html, /160-0000000012345-\d{2}/);
  assert.match(r.html, /noindex/);
  assert.equal(r.headers.get('cache-control'), 'no-store');
  assert.doesNotMatch(r.html, /Gotovina/);
  assert.doesNotMatch(r.html, /paypal\.me/);
  assert.match(r.html, /Kripto/);
  passed('person in RSD: IPS QR, account, crypto; no cash while off, no PayPal');

  // 2. Cash switched on: shown for a private person in dinars, never for a business.
  process.env.PAY_CASH_ENABLED = 'true';
  assert.match((await page(person.id)).html, /Gotovina/);
  const firm = createInvoice({ number: 'INV-7', amount: 950, currency: 'EUR', client: 'business', lang: 'en' });
  r = await page(firm.id);
  assert.doesNotMatch(r.html, /Cash/);
  assert.match(r.html, /RS35 1600/);
  assert.match(r.html, /paypal\.me\/testkibnet\/950\.00EUR/);
  assert.doesNotMatch(r.html, /Scan the code/);
  process.env.PAY_CASH_ENABLED = 'false';
  passed('cash only for private persons in dinars; business in EUR gets IBAN and PayPal, no IPS');

  // 3. Unknown or malformed ids.
  assert.equal((await page('x'.repeat(22))).status, 404);
  assert.equal((await page('../../etc')).status, 404);
  passed('unknown and malformed ids are 404');

  // 4. Crypto: redirect to the BTCPay checkout with our id in the metadata.
  r = await realFetch(`${base}/pay/${person.id}/crypto/`, { method: 'POST', redirect: 'manual', headers: { origin: base, 'content-type': 'application/x-www-form-urlencoded' }, body: '' });
  assert.equal(r.status, 303);
  assert.equal(r.headers.get('location'), 'https://btcpay.test/i/bp1');
  const created = calls.find((c) => c.origin === 'https://btcpay.test' && c.method === 'POST');
  assert.equal(created.json.metadata.kibnetInvoice, person.id);
  assert.equal(created.json.amount, '24000.00');
  passed('crypto button creates a BTCPay checkout and redirects');

  // 5. Discord: bad signature, old timestamp, ping.
  assert.equal((await interact({ type: 1 }, { sign: false })).status, 401);
  assert.equal((await interact({ type: 1 }, { age: 3600 })).status, 401);
  assert.deepEqual(await (await interact({ type: 1 })).json(), { type: 1 });
  passed('interactions: signature and age checked, ping answered');

  // 6. /naplata in a thread creates a link and sets "Za naplatu" with the forum tag.
  calls.length = 0;
  r = await (
    await interact(
      command('naplata', [
        { name: 'broj', value: '2026-015' },
        { name: 'iznos', value: 12000 },
        { name: 'valuta', value: 'RSD' },
        { name: 'klijent', value: 'business' },
      ]),
    )
  ).json();
  assert.equal(r.type, 4);
  assert.equal(r.data.flags, 64);
  const link = r.data.content.match(/https:\/\/studio\.test\/pay\/([A-Za-z0-9_-]{22})\//);
  assert.ok(link, r.data.content);
  const billed = readInvoice(link[1]);
  assert.equal(billed.threadId, THREAD);
  await new Promise((res) => setTimeout(res, 200));
  const patch = calls.find((c) => c.method === 'PATCH');
  assert.equal(patch.json.name, '[Za naplatu] Test posao');
  assert.deepEqual(patch.json.applied_tags, ['200000000000000001', '200000000000000010']);
  assert.ok(calls.some((c) => /\/messages$/.test(c.path) && c.json.content.includes(link[0])));
  passed('/naplata: link, thread renamed and tagged, link posted in the thread');

  // 7. Outside a thread, and from another server.
  r = await (await interact({ ...command('status', [{ name: 'faza', value: 'working' }]), channel: { id: THREAD, type: 0 } })).json();
  assert.match(r.data.content, /temi posla/);
  r = await (await interact({ ...command('status', [{ name: 'faza', value: 'working' }]), guild_id: '1' })).json();
  assert.match(r.data.content, /samo na serveru/);
  passed('commands refused outside a thread and on other servers');

  // 8. /placeno marks the thread's open invoice paid.
  r = await (await interact(command('placeno', [{ name: 'nacin', value: 'bank' }]))).json();
  assert.match(r.data.content, /2026-015/);
  assert.equal(readInvoice(link[1]).status, 'paid');
  assert.equal(readInvoice(link[1]).paid.method, 'bank');
  assert.match((await page(link[1])).html, /plaćena/);
  passed('/placeno: invoice paid, page says so');

  // 9. BTCPay webhook: bad signature refused, settled payment marks paid.
  const event = JSON.stringify({ type: 'InvoiceSettled', invoiceId: 'bp1', metadata: { kibnetInvoice: person.id } });
  r = await realFetch(`${base}/api/btcpay/`, { method: 'POST', headers: { 'btcpay-sig': 'sha256=00', 'content-type': 'application/json' }, body: event });
  assert.equal(r.status, 401);
  const sig = 'sha256=' + crypto.createHmac('sha256', WEBHOOK_SECRET).update(event).digest('hex');
  r = await realFetch(`${base}/api/btcpay/`, { method: 'POST', headers: { 'btcpay-sig': sig, 'content-type': 'application/json' }, body: event });
  assert.equal(r.status, 204);
  assert.equal(readInvoice(person.id).status, 'paid');
  assert.equal(readInvoice(person.id).paid.method, 'crypto');
  passed('BTCPay webhook: signature checked, settled payment marked paid');

  // 10. Invalid account number is not offered.
  process.env.PAY_ACCOUNT_RSD = first16 + (control === '00' ? '01' : '00');
  const other = createInvoice({ number: '2026-016', amount: 100, currency: 'RSD', client: 'business' });
  assert.doesNotMatch((await page(other.id)).html, /Skenirajte kod/);
  passed('account with a wrong control number is not used');

  console.log('\nall payment tests passed');
} finally {
  fs.rmSync(TMP, { recursive: true, force: true });
}
process.exit(0);

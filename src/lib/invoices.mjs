// Payment requests ("invoices" here): one small JSON file each, read by the
// payment page and changed by the Discord commands and the BTCPay webhook.
// The invoice itself is issued in the accounting program; this only holds
// what the payment page needs. Plain JavaScript so scripts can share it.
//
// - Folder: PAY_DIR (default ./data/invoices), outside dist/client.
// - The id is 22 random characters and is the only key to the page
//   (/pay/<id>/), so the link works like a password: share it only with the
//   client. Nothing about the client (name, email) is stored here.

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

if (fs.existsSync('.env')) {
  for (const line of fs.readFileSync('.env', 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
}

const ID = /^[A-Za-z0-9_-]{22}$/;
export const CURRENCIES = ['RSD', 'EUR'];
export const CLIENTS = ['person', 'business'];
export const METHODS = ['bank', 'cash', 'crypto', 'paypal'];

export const payDir = () => path.resolve(process.env.PAY_DIR || 'data/invoices');
const file = (id) => path.join(payDir(), `${id}.json`);

/** Checks and normalises what a new payment request needs; throws a short message. */
export function validate(input) {
  const number = String(input.number ?? '').trim();
  if (!/^[A-Za-z0-9][A-Za-z0-9/-]{0,29}$/.test(number)) throw new Error('invoice number: letters, digits, "-" or "/", up to 30');
  const amount = Math.round(Number(input.amount) * 100) / 100;
  if (!Number.isFinite(amount) || amount <= 0 || amount > 100_000_000) throw new Error('amount must be a positive number');
  const currency = String(input.currency ?? 'RSD').toUpperCase();
  if (!CURRENCIES.includes(currency)) throw new Error('currency must be RSD or EUR');
  const client = String(input.client ?? 'business');
  if (!CLIENTS.includes(client)) throw new Error('client must be person or business');
  // 35 characters is the IPS QR limit for the payment purpose.
  const purpose = String(input.purpose ?? '').replace(/\s+/g, ' ').trim().slice(0, 35) || `Faktura ${number}`;
  const lang = input.lang === 'en' ? 'en' : 'sr';
  const threadId = input.threadId && /^\d{17,20}$/.test(String(input.threadId)) ? String(input.threadId) : undefined;
  return { number, amount, currency, client, purpose, lang, threadId };
}

export function createInvoice(input) {
  const data = validate(input);
  fs.mkdirSync(payDir(), { recursive: true });
  const id = crypto.randomBytes(16).toString('base64url');
  const invoice = { id, ...data, status: 'open', created: new Date().toISOString() };
  fs.writeFileSync(file(id), JSON.stringify(invoice, null, 2), { mode: 0o600 });
  return invoice;
}

export function readInvoice(id) {
  if (!ID.test(String(id))) return null;
  try {
    return JSON.parse(fs.readFileSync(file(id), 'utf8'));
  } catch {
    return null;
  }
}

export function updateInvoice(id, patch) {
  const current = readInvoice(id);
  if (!current) return null;
  const next = { ...current, ...patch, id: current.id };
  // Write then rename, so a reader never sees half a file.
  const tmp = `${file(id)}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(next, null, 2), { mode: 0o600 });
  fs.renameSync(tmp, file(id));
  return next;
}

export function listInvoices() {
  let names = [];
  try {
    names = fs.readdirSync(payDir());
  } catch {
    return [];
  }
  return names
    .filter((n) => n.endsWith('.json'))
    .map((n) => readInvoice(n.slice(0, -5)))
    .filter(Boolean)
    .sort((a, b) => a.created.localeCompare(b.created));
}

/** Marks an open invoice paid; returns it, or null when it was not open. */
export function markPaid(id, method, ref) {
  const inv = readInvoice(id);
  if (!inv || inv.status !== 'open' || !METHODS.includes(method)) return null;
  return updateInvoice(id, { status: 'paid', paid: { method, at: new Date().toISOString(), ...(ref ? { ref: String(ref).slice(0, 80) } : {}) } });
}

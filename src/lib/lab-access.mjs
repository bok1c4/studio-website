// Private "lab" links: signed tokens the studio gives to serious prospects,
// usually after a booked call. Plain JavaScript so both the website server
// and scripts/lab-link.mjs can use it.
//
// A token is  base64url(JSON payload) + "." + base64url(HMAC-SHA256)
// signed with LAB_SECRET. Payload: { id, label, exp (ms), quota }.
// Nothing about the visitor is stored in the token beyond the label you choose.
//
// Usage counts and revocations live in a small JSON file (LAB_USAGE_FILE,
// default ./data/lab-usage.json). Use a shared store if the site ever runs on
// more than one server instance.

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

// Read .env from the project folder when the variables are not set already,
// so the server and the link script share one secret without extra setup.
if (fs.existsSync('.env')) {
  for (const line of fs.readFileSync('.env', 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
}

const b64 = (buf) => Buffer.from(buf).toString('base64url');

export function secret() {
  const s = process.env.LAB_SECRET;
  return s && s.length >= 32 ? s : null;
}

/** @param {{ label: string, days: number, quota: number }} opts */
export function createToken({ label, days, quota }, key = secret()) {
  if (!key) throw new Error('LAB_SECRET is missing or shorter than 32 characters');
  const payload = { id: crypto.randomBytes(6).toString('hex'), label, exp: Date.now() + days * 86400000, quota };
  const body = b64(JSON.stringify(payload));
  const sig = b64(crypto.createHmac('sha256', key).update(body).digest());
  return { token: `${body}.${sig}`, payload };
}

/** @returns {{ id: string, label: string, exp: number, quota: number } | null} */
export function verifyToken(token, key = secret()) {
  if (!key || typeof token !== 'string' || token.length > 600) return null;
  const [body, sig] = token.split('.');
  if (!body || !sig) return null;
  const expected = crypto.createHmac('sha256', key).update(body).digest();
  const given = Buffer.from(sig, 'base64url');
  if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (typeof payload.exp !== 'number' || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

function usageFile() {
  return path.resolve(process.env.LAB_USAGE_FILE || 'data/lab-usage.json');
}

/** The usage record, `{}` when there is none yet, or null when it cannot be read. */
export function readUsage() {
  let text;
  try {
    text = fs.readFileSync(usageFile(), 'utf8');
  } catch (error) {
    return error.code === 'ENOENT' ? {} : null;
  }
  try {
    return JSON.parse(text);
  } catch {
    // A damaged file would otherwise forget revoked links and used quota.
    console.error(`Lab usage file is not valid JSON: ${usageFile()}. Lab requests are refused until it is fixed.`);
    return null;
  }
}

/** Writes to a temporary file and renames it, so a crash never leaves half a file. */
function writeAtomic(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, data);
  fs.renameSync(tmp, file);
}

function writeUsage(usage) {
  writeAtomic(usageFile(), JSON.stringify(usage, null, 2));
}

/** Remaining full concepts for a token, -1 if revoked, or null if usage cannot be read. */
export function remaining(payload) {
  const usage = readUsage();
  if (!usage) return null;
  const u = usage[payload.id];
  if (u?.revoked) return -1;
  return Math.max(0, payload.quota - (u?.used ?? 0));
}

function changeUse(payload, step) {
  const usage = readUsage();
  if (!usage) throw new Error('Lab usage file cannot be read');
  const u = usage[payload.id] ?? { label: payload.label, used: 0 };
  u.used = Math.max(0, u.used + step);
  u.last = new Date().toISOString();
  usage[payload.id] = u;
  writeUsage(usage);
}

export function recordUse(payload) {
  changeUse(payload, 1);
}

/** Gives a use back when making the concept failed. */
export function refundUse(payload) {
  changeUse(payload, -1);
}

/**
 * Keeps each concept made on a link, with the visitor's description and
 * answers, so the engineer can review them before the call.
 * Stored next to the usage file, in lab-concepts/<link id>.json.
 */
export function saveConcept(payload, entry) {
  const dir = path.join(path.dirname(usageFile()), 'lab-concepts');
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${payload.id}.json`);
  let doc = { label: payload.label, concepts: [] };
  try {
    doc = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    /* first concept on this link */
  }
  doc.concepts.push({ at: new Date().toISOString(), ...entry });
  writeAtomic(file, JSON.stringify(doc, null, 2));
}

export function readConcepts(id) {
  const file = path.join(path.dirname(usageFile()), 'lab-concepts', `${id}.json`);
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}

export function revoke(id) {
  const usage = readUsage();
  if (!usage) throw new Error('Lab usage file cannot be read');
  usage[id] = { ...(usage[id] ?? { used: 0 }), revoked: true };
  writeUsage(usage);
}

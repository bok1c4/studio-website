// Files too large to upload to Discord are kept on this server for a while,
// and the Discord post links to a private page that shows them. Plain
// JavaScript so the server and scripts/clean-uploads.mjs share one copy.
//
// - Folder: FILES_DIR (default ./data/uploads), outside dist/client, so the
//   web server never serves it directly. One folder per file, named with a
//   random id: data/uploads/<id>/file and data/uploads/<id>/meta.json.
// - Links: /files/<id>/?e=<expiry ms>&k=<HMAC-SHA256 of "<id>.<expiry>">,
//   signed with FILES_SECRET (at least 32 characters). Without the secret
//   nothing is stored and the post says the file has to be asked for.
// - Files are deleted after KEEP_DAYS (30): on server start, every 6 hours
//   while it runs, and by `node scripts/clean-uploads.mjs` (e.g. from cron).
// - The folder never grows past FILES_MAX_MB (default 2048 MB).

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

if (fs.existsSync('.env')) {
  for (const line of fs.readFileSync('.env', 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
}

export const KEEP_DAYS = 30;
const DAY = 24 * 60 * 60 * 1000;
const ID = /^[A-Za-z0-9_-]{22}$/;

export const filesDir = () => path.resolve(process.env.FILES_DIR || 'data/uploads');
const maxBytes = () => {
  const mb = Number(process.env.FILES_MAX_MB || 2048);
  return (Number.isFinite(mb) && mb > 0 ? mb : 2048) * 1024 * 1024;
};

export function filesSecret() {
  const s = process.env.FILES_SECRET;
  return s && s.length >= 32 ? s : null;
}

const sign = (id, exp, key) => crypto.createHmac('sha256', key).update(`${id}.${exp}`).digest('base64url');

/** Bytes currently kept, from each file's meta.json. */
export function usedBytes() {
  let total = 0;
  let entries = [];
  try {
    entries = fs.readdirSync(filesDir());
  } catch {
    return 0;
  }
  for (const id of entries) {
    try {
      total += JSON.parse(fs.readFileSync(path.join(filesDir(), id, 'meta.json'), 'utf8')).size || 0;
    } catch {
      /* half-written or foreign entry */
    }
  }
  return total;
}

/**
 * Keeps one file and returns its private link path, or null when storing is
 * not set up (no FILES_SECRET) or the folder would grow past its limit.
 * @param {{ name: string, type: string, bytes: Uint8Array }} file
 * @returns {{ id: string, path: string, expires: number } | null}
 */
export function storeFile(file) {
  const key = filesSecret();
  if (!key) return null;
  if (usedBytes() + file.bytes.length > maxBytes()) return null;
  const id = crypto.randomBytes(16).toString('base64url');
  const dir = path.join(filesDir(), id);
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  fs.writeFileSync(path.join(dir, 'file'), file.bytes, { mode: 0o600 });
  const created = Date.now();
  const expires = created + KEEP_DAYS * DAY;
  const meta = { name: file.name, type: file.type, size: file.bytes.length, created, expires };
  fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify(meta), { mode: 0o600 });
  return { id, path: `/files/${id}/?e=${expires}&k=${sign(id, expires, key)}`, expires };
}

/**
 * Checks a link and returns the file's details, or null for a wrong,
 * expired or tampered link, or an id that is not ours (e.g. "..").
 * @returns {{ id: string, dir: string, meta: { name: string, type: string, size: number, created: number, expires: number } } | null}
 */
export function openFile(id, e, k) {
  const key = filesSecret();
  if (!key || typeof id !== 'string' || !ID.test(id)) return null;
  const exp = Number(e);
  if (!Number.isSafeInteger(exp) || exp < Date.now() || typeof k !== 'string') return null;
  const want = Buffer.from(sign(id, exp, key));
  const got = Buffer.from(k);
  if (want.length !== got.length || !crypto.timingSafeEqual(want, got)) return null;
  const dir = path.join(filesDir(), id);
  try {
    const meta = JSON.parse(fs.readFileSync(path.join(dir, 'meta.json'), 'utf8'));
    if (meta.created + KEEP_DAYS * DAY < Date.now()) return null;
    return { id, dir, meta };
  } catch {
    return null;
  }
}

/** Deletes files older than KEEP_DAYS. Returns how many were removed. */
export function cleanOldFiles(now = Date.now()) {
  let removed = 0;
  let entries = [];
  try {
    entries = fs.readdirSync(filesDir());
  } catch {
    return 0;
  }
  for (const id of entries) {
    if (!ID.test(id)) continue;
    const dir = path.join(filesDir(), id);
    let created;
    try {
      created = JSON.parse(fs.readFileSync(path.join(dir, 'meta.json'), 'utf8')).created;
    } catch {
      created = fs.statSync(dir).mtimeMs;
    }
    if (!(created + KEEP_DAYS * DAY > now)) {
      fs.rmSync(dir, { recursive: true, force: true });
      removed += 1;
    }
  }
  return removed;
}

let timer = null;
/** Cleans now and every 6 hours while the server runs. */
export function startCleaning() {
  if (timer) return;
  try {
    cleanOldFiles();
  } catch (err) {
    console.error('files: cleaning failed', err instanceof Error ? err.message : err);
  }
  timer = setInterval(() => {
    try {
      cleanOldFiles();
    } catch {
      /* try again next time */
    }
  }, 6 * 60 * 60 * 1000);
  timer.unref();
}

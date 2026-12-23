/**
 * Large files in Cloudflare R2 (S3-compatible object storage).
 *
 * A file too large for Discord never passes through this server. The browser
 * asks for a one-time upload address (POST /api/upload/), sends the file
 * straight to R2, and the booking form then names what it uploaded. The
 * Discord post gets a private link on this site, which redirects to a
 * five-minute download address.
 *
 * Staying inside the free tier (10 GB) is this code's job, because R2 has no
 * spending cap of its own:
 * - nothing is granted once the bucket holds R2_MAX_TOTAL_MB (default 8192),
 *   and the file limit shrinks as it fills (r2-budget.ts, with daily amounts
 *   per visitor and for the site, and a warning to the team);
 * - one file is at most R2_MAX_FILE_MB (default 100) and one request 200 MB:
 *   this is for a first brief, not for working material;
 * - the signed upload address is bound to the declared size, so a visitor
 *   cannot send more than they asked for;
 * - every file is deleted after R2_KEEP_DAYS (14): on server start and every
 *   6 hours. A lifecycle rule on the bucket does the same as a second guard
 *   (docs/FILES.md).
 *
 * Settings: R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET
 * and FILES_SECRET (signs the links). Without all five, large files are off.
 * Optional: R2_JURISDICTION=eu, R2_MAX_FILE_MB, R2_MAX_TOTAL_MB.
 * Only S3 signature version 4 with node:crypto; no SDK.
 */
import crypto from 'node:crypto';
import { env } from './env';
import { signedUrl } from './s3-sign.mjs';
import { filesSecret } from './stored-files.mjs';
import { LARGE_MAX, LARGE_TOTAL, largeAllowed } from './upload-rules';

export const R2_KEEP_DAYS = 14;
const DAY = 24 * 60 * 60 * 1000;
const MB = 1024 * 1024;
const ID = /^[A-Za-z0-9_-]{22}$/;
const UPLOAD_SECONDS = 30 * 60;
const DOWNLOAD_SECONDS = 5 * 60;

interface Config {
  host: string;
  bucket: string;
  accessKey: string;
  secretKey: string;
  secret: string;
  maxFile: number;
  maxTotal: number;
}

const mb = (name: string, fallback: number) => {
  const n = Number(env(name));
  return (Number.isFinite(n) && n > 0 ? n : fallback) * MB;
};

export function r2Config(): Config | null {
  const account = env('R2_ACCOUNT_ID');
  const accessKey = env('R2_ACCESS_KEY_ID');
  const secretKey = env('R2_SECRET_ACCESS_KEY');
  const bucket = env('R2_BUCKET');
  const secret = filesSecret();
  if (!account || !accessKey || !secretKey || !bucket || !secret) return null;
  if (!/^[a-f0-9]{16,64}$/i.test(account) || !/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/.test(bucket)) return null;
  return {
    // A bucket created in the EU jurisdiction has its own address.
    host: `${account}.${env('R2_JURISDICTION')?.toLowerCase() === 'eu' ? 'eu.' : ''}r2.cloudflarestorage.com`,
    bucket,
    accessKey,
    secretKey,
    secret,
    maxFile: mb('R2_MAX_FILE_MB', LARGE_MAX / MB),
    maxTotal: mb('R2_MAX_TOTAL_MB', 8192),
  };
}

// --- Signed addresses (the signing itself is in s3-sign.mjs) -----------------

const hmac = (key: crypto.BinaryLike, data: string) => crypto.createHmac('sha256', key).update(data).digest();

/** A signed address for one request to the bucket (`key` empty) or to an object in it. */
export function presign(
  cfg: Config,
  method: 'GET' | 'PUT' | 'DELETE',
  key: string,
  { query, headers, seconds = 60, now }: { query?: Record<string, string>; headers?: Record<string, string>; seconds?: number; now?: Date } = {},
) {
  return signedUrl({ host: cfg.host, path: `/${cfg.bucket}${key ? `/${key}` : ''}`, region: 'auto', accessKey: cfg.accessKey, secretKey: cfg.secretKey, method, query, headers, seconds, now });
}

// --- What the bucket holds ------------------------------------------------------

export interface R2Object {
  key: string;
  size: number;
  modified: number;
}

const unxml = (s: string) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'");

/** Lists objects, all of them or under one prefix. */
export async function listObjects(cfg: Config, prefix = ''): Promise<R2Object[]> {
  const found: R2Object[] = [];
  let token = '';
  for (let page = 0; page < 50; page++) {
    const query: Record<string, string> = { 'list-type': '2' };
    if (prefix) query.prefix = prefix;
    if (token) query['continuation-token'] = token;
    const res = await fetch(presign(cfg, 'GET', '', { query }), { signal: AbortSignal.timeout(15_000) });
    if (!res.ok) throw new Error(`r2 list ${res.status}`);
    const xml = await res.text();
    for (const m of xml.matchAll(/<Contents>([\s\S]*?)<\/Contents>/g)) {
      const key = m[1].match(/<Key>([\s\S]*?)<\/Key>/)?.[1];
      const size = Number(m[1].match(/<Size>(\d+)<\/Size>/)?.[1]);
      const modified = Date.parse(m[1].match(/<LastModified>([^<]+)<\/LastModified>/)?.[1] ?? '');
      if (key && Number.isFinite(size)) found.push({ key: unxml(key), size, modified: Number.isFinite(modified) ? modified : 0 });
    }
    token = unxml(xml.match(/<NextContinuationToken>([\s\S]*?)<\/NextContinuationToken>/)?.[1] ?? '');
    if (!token) break;
  }
  return found;
}

async function remove(cfg: Config, key: string) {
  await fetch(presign(cfg, 'DELETE', key), { method: 'DELETE', signal: AbortSignal.timeout(15_000) }).catch(() => undefined);
}

// --- Granting an upload ---------------------------------------------------------

/** A file name that is safe inside an address: plain letters, digits, dot, dash and underscore. */
function safeName(name: string) {
  const base = (name.split(/[\\/]/).pop() ?? 'file').normalize('NFKD').replace(/[^\x20-\x7e]/g, '');
  const clean = base.replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^[-.]+|-+$/g, '').slice(-100);
  return clean || 'file';
}

const ticketFor = (cfg: Config, key: string, size: number) => hmac(cfg.secret, `r2.upload.${key}.${size}`).toString('base64url');

export type GrantError = 'unsupported' | 'too_big' | 'full';
export interface Grant {
  name: string;
  key: string;
  size: number;
  /** Where the browser sends the file, with PUT. Valid for 30 minutes and only for this size. */
  url: string;
  /** Proof for the booking form that this server granted the upload. */
  ticket: string;
}

/**
 * Upload addresses for a set of files, or the reason the first unacceptable
 * one was refused. `used` is what the bucket holds now plus what is on its way;
 * `maxFile` is the limit for one file at this fill level (r2-budget.ts).
 */
export function grantUploads(cfg: Config, files: { name: string; size: number }[], used: number, maxFile = cfg.maxFile): { grants: Grant[] } | { error: GrantError; name: string } {
  let total = used;
  let asked = 0;
  const grants: Grant[] = [];
  for (const f of files) {
    if (!largeAllowed(f.name)) return { error: 'unsupported', name: f.name };
    if (!Number.isSafeInteger(f.size) || f.size <= 0 || f.size > maxFile) return { error: 'too_big', name: f.name };
    asked += f.size;
    if (asked > LARGE_TOTAL) return { error: 'too_big', name: f.name };
    total += f.size;
    if (total > cfg.maxTotal) return { error: 'full', name: f.name };
    const key = `${crypto.randomBytes(16).toString('base64url')}/${safeName(f.name)}`;
    grants.push({
      name: f.name,
      key,
      size: f.size,
      url: presign(cfg, 'PUT', key, { headers: { 'content-length': String(f.size) }, seconds: UPLOAD_SECONDS }),
      ticket: ticketFor(cfg, key, f.size),
    });
  }
  return { grants };
}

// --- After the upload -----------------------------------------------------------

/** First bytes of programs and scripts: never kept, whatever the file is called. */
function looksLikeProgram(b: Uint8Array) {
  const at = (sig: number[]) => sig.every((v, i) => b[i] === v);
  return (
    at([0x4d, 0x5a]) || // Windows .exe / .dll
    at([0x7f, 0x45, 0x4c, 0x46]) || // Linux ELF
    at([0xcf, 0xfa, 0xed, 0xfe]) || at([0xfe, 0xed, 0xfa, 0xcf]) || at([0xca, 0xfe, 0xba, 0xbe]) || // macOS
    at([0x23, 0x21]) // #! script
  );
}

export interface Confirmed {
  name: string;
  size: number;
  /** Path of the private link on this site, to put after the site's address. */
  path: string;
}

/**
 * Checks what the form says it uploaded: that this server granted it, that the
 * object is there with the granted size, and that it is not a program.
 * Returns null for anything else; a program is deleted.
 */
export async function confirmUpload(cfg: Config, claim: { key: string; size: number; ticket: string }): Promise<Confirmed | null> {
  const [id, name, ...rest] = String(claim.key).split('/');
  if (rest.length || !ID.test(id ?? '') || !name || name !== safeName(name)) return null;
  const want = Buffer.from(ticketFor(cfg, claim.key, claim.size));
  const got = Buffer.from(String(claim.ticket));
  if (want.length !== got.length || !crypto.timingSafeEqual(want, got)) return null;
  let res: Response;
  try {
    res = await fetch(presign(cfg, 'GET', claim.key), { headers: { range: 'bytes=0-15' }, signal: AbortSignal.timeout(15_000) });
  } catch {
    return null;
  }
  if (res.status !== 206 && res.status !== 200) return null;
  const head = new Uint8Array(await res.arrayBuffer()).subarray(0, 16);
  const total = Number(res.headers.get('content-range')?.split('/')[1] ?? res.headers.get('content-length'));
  if (total !== claim.size) return null;
  if (looksLikeProgram(head)) {
    await remove(cfg, claim.key);
    return null;
  }
  const expires = Date.now() + R2_KEEP_DAYS * DAY;
  return { name, size: claim.size, path: `/files/r2/${id}/?e=${expires}&k=${linkSignature(cfg, id, expires)}` };
}

const linkSignature = (cfg: Config, id: string, expires: number) => hmac(cfg.secret, `r2.link.${id}.${expires}`).toString('base64url');

/** A five-minute download address for a private link, or null for a wrong, expired or tampered one. */
export async function downloadUrl(cfg: Config, id: unknown, e: unknown, k: unknown): Promise<string | null> {
  if (typeof id !== 'string' || !ID.test(id) || typeof k !== 'string') return null;
  const expires = Number(e);
  if (!Number.isSafeInteger(expires) || expires < Date.now()) return null;
  const want = Buffer.from(linkSignature(cfg, id, expires));
  const got = Buffer.from(k);
  if (want.length !== got.length || !crypto.timingSafeEqual(want, got)) return null;
  const [object] = await listObjects(cfg, `${id}/`).catch(() => []);
  if (!object) return null;
  const name = object.key.split('/')[1] ?? 'file';
  return presign(cfg, 'GET', object.key, { query: { 'response-content-disposition': `attachment; filename="${name}"` }, seconds: DOWNLOAD_SECONDS });
}

// --- Cleaning -------------------------------------------------------------------

/** Deletes objects older than R2_KEEP_DAYS. Returns how many were removed. */
export async function cleanR2(now = Date.now()) {
  const cfg = r2Config();
  if (!cfg) return 0;
  let removed = 0;
  for (const o of await listObjects(cfg)) {
    if (o.modified + R2_KEEP_DAYS * DAY > now) continue;
    await remove(cfg, o.key);
    removed += 1;
  }
  return removed;
}

let timer: NodeJS.Timeout | null = null;
/** Cleans now and every 6 hours while the server runs. */
export function startR2Cleaning() {
  if (timer) return;
  const run = () => void cleanR2().catch(() => console.error('r2: cleaning failed'));
  run();
  timer = setInterval(run, 6 * 60 * 60 * 1000);
  timer.unref();
}

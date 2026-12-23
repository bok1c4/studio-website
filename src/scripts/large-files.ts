/**
 * The booking form's side of large files: which chosen files go with the
 * request and which go straight to object storage, and the upload itself.
 * The rules are in src/lib/upload-rules.ts; the server checks them again.
 */
import { DIRECT_MAX, LARGE_MAX, LARGE_TOTAL, MAX_FILES, extensionOf, largeAllowed } from '../lib/upload-rules';
import { humanToken } from './turnstile';

/** What the server reads itself (src/lib/read-files.ts). */
const DIRECT_TYPES = ['pdf', 'docx', 'xlsx', 'csv', 'txt', 'md', 'png', 'jpg', 'jpeg', 'webp'];
const DIRECT_TOTAL = 25 * 1024 * 1024;

export type SplitError = 'too_many' | 'too_big' | 'unsupported';
export interface Uploaded {
  key: string;
  size: number;
  ticket: string;
  name: string;
}

/** Sorts chosen files by the road they take, or says why the choice cannot be sent. */
export function splitFiles(files: File[]): { small: File[]; large: File[]; error?: SplitError } {
  const small: File[] = [];
  const large: File[] = [];
  if (files.length > MAX_FILES) return { small, large, error: 'too_many' };
  let direct = 0;
  for (const f of files) {
    if (f.size <= DIRECT_MAX && DIRECT_TYPES.includes(extensionOf(f.name)) && direct + f.size <= DIRECT_TOTAL) {
      direct += f.size;
      small.push(f);
    } else large.push(f);
  }
  if (large.some((f) => !largeAllowed(f.name))) return { small, large, error: 'unsupported' };
  if (large.some((f) => f.size > LARGE_MAX) || large.reduce((sum, f) => sum + f.size, 0) > LARGE_TOTAL) return { small, large, error: 'too_big' };
  return { small, large };
}

/**
 * Sends large files to storage. Throws an Error whose message is a short code:
 * 'off' (storage is not set up), 'full', 'challenge', 'rate_limited', 'failed',
 * or 'too_big:<MB>' with the limit that applies right now.
 */
export async function uploadLarge(files: File[], onProgress: (done: number, of: number) => void): Promise<Uploaded[]> {
  let token: string | undefined;
  try {
    token = await humanToken('files');
  } catch {
    throw new Error('challenge');
  }
  const res = await fetch('/api/upload/', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ files: files.map((f) => ({ name: f.name, size: f.size })), token }),
  }).catch(() => null);
  if (!res) throw new Error('failed');
  if (res.status === 503) throw new Error('off');
  if (res.status === 507) throw new Error('full');
  if (res.status === 403) throw new Error('challenge');
  if (res.status === 429) throw new Error('rate_limited');
  if (res.status === 400) {
    const refused = (await res.json().catch(() => ({}))) as { error?: string; maxBytes?: number };
    // The limit is lower while storage is filling up.
    if (refused.error === 'too_big' && refused.maxBytes) throw new Error(`too_big:${Math.floor(refused.maxBytes / 1024 / 1024)}`);
  }
  if (!res.ok) throw new Error('failed');
  const granted = ((await res.json()) as { files: { key: string; size: number; url: string; ticket: string }[] }).files;
  const done: Uploaded[] = [];
  for (const [i, g] of granted.entries()) {
    onProgress(i + 1, granted.length);
    // No content-type header: the address is signed for the size only.
    const put = await fetch(g.url, { method: 'PUT', body: files[i] }).catch(() => null);
    if (!put?.ok) throw new Error('failed');
    done.push({ key: g.key, size: g.size, ticket: g.ticket, name: files[i].name });
  }
  return done;
}

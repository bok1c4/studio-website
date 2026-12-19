/**
 * Shared bits for the private file pages under /files/<id>/ (see
 * src/lib/stored-files.mjs). The link itself is the key, so the pages are
 * never cached or indexed and never send the link on as a referrer.
 */
import fs from 'node:fs';
import path from 'node:path';
import { openFile } from './stored-files.mjs';

/** Types that may be shown in the browser; everything else is only downloaded. */
export const INLINE = new Set(['application/pdf', 'image/png', 'image/jpeg', 'image/webp', 'text/plain; charset=utf-8']);

export const PRIVATE_HEADERS = {
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff',
  'x-robots-tag': 'noindex, nofollow',
  'referrer-policy': 'no-referrer',
};

export function lookup(params: Record<string, string | undefined>, url: URL) {
  return openFile(params.id, url.searchParams.get('e'), url.searchParams.get('k'));
}

export function readStored(dir: string) {
  return fs.readFileSync(path.join(dir, 'file'));
}

/** The same answer for a wrong, expired or deleted link, so links cannot be probed. */
export function notFound() {
  return new Response(
    '<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><title>Link nije važeći</title><p>Link nije važeći ili je istekao. / This link is not valid or has expired.</p>',
    {
      status: 404,
      headers: { ...PRIVATE_HEADERS, 'content-type': 'text/html; charset=utf-8', 'content-security-policy': "default-src 'none'" },
    },
  );
}

export const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

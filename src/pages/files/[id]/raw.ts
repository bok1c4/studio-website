import type { APIRoute } from 'astro';
import { INLINE, PRIVATE_HEADERS, lookup, notFound, readStored } from '../../../lib/file-view';

// The stored file itself, for the private page next to it (index.ts).
export const prerender = false;

export const GET: APIRoute = ({ params, url }) => {
  const found = lookup(params, url);
  if (!found) return notFound();
  const { meta, dir } = found;
  const inline = INLINE.has(meta.type) && url.searchParams.get('download') !== '1';
  const type = INLINE.has(meta.type) || meta.type === 'application/zip' || meta.type.startsWith('application/vnd.openxmlformats') ? meta.type : 'application/octet-stream';
  const ascii = meta.name.replace(/[^\x20-\x7e]/g, '_').replace(/["\\]/g, '_');
  return new Response(readStored(dir), {
    headers: {
      ...PRIVATE_HEADERS,
      'content-type': type,
      'content-disposition': `${inline ? 'inline' : 'attachment'}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(meta.name)}`,
      // Only our own page may frame it. A PDF needs the browser's viewer, which a sandbox would block.
      'content-security-policy': type === 'application/pdf' ? "frame-ancestors 'self'" : "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; frame-ancestors 'self'; sandbox",
      'x-frame-options': 'SAMEORIGIN',
    },
  });
};

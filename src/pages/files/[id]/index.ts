import type { APIRoute } from 'astro';
import { KEEP_DAYS } from '../../../lib/stored-files.mjs';
import { PRIVATE_HEADERS, escapeHtml, lookup, notFound, readStored } from '../../../lib/file-view';
import { kb } from '../../../lib/compress';

// A private page for a file that was too large for Discord: PDF in the
// browser's own viewer, images directly, text as plain text, everything else
// as a download. Reached only through the signed link in the Discord post.
export const prerender = false;

const TEXT_SHOWN = 512 * 1024;

export const GET: APIRoute = ({ params, url }) => {
  const found = lookup(params, url);
  if (!found) return notFound();
  const { meta, dir, id } = found;
  const q = `?e=${encodeURIComponent(url.searchParams.get('e')!)}&k=${encodeURIComponent(url.searchParams.get('k')!)}`;
  const raw = `/files/${id}/raw/${q}`;
  const name = escapeHtml(meta.name);

  let body = '';
  if (meta.type === 'application/pdf') body = `<iframe src="${raw}" title="${name}"></iframe>`;
  else if (meta.type.startsWith('image/')) body = `<img src="${raw}" alt="${name}">`;
  else if (meta.type.startsWith('text/plain')) {
    const bytes = readStored(dir);
    const shown = new TextDecoder().decode(bytes.subarray(0, TEXT_SHOWN));
    body = `<pre>${escapeHtml(shown)}</pre>${bytes.length > TEXT_SHOWN ? '<p>Prikazan je samo početak; preuzmite ceo fajl.</p>' : ''}`;
  } else body = '<p>Ovaj fajl ne može da se prikaže u pregledaču. Preuzmite ga i otvorite u programu.</p>';

  const deleted = new Date(meta.created + KEEP_DAYS * 24 * 60 * 60 * 1000).toLocaleDateString('sr-Latn-RS', { timeZone: 'Europe/Belgrade' });
  const html = `<!doctype html>
<html lang="sr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<title>${name}</title>
<style>
  body { margin: 0; font: 16px/1.5 system-ui, sans-serif; background: #15121c; color: #eee; }
  header { padding: 0.75rem 1rem; display: flex; gap: 1rem; flex-wrap: wrap; align-items: baseline; border-bottom: 1px solid #333; }
  header strong { word-break: break-all; }
  header span { color: #aaa; font-size: 0.875rem; }
  a { color: #ff7ab6; }
  main { padding: 1rem; }
  iframe { width: 100%; height: calc(100vh - 7rem); border: 0; background: #fff; }
  img { max-width: 100%; height: auto; display: block; margin: 0 auto; }
  pre { white-space: pre-wrap; word-break: break-word; background: #0d0b12; padding: 1rem; }
</style>
</head>
<body>
<header>
  <strong>${name}</strong>
  <span>${kb(meta.size)} · briše se ${escapeHtml(deleted)}</span>
  <a href="${raw}&amp;download=1" download>Preuzmi</a>
</header>
<main>${body}</main>
</body>
</html>`;
  return new Response(html, {
    headers: {
      ...PRIVATE_HEADERS,
      'content-type': 'text/html; charset=utf-8',
      'content-security-policy': "default-src 'none'; img-src 'self'; frame-src 'self'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
      'x-frame-options': 'DENY',
    },
  });
};

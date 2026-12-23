import type { APIRoute } from 'astro';
import { downloadUrl, r2Config } from '../../../../lib/r2';
import { PRIVATE_HEADERS, notFound } from '../../../../lib/file-view';

// The private link from a Discord post to a large file in object storage.
// A correct, unexpired link is sent on to a five-minute download address;
// anything else gets the same "not found" as a link that never existed.
export const prerender = false;

export const GET: APIRoute = async ({ params, url }) => {
  const cfg = r2Config();
  if (!cfg) return notFound();
  const to = await downloadUrl(cfg, params.id, url.searchParams.get('e'), url.searchParams.get('k'));
  if (!to) return notFound();
  return new Response(null, { status: 302, headers: { ...PRIVATE_HEADERS, location: to } });
};

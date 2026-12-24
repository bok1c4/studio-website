/**
 * robots.txt follows the preview switch in src/data/site.ts: while the site is
 * a closed preview nothing may be indexed; otherwise everything but the API
 * may, and the sitemap is named.
 */
import type { APIRoute } from 'astro';
import { site } from '../data/site';

export const GET: APIRoute = () => {
  const lines = site.preview
    ? ['# Closed preview: keep out of search engines.', 'User-agent: *', 'Disallow: /']
    : ['User-agent: *', 'Disallow: /api/', '', `Sitemap: ${new URL('/sitemap-index.xml', site.url).href}`];
  return new Response(`${lines.join('\n')}\n`, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
};

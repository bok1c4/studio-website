import type { APIRoute } from 'astro';
import { turnstileSiteKey } from '../../lib/turnstile';

// Tells the browser whether Turnstile is on and which public site key to use.
export const prerender = false;

export const GET: APIRoute = () =>
  new Response(JSON.stringify({ siteKey: turnstileSiteKey() }), {
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });

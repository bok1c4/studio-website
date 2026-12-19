import type { APIRoute } from 'astro';
import { verifyToken, remaining } from '../../lib/lab-access.mjs';

export const prerender = false;

const json = (status: number, data: unknown) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

/** Checks a private lab link. The token comes in the body, never in the URL. */
export const POST: APIRoute = async ({ request }) => {
  const body = await request.json().catch(() => ({}));
  const link = verifyToken(body?.token);
  if (!link) return json(200, { valid: false });
  const left = remaining(link);
  if (left === null) return json(503, { error: 'server' });
  return json(200, { valid: left >= 0, remaining: Math.max(0, left), quota: link.quota, expires: link.exp });
};

import type { APIRoute } from 'astro';
import { z } from 'zod';
import '../../lib/env';
import { createLimiter, readLimited } from '../../lib/limits';
import { keepFresh, searchSources, sourcesStatus } from '../../lib/sources.mjs';

// Passages from approved public GitHub documents, with links to the exact
// lines. No AI model. The question is sent in the body so it stays out of
// access logs, and it is not stored.
export const prerender = false;

const limited = createLimiter({ perVisitor: 60, perHour: 2000 });
const Body = z.object({ question: z.string().trim().min(1).max(400), repository: z.string().max(100).optional() });

const json = (status: number, data: unknown) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

/** Wakes the refresh after a deploy and says how fresh the copy is. */
export const GET: APIRoute = async () => {
  await keepFresh();
  return json(200, sourcesStatus());
};

export const POST: APIRoute = async ({ request, clientAddress }) => {
  if (limited(clientAddress)) return json(429, { error: 'rate_limited' });
  let body;
  try {
    body = Body.safeParse(JSON.parse((await readLimited(request, 4096)) ?? ''));
  } catch {
    return json(400, { error: 'invalid_request' });
  }
  if (!body.success) return json(400, { error: 'invalid_request' });
  try {
    await keepFresh();
    return json(200, searchSources(body.data.question, body.data.repository));
  } catch (err) {
    console.error('sources: search failed', err instanceof Error ? err.message : err);
    return json(503, { error: 'unavailable' });
  }
};

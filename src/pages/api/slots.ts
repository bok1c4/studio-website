import type { APIRoute } from 'astro';
import { availability } from '../../lib/calendar';
import { createLimiter } from '../../lib/limits';
import { families } from '../../data/services';

// The times the booking form offers for an area. With a calendar connected
// (src/lib/calendar.ts) busy times are left out; without one, or when Google
// cannot be reached, the plain grid comes back and `state` says so.
export const prerender = false;

const limited = createLimiter({ perVisitor: 60, perHour: 2000 });
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export const GET: APIRoute = async ({ url, clientAddress }) => {
  if (limited(clientAddress)) return json(429, { error: 'rate_limited' });
  const wanted = url.searchParams.get('area') ?? '';
  const area = families.some((f) => f.slug === wanted) ? wanted : 'any';
  return json(200, await availability(area));
};

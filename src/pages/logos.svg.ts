import type { APIRoute } from 'astro';
import { spriteSvg } from '../lib/logo-sprite';

export const prerender = true;

export const GET: APIRoute = () =>
  new Response(spriteSvg, { headers: { 'content-type': 'image/svg+xml; charset=utf-8' } });

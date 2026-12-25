/**
 * The site's knowledge base as one JSON file per language (/en/knowledge.json,
 * /sr/knowledge.json), built at build time from the data files (see
 * src/lib/knowledge.ts). The site assistant searches it in the browser.
 */
import type { APIRoute } from 'astro';
import { langs, type Lang } from '../../i18n';
import { knowledgeFor } from '../../lib/knowledge';

export function getStaticPaths() {
  return langs.map((lang) => ({ params: { lang } }));
}

export const GET: APIRoute = ({ params }) =>
  new Response(JSON.stringify(knowledgeFor(params.lang as Lang)), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });

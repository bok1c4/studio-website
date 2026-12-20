import type { APIRoute } from 'astro';
import { z } from 'zod';
import { demoKinds, questionsSchema, resultSchemas, type DemoKind } from '../../demos/schemas';
import { SYSTEM_PROMPT, userTurn } from '../../demos/prompt';
import { DemoError, generate, provider } from '../../demos/providers';
import { work } from '../../data/work';
import { MIN_BRIEF, MIN_GUIDED } from '../../scripts/brief-length';
import { checkHuman, humanRefusal } from '../../lib/turnstile';
import { verifyToken, remaining, recordUse, refundUse, saveConcept } from '../../lib/lab-access.mjs';
import { createLimiter, readLimited } from '../../lib/limits';
import { notifyLabConcept } from '../../lib/lab-notify';

// Runs on the server, never at build time.
export const prerender = false;

const bodySchema = z
  .object({
  kind: z.enum(demoKinds),
  lang: z.enum(['en', 'sr']),
  stage: z.enum(['questions', 'result']),
  // Private lab links allow a longer description than the public demos.
  brief: z.string().trim().min(MIN_GUIDED).max(3000),
  // Written by a guide from the visitor's answers; those need fewer characters.
  guided: z.boolean().optional(),
  // The model asks at most 3 questions, so at most 3 answers come back.
  answers: z
    .record(z.string().max(200), z.string().max(400))
    .refine((o) => Object.keys(o).length <= 3)
    .optional(),
  slug: z.string().max(80).optional(),
  token: z.string().max(600).optional(),
  turnstile: z.string().max(2048).optional(),
  })
  .refine((b) => b.guided || b.brief.length >= MIN_BRIEF);

// Private lab links: one concept at a time per link, and at most one new
// concept every 10 seconds.
const lastResultByLink = new Map<string, number>();
const busyLinks = new Set<string>();

// Public demos: 20 requests an hour per visitor and 300 an hour for the whole
// site, which caps the AI bill even if someone gets around the per-visitor limit.
const limited = createLimiter({ perVisitor: 20, perHour: 300 });
const MAX_BODY = 16 * 1024;

const json = (status: number, data: unknown) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } });

export const GET: APIRoute = () => json(200, { configured: provider() !== null });

export const POST: APIRoute = async ({ request, clientAddress }) => {
  if (!provider()) return json(503, { error: 'not_configured' });

  let body: z.infer<typeof bodySchema>;
  try {
    const raw = await readLimited(request, MAX_BODY);
    if (raw === null) return json(413, { error: 'invalid_request' });
    body = bodySchema.parse(JSON.parse(raw));
  } catch {
    return json(400, { error: 'invalid_request' });
  }
  if (body.kind !== 'blueprint' && body.brief.length > 1500) return json(400, { error: 'invalid_request' });
  const human = humanRefusal(await checkHuman(body.turnstile, clientAddress, 'demo'));
  if (human) return json(human.status, { error: human.error });

  // The blueprint is only for people the studio has given a private link.
  const link = body.kind === 'blueprint' ? verifyToken(body.token) : null;
  // A concept is counted before it is made, so parallel requests cannot spend
  // more than the link allows; it is given back if making it fails.
  let reserved = false;
  if (body.kind === 'blueprint') {
    if (!link) return json(403, { error: 'invalid_link' });
    const left = remaining(link);
    if (left === null) return json(503, { error: 'server' });
    if (left <= 0) return json(403, { error: 'used_up' });
    if (body.stage === 'result') {
      if (busyLinks.has(link.id) || Date.now() - (lastResultByLink.get(link.id) ?? 0) < 10_000) {
        return json(429, { error: 'too_fast' });
      }
      busyLinks.add(link.id);
      lastResultByLink.set(link.id, Date.now());
      recordUse(link);
      reserved = true;
    }
  } else if (limited(clientAddress)) {
    return json(429, { error: 'rate_limited' });
  }

  const schema = body.stage === 'questions' ? questionsSchema : resultSchemas[body.kind as DemoKind];
  try {
    const data = await generate({
      system: SYSTEM_PROMPT,
      user: userTurn(body.kind, body.lang, body.brief, body.answers, body.stage, work.find((w) => w.slug === body.slug && w.demo === body.kind)?.demoNote),
      schema,
      // A private blueprint gets more thought than a public demo.
      deep: body.kind === 'blueprint' && body.stage === 'result',
    });
    if (link && reserved) {
      saveConcept(link, { lang: body.lang, brief: body.brief, answers: body.answers, concept: data });
      // A short notice to the team's Discord; it never holds up or breaks the answer.
      notifyLabConcept(link, { lang: body.lang, brief: body.brief, answers: body.answers, concept: data, left: remaining(link) });
    }
    return json(200, { stage: body.stage, data });
  } catch (error) {
    if (link && reserved) refundUse(link);
    if (error instanceof DemoError) {
      const status = { busy: 429, not_configured: 503, declined: 422 }[error.code] ?? 502;
      return json(status, { error: error.code });
    }
    console.error('Demo error', error);
    return json(500, { error: 'server' });
  } finally {
    if (link) busyLinks.delete(link.id);
  }
};

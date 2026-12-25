import type { APIRoute } from 'astro';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { decide, norm } from '../../lib/assistant-match.mjs';
import { buildPrompt, eligible, guard, MAX_QUESTION, notesFor } from '../../lib/assistant-ai.mjs';
import { createGateway, providersFromEnv } from '../../lib/ai-gateway.mjs';
import { createVisitorLimits } from '../../lib/visitor-limits.mjs';
import { knowledgeFor } from '../../lib/knowledge';
import { createLimiter, readLimited } from '../../lib/limits';
import { checkHuman, humanRefusal, turnstileSiteKey } from '../../lib/turnstile';

/**
 * The site assistant's second step: an AI model rewords the knowledge-base
 * entries the matcher found, when the matcher alone was not sure. Off until
 * ASSISTANT_AI=on, a provider and ASSISTANT_SECRET are set (see
 * src/lib/ai-gateway.mjs and docs/ASSISTANT-AI.md).
 *
 * The browser sends only the visitor's message. The server runs the same
 * matcher again, so a visitor cannot choose what the model is given, and it
 * keeps neither the message nor the visitor's address.
 */
export const prerender = false;

const gateway = createGateway({ providers: providersFromEnv() });
let limits: ReturnType<typeof createVisitorLimits> | null | undefined;
function visitorLimits() {
  if (limits !== undefined) return limits;
  const secret = process.env.ASSISTANT_SECRET?.trim();
  try {
    limits = secret ? createVisitorLimits({ secret }) : null;
  } catch (error) {
    console.error('assistant AI: limits are not available', error instanceof Error ? error.message : error);
    limits = null;
  }
  return limits;
}
const enabled = () => gateway.configured() && visitorLimits() !== null;

// Before any other work: a flood from one address, or on the whole site, stops here.
const flood = createLimiter({ perVisitor: 40, perHour: 800 });
const MAX_BODY = 4 * 1024;
const bodySchema = z.object({
  lang: z.enum(['en', 'sr']),
  question: z.string().trim().min(1).max(MAX_QUESTION),
  turnstile: z.string().max(2048).optional(),
});

const json = (status: number, data: unknown, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...headers } });

export const GET: APIRoute = () => json(200, { enabled: enabled() });

export const POST: APIRoute = async ({ request, clientAddress }) => {
  const store = visitorLimits();
  if (!gateway.configured() || !store) return json(503, { error: 'not_configured' });
  if (flood(clientAddress)) return json(429, { error: 'rate_limited' });

  let body: z.infer<typeof bodySchema>;
  try {
    const raw = await readLimited(request, MAX_BODY);
    if (raw === null) return json(413, { error: 'invalid_request' });
    body = bodySchema.parse(JSON.parse(raw));
  } catch {
    return json(400, { error: 'invalid_request' });
  }

  // The internal answers come first: the model is asked only where the matcher was unsure.
  const kb = knowledgeFor(body.lang);
  const decision = decide(kb, body.question);
  if (!eligible(decision, body.question)) return json(200, { answer: null, reason: 'internal' });
  const entries = notesFor(kb, decision, body.question);
  if (!entries.length) return json(200, { answer: null, reason: 'no_notes' });

  // The same question about the same entries was answered in the last 24 hours.
  const version = createHash('sha256').update(entries.map((e) => `${e.id}|${e.a}`).join('\n')).digest('hex').slice(0, 16);
  const key = store.questionKey(body.lang, norm(body.question).replace(/[^a-z0-9]+/g, ' ').trim(), version);
  const known = store.cached(key);
  if (known) return json(200, { answer: known });

  if (gateway.left() <= 0) return json(200, { answer: null, reason: 'budget' });

  // A visitor's first AI answer of the day needs proof that a person is asking.
  if (turnstileSiteKey() && store.usedToday(clientAddress) === 0) {
    const human = humanRefusal(await checkHuman(body.turnstile, clientAddress, 'assistant'));
    if (human) return json(human.status, { error: human.error });
  }

  const turn = store.take(clientAddress);
  if (!turn.ok) return json(429, { error: 'limit', reason: turn.reason }, { 'retry-after': String(Math.max(1, turn.retryAfter)) });

  let text: string;
  try {
    ({ text } = await gateway.complete(buildPrompt(body.lang, body.question, entries)));
  } catch {
    // No provider could answer: the visitor's allowance is given back.
    store.refund(clientAddress);
    return json(200, { answer: null, reason: 'unavailable' });
  }
  const answer = guard(text, body.lang);
  if (!answer) return json(200, { answer: null, reason: 'no_answer', left: turn.left });
  store.remember(key, answer);
  return json(200, { answer, left: turn.left });
};

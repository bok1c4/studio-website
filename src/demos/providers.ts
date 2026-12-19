/**
 * Which AI model the demos and the private lab use. Chosen on the server:
 *
 *   DEMO_AI_PROVIDER=claude   Anthropic Claude (ANTHROPIC_API_KEY, or `ant auth login` with DEMO_AI=on)
 *   DEMO_AI_PROVIDER=openai   OpenAI or any OpenAI-compatible API:
 *                               OPENAI_API_KEY   the key (not needed for a local Ollama)
 *                               OPENAI_BASE_URL  default https://api.openai.com/v1
 *                                                (Ollama: http://localhost:11434/v1, Groq, OpenRouter, …)
 *                               DEMO_AI_MODEL    the model name in that account, required
 *
 * Without DEMO_AI_PROVIDER, Claude is used when its key is set, otherwise
 * OpenAI when OPENAI_API_KEY is set. DEMO_AI=off forces the prepared examples.
 */
import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import { z } from 'zod';

export type Provider = 'claude' | 'openai';

export class DemoError extends Error {
  /** Error code the browser shows a message for: busy, not_configured, declined, unreadable_output, upstream. */
  constructor(public code: string) {
    super(code);
  }
}

const CLAUDE_MODEL = 'claude-opus-5-5';

export function provider(): Provider | null {
  const env = process.env;
  if (env.DEMO_AI === 'off') return null;
  const chosen = env.DEMO_AI_PROVIDER;
  if (chosen === 'openai') return env.DEMO_AI_MODEL ? 'openai' : null;
  if (chosen === 'claude') return 'claude';
  if (env.ANTHROPIC_API_KEY || env.ANTHROPIC_AUTH_TOKEN || env.DEMO_AI === 'on') return 'claude';
  if (env.OPENAI_API_KEY && env.DEMO_AI_MODEL) return 'openai';
  return null;
}

interface Request<S extends z.ZodTypeAny> {
  system: string;
  user: string;
  schema: S;
  /** More thought for the private lab's full concept. */
  deep?: boolean;
}

export async function generate<S extends z.ZodTypeAny>(req: Request<S>): Promise<z.infer<S>> {
  const p = provider();
  if (p === 'claude') return claude(req);
  if (p === 'openai') return openaiCompatible(req);
  throw new DemoError('not_configured');
}

async function claude<S extends z.ZodTypeAny>({ system, user, schema, deep }: Request<S>): Promise<z.infer<S>> {
  const client = new Anthropic();
  try {
    const message = await client.beta.messages.parse({
      model: CLAUDE_MODEL,
      max_tokens: 16000,
      // On a policy decline, the API retries on a fallback model inside the same call.
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: deep ? 'medium' : 'low', format: betaZodOutputFormat(schema) },
      system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }],
      messages: [{ role: 'user', content: user }],
    });
    if (message.stop_reason === 'refusal') throw new DemoError('declined');
    if (!message.parsed_output) throw new DemoError('unreadable_output');
    return message.parsed_output as z.infer<S>;
  } catch (error) {
    if (error instanceof DemoError) throw error;
    if (error instanceof Anthropic.RateLimitError) throw new DemoError('busy');
    if (error instanceof Anthropic.AuthenticationError) throw new DemoError('not_configured');
    if (error instanceof Anthropic.APIError) console.error('Claude error', error.status, error.message);
    else console.error('Claude error', error);
    throw new DemoError('upstream');
  }
}

/**
 * Chat Completions with a JSON Schema response format. Every answer is still
 * checked against the same zod schema; one retry with the problem explained,
 * then the browser falls back to the prepared example.
 */
async function openaiCompatible<S extends z.ZodTypeAny>({ system, user, schema }: Request<S>): Promise<z.infer<S>> {
  const base = (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
  const { $schema: _drop, ...jsonSchema } = z.toJSONSchema(schema) as Record<string, unknown>;
  const messages: { role: string; content: string }[] = [
    { role: 'system', content: system },
    { role: 'user', content: user },
  ];
  let strict = true;

  for (let attempt = 0; attempt < 3; attempt++) {
    let res: Response;
    try {
      res = await fetch(`${base}/chat/completions`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          ...(process.env.OPENAI_API_KEY ? { authorization: `Bearer ${process.env.OPENAI_API_KEY}` } : {}),
        },
        body: JSON.stringify({
          model: process.env.DEMO_AI_MODEL,
          messages,
          response_format: { type: 'json_schema', json_schema: { name: 'result', schema: jsonSchema, strict } },
        }),
        signal: AbortSignal.timeout(120_000),
      });
    } catch (error) {
      console.error('OpenAI-compatible request failed', error);
      throw new DemoError('upstream');
    }

    if (res.status === 429) throw new DemoError('busy');
    if (res.status === 401 || res.status === 403) throw new DemoError('not_configured');
    if (res.status === 400 && strict) {
      // Some models or servers do not accept strict schemas; try once without.
      strict = false;
      continue;
    }
    if (!res.ok) {
      console.error('OpenAI-compatible error', res.status, (await res.text()).slice(0, 500));
      throw new DemoError('upstream');
    }

    const body = await res.json();
    const choice = body?.choices?.[0];
    if (choice?.message?.refusal) throw new DemoError('declined');
    const text: string = choice?.message?.content ?? '';
    let parsed: unknown;
    try {
      parsed = JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, ''));
    } catch {
      parsed = undefined;
    }
    const result = schema.safeParse(parsed);
    if (result.success) return result.data;

    // Tell the model what was wrong and ask once more.
    messages.push({ role: 'assistant', content: text.slice(0, 20000) });
    messages.push({
      role: 'user',
      content: `That answer did not match the required JSON schema: ${result.error ? z.prettifyError(result.error).slice(0, 1500) : 'not valid JSON'}. Reply again with only the corrected JSON object.`,
    });
  }
  throw new DemoError('unreadable_output');
}

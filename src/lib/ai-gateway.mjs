// A small gateway in front of free, OpenAI-compatible chat APIs, for the site
// assistant. It tries the providers in order and moves to the next one when a
// provider is over its limit, slow or down, so one free tier running out does
// not break the assistant. Nothing is retried on the same provider.
//
// Settings (none are set by default, so the assistant uses no AI model):
//   ASSISTANT_AI=on               switch; anything else is off
//   ASSISTANT_AI_BASE_URL         e.g. https://api.cloudflare.com/client/v4/accounts/<id>/ai/v1
//   ASSISTANT_AI_KEY              the provider's API token
//   ASSISTANT_AI_MODEL            e.g. @cf/meta/llama-3.3-70b-instruct-fp8-fast
//   ASSISTANT_AI_DAILY            answers a day from this provider, default 120
//   ASSISTANT_AI_2_BASE_URL, ASSISTANT_AI_2_KEY, ASSISTANT_AI_2_MODEL, ASSISTANT_AI_2_DAILY
//                                 an optional reserve provider, used when the first cannot answer
//
// Counters are in memory and start again when the server restarts; the
// provider's own daily limit is the hard stop either way.

const DAY = 24 * 60 * 60 * 1000;

export class GatewayError extends Error {
  /** @param {'not_configured' | 'unavailable'} code */
  constructor(code) {
    super(code);
    this.code = code;
  }
}

/** The providers named in the environment, in the order they are tried. */
export function providersFromEnv(env = process.env) {
  if (env.ASSISTANT_AI !== 'on') return [];
  const list = [];
  for (const prefix of ['ASSISTANT_AI', 'ASSISTANT_AI_2']) {
    const baseUrl = env[`${prefix}_BASE_URL`]?.trim().replace(/\/+$/, '');
    const model = env[`${prefix}_MODEL`]?.trim();
    if (!baseUrl || !model) continue;
    const daily = Number(env[`${prefix}_DAILY`]);
    list.push({
      name: prefix === 'ASSISTANT_AI' ? 'first' : 'reserve',
      baseUrl,
      model,
      key: env[`${prefix}_KEY`]?.trim() || '',
      daily: Number.isFinite(daily) && daily > 0 ? Math.floor(daily) : 120,
    });
  }
  return list;
}

/**
 * @param {{ providers: ReturnType<typeof providersFromEnv>, fetch?: typeof fetch, now?: () => number, timeoutMs?: number }} options
 */
export function createGateway({ providers, fetch: send = fetch, now = Date.now, timeoutMs = 8000 }) {
  /** How many answers each provider gave on the current UTC day. */
  const used = new Map();
  let day = Math.floor(now() / DAY);
  const count = (name) => {
    const today = Math.floor(now() / DAY);
    if (today !== day) {
      day = today;
      used.clear();
    }
    return used.get(name) ?? 0;
  };

  return {
    configured: () => providers.length > 0,
    /** Answers left today across all providers. */
    left: () => providers.reduce((sum, p) => sum + Math.max(0, p.daily - count(p.name)), 0),
    /**
     * One answer as plain text.
     * @param {{ system: string, user: string, maxTokens?: number }} request
     * @returns {Promise<{ text: string, provider: string }>}
     */
    async complete({ system, user, maxTokens = 260 }) {
      if (!providers.length) throw new GatewayError('not_configured');
      for (const p of providers) {
        if (count(p.name) >= p.daily) continue;
        // Counted when sent: a provider that fails still spent part of its allowance.
        used.set(p.name, count(p.name) + 1);
        let res;
        try {
          res = await send(`${p.baseUrl}/chat/completions`, {
            method: 'POST',
            headers: { 'content-type': 'application/json', ...(p.key ? { authorization: `Bearer ${p.key}` } : {}) },
            body: JSON.stringify({
              model: p.model,
              messages: [
                { role: 'system', content: system },
                { role: 'user', content: user },
              ],
              max_tokens: maxTokens,
              temperature: 0.2,
            }),
            signal: AbortSignal.timeout(timeoutMs),
          });
        } catch (error) {
          console.error(`assistant AI (${p.name}): request failed`, error?.name ?? error);
          continue;
        }
        if (!res.ok) {
          // 429 and 5xx: over the limit or down. 401 and 403: the key is wrong. Either way, try the next one.
          console.error(`assistant AI (${p.name}): status ${res.status}`);
          continue;
        }
        let text = '';
        try {
          const body = await res.json();
          text = body?.choices?.[0]?.message?.content ?? '';
        } catch {
          text = '';
        }
        if (typeof text === 'string' && text.trim()) return { text: text.trim(), provider: p.name };
      }
      throw new GatewayError('unavailable');
    },
  };
}

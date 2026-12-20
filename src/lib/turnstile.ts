/**
 * Cloudflare Turnstile: proof that a person, not a script, sent a form, a demo
 * request or a file to read. Off until both keys are set:
 *   TURNSTILE_SITE_KEY   public, sent to the browser by GET /api/turnstile/
 *   TURNSTILE_SECRET_KEY private, used here to check each token with Cloudflare
 * Every token is checked once with Cloudflare; a token cannot be used twice.
 */

const VERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

export function turnstileSiteKey(): string | null {
  const site = process.env.TURNSTILE_SITE_KEY?.trim();
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  return site && secret ? site : null;
}

export type HumanCheck = 'ok' | 'missing' | 'failed' | 'unavailable';

/** Checks a token. Returns 'ok' when Turnstile is off. */
export async function checkHuman(token: unknown, ip: string | undefined, action?: string): Promise<HumanCheck> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret || !turnstileSiteKey()) return 'ok';
  if (typeof token !== 'string' || !token || token.length > 2048) return 'missing';
  const body = new URLSearchParams({ secret, response: token });
  if (ip) body.set('remoteip', ip);
  try {
    const res = await fetch(VERIFY, { method: 'POST', body, signal: AbortSignal.timeout(8000) });
    if (!res.ok) return 'unavailable';
    const data = (await res.json()) as { success?: boolean; action?: string; hostname?: string };
    if (!data.success) return 'failed';
    // A token made for one form is not accepted by another.
    if (action && data.action && data.action !== action) return 'failed';
    return 'ok';
  } catch {
    return 'unavailable';
  }
}

/** The HTTP answer for a failed check, or null when the visitor may go on. */
export function humanRefusal(result: HumanCheck): { status: number; error: string } | null {
  if (result === 'ok') return null;
  if (result === 'unavailable') return { status: 503, error: 'challenge_unavailable' };
  return { status: 403, error: 'challenge' };
}

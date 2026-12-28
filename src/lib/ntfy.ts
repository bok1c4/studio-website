/**
 * A push notification to the team's phones through ntfy, for urgent requests.
 * See docs/ONCALL.md.
 *
 * - The topic comes only from the environment (NTFY_TOPIC). Anyone who knows a
 *   topic can read and send on it, so it is treated as a secret: never logged,
 *   and a short one that could be guessed is not used at all.
 * - The push carries no visitor data: only that a request arrived and a link
 *   to its Discord post, which only the team can open.
 * - A push that fails never fails the request. The Discord post is the record.
 */
import { env } from './env';
import { createLimiter } from './limits';

const TOPIC = /^[A-Za-z0-9_-]{16,64}$/;
/** At most this many pushes an hour, so a flood of requests cannot ring a phone all night. */
export const PUSHES_PER_HOUR = 6;
const over = createLimiter({ perVisitor: PUSHES_PER_HOUR, perHour: PUSHES_PER_HOUR });

export type PushResult = 'sent' | 'off' | 'failed' | 'capped';

/** The ntfy settings, or null when the push is not set up on this server. */
export function ntfyConfig(): { server: string; topic: string } | null {
  const topic = env('NTFY_TOPIC');
  if (!topic) return null;
  if (!TOPIC.test(topic)) {
    console.error('ntfy: NTFY_TOPIC must be 16 to 64 letters, digits, "-" or "_"; the push is off');
    return null;
  }
  try {
    const server = new URL(env('NTFY_SERVER') ?? 'https://ntfy.sh');
    if (server.protocol !== 'https:') throw new Error('not https');
    return { server: server.origin, topic };
  } catch {
    console.error('ntfy: NTFY_SERVER must be an https address; the push is off');
    return null;
  }
}

/** Sends one push at the highest priority. `click` is opened when the notification is tapped. */
export async function pushUrgent(text: { title: string; message: string; click?: string }): Promise<PushResult> {
  const cfg = ntfyConfig();
  if (!cfg) return 'off';
  if (over('push')) return 'capped';
  try {
    const res = await fetch(cfg.server, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        topic: cfg.topic,
        title: text.title,
        message: text.message,
        priority: 5,
        tags: ['rotating_light'],
        ...(text.click ? { click: text.click } : {}),
      }),
      signal: AbortSignal.timeout(8_000),
    });
    if (res.ok) return 'sent';
    console.error(`ntfy: push -> ${res.status}`);
  } catch {
    console.error('ntfy: push could not be sent');
  }
  return 'failed';
}

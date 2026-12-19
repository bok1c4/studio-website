/**
 * Where a job stands, shown on its Discord thread: a forum tag when the
 * channel is a forum and DISCORD_STATUS_TAGS names one, and always a
 * "[Status]" prefix on the thread name plus a short message in the thread.
 *
 * DISCORD_STATUS_TAGS: "new:<tag id>,offer:<tag id>,working:...,billing:...,paid:...,closed:..."
 * Discord allows only two renames of a thread per ten minutes; when the
 * rename is refused for that, the message is still posted.
 */
import { call, oneLine, textMessage, type DiscordConfig } from './discord';
import { env } from './env';

export const STATUSES = ['new', 'offer', 'working', 'billing', 'paid', 'closed'] as const;
export type Status = (typeof STATUSES)[number];

export const STATUS_LABEL: Record<Status, string> = {
  new: 'Novo',
  offer: 'Ponuda poslata',
  working: 'U radu',
  billing: 'Za naplatu',
  paid: 'Plaćeno',
  closed: 'Zatvoreno',
};

function statusTags(): Partial<Record<Status, string>> {
  const out: Partial<Record<Status, string>> = {};
  for (const pair of (env('DISCORD_STATUS_TAGS') ?? '').split(',')) {
    const [k, v] = pair.split(':').map((x) => x.trim());
    if ((STATUSES as readonly string[]).includes(k) && /^\d{17,20}$/.test(v ?? '')) out[k as Status] = v;
  }
  return out;
}

/** Sets the status on a thread and posts `note` (plain text) under it. */
export async function setStatus(cfg: DiscordConfig, threadId: string, status: Status, note?: string) {
  const thread = await call(cfg, 'read thread', 'GET', `/channels/${threadId}`);
  const base = String(thread?.name ?? '').replace(/^\[[^\]]{1,30}\]\s*/, '');
  const name = oneLine(`[${STATUS_LABEL[status]}] ${base}`, 100);
  const tags = statusTags();
  const patch: Record<string, unknown> = { name };
  if (Array.isArray(thread?.applied_tags) && Object.keys(tags).length) {
    const ours = new Set(Object.values(tags));
    const kept = (thread.applied_tags as string[]).filter((id) => !ours.has(id));
    patch.applied_tags = (tags[status] ? [...kept, tags[status]!] : kept).slice(0, 5);
  }
  try {
    await call(cfg, 'set status', 'PATCH', `/channels/${threadId}`, patch);
  } catch (e) {
    console.error(`status: thread not renamed (${(e as Error).message})`);
  }
  await call(cfg, 'status message', 'POST', `/channels/${threadId}/messages`, textMessage(`Status: ${STATUS_LABEL[status]}${note ? `\n${note}` : ''}`));
}

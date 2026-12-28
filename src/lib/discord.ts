/**
 * Posts a visitor's project description to the studio's private Discord
 * channel through a bot. See docs/DISCORD.md for the server setup.
 *
 * - The token and channel come only from the environment (DISCORD_BOT_TOKEN,
 *   DISCORD_BRIEFS_CHANNEL_ID). The token is never logged or sent anywhere
 *   but discord.com.
 * - A forum channel gets one post per brief; a text channel gets a message
 *   with a thread under it.
 * - Everything the visitor wrote, and all text read from their files, is
 *   data. It is escaped so it cannot format the message or mention anyone,
 *   and mentions are switched off for every message the bot sends.
 */
import { env } from './env';

const API = 'https://discord.com/api/v10';
const CONTENT_MAX = 2000;
const THREAD_NAME_MAX = 100;
const FILES_PER_MESSAGE = 10;
const SNOWFLAKE = /^\d{17,20}$/;
// Channel types: 0 text, 15 forum, 16 media (works like a forum).
const FORUM_TYPES = new Set([15, 16]);

export type PostKind = 'booking' | 'assistant' | 'question' | 'urgent' | 'lab' | 'system';

export interface DiscordConfig {
  token: string;
  channelId: string;
  /** Where lab concepts go; the briefs channel when not set. */
  labChannelId: string;
  /** Forum tags to put on every post (forum channels only). */
  tagIds: string[];
  /** Extra forum tags per kind of post. */
  kindTags: Record<PostKind, string[]>;
  /** A role to notify with each new brief, e.g. @Tim. */
  notifyRoleId?: string;
  /** A role per service area (designers, editors...), pinged instead of notifyRoleId. */
  areaRoleIds: Record<string, string>;
  /** The role pinged with an urgent request; the usual role when not set. */
  onCallRoleId?: string;
  /** Upload limit per file and per message in bytes (DISCORD_UPLOAD_LIMIT_MB, default 10). */
  uploadBytes: number;
}

/** The Discord settings, or null when the bot is not set up on this server. */
export function discordConfig(): DiscordConfig | null {
  const token = env('DISCORD_BOT_TOKEN');
  const channelId = env('DISCORD_BRIEFS_CHANNEL_ID');
  if (!token || !channelId || !SNOWFLAKE.test(channelId)) return null;
  const role = env('DISCORD_BRIEFS_NOTIFY_ROLE_ID');
  const onCall = env('DISCORD_ONCALL_ROLE_ID');
  const ids = (name: string) => (env(name) ?? '').split(',').map((s) => s.trim()).filter((s) => SNOWFLAKE.test(s));
  const lab = env('DISCORD_LAB_CHANNEL_ID');
  const mb = Number(env('DISCORD_UPLOAD_LIMIT_MB') ?? 10);
  return {
    token,
    channelId,
    labChannelId: lab && SNOWFLAKE.test(lab) ? lab : channelId,
    tagIds: ids('DISCORD_BRIEFS_TAG_IDS'),
    kindTags: {
      booking: ids('DISCORD_TAGS_BOOKING'),
      assistant: ids('DISCORD_TAGS_ASSISTANT'),
      question: ids('DISCORD_TAGS_QUESTION'),
      urgent: ids('DISCORD_TAGS_URGENT'),
      lab: ids('DISCORD_TAGS_LAB'),
      system: [],
    },
    notifyRoleId: role && SNOWFLAKE.test(role) ? role : undefined,
    onCallRoleId: onCall && SNOWFLAKE.test(onCall) ? onCall : undefined,
    // DISCORD_AREA_ROLE_IDS=software-engineering=ID,design-branding=ID,video-editing=ID,photography=ID
    areaRoleIds: Object.fromEntries(
      (env('DISCORD_AREA_ROLE_IDS') ?? '')
        .split(',')
        .map((pair) => pair.split('=').map((s) => s.trim()))
        .filter(([area, id]) => area && id && SNOWFLAKE.test(id)),
    ),
    // A whole request may be at most 25 MiB, so one message stays a little under that.
    uploadBytes: Math.round(Math.min(24, Number.isFinite(mb) && mb > 0 ? mb : 10) * 1024 * 1024),
  };
}

export class DiscordError extends Error {
  constructor(
    public step: string,
    public status: number,
  ) {
    super(`Discord ${step} failed with ${status}`);
  }
}

export interface Upload {
  filename: string;
  bytes: Uint8Array;
  type: string;
}

/** Text that renders as written: no markdown, masked links, mentions or timestamps. */
export function plain(text: string) {
  return text
    .replace(/[\u0000-\u0008\u000b-\u001f\u007f​-‏‪-‮⁦-⁩]/g, '')
    .replace(/([\\*_~`|>#\-[\]()<])/g, '\\$1')
    .replace(/@/g, '@​');
}

/** One line of plain text, for thread titles and short fields. */
export const oneLine = (text: string, max = 200) =>
  text.replace(/[\u0000-\u001f\u007f​-‏‪-‮⁦-⁩]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

/** Splits text into pieces of at most `max` characters, at line breaks where possible. */
export function chunks(text: string, max = CONTENT_MAX - 100): string[] {
  const out: string[] = [];
  let rest = text;
  while (rest.length > max) {
    let cut = rest.lastIndexOf('\n', max);
    if (cut < max / 2) cut = rest.lastIndexOf(' ', max);
    if (cut < max / 2) cut = max;
    // Never end a piece on an escaping backslash.
    while (cut > 1 && rest[cut - 1] === '\\') cut -= 1;
    out.push(rest.slice(0, cut));
    rest = rest.slice(cut).replace(/^\n/, '');
  }
  if (rest) out.push(rest);
  return out;
}

const NO_MENTIONS = { parse: [] as string[] };
// SUPPRESS_EMBEDS: Discord does not open links from a brief to show previews.
const QUIET = 1 << 2;

export async function call(cfg: DiscordConfig, step: string, method: string, path: string, body?: FormData | object): Promise<any> {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(`${API}${path}`, {
      method,
      headers: {
        authorization: `Bot ${cfg.token}`,
        'user-agent': 'DiscordBot (https://kibnet.rs, 1.0)',
        ...(body && !(body instanceof FormData) ? { 'content-type': 'application/json' } : {}),
      },
      body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(30_000),
    });
    if (res.status === 429 && attempt < 2) {
      const wait = Number((await res.json().catch(() => ({})))?.retry_after ?? 1);
      if (wait <= 5) {
        await new Promise((r) => setTimeout(r, Math.max(0.1, wait) * 1000));
        continue;
      }
    }
    if (!res.ok) {
      // Discord's error code and message only; never the request or its headers.
      const err = await res.json().catch(() => null);
      console.error(`discord: ${step} -> ${res.status}${err?.code ? ` (code ${err.code}: ${String(err.message).slice(0, 120)})` : ''}`);
      throw new DiscordError(step, res.status);
    }
    return res.status === 204 ? null : res.json();
  }
}

/** A message body: JSON, or multipart when there are files. */
function message(content: string, files: Upload[] = [], extra: Record<string, unknown> = {}) {
  const payload = {
    content,
    allowed_mentions: NO_MENTIONS,
    flags: QUIET,
    ...extra,
    ...(files.length ? { attachments: files.map((f, i) => ({ id: i, filename: f.filename })) } : {}),
  };
  if (!files.length) return payload;
  const form = new FormData();
  form.append('payload_json', JSON.stringify(payload));
  files.forEach((f, i) => form.append(`files[${i}]`, new Blob([f.bytes as BlobPart], { type: f.type }), f.filename));
  return form;
}

/** A plain message with no mentions and no link previews. */
export const textMessage = (content: string) => message(content);

const forumByChannel = new Map<string, boolean>();
/** The server each channel is on, for links to a post. */
const guildByChannel = new Map<string, string>();
async function isForum(cfg: DiscordConfig, channelId: string) {
  if (!forumByChannel.has(channelId)) {
    const channel = await call(cfg, 'read channel', 'GET', `/channels/${channelId}`);
    forumByChannel.set(channelId, FORUM_TYPES.has(channel?.type));
    if (SNOWFLAKE.test(channel?.guild_id ?? '')) guildByChannel.set(channelId, channel.guild_id);
  }
  return forumByChannel.get(channelId)!;
}

/** Groups uploads into messages that stay under Discord's limits. Files that are too large on their own come back in `skipped`. */
export function packUploads(files: Upload[], limit: number) {
  const groups: Upload[][] = [];
  const skipped: Upload[] = [];
  let current: Upload[] = [];
  let size = 0;
  for (const f of files) {
    if (f.bytes.length > limit) {
      skipped.push(f);
      continue;
    }
    if (current.length >= FILES_PER_MESSAGE || size + f.bytes.length > limit) {
      groups.push(current);
      current = [];
      size = 0;
    }
    current.push(f);
    size += f.bytes.length;
  }
  if (current.length) groups.push(current);
  return { groups, skipped };
}

export interface Post {
  kind: PostKind;
  title: string;
  /** The first message: a short summary, already formatted, at most 2000 characters. */
  summary: string;
  /** Further messages in order (each at most 2000 characters). */
  messages: string[];
  uploads: Upload[];
  /** Written when a file could not be uploaded. */
  skippedNote?: (names: string[]) => string;
  /** Ping the notify role (default true). */
  notify?: boolean;
  /** The service area, so the area's own role is pinged when one is set. */
  area?: string;
  /** An urgent request: the on-call role is pinged when one is set. */
  urgent?: boolean;
}

/** Creates the post or thread and fills it. Returns where it is. Throws DiscordError when the brief did not arrive. */
export async function sendPost(cfg: DiscordConfig, post: Post) {
  const channelId = post.kind === 'lab' ? cfg.labChannelId : cfg.channelId;
  const title = oneLine(post.title, THREAD_NAME_MAX) || 'Upit';
  const usual = (post.area && cfg.areaRoleIds[post.area]) || cfg.notifyRoleId;
  const role = post.notify !== false ? (post.urgent && cfg.onCallRoleId) || usual : undefined;
  const ping = role ? `<@&${role}>\n` : '';
  const first = (ping + post.summary).slice(0, CONTENT_MAX);
  const firstMentions = role ? { allowed_mentions: { parse: [], roles: [role] } } : {};
  // Discord allows at most 5 tags on a post.
  const tags = [...new Set([...cfg.tagIds, ...cfg.kindTags[post.kind]])].slice(0, 5);

  let threadId: string;
  if (await isForum(cfg, channelId)) {
    const thread = await call(cfg, 'create post', 'POST', `/channels/${channelId}/threads`, {
      name: title,
      auto_archive_duration: 10080,
      ...(tags.length ? { applied_tags: tags } : {}),
      message: { content: first, allowed_mentions: NO_MENTIONS, flags: QUIET, ...firstMentions },
    });
    threadId = thread.id;
  } else {
    const msg = await call(cfg, 'post summary', 'POST', `/channels/${channelId}/messages`, message(first, [], firstMentions));
    const thread = await call(cfg, 'create thread', 'POST', `/channels/${channelId}/messages/${msg.id}/threads`, {
      name: title,
      auto_archive_duration: 10080,
    });
    threadId = thread.id;
  }

  for (const text of post.messages) await call(cfg, 'post text', 'POST', `/channels/${threadId}/messages`, message(text));

  // The brief is in; a failed upload is reported in the thread, not to the visitor.
  const { groups, skipped } = packUploads(post.uploads, cfg.uploadBytes);
  const failed: string[] = skipped.map((f) => f.filename);
  for (const group of groups) {
    try {
      await call(cfg, 'upload files', 'POST', `/channels/${threadId}/messages`, message('', group));
    } catch {
      failed.push(...group.map((f) => f.filename));
    }
  }
  if (failed.length && post.skippedNote) {
    await call(cfg, 'post note', 'POST', `/channels/${threadId}/messages`, message(post.skippedNote(failed))).catch(() => undefined);
  }
  // The address of the post in Discord, when the server is known.
  const guild = guildByChannel.get(channelId);
  return { threadId, url: guild ? `https://discord.com/channels/${guild}/${threadId}` : undefined };
}

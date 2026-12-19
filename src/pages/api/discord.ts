import type { APIRoute } from 'astro';
import crypto from 'node:crypto';
import { discordConfig } from '../../lib/discord';
import { env } from '../../lib/env';
import { createInvoice, listInvoices, markPaid } from '../../lib/invoices.mjs';
import { setStatus, STATUS_LABEL, STATUSES, type Status } from '../../lib/job-status';
import { readLimited } from '../../lib/limits';

/**
 * Discord interactions endpoint for the team's slash commands, run inside a
 * job's thread (see scripts/discord-commands.mjs):
 *   /status faza        sets where the job stands
 *   /naplata ...        creates a payment link for an invoice, status "Za naplatu"
 *   /placeno nacin      marks the thread's open invoices paid, status "Plaćeno"
 *
 * Every request must carry Discord's Ed25519 signature for DISCORD_PUBLIC_KEY.
 * The commands are registered for members who can manage threads only, and
 * DISCORD_GUILD_ID, when set, limits them to the studio's server.
 */
export const prerender = false;

const THREAD_TYPES = new Set([10, 11, 12]);
const EPHEMERAL = 64;
const MAX_BODY = 64 * 1024;

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
const reply = (content: string) => json({ type: 4, data: { content, flags: EPHEMERAL, allowed_mentions: { parse: [] } } });

function verify(publicKeyHex: string, signature: string, timestamp: string, body: string) {
  try {
    const key = crypto.createPublicKey({ key: Buffer.concat([Buffer.from('302a300506032b6570032100', 'hex'), Buffer.from(publicKeyHex, 'hex')]), format: 'der', type: 'spki' });
    // Reject old requests too, so a captured one cannot be replayed later.
    if (Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return false;
    return crypto.verify(null, Buffer.from(timestamp + body), key, Buffer.from(signature, 'hex'));
  } catch {
    return false;
  }
}

type Option = { name: string; value: string | number };
const opt = (options: Option[] | undefined, name: string) => options?.find((o) => o.name === name)?.value;

export const POST: APIRoute = async ({ request }) => {
  const publicKey = env('DISCORD_PUBLIC_KEY');
  if (!publicKey || !/^[0-9a-f]{64}$/i.test(publicKey)) return new Response('Not configured', { status: 503 });
  const text = await readLimited(request, MAX_BODY);
  if (text == null) return new Response('Too large', { status: 413 });
  if (!verify(publicKey, request.headers.get('x-signature-ed25519') ?? '', request.headers.get('x-signature-timestamp') ?? '', text)) {
    return new Response('Bad signature', { status: 401 });
  }

  let i: any;
  try {
    i = JSON.parse(text);
  } catch {
    return new Response('Bad request', { status: 400 });
  }
  if (i.type === 1) return json({ type: 1 });
  if (i.type !== 2) return new Response('Unsupported', { status: 400 });

  const guild = env('DISCORD_GUILD_ID');
  if (guild && i.guild_id !== guild) return reply('Ove komande rade samo na serveru studija.');
  const cfg = discordConfig();
  if (!cfg) return reply('Bot nije podešen na serveru sajta (DISCORD_BOT_TOKEN).');
  const threadId: string | undefined = i.channel?.id ?? i.channel_id;
  if (!threadId || !THREAD_TYPES.has(i.channel?.type)) return reply('Pokrenite komandu u temi posla (thread), ne u kanalu.');

  const name: string = i.data?.name;
  const options: Option[] | undefined = i.data?.options;
  const site = new URL(env('SITE_URL') ?? request.url).origin;
  const later = (job: Promise<unknown>) => job.catch((e) => console.error(`discord command ${name}: ${(e as Error).message}`));

  if (name === 'status') {
    const status = String(opt(options, 'faza')) as Status;
    if (!STATUSES.includes(status)) return reply('Nepoznat status.');
    later(setStatus(cfg, threadId, status));
    return reply(`Status: ${STATUS_LABEL[status]}`);
  }

  if (name === 'naplata') {
    let inv;
    try {
      inv = createInvoice({
        number: opt(options, 'broj'),
        amount: opt(options, 'iznos'),
        currency: opt(options, 'valuta'),
        client: opt(options, 'klijent'),
        purpose: opt(options, 'svrha'),
        lang: opt(options, 'jezik'),
        threadId,
      });
    } catch (e) {
      return reply(`Link nije napravljen: ${(e as Error).message}`);
    }
    const link = `${site}/pay/${inv.id}/`;
    const who = inv.client === 'person' ? 'fizičko lice' : 'firma';
    later(setStatus(cfg, threadId, 'billing', `Faktura ${inv.number}: ${inv.amount.toFixed(2)} ${inv.currency}, ${who}.\nLink za plaćanje: ${link}`));
    return reply(`Link za plaćanje fakture ${inv.number}: ${link}\nPošaljite ga klijentu. Ko ima link, vidi stranicu za plaćanje.`);
  }

  if (name === 'placeno') {
    const method = String(opt(options, 'nacin'));
    const number = opt(options, 'broj');
    const open = listInvoices().filter((v: any) => v.threadId === threadId && v.status === 'open' && (!number || v.number === String(number)));
    if (!open.length) return reply(number ? `U ovoj temi nema otvorene fakture ${number}.` : 'U ovoj temi nema otvorenih faktura.');
    const paid = open.map((v: any) => markPaid(v.id, method)).filter(Boolean);
    if (!paid.length) return reply('Način plaćanja nije prepoznat.');
    const list = paid.map((v: any) => `${v.number} (${v.amount.toFixed(2)} ${v.currency})`).join(', ');
    const how: Record<string, string> = { bank: 'uplata na račun', cash: 'gotovina', crypto: 'kripto', paypal: 'PayPal' };
    later(setStatus(cfg, threadId, 'paid', `Plaćeno: ${list}. Način: ${how[method]}.`));
    return reply(`Označeno kao plaćeno: ${list}.`);
  }

  return reply('Nepoznata komanda.');
};


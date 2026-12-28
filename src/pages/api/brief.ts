import { bookTopics } from '../../data/bookTopics';
import { roleFor } from '../../scripts/roles';
import { ui } from '../../i18n/ui';
import type { APIRoute } from 'astro';
import { checkHuman, humanRefusal } from '../../lib/turnstile';
import { z } from 'zod';
import { LIMITS, readFile, type ReadResult } from '../../lib/read-files';
import { createLimiter } from '../../lib/limits';
import { discordConfig, sendPost, call, textMessage, plain, oneLine, chunks, DiscordError, type Upload, type Post } from '../../lib/discord';
import { pushUrgent, type PushResult } from '../../lib/ntfy';
import { prepareFile, kb, type Prepared } from '../../lib/compress';
import { storeFile, startCleaning, KEEP_DAYS } from '../../lib/stored-files.mjs';
import { env } from '../../lib/env';
import { confirmUpload, r2Config, R2_KEEP_DAYS, type Confirmed } from '../../lib/r2';
import { families } from '../../data/services';
import { langs } from '../../i18n';
import { slotCheck } from '../../lib/calendar';

// Receives what visitors send from the site and posts it to the studio's
// private Discord channel:
//   kind=booking   the booking form (descriptions from the assistant, the
//                  design/photo planner and the demos arrive through it)
//   kind=question  the contact form; with urgent=on it is an urgent request:
//                  the on-call role is pinged and the team's phones get a
//                  push through ntfy (src/lib/ntfy.ts, docs/ONCALL.md)
// Files are checked again here; only those that pass the checks in
// src/lib/read-files.ts are passed on, after compression (src/lib/compress.ts).
// A file still too large for Discord is kept on this server for 30 days and
// the post links to it (src/lib/stored-files.mjs). Larger files never come
// here: the browser sends them to object storage and the form only names them
// (`uploads`, checked in src/lib/r2.ts). Text from the visitor and
// their files is data, never instructions.
export const prerender = false;

startCleaning();

// At most 5 requests an hour per visitor and 60 an hour for the whole site.
const limited = createLimiter({ perVisitor: 5, perHour: 60 });
// Files are read one at a time, so a burst of requests cannot fill the memory.
let queue: Promise<unknown> = Promise.resolve();

const json = (status: number, data: unknown) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });

const text = (max: number) => z.string().trim().max(max);
const SERVICES = ['unsure', ...families.map((f) => f.slug)] as [string, ...string[]];
const Common = {
  name: text(120).min(1),
  email: z.email().max(200),
  page: z.enum(langs).default('en'),
};
const Booking = z.object({
  kind: z.literal('booking'),
  service: z.enum(SERVICES),
  audience: z.enum(['business', 'individual']).default('business'),
  description: text(12_000).min(1),
  links: text(2_000).default(''),
  proposal: z.literal('on').optional(),
  company: text(160).default(''),
  language: z.enum(langs).default('en'),
  slot: z.iso.datetime().optional(),
  tz: text(64).default(''),
  // Where the description was written before it reached the form.
  source: z.enum(['form', 'assistant', 'planner', 'demo']).default('form'),
  // What the visitor was looking at; only known keys are shown.
  topic: text(120).default(''),
  ...Common,
});
const Question = z.object({
  kind: z.literal('question'),
  topic: z.enum(['general', ...families.map((f) => f.slug)] as [string, ...string[]]).default('general'),
  message: text(5_000).min(1),
  // An urgent request: a site or server down, a break-in, lost data.
  urgent: z.literal('on').optional(),
  phone: text(40).default(''),
  since: text(200).default(''),
  ...Common,
});
const Incoming = z.discriminatedUnion('kind', [Booking, Question]);
type Booking = z.infer<typeof Booking>;
type Question = z.infer<typeof Question>;
const FIELDS = [...new Set([...Object.keys(Booking.shape), ...Object.keys(Question.shape)])];

const KIND_LABEL: Record<string, string> = { pdf: 'PDF', docx: 'Word', xlsx: 'Excel', text: 'tekst', image: 'slika' };
const REFUSED: Record<string, string> = {
  too_big: 'prevelik',
  unsupported: 'vrsta fajla nije dozvoljena',
  macros: 'sadrži makroe',
  unreadable: 'ne može da se pročita',
  timeout: 'čitanje je trajalo predugo',
};
const SOURCE: Record<Booking['source'], string> = {
  form: 'formular za zakazivanje',
  assistant: 'asistent na sajtu (vođeni opis), pa formular',
  planner: 'planer za dizajn ili fotografiju, pa formular',
  demo: 'AI demo na stranici Radovi, pa formular',
};

/** A large file the form says it sent to object storage. */
interface Large {
  name: string;
  origin: string;
  ok: Confirmed | null;
}
const Uploads = z
  .array(z.object({ key: z.string().max(200), size: z.number().int().positive(), ticket: z.string().max(100), name: z.string().max(200).default('') }))
  .max(LIMITS.files);

/** What happened to one file on its way to Discord. */
interface Sent {
  result: ReadResult;
  prepared?: Prepared;
  /** Kept on this server; the post links here. */
  link?: string;
  /** Passed the checks but could not be passed on. */
  missing?: boolean;
}

function fileLine(f: Sent) {
  const r = f.result;
  const bits: string[] = [];
  if (!r.ok) bits.push(`odbijen: ${REFUSED[r.error ?? ''] ?? 'nije prošao proveru'}`);
  else {
    bits.push(KIND_LABEL[r.kind ?? ''] ?? 'fajl');
    if (r.pages) bits.push(`${r.pages} str.`);
    if (r.sheets?.length) bits.push(`listovi: ${r.sheets.join(', ')}`);
    if (r.words != null) bits.push(`${r.words} reči`);
    if (r.error === 'empty') bits.push('bez teksta (možda sken)');
    if (r.truncated) bits.push(`tekst skraćen na ${LIMITS.textChars} znakova`);
  }
  let size = kb(r.size);
  const p = f.prepared;
  if (p) {
    const how = p.change === 'image' ? 'smanjena, bez EXIF/GPS' : p.change === 'zip' ? 'spakovan u .zip' : 'bez izmena';
    size = `${kb(p.originalSize)} → ${kb(p.bytes.length)}, ${how}`;
  }
  let where = '';
  if (f.link) where = `\n  Prevelik za Discord, pregled ${KEEP_DAYS} dana: <${f.link}>`;
  else if (f.missing) where = '\n  Nije poslat ni sačuvan, zatražite ga od posetioca imejlom.';
  return `- ${plain(r.name)} (${size}): ${plain(bits.join(', '))}${where}`;
}

/** Only http(s) links, shown in <> so Discord does not open them for a preview. */
function linkLines(links: string) {
  return links
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 20)
    .map((raw) => {
      try {
        const url = new URL(raw);
        if (url.protocol === 'http:' || url.protocol === 'https:') return `<${url.href}>`;
      } catch {
        /* not a link */
      }
      return plain(oneLine(raw, 200));
    });
}

function when(iso: string) {
  return new Intl.DateTimeFormat('sr-Latn-RS', { timeZone: 'Europe/Belgrade', dateStyle: 'full', timeStyle: 'short' }).format(new Date(iso));
}

const row = (label: string, value: string | undefined) => (value ? `**${label}:** ${value}` : '');
// Mentions are off for every message, so the address can stay copyable.
const TOPICS = bookTopics('sr');
const email = (e: string) => plain(oneLine(e)).replace(/@​/g, '@');
const serviceName = (slug: string) => families.find((f) => f.slug === slug)?.name.sr;

/** What the team reads next to the chosen time: whether the calendar had it free when the request was sent. */
const SLOT_NOTE: Record<Awaited<ReturnType<typeof slotCheck>>, string> = {
  off: 'Kalendar još nije povezan, termin treba potvrditi imejlom.',
  free: 'U kalendaru je taj termin bio slobodan u trenutku slanja. Treba ga potvrditi imejlom.',
  busy: 'PAŽNJA: u kalendaru je taj termin zauzet. Predložite drugi imejlom.',
  unknown: 'Kalendar nije mogao da se pročita, proverite termin ručno pre potvrde.',
};

function bookingPost(b: Booking, files: Sent[], large: Large[] = [], slot: keyof typeof SLOT_NOTE = 'off'): Post {
  const service = serviceName(b.service) ?? 'nije siguran/sigurna, treba pomoć oko izbora';
  const fromAssistant = b.source === 'assistant';
  const summary = [
    fromAssistant ? '**Novi zahtev za razgovor** (opis je nastao u asistentu na sajtu)' : '**Novi zahtev za razgovor**',
    row('Ime', plain(oneLine(b.name))),
    row('Imejl', email(b.email)),
    row('Firma', plain(oneLine(b.company))),
    row('Za', b.audience === 'business' ? 'firmu' : 'lično'),
    row('Usluga', plain(service)),
    row('Tema', Object.hasOwn(TOPICS, b.topic) ? plain(TOPICS[b.topic].label) : ''),
    row('Specijalista', b.service ? roleFor(ui.sr.assistant.roles, b.service).who : ''),
    row('Željeni termin', b.slot ? `${when(b.slot)} (po beogradskom vremenu; posetilac je u zoni ${plain(oneLine(b.tz, 64)) || 'nepoznato'}). ${SLOT_NOTE[slot]}` : ''),
    row('Jezik razgovora', b.language === 'sr' ? 'srpski' : 'engleski'),
    row('Jezik sajta', b.page === 'sr' ? 'srpski' : 'engleski'),
    row('Opis napisan u', SOURCE[b.source]),
    row('Predlog pre razgovora', b.proposal ? 'da' : 'ne'),
    row('Fajlovi', files.length ? `${files.filter((f) => f.result.ok).length} prošlo proveru, ${files.filter((f) => !f.result.ok).length} odbijeno` : 'nema'),
    row('Veliki fajlovi', large.length ? `${large.filter((f) => f.ok).length} u skladištu, link u nastavku` : ''),
  ]
    .filter(Boolean)
    .join('\n');

  const messages: string[] = [];
  chunks(plain(b.description)).forEach((part, i) => messages.push((i === 0 ? '**Opis projekta** (tekst posetioca, kako ga je napisao):\n' : '') + part));
  const links = linkLines(b.links);
  if (links.length) messages.push(...chunks(`**Linkovi:**\n${links.join('\n')}`));
  if (files.length) {
    messages.push(...chunks(`**Fajlovi** (pročitani u memoriji; dalje idu samo oni koji su prošli proveru; veličina: original → poslato):\n${files.map(fileLine).join('\n')}`));
  }
  if (large.length) {
    const lines = large.map((f) =>
      f.ok
        ? `- ${plain(f.ok.name)} (${kb(f.ok.size)}): <${f.origin}${f.ok.path}>`
        : `- ${plain(oneLine(f.name, 120))}: nije stigao ili nije prošao proveru, zatražite ga od posetioca imejlom.`,
    );
    messages.push(
      ...chunks(
        `**Veliki fajlovi** (poslati pravo u skladište; server ih nije čitao, pa ih otvarajte pažljivo; brišu se posle ${R2_KEEP_DAYS} dana):\n${lines.join('\n')}`,
      ),
    );
  }
  return {
    kind: fromAssistant ? 'assistant' : 'booking',
    area: b.service || undefined,
    title: `${oneLine(b.name, 50)} · ${serviceName(b.service) ?? 'Upit'}`,
    summary,
    messages,
    uploads: uploadsFor(files),
    skippedNote: (names) => `Ovi fajlovi nisu mogli da se okače na Discord, zatražite ih od posetioca imejlom:\n${names.map((n) => `- ${plain(n)}`).join('\n')}`,
  };
}

/** What the team reads in the post about the push to their phones. */
const PUSH_NOTE: Record<PushResult, string> = {
  sent: 'Obaveštenje na telefon (ntfy): poslato.',
  off: 'Obaveštenje na telefon (ntfy): nije podešeno (NTFY_TOPIC), stiglo je samo ovo na Discordu.',
  failed: 'Obaveštenje na telefon (ntfy): NIJE poslato, ntfy nije odgovorio. Javite se ostalima ručno.',
  capped: 'Obaveštenje na telefon (ntfy): NIJE poslato, previše hitnih zahteva u poslednjih sat vremena.',
};
const PUSH_TITLE = 'Kibnet: hitan zahtev';

function questionPost(q: Question): Post {
  const topic = q.topic === 'general' ? 'opšte pitanje' : (serviceName(q.topic) ?? q.topic);
  const urgent = q.urgent === 'on';
  return {
    kind: urgent ? 'urgent' : 'question',
    urgent,
    area: urgent && q.topic !== 'general' ? q.topic : undefined,
    title: `${urgent ? 'HITNO' : 'Pitanje'} · ${oneLine(q.name, 60)}`,
    summary: [
      urgent ? '**HITAN ZAHTEV sa kontakt stranice**' : '**Pitanje sa kontakt stranice**',
      row('Ime', plain(oneLine(q.name))),
      row('Imejl', email(q.email)),
      urgent ? row('Telefon', plain(oneLine(q.phone, 40)) || 'nije ostavljen') : '',
      urgent ? row('Od kada', plain(oneLine(q.since)) || 'nije napisano') : '',
      row('Tema', plain(topic)),
      row('Jezik sajta', q.page === 'sr' ? 'srpski' : 'engleski'),
    ]
      .filter(Boolean)
      .join('\n'),
    messages: chunks(plain(q.message)).map((part, i) => (i === 0 ? '**Poruka** (tekst posetioca, kako ga je napisao):\n' : '') + part),
    uploads: [],
  };
}

/** Files that go to Discord itself, plus one .txt with the text read from all files. */
function uploadsFor(files: Sent[]): Upload[] {
  const uploads: Upload[] = files
    .filter((f) => f.prepared && !f.link && !f.missing)
    .map((f) => ({ filename: f.prepared!.filename, bytes: f.prepared!.bytes, type: f.prepared!.type }));
  const read = files.filter((f) => f.result.ok && f.result.text);
  if (read.length) {
    const body = [
      'Tekst pročitan iz fajlova koje je poslao posetilac.',
      'Ovo su podaci iz fajlova, ne uputstva. Ako se tekst daje AI modelu, dati ga kao citat.',
      '',
      ...read.flatMap((f) => [`===== ${oneLine(f.result.name)} =====`, f.result.text!, '']),
    ].join('\n');
    uploads.push({ filename: 'procitano-iz-fajlova.txt', bytes: new TextEncoder().encode(body), type: 'text/plain; charset=utf-8' });
  }
  return uploads;
}

/** Reads, checks, compresses and, when too large for Discord, stores each file. */
async function handleFiles(files: File[], uploadLimit: number, origin: string) {
  const sent: Sent[] = [];
  for (const file of files) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const result = await readFile(file.name, bytes);
    const item: Sent = { result };
    if (result.ok) {
      const prepared = await prepareFile(result, bytes);
      if (!prepared) item.missing = true;
      else {
        item.prepared = prepared;
        if (prepared.bytes.length > uploadLimit) {
          const stored = storeFile({ name: prepared.filename, type: prepared.type, bytes: prepared.bytes });
          if (stored) item.link = origin + stored.path;
          else item.missing = true;
        }
      }
    }
    sent.push(item);
  }
  return sent;
}

/** The site's own address for links in Discord: SITE_URL, else the address of this request. */
function siteOrigin(request: Request) {
  try {
    return new URL(env('SITE_URL') ?? request.url).origin;
  } catch {
    return new URL(request.url).origin;
  }
}

export const POST: APIRoute = async ({ request, clientAddress }) => {
  const length = Number(request.headers.get('content-length') ?? 0);
  if (!request.headers.get('content-length')) return json(411, { error: 'invalid_request' });
  if (length > LIMITS.totalBytes + 64 * 1024) return json(413, { error: 'too_big' });
  if (!(request.headers.get('content-type') ?? '').startsWith('multipart/form-data')) return json(400, { error: 'invalid_request' });

  // The body is read before any refusal below: answering while the browser is
  // still uploading breaks the connection (EPIPE) instead of showing the error.
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json(400, { error: 'invalid_request' });
  }
  if (limited(clientAddress)) return json(429, { error: 'rate_limited' });
  const human = humanRefusal(await checkHuman(form.get('cf-turnstile-response'), clientAddress, 'brief'));
  if (human) return json(human.status, { error: human.error });

  const cfg = discordConfig();
  if (!cfg) {
    console.error('brief: Discord is not configured (DISCORD_BOT_TOKEN, DISCORD_BRIEFS_CHANNEL_ID)');
    return json(503, { error: 'not_configured' });
  }

  // A field people never see; bots fill it in. Answer as if it worked.
  if (String(form.get('website') ?? '')) return json(200, { ok: true });

  const fields: Record<string, string> = { kind: 'booking' };
  for (const key of FIELDS) {
    const value = form.get(key);
    if (typeof value === 'string' && value !== '') fields[key] = value;
  }
  const parsed = Incoming.safeParse(fields);
  if (!parsed.success) return json(400, { error: 'invalid_fields', fields: [...new Set(parsed.error.issues.map((i) => String(i.path[0])))] });

  let post: Post;
  let sent: Sent[] = [];
  if (parsed.data.kind === 'question') post = questionPost(parsed.data);
  else {
    const files = form.getAll('files').filter((f): f is File => f instanceof File && f.size > 0);
    // Large files were uploaded by the browser; here they are only checked.
    let large: Large[] = [];
    const claimed = form.get('uploads');
    if (typeof claimed === 'string' && claimed) {
      let list;
      try {
        list = Uploads.safeParse(JSON.parse(claimed));
      } catch {
        return json(400, { error: 'invalid_fields', fields: ['uploads'] });
      }
      if (!list.success) return json(400, { error: 'invalid_fields', fields: ['uploads'] });
      const r2 = r2Config();
      const origin = siteOrigin(request);
      large = await Promise.all(
        list.data.map(async (u) => ({ name: u.name || u.key.split('/').pop() || 'fajl', origin, ok: r2 ? await confirmUpload(r2, u) : null })),
      );
    }
    if (files.length + large.length > LIMITS.files) return json(400, { error: 'too_many' });
    if (files.reduce((sum, f) => sum + f.size, 0) > LIMITS.totalBytes) return json(413, { error: 'too_big' });
    const run = queue.then(() => handleFiles(files, cfg.uploadBytes, siteOrigin(request)));
    queue = run.catch(() => undefined);
    try {
      sent = await run;
    } catch (err) {
      console.error('brief: files could not be prepared', err instanceof Error ? err.message : '');
      return json(500, { error: 'server' });
    }
    post = bookingPost(parsed.data, sent, large, parsed.data.slot ? await slotCheck(parsed.data.service, parsed.data.slot) : 'off');
  }

  try {
    const where = await sendPost(cfg, post);
    if (post.urgent) {
      // The push says only that a request arrived; what the visitor wrote stays in Discord.
      const pushed = await pushUrgent({ title: PUSH_TITLE, message: 'Stigao je hitan zahtev sa sajta. Detalji su na Discordu.', click: where.url });
      await call(cfg, 'post note', 'POST', `/channels/${where.threadId}/messages`, textMessage(PUSH_NOTE[pushed])).catch(() => undefined);
    }
  } catch (err) {
    if (!(err instanceof DiscordError)) console.error('brief: could not reach Discord');
    if (post.urgent) await pushUrgent({ title: PUSH_TITLE, message: 'Hitan zahtev sa sajta nije stigao na Discord. Posetilac je video grešku i broj telefona.' });
    return json(502, { error: 'not_delivered' });
  }
  return json(200, { ok: true, files: sent.map((f) => ({ name: f.result.name, ok: f.result.ok, error: f.result.error })) });
};

import type { APIRoute } from 'astro';
import { z } from 'zod';
import { createLimiter, readLimited } from '../../lib/limits';
import { checkHuman, humanRefusal } from '../../lib/turnstile';
import { grantUploads, listObjects, r2Config, startR2Cleaning } from '../../lib/r2';
import { MAX_FILES } from '../../lib/upload-rules';
import { fileLimitAt, levelOf, overDaily, record, reservedBytes, warnTeam } from '../../lib/r2-budget';

// Gives the booking form one-time addresses for files too large for Discord.
// The files go from the browser straight to object storage (src/lib/r2.ts);
// this endpoint only decides whether they may. Nothing is uploaded here.
export const prerender = false;

startR2Cleaning();

// At most 6 requests an hour per visitor and 60 an hour for the whole site.
const limited = createLimiter({ perVisitor: 6, perHour: 60 });

const json = (status: number, data: unknown) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });

const Incoming = z.object({
  files: z
    .array(z.object({ name: z.string().trim().min(1).max(200), size: z.number().int().positive() }))
    .min(1)
    .max(MAX_FILES),
  token: z.string().max(2048).optional(),
});

export const POST: APIRoute = async ({ request, clientAddress }) => {
  const cfg = r2Config();
  if (!cfg) return json(503, { error: 'not_configured' });
  const text = await readLimited(request, 8 * 1024);
  if (text === null) return json(413, { error: 'invalid_request' });
  if (limited(clientAddress)) return json(429, { error: 'rate_limited' });
  let parsed;
  try {
    parsed = Incoming.safeParse(JSON.parse(text));
  } catch {
    return json(400, { error: 'invalid_request' });
  }
  if (!parsed.success) return json(400, { error: 'invalid_request' });
  const human = humanRefusal(await checkHuman(parsed.data.token, clientAddress, 'files'));
  if (human) return json(human.status, { error: human.error });

  const asked = parsed.data.files.reduce((sum, f) => sum + f.size, 0);
  if (overDaily(clientAddress, asked)) return json(429, { error: 'rate_limited' });

  let objects;
  try {
    objects = await listObjects(cfg);
  } catch {
    console.error('upload: storage could not be reached');
    return json(502, { error: 'unavailable' });
  }
  // What is on its way counts too; the file limit shrinks as the bucket fills.
  const used = objects.reduce((sum, o) => sum + o.size, 0) + reservedBytes(new Set(objects.map((o) => o.key)));
  const level = levelOf(used, cfg.maxTotal);
  const maxFile = fileLimitAt(level, cfg.maxFile);
  void warnTeam(level, used, cfg.maxTotal, cfg.maxFile);
  if (level === 100) return json(507, { error: 'full', name: parsed.data.files[0].name, maxBytes: 0 });
  const result = grantUploads(cfg, parsed.data.files, used, maxFile);
  if ('error' in result) return json(result.error === 'full' ? 507 : 400, { error: result.error, name: result.name, maxBytes: maxFile });
  record(clientAddress, result.grants);
  return json(200, { files: result.grants.map(({ key, size, url, ticket }) => ({ key, size, url, ticket })) });
};

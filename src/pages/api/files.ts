import type { APIRoute } from 'astro';
import { LIMITS, readFile, type ReadResult } from '../../lib/read-files';
import { createLimiter } from '../../lib/limits';
import { checkHuman, humanRefusal } from '../../lib/turnstile';

// Reads attached documents in memory and returns their text. Nothing is stored.
export const prerender = false;

// At most 10 uploads an hour per visitor and 200 an hour for the whole site.
const limited = createLimiter({ perVisitor: 10, perHour: 200 });
// Files are read one at a time, so a burst of uploads cannot fill the memory.
let queue: Promise<unknown> = Promise.resolve();

const json = (status: number, data: unknown) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });

export const POST: APIRoute = async ({ request, clientAddress }) => {
  // Refuse oversized requests before reading the body.
  const length = Number(request.headers.get('content-length') ?? 0);
  if (length > LIMITS.totalBytes + 64 * 1024) return json(413, { error: 'too_big' });
  if (!(request.headers.get('content-type') ?? '').startsWith('multipart/form-data')) return json(400, { error: 'invalid_request' });
  if (!request.headers.get('content-length')) return json(411, { error: 'invalid_request' });
  if (limited(clientAddress)) return json(429, { error: 'rate_limited' });

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json(400, { error: 'invalid_request' });
  }
  const human = humanRefusal(await checkHuman(form.get('cf-turnstile-response'), clientAddress, 'files'));
  if (human) return json(human.status, { error: human.error });
  const files = form.getAll('files').filter((f): f is File => f instanceof File);
  if (!files.length) return json(400, { error: 'no_files' });
  if (files.length > LIMITS.files) return json(400, { error: 'too_many' });
  if (files.reduce((sum, f) => sum + f.size, 0) > LIMITS.totalBytes) return json(413, { error: 'too_big' });

  const run = queue.then(async () => {
    const results: ReadResult[] = [];
    for (const file of files) results.push(await readFile(file.name, new Uint8Array(await file.arrayBuffer())));
    return results;
  });
  queue = run.catch(() => undefined);
  return json(200, { files: await run });
};

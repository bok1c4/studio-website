/**
 * Request limits shared by the server endpoints: per-visitor and site-wide
 * hourly caps, and a body reader that stops at a byte limit.
 *
 * Per-visitor limits key on the address Astro reports. Behind a reverse proxy
 * that address comes from X-Forwarded-For, so the proxy must overwrite that
 * header with the real client address (nginx: `proxy_set_header
 * X-Forwarded-For $remote_addr;`), or a visitor could send a new one on every
 * request. The site-wide cap holds either way.
 *
 * In memory only: use a shared store (e.g. Redis) if the site runs on more
 * than one server instance.
 */
const HOUR = 60 * 60 * 1000;

export function createLimiter({ perVisitor, perHour }: { perVisitor: number; perHour: number }) {
  const byVisitor = new Map<string, number[]>();
  let all: number[] = [];
  let lastSweep = Date.now();

  /** Drops visitors with no request in the last hour, so the map cannot grow without end. */
  function sweep(now: number) {
    if (now - lastSweep < 5 * 60 * 1000 && byVisitor.size < 10_000) return;
    lastSweep = now;
    for (const [key, times] of byVisitor) if (!times.some((t) => now - t < HOUR)) byVisitor.delete(key);
  }

  /** Counts this request; true when it is over a limit. */
  return function limited(visitor: string | undefined) {
    const now = Date.now();
    sweep(now);
    all = all.filter((t) => now - t < HOUR);
    if (all.length >= perHour) return true;
    const key = visitor || 'unknown';
    const recent = (byVisitor.get(key) ?? []).filter((t) => now - t < HOUR);
    if (recent.length >= perVisitor) {
      byVisitor.set(key, recent);
      return true;
    }
    recent.push(now);
    byVisitor.set(key, recent);
    all.push(now);
    return false;
  };
}

/** Reads the body as text, or returns null once it passes `maxBytes`. */
export async function readLimited(request: Request, maxBytes: number): Promise<string | null> {
  const declared = Number(request.headers.get('content-length') ?? 0);
  if (declared > maxBytes) return null;
  if (!request.body) return '';
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  return new TextDecoder().decode(Buffer.concat(chunks));
}

// The production entry on a host with no nginx in front, such as Railway
// (STATUS.md, "Railway"). It runs the built site (dist/server/entry.mjs) and
// does the three things nginx does on a VPS:
// - compresses pages, styles and scripts (a page is a tenth of its size),
// - sends the security headers, the same set as the nginx block in STATUS.md,
// - passes the visitor's address on, so the per-visitor limits count visitors.
// It also sends the bare address (/) straight to a language, so a link to the
// domain lands on a page search engines can list (the built / is a noindex
// page that redirects with a script; it stays as the fallback in `astro dev`).
//
//   npm run build && npm start
import http from 'node:http';
import compression from 'compression';

// entry.mjs starts its own server unless told not to; this file is the server.
process.env.ASTRO_NODE_AUTOSTART = 'disabled';
const { handler } = await import('./dist/server/entry.mjs');

export const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://static.cloudflareinsights.com",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "media-src 'self'",
    "connect-src 'self' https://*.r2.cloudflarestorage.com https://cloudflareinsights.com",
    'frame-src https://challenges.cloudflare.com',
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; '),
};

// Railway's proxy puts the visitor's address in X-Real-IP. X-Forwarded-For is
// replaced with it, because the server reads the first address in that header
// and a visitor can send their own. Only on Railway: anywhere else X-Real-IP
// could come from the visitor.
const onRailway = Boolean(process.env.RAILWAY_ENVIRONMENT_NAME || process.env.RAILWAY_PROJECT_ID);

const compress = compression();

/**
 * Which of our two languages the browser prefers, from Accept-Language.
 * English when it names neither, or sends nothing, as search engines do.
 * Nothing here looks at where the visitor is.
 */
export function rootLanguage(header) {
  let best = { lang: 'en', q: 0 };
  for (const part of String(header ?? '').slice(0, 400).split(',')) {
    const [tag, ...params] = part.trim().toLowerCase().split(';');
    const primary = tag.split('-')[0];
    const lang = primary === 'sr' || primary === 'sh' ? 'sr' : primary === 'en' ? 'en' : null;
    if (!lang) continue;
    const given = params.map((x) => x.trim()).find((x) => x.startsWith('q='));
    const q = given ? Number(given.slice(2)) : 1;
    if (Number.isFinite(q) && q > best.q) best = { lang, q };
  }
  return best.lang;
}

const server = http.createServer((req, res) => {
  for (const [name, value] of Object.entries(securityHeaders)) res.setHeader(name, value);
  // The proxy in front serves HTTPS only, for every name attached to the service.
  if (String(req.headers['x-forwarded-proto']).split(',')[0].trim() === 'https') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000');
  }
  if (onRailway && req.headers['x-real-ip']) req.headers['x-forwarded-for'] = req.headers['x-real-ip'];
  const [pathname, query] = String(req.url).split('?');
  if (pathname === '/' && (req.method === 'GET' || req.method === 'HEAD')) {
    res.writeHead(302, {
      Location: `/${rootLanguage(req.headers['accept-language'])}/${query ? `?${query}` : ''}`,
      Vary: 'Accept-Language',
      'Cache-Control': 'no-store',
    });
    return res.end();
  }
  compress(req, res, () => handler(req, res));
});

const port = Number(process.env.PORT) || 4321;
const host = process.env.HOST || 'localhost';
server.listen(port, host, () => console.log(`Server listening on http://${host}:${port}`));

// A container stops with SIGTERM, and a process that is PID 1 gets no default
// handler. Finish open requests, then exit; exit anyway after five seconds.
for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 5000).unref();
  });
}

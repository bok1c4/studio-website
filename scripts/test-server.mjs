// The production entry (server.mjs) for a host with no nginx in front:
// compression, security headers, the visitor's address from the proxy, and
// same-site posts behind a proxy. No real keys, no network.
//
//   npm run build && node scripts/test-server.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { freePort, REFUSED_BY_FETCH } from './free-port.mjs';

const PORT = await freePort(5800, 400);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-server-'));

Object.assign(process.env, {
  HOST: '127.0.0.1',
  PORT,
  // What Railway sets inside a running service.
  RAILWAY_ENVIRONMENT_NAME: 'test',
  SOURCES_SYNC: 'off',
  SOURCES_DB: path.join(tmp, 'sources.sqlite'),
  FILES_DIR: path.join(tmp, 'uploads'),
  PAY_DIR: path.join(tmp, 'invoices'),
  LAB_USAGE_FILE: path.join(tmp, 'lab-usage.json'),
});
// Placeholders, so real values from a local .env are never picked up.
Object.assign(process.env, { ASSISTANT_AI: 'off', DISCORD_BOT_TOKEN: 'off', DISCORD_BRIEFS_CHANNEL_ID: 'off', DEMO_AI: 'off', GOOGLE_CALENDAR_KEY_FILE: 'off', GOOGLE_CALENDAR_KEY_JSON: '', TURNSTILE_SITE_KEY: '', TURNSTILE_SECRET_KEY: '' });

// Nothing in this test may leave the machine.
const realFetch = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const url = new URL(typeof input === 'string' ? input : input.url);
  if (url.hostname === '127.0.0.1') return realFetch(input, init);
  throw new Error(`unexpected request to ${url.hostname}`);
};

await import('../server.mjs');
await new Promise((r) => setTimeout(r, 300));

/** A raw request, so the Host header can be the one a proxy would send. */
function request(method, url, { headers = {}, body } = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port: PORT, method, path: url, headers }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks) }));
    });
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

const results = [];
async function test(name, fn) {
  try {
    await fn();
    console.log(`ok   ${name}`);
    results.push(true);
  } catch (err) {
    console.log(`FAIL ${name}\n     ${err.message}`);
    results.push(false);
  }
}

const page = fs.readFileSync('dist/client/en/index.html');

await test('a page carries the security headers', async () => {
  const r = await request('GET', '/en/');
  assert.equal(r.status, 200);
  assert.equal(r.headers['x-content-type-options'], 'nosniff');
  assert.equal(r.headers['x-frame-options'], 'DENY');
  assert.equal(r.headers['referrer-policy'], 'strict-origin-when-cross-origin');
  assert.match(r.headers['permissions-policy'], /camera=\(\)/);
  assert.match(r.headers['content-security-policy'], /default-src 'self'/);
  assert.match(r.headers['content-security-policy'], /frame-ancestors 'none'/);
});

await test('visit statistics: the script is allowed, is on public pages and not on private ones', async () => {
  const r = await request('GET', '/en/');
  const csp = r.headers['content-security-policy'];
  assert.match(csp, /script-src [^;]*https:\/\/static\.cloudflareinsights\.com/);
  assert.match(csp, /connect-src [^;]*https:\/\/cloudflareinsights\.com/);
  const beacon = /static\.cloudflareinsights\.com\/beacon\.min\.js/;
  // `npm test` builds with ANALYTICS_TOKEN=test. A build without the token has no script anywhere.
  const built = beacon.test(fs.readFileSync('dist/client/en/index.html', 'utf8'));
  for (const p of built ? ['en/index.html', 'sr/index.html', 'en/privacy/index.html', 'sr/services/index.html'] : []) {
    assert.match(fs.readFileSync(`dist/client/${p}`, 'utf8'), beacon, p);
  }
  for (const p of ['en/lab/index.html', '404.html']) {
    if (fs.existsSync(`dist/client/${p}`)) assert.doesNotMatch(fs.readFileSync(`dist/client/${p}`, 'utf8'), beacon, p);
  }
  const pay = await request('GET', '/pay/does-not-exist/');
  assert.doesNotMatch(pay.body.toString(), beacon);
});

await test('the assistant uses no AI model until it is switched on', async () => {
  const state = await request('GET', '/api/assistant/');
  assert.deepEqual(JSON.parse(state.body), { enabled: false });
  const res = await fetch(`http://127.0.0.1:${PORT}/api/assistant/`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: `http://127.0.0.1:${PORT}` },
    body: JSON.stringify({ lang: 'sr', question: 'Da li radite vikendom ako je hitno?' }),
  });
  assert.equal(res.status, 503);
  assert.deepEqual(await res.json(), { error: 'not_configured' });
});

await test('the privacy page says where a question to the assistant may go, in both languages', async () => {
  for (const lang of ['en', 'sr']) {
    const privacy = fs.readFileSync(new URL(`../dist/client/${lang}/privacy/index.html`, import.meta.url), 'utf8');
    assert.match(privacy, /Cloudflare Workers AI/, lang);
    const home = fs.readFileSync(new URL(`../dist/client/${lang}/index.html`, import.meta.url), 'utf8');
    assert.match(home, /data-assistant-note/, 'the line the browser changes when the AI step is on');
  }
});

await test('an API answer carries them too', async () => {
  const r = await request('GET', '/api/turnstile/');
  assert.equal(r.headers['x-content-type-options'], 'nosniff');
  assert.match(r.headers['content-security-policy'], /default-src 'self'/);
});

await test('HTTPS-only header is sent only when the proxy says the visitor came over HTTPS', async () => {
  const plain = await request('GET', '/en/');
  assert.equal(plain.headers['strict-transport-security'], undefined);
  const secure = await request('GET', '/en/', { headers: { 'x-forwarded-proto': 'https' } });
  assert.equal(secure.headers['strict-transport-security'], 'max-age=31536000');
});

await test('a page is compressed for a browser that accepts it, and is the same page', async () => {
  const r = await request('GET', '/en/', { headers: { 'accept-encoding': 'gzip' } });
  assert.equal(r.headers['content-encoding'], 'gzip');
  assert.ok(r.body.length < page.length / 3, `${r.body.length} bytes of ${page.length}`);
  assert.ok(zlib.gunzipSync(r.body).equals(page));
});

await test('a page is sent as it is to a client that does not accept compression', async () => {
  const r = await request('GET', '/en/');
  assert.equal(r.headers['content-encoding'], undefined);
  assert.ok(r.body.equals(page));
});

await test('a part of the video can still be asked for', async () => {
  const r = await request('GET', '/video/assistant-en.mp4', { headers: { range: 'bytes=0-99', 'accept-encoding': 'gzip' } });
  assert.equal(r.status, 206);
  assert.equal(r.headers['content-encoding'], undefined);
  assert.equal(r.body.length, 100);
});

const post = (ip, extra = {}) =>
  request('POST', '/api/sources/', {
    headers: { 'content-type': 'application/json', host: 'kibnet.rs', origin: 'https://kibnet.rs', 'x-forwarded-proto': 'https', 'x-real-ip': ip, ...extra },
    body: '{}',
  });

await test('a same-site form post behind the proxy is accepted, another site is refused', async () => {
  // The origin check covers form posts; a browser cannot send JSON across sites.
  const form = { 'content-type': 'application/x-www-form-urlencoded' };
  const same = await post('203.0.113.1', form);
  assert.equal(same.status, 400, 'reaches the endpoint, which refuses a body that is not a question');
  const other = await post('203.0.113.1', { ...form, origin: 'https://example.com' });
  assert.equal(other.status, 403);
  // A name the build does not know is refused. That is why the address Railway
  // gives the service has to be known when the site is built (astro.config.mjs).
  const unknown = await post('203.0.113.1', { ...form, host: 'unknown.example', origin: 'https://unknown.example' });
  assert.equal(unknown.status, 403);
});

await test('limits count the address the proxy reports, not one the visitor sends', async () => {
  // 60 requests per visitor are allowed. Each carries a different made-up
  // X-Forwarded-For, as someone dodging the limit would send.
  let last;
  for (let i = 0; i < 61; i++) last = await post('203.0.113.7', { 'x-forwarded-for': `198.51.100.${i}` });
  assert.equal(last.status, 429);
  const someoneElse = await post('203.0.113.8', { 'x-forwarded-for': '198.51.100.1' });
  assert.equal(someoneElse.status, 400);
});

await test('the bare address goes straight to a language, chosen by the browser, English by default', async () => {
  const to = async (headers, url = '/') => {
    const r = await request('GET', url, { headers });
    assert.equal(r.status, 302, `${url} ${JSON.stringify(headers)}`);
    assert.match(r.headers.vary ?? '', /Accept-Language/i);
    assert.equal(r.headers['x-content-type-options'], 'nosniff', 'the redirect carries the security headers');
    return r.headers.location;
  };
  assert.equal(await to({}), '/en/', 'a search engine sends no language');
  assert.equal(await to({ 'accept-language': 'en-US,en;q=0.9' }), '/en/');
  assert.equal(await to({ 'accept-language': 'sr-RS,sr;q=0.9,en;q=0.8' }), '/sr/');
  assert.equal(await to({ 'accept-language': 'sr-Latn-RS' }), '/sr/');
  assert.equal(await to({ 'accept-language': 'de-DE,de;q=0.9,en;q=0.8,sr;q=0.7' }), '/en/', 'the language the visitor prefers of our two');
  assert.equal(await to({ 'accept-language': 'de,sr;q=0.4' }), '/sr/');
  assert.equal(await to({ 'accept-language': 'fr-FR,fr;q=0.9' }), '/en/');
  assert.equal(await to({ 'accept-language': 'x'.repeat(5000) }), '/en/', 'a nonsense header');
  assert.equal(await to({ 'accept-language': 'sr' }, '/?utm_source=linkedin'), '/sr/?utm_source=linkedin', 'the query is kept');
  const head = await request('HEAD', '/');
  assert.equal(head.status, 302);
  // Only the bare address: a page keeps its own address whatever the browser says.
  assert.equal((await request('GET', '/en/', { headers: { 'accept-language': 'sr' } })).status, 200);
  assert.equal((await request('POST', '/')).status === 302, false, 'only GET and HEAD are redirected');
});

await test('every page a search engine may list has its own title and description and one block of structured data', async () => {
  const pages = fs.readdirSync('dist/client', { recursive: true }).filter((f) => String(f).endsWith('index.html')).map(String);
  const titles = new Map();
  const descriptions = new Map();
  let listed = 0;
  for (const file of pages) {
    const html = fs.readFileSync(`dist/client/${file}`, 'utf8');
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)];
    if (/<meta name="robots" content="noindex/.test(html)) {
      assert.equal(blocks.length, 0, `${file}: a private page carries no structured data`);
      continue;
    }
    listed += 1;
    assert.equal(blocks.length, 1, file);
    const graph = JSON.parse(blocks[0][1])['@graph'];
    const org = graph.find((n) => n['@type'] === 'Organization');
    assert.equal(org.name, 'Kibnet', file);
    assert.ok(graph.some((n) => n['@type'] === 'WebPage'), file);
    // Every price is on request: nothing in the data may name one.
    assert.doesNotMatch(blocks[0][1], /"(price|priceRange|offers|aggregateRating|review)"/, file);
    const title = html.match(/<title>(.*?)<\/title>/)[1];
    const description = html.match(/<meta name="description" content="(.*?)"/)[1];
    // A consultant's name is the same in both languages, so the two profile pages share a title.
    if (!file.includes('/team/')) {
      assert.ok(!titles.has(title), `${file} has the title of ${titles.get(title)}: ${title}`);
      titles.set(title, file);
    }
    assert.ok(!descriptions.has(description), `${file} has the description of ${descriptions.get(description)}`);
    descriptions.set(description, file);
    assert.ok(description.length >= 70, `${file}: the description is only ${description.length} characters`);
  }
  assert.ok(listed > 100, `${listed} pages`);
});

await test('a search for the name finds the studio: the name leads the home title, the other names are given, and the icons exist', async () => {
  for (const lang of ['en', 'sr']) {
    const html = fs.readFileSync(`dist/client/${lang}/index.html`, 'utf8');
    assert.match(html.match(/<title>(.*?)<\/title>/)[1], /^Kibnet studio: /, `${lang}: the home title starts with the name people search for`);
    // "kibnet studio" is what people type, and Google reads it as a misspelling of another name. The visible text says it too, not only the data for search engines.
    assert.match(html.match(/<meta name="description" content="([^"]*)"/)[1], /^Kibnet studio, /, `${lang}: the description starts with the name`);
    const aboveHeadline = html.slice(html.indexOf('<main'), html.indexOf('<h1')).replace(/<[^>]+>/g, ' ');
    assert.match(aboveHeadline, /Kibnet studio: /, `${lang}: the line above the headline names the studio`);
    for (const page of [`${lang}/about`, `${lang}/services`]) {
      const footer = fs.readFileSync(`dist/client/${page}/index.html`, 'utf8').match(/<footer.*?<\/footer>/s)[0].replace(/<[^>]+>/g, ' ');
      assert.match(footer, /Kibnet studio/, `${page}: the footer names the studio`);
    }
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])['@graph'];
    for (const type of ['Organization', 'WebSite']) {
      const node = graph.find((n) => n['@type'] === type);
      assert.deepEqual(node.alternateName, ['Kibnet Studio', 'kibnet.rs'], `${lang} ${type}`);
    }
    // Google shows a logo only from a raster file or an SVG of at least 112 px; the PNG leaves no doubt.
    assert.match(graph.find((n) => n['@type'] === 'Organization').logo, /\/icon-512\.png$/, lang);
    // Every icon the page names is a file the site serves.
    const icons = [...html.matchAll(/<link rel="(?:icon|apple-touch-icon)"[^>]* href="(\/[^"]+)"/g)].map((m) => m[1]);
    for (const icon of ['/favicon.ico', '/favicon.svg', '/favicon-48.png', '/icon-192.png', '/apple-touch-icon.png']) assert.ok(icons.includes(icon), `${lang}: ${icon} is named`);
    for (const icon of [...icons, '/icon-512.png']) assert.ok(fs.statSync(`dist/client${icon}`).size > 200, `${icon} exists`);
  }
  // IndexNow (Bing, and DuckDuckGo through it): the proof of ownership is one file whose content is its own name.
  const proofs = fs.readdirSync('dist/client').filter((f) => /^[a-f0-9]{32}\.txt$/.test(f));
  assert.equal(proofs.length, 1, 'one IndexNow proof file');
  assert.equal(fs.readFileSync(`dist/client/${proofs[0]}`, 'utf8'), proofs[0].replace('.txt', ''));
  // Bing Webmaster Tools: the proof of ownership is the file Bing gave the owner, served from the root under its own name.
  assert.match(fs.readFileSync('dist/client/BingSiteAuth.xml', 'utf8'), /^<\?xml version="1\.0"\?>\s*<users>\s*<user>[A-F0-9]{32}<\/user>\s*<\/users>\s*$/, 'the Bing proof file');
  // Another page keeps the name at the end.
  assert.match(fs.readFileSync('dist/client/en/about/index.html', 'utf8').match(/<title>(.*?)<\/title>/)[1], / \| Kibnet$/);
});

await test('the home page names past work only with the person who did it, says there is more, and the link leads to their profile', async () => {
  for (const lang of ['en', 'sr']) {
    const html = fs.readFileSync(`dist/client/${lang}/index.html`, 'utf8');
    const items = [...html.matchAll(/<li class="worked-item"[^>]*>(.*?)<\/li>/gs)].map((m) => m[1]);
    assert.ok(items.length > 0, `${lang}: the strip is on the home page`);
    for (const item of items) {
      const link = item.match(/<a class="worked-by"[^>]* href="(\/[a-z]{2}\/team\/[a-z0-9-]+\/)"/);
      assert.ok(link, `${lang}: every entry names a person`);
      assert.ok(fs.existsSync(`dist/client${link[1]}index.html`), `${link[1]} exists`);
      // Every price is on request, here too.
      assert.doesNotMatch(item, /€|\bEUR\b|\bRSD\b|\$\d/, lang);
    }
    assert.match(html, /class="worked-note"/, `${lang}: the note that logos belong to their owners`);
    assert.match(html, /<li class="worked-item worked-more"/, `${lang}: the last, empty pass that says there is more`);
  }
});

await test('the home and team pages show the two who lead first and keep the consultants in a closed row that names them', async () => {
  for (const lang of ['en', 'sr']) {
    const badge = lang === 'en' ? 'Consultant' : 'Konsultant';
    for (const page of ['index.html', 'team/index.html']) {
      const file = `${lang}/${page}`;
      const html = fs.readFileSync(`dist/client/${file}`, 'utf8');
      const folds = [...html.matchAll(/<details([^>]*\bdata-people-fold\b[^>]*)>(.*?)<\/details>/gs)];
      assert.equal(folds.length, 1, `${file}: one row for the consultants`);
      const [whole, attrs, inside] = folds[0];
      // Closed until the visitor opens it: the first look is the two who lead.
      assert.doesNotMatch(attrs, /\bopen\b/, `${file}: the row starts closed`);
      const cards = (part) => [...part.matchAll(/<article class="person-card"[^>]*>(.*?)<\/article>/gs)].map((m) => m[1]);
      const nameOf = (card) => card.match(/<h3[^>]*>(?:<a [^>]*>)?([^<]+)/)[1].trim();
      const outside = cards(html.replace(whole, ''));
      const within = cards(inside);
      assert.equal(outside.length, 2, `${file}: two cards before the row`);
      assert.equal(within.length, 2, `${file}: two cards in the row`);
      for (const card of outside) assert.doesNotMatch(card, new RegExp(`class="person-badge"[^>]*>${badge}<`), `${file}: ${nameOf(card)} is not a consultant`);
      for (const card of within) assert.match(card, new RegExp(`class="person-badge"[^>]*>${badge}<`), `${file}: ${nameOf(card)} carries the consultant badge`);
      // The closed row still says who is in it, so nobody has to open it to see there are more people.
      const summary = inside.match(/<summary[^>]*>(.*?)<\/summary>/s)[1].replace(/<[^>]+>/g, ' ');
      for (const card of within) assert.ok(summary.includes(nameOf(card)), `${file}: the closed row names ${nameOf(card)}`);
      assert.match(summary, lang === 'en' ? /Consultants/ : /Konsultanti/, `${file}: the row says what it holds`);
      // A link to a card in the row has a card to land on, and the page's script opens the row for it.
      const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
      for (const [, hash] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.has(hash), `${file}: #${hash} leads somewhere`);
    }
    // The side menu of the team page names the two who lead and has one entry for the row.
    const team = fs.readFileSync(`dist/client/${lang}/team/index.html`, 'utf8');
    const foldId = team.match(/<details[^>]*\bdata-people-fold\b[^>]*>/)[0].match(/\sid="([^"]+)"/)[1];
    assert.match(team, new RegExp(`data-nav-link="${foldId}"`), `${lang}: the side menu leads to the row`);
  }
});

await test('every tool on the home page opens to say what it is for, its service links exist, and the tools we removed are gone', async () => {
  for (const lang of ['en', 'sr']) {
    const html = fs.readFileSync(`dist/client/${lang}/index.html`, 'utf8');
    const chips = [...html.matchAll(/<button class="tech-chip"[^>]* aria-controls="(tech-d-[a-z0-9]+)"/g)].map((m) => m[1]);
    assert.ok(chips.length > 80, `${lang}: the tools are buttons (${chips.length})`);
    assert.equal(new Set(chips).size, chips.length, `${lang}: no tool is listed twice`);
    for (const id of chips) {
      const card = html.match(new RegExp(`<article class="tech-d" id="${id}"[^>]*>(.*?)</article>`, 's'));
      assert.ok(card, `${lang}: ${id} has a description`);
      assert.match(card[1], /<h4[^>]*>[^<]+<\/h4>\s*<p[^>]*>[^<]{20,}<\/p>/, `${lang}: ${id} says what it is for`);
      for (const [, url] of card[1].matchAll(/<a href="(\/[a-z]{2}\/services\/[a-z0-9/-]+\/)"/g)) assert.ok(fs.existsSync(`dist/client${url}index.html`), `${id}: ${url} exists`);
      // Every price is on request, and a note on our own use never names a client.
      assert.doesNotMatch(card[1], /€|\bEUR\b|\bRSD\b|\$\d|Fairphone|micro1|Coca-Cola/, `${lang}: ${id}`);
    }
    // Removed on 27 Dec 2026 (owner): tools nobody in the team has delivered work in, among them model training.
    for (const gone of ['mistral', 'huggingface', 'whisper', 'pytorch', 'nestjs', 'express', 'prisma', 'firebase', 'websocket', 'angular', 'vite', 'opentelemetry', 'azure', 'digitalocean', 'keycloak', 'auth0', 'vitest', 'cypress', 'selenium', 'hubspot', 'notion', 'jira', 'ethereum', 'tether']) assert.ok(!chips.includes(`tech-d-${gone}`), `${lang}: ${gone} is not in the tool list`);
    for (const gone of ['PyTorch', 'Hugging Face', 'Mistral', 'Keycloak', 'Auth0', 'HubSpot']) assert.ok(!html.includes(gone), `${lang}: ${gone} is not on the home page`);
    // Back on 27 Dec 2026 (owner): one code base for Android and iPhone is how the team builds mobile apps.
    assert.ok(chips.includes('tech-d-reactnative'), `${lang}: React Native is in the tool list`);
    // Removed on 26 Dec 2026: tools nobody in the team could vouch for.
    for (const gone of ['Qdrant', 'NVIDIA', 'Neo4j', 'Zabbix', 'Lemon Squeezy']) assert.ok(!html.includes(gone), `${lang}: ${gone} is not on the home page`);
  }
  // Our own stack is described as ours.
  assert.match(fs.readFileSync('dist/client/en/index.html', 'utf8'), /This site is built with Astro\./);
  assert.match(fs.readFileSync('dist/client/sr/index.html', 'utf8'), /Ovaj sajt je napravljen u Astru\./);
});

await test('the contact page and the past work say what the owner decided on 26 Dec 2026', async () => {
  assert.match(fs.readFileSync('dist/client/en/contact/index.html', 'utf8'), /We reply by email within 48 hours\./);
  assert.match(fs.readFileSync('dist/client/sr/contact/index.html', 'utf8'), /Odgovaramo imejlom u roku od 48 sati\./);
  for (const lang of ['en', 'sr']) {
    const html = fs.readFileSync(`dist/client/${lang}/index.html`, 'utf8');
    assert.doesNotMatch(html, /one working day|jednog radnog dana/, lang);
    // One pass per person: everyone they worked with is on the same pass (owner, 26 Dec 2026).
    const passes = [...html.matchAll(/<li class="worked-item"[^>]*>(.*?)<\/li>/gs)].map((m) => m[1]);
    const people = passes.map((item) => item.match(/<a class="worked-by"[^>]* href="([^"]+)"/)[1]);
    assert.equal(new Set(people).size, people.length, `${lang}: nobody has two passes`);
    const owner = passes.find((item) => item.includes('aria-label="Fairphone"'));
    assert.ok(owner, `${lang}: the pass with Fairphone`);
    assert.match(owner, /<span class="worked-mark"[^>]*>micro1<\/span>/, `${lang}: micro1 is on the same pass as Fairphone`);
  }
});

await test('the registration number is on the terms page and not on the home or contact page (owner, 29 Dec 2026)', async () => {
  for (const [lang, label] of [['en', 'Registration number'], ['sr', 'Matični broj']]) {
    assert.match((await request('GET', `/${lang}/terms/`)).body.toString(), new RegExp(`${label}: \\d{8}\\.`), `${lang}: terms`);
    for (const page of ['', 'contact/']) assert.ok(!(await request('GET', `/${lang}/${page}`)).body.toString().includes(label), `${lang}/${page}`);
  }
});

await test('a test server never takes a port that fetch refuses or that is already in use', async () => {
  // Why the list exists: fetch does not even try these ports.
  for (const port of [5060, 5061, 6000]) {
    assert.ok(REFUSED_BY_FETCH.has(port), `${port} is on the list`);
    await assert.rejects(fetch(`http://127.0.0.1:${port}/`), (e) => e.cause?.message === 'bad port', `fetch refuses ${port}`);
  }
  for (let i = 0; i < 50; i += 1) assert.notEqual(await freePort(5999, 3), '6000');
  await assert.rejects(freePort(6000, 1), /no free port/);
  // A port somebody already listens on is passed over.
  const taken = Number(await freePort(6300, 100));
  const holder = http.createServer().listen(taken, '127.0.0.1');
  await new Promise((r) => holder.once('listening', r));
  try {
    for (let i = 0; i < 20; i += 1) assert.notEqual(await freePort(taken, 5), String(taken));
  } finally {
    await new Promise((r) => holder.close(r));
  }
});

fs.rmSync(tmp, { recursive: true, force: true });
if (results.every(Boolean)) {
  console.log('all server tests passed');
  process.exit(0);
}
process.exit(1);

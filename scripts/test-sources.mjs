// The assistant's copy of approved public documents: refresh, recovery, exact
// links and what must never be answered. Against a fake GitHub, no network.
//
//   npm run build && node scripts/test-sources.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { freePort } from './free-port.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sources-test-'));
const PORT = await freePort(5800, 400);
Object.assign(process.env, {
  HOST: '127.0.0.1',
  PORT,
  SOURCES_DB: path.join(dir, 'sources.sqlite'),
  SOURCES_SYNC: 'on',
  DISCORD_BOT_TOKEN: 'off',
  DISCORD_BRIEFS_CHANNEL_ID: 'off',
});
// A private note beside the database, to prove the site never reads it.
fs.writeFileSync(path.join(dir, 'private.md'), 'zebra-secret client note');

const { approvedSources } = await import('../src/lib/approved-sources.mjs');
const { refreshSources, searchSources, passages } = await import('../src/lib/sources.mjs');
const [scout, ...others] = approvedSources.map((s) => s.repository);

const sha = (c) => c.repeat(40);
const readme = (extra = '') => `# scout

[![badge](x)](y)

## What it is

Scout is a **local** tool that picks a [pull request](https://example.test) and explains why.

## Data

\`\`\`
zebra inside a code block is not an answer for anyone here
\`\`\`

- Candidates are stored in one database file on the machine that runs the tool.
- <img src=x onerror=alert(1)> stays as text and is long enough to be kept here.
${extra}`;
const github = new Map(approvedSources.map((s) => [s.repository, { commit: sha('a'), text: readme(), status: 200 }]));
const seen = [];
const realFetch = globalThis.fetch;
globalThis.fetch = async (input, init = {}) => {
  const url = new URL(typeof input === 'string' ? input : input.url);
  if (url.hostname === '127.0.0.1') return realFetch(input, init);
  seen.push({ url: url.href, headers: new Headers(init.headers), body: init.body });
  const [, a, b, c] = url.pathname.split('/');
  const repo = github.get(url.hostname === 'api.github.com' ? `${b}/${c}` : `${a}/${b}`);
  assert.ok(repo, `only approved repositories are read, not ${url.href}`);
  if (repo.status !== 200) return new Response('no', { status: repo.status });
  return new Response(url.hostname === 'api.github.com' ? repo.commit : repo.text);
};

let failed = 0;
async function test(name, fn) {
  try {
    await fn();
    console.log(`ok  ${name}`);
  } catch (err) {
    failed += 1;
    console.log(`not ok  ${name}\n   ${err.stack}`);
  }
}
const of = async (repository = scout) => (await refreshSources()).find((r) => r.repository === repository);

await test('first refresh stores every approved document, without a token', async () => {
  assert.equal((await of()).status, 'updated');
  assert.ok(seen.every((r) => !r.headers.has('authorization')));
  assert.equal(fs.statSync(process.env.SOURCES_DB).mode & 0o777, 0o600);
});

await test('a link names the commit and the lines the text is on', () => {
  const { matched, results } = searchSources('Gde Scout čuva kandidate u bazi?', scout);
  assert.ok(matched);
  const [r] = results;
  assert.match(r.text, /^Candidates are stored in one database file/);
  assert.equal(r.url, `https://github.com/${scout}/blob/${sha('a')}/README.md?plain=1#L${r.firstLine}-L${r.lastLine}`);
  assert.match(readme().split('\n')[r.firstLine - 1], /Candidates are stored in one database file/);
});

await test('same commit: nothing is downloaded again', async () => {
  seen.length = 0;
  assert.equal((await of()).status, 'unchanged');
  assert.ok(seen.every((r) => r.url.startsWith('https://api.github.com/')));
});

await test('new commit with the same text moves only the link', async () => {
  github.get(scout).commit = sha('b');
  assert.equal((await of()).status, 'new revision');
  assert.ok(searchSources('database', scout).results[0].url.includes(sha('b')));
});

await test('changed text replaces the old text', async () => {
  Object.assign(github.get(scout), { commit: sha('c'), text: readme('- A giraffe button exports the weekly report to a spreadsheet file.\n') });
  assert.equal((await of()).status, 'updated');
  assert.match(searchSources('giraffe', scout).results[0].text, /giraffe/);
});

await test('GitHub down: the last good copy still answers', async () => {
  github.get(scout).status = 500;
  assert.equal((await of()).status, 'failed');
  assert.ok(searchSources('giraffe', scout).results[0].url.includes(sha('c')));
});

await test('a repository made private or deleted is forgotten', async () => {
  github.get(scout).status = 404;
  assert.equal((await of()).status, 'removed');
  assert.deepEqual(searchSources('giraffe', scout).results, []);
  Object.assign(github.get(scout), { status: 200 });
  await refreshSources();
});

await test('a source taken off the list is removed', async () => {
  await refreshSources(approvedSources.filter((s) => s.repository !== scout));
  assert.deepEqual(searchSources('giraffe', scout).results, []);
  await refreshSources();
});

await test('unknown projects, missing facts and odd input give no false match', () => {
  assert.deepEqual(searchSources('anything', 'bok1c4/private-repo'), { matched: false, results: [] });
  assert.equal(searchSources('elephant submarine', scout).matched, false);
  assert.deepEqual(searchSources('Kakvo je vreme u Beogradu?').results, []);
  assert.deepEqual(searchSources('zebra-secret').results, []);
  for (const q of ['" OR 1=1 --', 'NEAR(a b) *', '???', "'; DROP TABLE documents; --"]) searchSources(q);
  assert.ok(searchSources('database', scout).matched);
});

await test('code, badges and tables are not quoted', () => {
  assert.ok(passages(readme('\n| a table row that is long enough to be a passage | yes |\n')).every((p) => !/zebra|badge|table row/.test(p.body)));
});

await import('../dist/server/entry.mjs');
const base = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 50; i++) {
  try {
    await realFetch(`${base}/api/turnstile/`);
    break;
  } catch {
    await new Promise((r) => setTimeout(r, 100));
  }
}
const ask = (body) => realFetch(`${base}/api/sources/`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: typeof body === 'string' ? body : JSON.stringify(body) });

await test('the server answers with exact links and sends the question nowhere', async () => {
  seen.length = 0;
  const r = await ask({ question: 'giraffe spreadsheet', repository: scout });
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('cache-control'), 'no-store');
  assert.ok((await r.json()).results[0].url.includes(sha('c')));
  await new Promise((done) => setTimeout(done, 200));
  assert.ok(!JSON.stringify(seen).includes('giraffe'));
});

await test('the server reports freshness and refuses bad requests', async () => {
  const status = await (await realFetch(`${base}/api/sources/`)).json();
  assert.equal(status.documents, 1 + others.length);
  assert.equal((await ask('not json')).status, 400);
  assert.equal((await ask({ question: '' })).status, 400);
  assert.equal((await ask({ question: 'x'.repeat(5000) })).status, 400);
});

fs.rmSync(dir, { recursive: true, force: true });
if (failed) process.exit(1);
console.log('all source tests passed');
process.exit(0);

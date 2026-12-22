// The assistant's local copy of approved public GitHub documents: refresh and
// search. Plain JavaScript so the server and scripts/sync-sources.mjs share it.
//
// - File: SOURCES_DB (default ./data/sources.sqlite), outside dist/client. It
//   holds approved public documents only. Private notes do not belong in it:
//   the site opens no other database, so it has nothing private to quote.
// - Refresh: when the server first needs it, then every 6 hours, and by
//   `npm run sync-sources`. Off with SOURCES_SYNC=off.
// - GitHub is read without a token on purpose. A repository that is private or
//   gone answers 404 and its text is removed here.
// - A failed refresh keeps the last good copy. Links name the exact commit, so
//   they stay correct even when the copy is old.
// - Questions are searched here. They are not logged, stored or sent anywhere.

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { approvedSources } from './approved-sources.mjs';

const FORMAT = 1; // raise when the tables or passages() change; the file is then rebuilt
const MAX_BYTES = 256 * 1024;
const EVERY = 6 * 60 * 60 * 1000;

export const sourcesFile = () => path.resolve(process.env.SOURCES_DB || 'data/sources.sqlite');

function open() {
  const file = sourcesFile();
  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  const db = new Database(file, { timeout: 3000 });
  fs.chmodSync(file, 0o600);
  if (db.pragma('user_version', { simple: true }) !== FORMAT) {
    db.transaction(() => {
      db.exec(`
        DROP TABLE IF EXISTS documents;
        DROP TABLE IF EXISTS passages;
        CREATE TABLE documents (
          repository TEXT NOT NULL, path TEXT NOT NULL, commit_sha TEXT NOT NULL,
          content_sha TEXT NOT NULL, checked_at TEXT NOT NULL,
          PRIMARY KEY (repository, path)
        );
        CREATE VIRTUAL TABLE passages USING fts5(
          repository UNINDEXED, path UNINDEXED, heading, body,
          first_line UNINDEXED, last_line UNINDEXED,
          tokenize = 'porter unicode61 remove_diacritics 2'
        );
      `);
      db.pragma(`user_version = ${FORMAT}`);
    }).immediate();
  }
  return db;
}

const plain = (text) =>
  text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\*\*|`/g, '')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * Splits Markdown into paragraphs and list items with their line numbers.
 * Code, diagrams, tables, images and HTML are left out: they do not read well
 * as a chat answer.
 */
export function passages(markdown) {
  const out = [];
  const headings = [];
  let block = null;
  let fence = null;
  const close = () => {
    if (block) {
      const body = plain(block.lines.join(' '));
      if (body.length >= 40) out.push({ heading: headings.slice(1).filter(Boolean).join(' › '), body, first: block.first, last: block.last });
    }
    block = null;
  };
  markdown.split(/\r?\n/).forEach((line, i) => {
    const mark = line.match(/^\s*(```+|~~~+)/)?.[1];
    if (fence) {
      if (mark?.startsWith(fence)) fence = null;
      return;
    }
    if (mark) {
      close();
      fence = mark;
      return;
    }
    const heading = line.match(/^(#{1,6})\s+(.*?)\s*#*$/);
    if (heading) {
      close();
      headings.length = heading[1].length - 1;
      headings[heading[1].length - 1] = plain(heading[2]);
      return;
    }
    if (!line.trim() || /^\s*(\||!\[|\[!\[|<|---)/.test(line)) return close();
    const item = line.match(/^\s*(?:[-*+]|\d+\.)\s+(.*)$/);
    if (item) close();
    block ??= { lines: [], first: i + 1, last: i + 1 };
    block.lines.push(item ? item[1] : line);
    block.last = i + 1;
  });
  close();
  return out;
}

class Gone extends Error {}

async function read(url, accept) {
  // A redirect means the repository was renamed or moved: stop and let a person look.
  const res = await fetch(url, {
    headers: { 'user-agent': 'docs-sync', ...(accept && { accept }) },
    redirect: 'error',
    signal: AbortSignal.timeout(15_000),
  });
  if (res.status === 404 || res.status === 451) throw new Gone(`${res.status}`);
  if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
  if (Number(res.headers.get('content-length') ?? 0) > MAX_BYTES) throw new Error('document too large');
  const bytes = Buffer.from(await res.arrayBuffer());
  if (bytes.length > MAX_BYTES) throw new Error('document too large');
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

/**
 * Brings the local copy up to date. Each repository changes in one step, so a
 * reader never sees half of a version.
 * @returns {Promise<{ repository: string, status: 'updated' | 'new revision' | 'unchanged' | 'removed' | 'failed', commit?: string, error?: string }[]>}
 */
export async function refreshSources(sources = approvedSources) {
  const db = open();
  const report = [];
  try {
    const drop = db.transaction((repository, file) => {
      db.prepare('DELETE FROM documents WHERE repository = ? AND path = ?').run(repository, file);
      db.prepare('DELETE FROM passages WHERE repository = ? AND path = ?').run(repository, file);
    });
    const wanted = new Set(sources.flatMap((s) => s.paths.map((p) => `${s.repository}\n${p}`)));
    for (const d of db.prepare('SELECT repository, path FROM documents').all()) {
      if (!wanted.has(`${d.repository}\n${d.path}`)) drop.immediate(d.repository, d.path);
    }

    for (const { repository, paths } of sources) {
      try {
        const commit = (await read(`https://api.github.com/repos/${repository}/commits/HEAD`, 'application/vnd.github.sha')).trim();
        if (!/^[0-9a-f]{40}$/.test(commit)) throw new Error('unexpected revision');
        const have = new Map(db.prepare('SELECT * FROM documents WHERE repository = ?').all(repository).map((d) => [d.path, d]));
        const now = new Date().toISOString();
        if (paths.every((p) => have.get(p)?.commit_sha === commit)) {
          db.prepare('UPDATE documents SET checked_at = ? WHERE repository = ?').run(now, repository);
          report.push({ repository, status: 'unchanged', commit });
          continue;
        }
        const texts = [];
        for (const p of paths) {
          const url = `https://raw.githubusercontent.com/${repository}/${commit}/${p.split('/').map(encodeURIComponent).join('/')}`;
          texts.push([p, await read(url)]);
        }
        let changed = false;
        db.transaction(() => {
          for (const [p, text] of texts) {
            const digest = crypto.createHash('sha256').update(text).digest('hex');
            if (have.get(p)?.content_sha !== digest) {
              changed = true;
              db.prepare('DELETE FROM passages WHERE repository = ? AND path = ?').run(repository, p);
              const add = db.prepare('INSERT INTO passages (repository, path, heading, body, first_line, last_line) VALUES (?, ?, ?, ?, ?, ?)');
              for (const x of passages(text)) add.run(repository, p, x.heading, x.body, x.first, x.last);
            }
            db.prepare('INSERT OR REPLACE INTO documents VALUES (?, ?, ?, ?, ?)').run(repository, p, commit, digest, now);
          }
        }).immediate();
        report.push({ repository, status: changed ? 'updated' : 'new revision', commit });
      } catch (err) {
        if (err instanceof Gone) {
          for (const p of paths) drop.immediate(repository, p);
          report.push({ repository, status: 'removed' });
        } else {
          report.push({ repository, status: 'failed', error: err instanceof Error ? err.message : String(err) });
        }
      }
    }
    return report;
  } finally {
    db.close();
  }
}

const STOP = new Set(
  'the and for are you your can how what which who when where why with does do did have has our from that this these about into an to of in on is it its we my me be or at by as was were not project projects tell show work works sta sto kako koji koja koje kog kome kada gde zasto moze mogu mozete imate ima nas vas nam ali ili kao li se da je za na od ne to taj ta tog mi vi ja sa su bi ce smo ste biti sve neki nesto projekat projekta projektu projekti reci pokazi objasni koristi koristite radi radite funkcionise'.split(' '),
);
// Documents are in English. Serbian word beginnings and the English words to look for.
const SERBIAN = Object.entries({
  pretra: ['search'], baz: ['database', 'sqlite', 'postgres'], cen: ['price'], prodavnic: ['store'], proizvod: ['product'],
  oglas: ['listing'], slik: ['screenshot', 'image'], snim: ['screenshot'], ekran: ['screenshot'], stranic: ['page'],
  prijav: ['jwt', 'login', 'auth'], bezbedn: ['jwt', 'auth', 'token'], gresk: ['error'], pokre: ['run', 'start'],
  ogranic: ['limit'], trosak: ['cost', 'credit', 'budget'], trosk: ['cost', 'credit', 'budget'], budzet: ['budget', 'credit'], kredit: ['credit'],
  odluk: ['decision', 'verdict'], razlog: ['reason'], ocen: ['verdict', 'score'], bodov: ['score'], kandidat: ['candidate'],
  zadat: ['task'], zadac: ['task'], podat: ['data'], podac: ['data'], cuva: ['store', 'stored'], servis: ['service'],
  porede: ['compare'], poredi: ['compare'], upored: ['compare'], poprav: ['repair', 'fix'], skrol: ['scroll'],
  sajt: ['site', 'website', 'page'], izvor: ['source'], poruk: ['message'], napred: ['progress'],
});

const words = (text) =>
  text
    .toLowerCase()
    .replace(/đ/g, 'dj')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 2 && !STOP.has(w));

const excerpt = (text) => {
  if (text.length <= 420) return text;
  const cut = text.slice(0, 420);
  const end = cut.lastIndexOf('. ');
  return end > 160 ? cut.slice(0, end + 1) : `${cut.slice(0, cut.lastIndexOf(' '))}…`;
};

/**
 * Finds one passage, or two equally good ones. With a repository named, falls back to its
 * introduction and says so (`matched: false`). Without one, answers only when
 * most of the question's words are found together.
 * @param {string} question
 * @param {string} [repository]
 */
export function searchSources(question, repository) {
  const none = { matched: false, results: [] };
  if (!fs.existsSync(sourcesFile())) return none;
  const allowed = approvedSources.filter((s) => !repository || s.repository === repository);
  if (!allowed.length) return none;
  const db = open();
  try {
    const own = new Set(repository ? words(allowed[0].name) : []);
    // "scouta", "Scout-u": Serbian endings on the project's name are still the name.
    const isName = (w) => [...own].some((n) => w === n || (w.startsWith(n) && w.length <= n.length + 2));
    const asked = [...new Set(words(question))].filter((w) => !isName(w)).slice(0, 12);
    const pairs = allowed.flatMap((s) => s.paths.map((p) => [s.repository, p]));
    const where = pairs.map(() => '(p.repository = ? AND p.path = ?)').join(' OR ');
    const rows = new Map();
    for (const w of asked) {
      const terms = [w, ...SERBIAN.filter(([start]) => w.startsWith(start)).flatMap(([, en]) => en)];
      const found = db
        .prepare(
          `SELECT p.rowid AS id, bm25(passages, 0, 0, 3, 1) AS rank FROM passages p
           WHERE passages MATCH ? AND (${where}) ORDER BY rank LIMIT 60`,
        )
        .all(terms.map((t) => `"${t}"`).join(' OR '), ...pairs.flat());
      for (const { id, rank } of found) {
        const row = rows.get(id) ?? { id, hits: 0, rank: 0 };
        row.hits += 1;
        row.rank += rank;
        rows.set(id, row);
      }
    }
    const need = repository ? 1 : Math.max(1, Math.ceil(asked.length * 0.6));
    let ids = [...rows.values()]
      .filter((r) => r.hits >= need)
      .sort((a, b) => b.hits - a.hits || a.rank - b.rank)
      // A second passage only when it is as good as the first on more than one word.
      .filter((r, i, all) => i === 0 || (i === 1 && r.hits > 1 && r.hits === all[0].hits))
      .map((r) => r.id);
    const matched = ids.length > 0 || (Boolean(repository) && asked.length === 0);
    if (!ids.length && repository) {
      ids = db.prepare(`SELECT p.rowid AS id FROM passages p WHERE ${where} ORDER BY p.rowid LIMIT 40`).all(...pairs.flat()).map((r) => r.id);
      const get = db.prepare('SELECT heading FROM passages WHERE rowid = ?');
      ids = [ids.find((id) => /^What it is/i.test(get.get(id).heading)) ?? ids[0]].filter((id) => id !== undefined);
    }
    const get = db.prepare(
      `SELECT p.*, d.commit_sha, d.checked_at FROM passages p
       JOIN documents d ON d.repository = p.repository AND d.path = p.path WHERE p.rowid = ?`,
    );
    const results = ids.map((id) => {
      const r = get.get(id);
      const file = r.path.split('/').map(encodeURIComponent).join('/');
      return {
        repository: r.repository,
        path: r.path,
        heading: r.heading,
        text: excerpt(r.body),
        firstLine: r.first_line,
        lastLine: r.last_line,
        commit: r.commit_sha,
        checkedAt: r.checked_at,
        url: `https://github.com/${r.repository}/blob/${r.commit_sha}/${file}?plain=1#L${r.first_line}-L${r.last_line}`,
      };
    });
    return { matched: matched && results.length > 0, results };
  } finally {
    db.close();
  }
}

/** How many documents are held and when the oldest was last checked. */
export function sourcesStatus() {
  if (!fs.existsSync(sourcesFile())) return { documents: 0, checkedAt: null };
  const db = open();
  try {
    return db.prepare('SELECT count(*) AS documents, min(checked_at) AS checkedAt FROM documents').get();
  } finally {
    db.close();
  }
}

let timer = null;
let first = Promise.resolve();
const run = async () => {
  try {
    for (const r of await refreshSources()) if (r.status === 'failed') console.error(`sources: ${r.repository} not refreshed: ${r.error}`);
  } catch (err) {
    console.error('sources: refresh failed', err instanceof Error ? err.message : err);
  }
};
/**
 * Refreshes now and every 6 hours while the server runs. Waits only when there
 * is no copy yet, and then at most 8 seconds.
 */
export async function keepFresh() {
  if (process.env.SOURCES_SYNC === 'off') return;
  if (!timer) {
    timer = setInterval(run, EVERY);
    timer.unref();
    first = run();
  }
  if (!sourcesStatus().documents) await Promise.race([first, new Promise((done) => setTimeout(done, 8000).unref())]);
}

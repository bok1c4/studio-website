/* Site-wide behaviour: theme, mobile menu, language preference, assistant preview. */
import { createBrief, type AreaText } from './assistant-brief';
import { setupAssistantSize } from './assistant-size';
import { intake } from '../data/intake';

const root = document.documentElement;
const store = {
  get(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string) {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* storage unavailable: the choice simply is not remembered */
    }
  },
};

/* ------------------------------------------------------------------ theme */
const themeBtn = document.querySelector<HTMLButtonElement>('[data-theme-toggle]');
function syncThemeLabel() {
  if (!themeBtn) return;
  const dark = root.dataset.theme === 'dark';
  themeBtn.setAttribute('aria-label', (dark ? themeBtn.dataset.toLight : themeBtn.dataset.toDark) ?? '');
  themeBtn.setAttribute('aria-pressed', String(dark));
}
function flipTheme() {
  const dark = root.dataset.theme !== 'dark';
  if (dark) root.dataset.theme = 'dark';
  else delete root.dataset.theme;
  store.set('theme', dark ? 'dark' : 'light');
  syncThemeLabel();
}
themeBtn?.addEventListener('click', () => {
  // The new theme spreads out from the button. Without support, or with reduced motion, it just switches.
  if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return flipTheme();
  const box = themeBtn.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const reach = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  root.dataset.wave = '';
  const change = document.startViewTransition(flipTheme);
  change.ready
    .then(() =>
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
        { duration: 600, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' },
      ),
    )
    .catch(() => {});
  change.finished.finally(() => delete root.dataset.wave);
});
syncThemeLabel();

/* ------------------------------------------------------------ mobile menu */
const header = document.querySelector<HTMLElement>('[data-header]');
const menuBtn = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
menuBtn?.addEventListener('click', () => {
  const open = header?.toggleAttribute('data-open') ?? false;
  menuBtn.setAttribute('aria-expanded', String(open));
});
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (header?.hasAttribute('data-open')) {
    header.removeAttribute('data-open');
    menuBtn?.setAttribute('aria-expanded', 'false');
    menuBtn?.focus();
  }
  closeAssistant();
});

/* ---------------------------------------------------------------- language
   Order of precedence (master brief, section 11):
   1. explicit user selection   2. saved preference   3. browser language
   4. country-based suggestion (not connected yet)    5. English
   A suggestion is only ever a suggestion: this code never redirects. */
const lang = document.body.dataset.lang ?? 'en';
const other = document.body.dataset.other ?? 'sr';

document.querySelectorAll<HTMLAnchorElement>('[data-lang-choice]').forEach((link) => {
  link.addEventListener('click', () => store.set('lang', link.dataset.langChoice ?? 'en'));
});

const suggest = document.querySelector<HTMLElement>('[data-suggest]');
function browserPrefers(code: string): boolean {
  const first = (navigator.languages?.[0] ?? navigator.language ?? '').toLowerCase();
  return first === code || first.startsWith(code + '-');
}
if (suggest && !store.get('lang')) {
  const browserWantsSerbian = browserPrefers('sr');
  const offer = (lang === 'en' && browserWantsSerbian) || (lang === 'sr' && !browserWantsSerbian);
  if (offer) suggest.hidden = false;
}
suggest?.querySelector('[data-suggest-stay]')?.addEventListener('click', () => {
  store.set('lang', lang);
  suggest.hidden = true;
});
void other;

/* --------------------------------------------------------------- assistant
   Answers only from the studio's knowledge base (/<lang>/knowledge.json, built
   from src/data/) and, for our public projects, from their documentation
   (/api/sources/). The entries are searched in the browser and the documents
   on our server — no AI model, no cost — and it never invents prices, people
   or bookings. */
interface KEntry {
  id: string;
  kind: 'answer' | 'service' | 'faq' | 'demo' | 'team' | 'source';
  q: string;
  a: string;
  words: string;
  url?: string;
  price?: string;
  repository?: string;
}
interface AData {
  t: Record<string, string>;
  book: { url: string; label: string };
  knowledge: string;
  families: { name: string; url: string }[];
}
const panel = document.querySelector<HTMLElement>('[data-assistant]');
const toggle = document.querySelector<HTMLButtonElement>('[data-assistant-toggle]');
const log = document.querySelector<HTMLElement>('[data-assistant-log]');
const form = document.querySelector<HTMLFormElement>('[data-assistant-form]');
const input = form?.querySelector<HTMLInputElement>('input');
const dataEl = document.getElementById('assistant-data');
const data: AData | null = dataEl ? JSON.parse(dataEl.textContent ?? 'null') : null;

if (panel) setupAssistantSize(panel);

function openAssistant() {
  if (!panel || !toggle) return;
  const wasHidden = panel.hidden;
  panel.hidden = false;
  toggle.setAttribute('aria-expanded', 'true');
  input?.focus();
  // A description started on another page continues where it stopped.
  if (wasHidden && brief?.active && !resumed) {
    resumed = true;
    brief.resume();
  }
}
function closeAssistant() {
  if (!panel || !toggle || panel.hidden) return;
  panel.hidden = true;
  toggle.setAttribute('aria-expanded', 'false');
  toggle.focus();
}
toggle?.addEventListener('click', () => (panel?.hidden ? openAssistant() : closeAssistant()));
panel?.querySelector('[data-assistant-close]')?.addEventListener('click', closeAssistant);
document.querySelectorAll('[data-open-assistant]').forEach((el) =>
  el.addEventListener('click', (event) => {
    event.preventDefault();
    openAssistant();
  }),
);

const norm = (text: string) =>
  text
    .toLowerCase()
    .replace(/đ/g, 'dj')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

function link(url: string, label: string) {
  const a = document.createElement('a');
  a.href = url;
  a.textContent = label;
  return a;
}
function say(text: string, extra?: Node, user = false) {
  if (!log) return;
  const p = document.createElement('div');
  p.className = user ? 'msg msg-user' : 'msg';
  p.append(text);
  if (extra) p.append(extra);
  log.append(p);
  log.scrollTop = log.scrollHeight;
}
function list(items: Node[]) {
  const ul = document.createElement('ul');
  items.forEach((item) => {
    const li = document.createElement('li');
    li.append(item);
    ul.append(li);
  });
  return ul;
}
function bookLink() {
  const wrap = document.createElement('span');
  wrap.append(' ', link(data!.book.url, data!.book.label));
  return wrap;
}

let entries: KEntry[] | null = null;
async function loadKnowledge() {
  if (entries || !data) return entries;
  try {
    // The built site serves /<lang>/knowledge.json; the dev server wants a trailing slash.
    let res = await fetch(data.knowledge);
    if (!res.ok) res = await fetch(`${data.knowledge}/`);
    entries = await res.json();
  } catch {
    entries = [];
  }
  return entries;
}

const STOP = new Set(
  'the and for are you your can how what with does have our from that this about want need would will into a an to of in on is do i we my me it be or at by as sta sto kako koji koja koje moze mozete imate nas vas vam nam ali ili kao the li se da je za na od do ne to mi vi ja sa su bi ce smo ste biti treba hocu zelim zelimo'.split(' '),
);
const tokenize = (text: string) => norm(text).split(/[^a-z0-9]+/).filter((w) => w.length >= 2 && !STOP.has(w));
const same = (a: string, b: string) => a === b || (a.length >= 4 && b.length >= 4 && a.slice(0, 5) === b.slice(0, 5));

function score(entry: KEntry, tokens: string[]) {
  const fields: [string[], number][] = [
    [tokenize(entry.words), 3],
    [tokenize(entry.q), 2],
    [tokenize(entry.a), 1],
  ];
  let total = 0;
  for (const tok of tokens) {
    let best = 0;
    for (const [words, weight] of fields) if (weight > best && words.some((w) => same(tok, w))) best = weight;
    // An exact word beats a shared prefix ("grafana" over "graf...").
    if (best && fields.some(([words]) => words.includes(tok))) best += 0.5;
    total += best;
  }
  return total;
}

function reply(entry: KEntry, related: KEntry[]) {
  const t = data!.t;
  const extra = document.createElement('div');
  if (entry.price) {
    const p = document.createElement('p');
    p.className = 'msg-price';
    p.textContent = entry.price;
    extra.append(p);
  }
  if (entry.url) {
    const p = document.createElement('p');
    p.append(link(entry.url, entry.kind === 'answer' ? t.more : entry.q));
    extra.append(p);
  }
  if (related.length) {
    const p = document.createElement('p');
    p.className = 'msg-related';
    p.append(t.related, ' ');
    related.forEach((r, i) => {
      if (i) p.append(', ');
      p.append(r.url ? link(r.url, r.q) : r.q);
    });
    extra.append(p);
  }
  say(entry.kind === 'service' ? `${entry.q}: ${entry.a}` : entry.a, extra);
}

/** The project a question names: "Scout", "scouta", "cross shop". */
const names = (entry: KEntry, question: string) =>
  Boolean(entry.repository) && new RegExp(`\\b${entry.q.toLowerCase().split('-').join('[\\s-]?')}`).test(norm(question));

interface Passage {
  repository: string;
  path: string;
  heading: string;
  text: string;
  firstLine: number;
  lastLine: number;
  commit: string;
  url: string;
}
/**
 * Quotes approved public documents, each with a link to the exact lines.
 * Returns false when there is nothing to quote.
 */
async function quote(question: string, entry?: KEntry) {
  const t = data!.t;
  let found: { matched: boolean; results: Passage[] } = { matched: false, results: [] };
  try {
    const res = await fetch('/api/sources/', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ question: question.slice(0, 400), repository: entry?.repository }),
      signal: AbortSignal.timeout(12_000),
    });
    if (res.ok) found = await res.json();
  } catch {
    /* no server: the short description below still answers */
  }
  if (!found.results.length) {
    if (entry) reply(entry, []);
    return Boolean(entry);
  }
  const extra = document.createElement('div');
  if (entry && !found.matched) {
    const p = document.createElement('p');
    p.textContent = t.srcNone;
    extra.append(p);
  }
  for (const r of found.results) {
    const box = document.createElement('blockquote');
    box.className = 'msg-quote';
    const text = document.createElement('p');
    text.lang = 'en';
    text.textContent = r.text;
    const cite = document.createElement('p');
    cite.className = 'msg-related';
    const lines = r.firstLine === r.lastLine ? `${r.firstLine}` : `${r.firstLine}-${r.lastLine}`;
    const a = link(r.url, `${r.repository}, ${r.path}, ${t.srcLine} ${lines}`);
    a.target = '_blank';
    a.rel = 'noopener';
    cite.append(`${t.srcFrom} `, a, ` (${t.srcVersion} ${r.commit.slice(0, 7)})`);
    box.append(text, cite);
    extra.append(box);
  }
  say(entry ? entry.a : t.srcFound, extra);
  return true;
}

async function answer(kind: string, question = '') {
  if (!data) return;
  const t = data.t;
  if (kind === 'offer') return say(t.offer, list(data.families.map((f) => link(f.url, f.name))));
  if (kind === 'human') return say(t.human, bookLink());
  const kb = (await loadKnowledge()) ?? [];
  if (kind === 'price' || kind === 'where') {
    const entry = kb.find((e) => e.id === (kind === 'price' ? 'pricing' : 'where'));
    return entry ? reply(entry, []) : say(t.unknown, bookLink());
  }

  const named = kb.find((e) => names(e, question));
  if (named) return void (await quote(question, named));

  const tokens = tokenize(question);
  // "How much is X?" — answer with service X and its price, not the general pricing note.
  const priceWords = /^(price|prices|pricing|cost|costs|much|cen[aeiu]?|cenu|kosta|kostaju|koliko|kosti)$/;
  const subject = tokens.filter((tok) => !priceWords.test(tok));
  // "How long" is not a price question.
  const howLong = /\b(traje|traju|trajanje|dugo|long|duration)\b/.test(norm(question));
  if (!howLong && subject.length < tokens.length && subject.length) {
    const best = kb
      .filter((e) => e.kind === 'service')
      .map((entry) => ({ entry, score: score(entry, subject) }))
      .sort((a, b) => b.score - a.score)[0];
    if (best && best.score >= 3) return reply(best.entry, []);
  }
  const ranked = kb
    .map((entry) => ({ entry, score: score(entry, tokens) }))
    .filter((r) => r.score >= 3)
    .sort((a, b) => b.score - a.score);
  if (!ranked.length) {
    if (/(person|human|someone|osob|covek|coveku)/.test(norm(question))) return answer('human');
    if (tokens.length && (await quote(question))) return;
    return say(t.unknown, bookLink());
  }
  const [top, ...rest] = ranked;
  if (top.entry.repository) return void (await quote(question, top.entry));
  const related = rest
    .filter((r) => r.score >= top.score * 0.6 && r.entry.url && r.entry.url !== top.entry.url)
    .slice(0, 3)
    .map((r) => r.entry);
  reply(top.entry, related);
}

/* ---------------------------------------------------- guided description */
let resumed = false;
const brief =
  data && log
    ? createBrief({
        t: data.t,
        bookUrl: data.book.url,
        log,
        say,
        async match(text) {
          const kb = (await loadKnowledge()) ?? [];
          const best = kb
            .filter((e) => e.kind === 'service')
            .map((entry) => ({ entry, score: score(entry, tokenize(text)) }))
            .sort((a, b) => b.score - a.score)[0];
          return best && best.score >= 4 ? { name: best.entry.q, url: best.entry.url, price: best.entry.price } : null;
        },
        area(slug): AreaText | null {
          const spec = intake[slug];
          if (!spec?.questions || !spec.headings) return null;
          const l = lang === 'sr' ? 'sr' : 'en';
          return {
            questions: spec.questions.map((q) => q[l]) as AreaText['questions'],
            headings: spec.headings.map((q) => q[l]) as AreaText['headings'],
            audienceChips: !!spec.audienceChips,
          };
        },
      })
    : null;

// "Describe it with the assistant" in a booking block: start a description
// with that area's questions, and remember which service page it came from.
document.querySelectorAll<HTMLButtonElement>('[data-brief-area]').forEach((b) =>
  b.addEventListener('click', () => {
    if (!brief) return;
    openAssistant();
    brief.start(undefined, { area: b.dataset.briefArea, areaName: b.dataset.briefName, service: b.dataset.briefService || undefined, url: b.dataset.briefUrl || undefined });
  }),
);

// Words people use when they describe something they want made.
const PROJECT = /(treba mi|trebalo bi|trebao bi|hocu|hocemo|zelim|zelimo|napravi|aplikacij|sajt|sistem|automatiz|platform|program|need|want|build|looking for|\bapp\b|website|tool)/;
function offerBrief(question: string) {
  const row = document.createElement('div');
  row.className = 'brief-actions';
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'btn btn-primary btn-small';
  b.textContent = data!.t.yesIdea;
  b.addEventListener('click', () => {
    row.remove();
    brief?.start(question);
  });
  row.append(b);
  say(data!.t.offerIdea, row);
}

document.querySelectorAll<HTMLButtonElement>('[data-ask]').forEach((chip) =>
  chip.addEventListener('click', () => {
    say(chip.textContent ?? '', undefined, true);
    if (chip.dataset.ask === 'idea') return brief?.active ? brief.resume() : brief?.start();
    answer(chip.dataset.ask ?? '');
  }),
);
form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const question = input?.value.trim();
  if (!question) return;
  input!.value = '';
  // A question typed in the middle of a description gets a real answer,
  // and then the description picks up where it stopped.
  if (brief?.listening && !/\?\s*$/.test(question)) return brief.answer(question);
  say(question, undefined, true);
  await answer('free', question);
  if (brief?.listening) return brief.resume();
  // A question about one of our own projects is not a request for a new one.
  if (entries?.some((e) => names(e, question))) return;
  if (!brief?.active && question.split(/\s+/).length >= 5 && PROJECT.test(norm(question))) offerBrief(question);
});

/* Site-wide behaviour: theme, mobile menu, language preference, assistant preview. */
import { createBrief, type AreaText } from './assistant-brief';
import { setupAssistantSize } from './assistant-size';
import { humanToken } from './turnstile';
import { intake } from '../data/intake';
import { asksPrice, decide, names, norm, score, tokenize, type KEntry } from '../lib/assistant-match.mjs';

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
   or bookings. A request for a page ("take me to the contact page") gets a
   button that opens it. Which answer a message gets is decided in
   src/lib/assistant-match.mjs, which scripts/test-assistant.mjs tests. When
   that is not sure and the server has the AI step on, `askModel` asks it. */
interface AData {
  t: Record<string, string>;
  book: { url: string; label: string };
  /** The contact form with the urgent mark on. */
  urgent: string;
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
  // The line under the name says whether an AI model takes part, as the server reports it.
  if (wasHidden)
    void aiEnabled().then((on) => {
      const note = panel.querySelector<HTMLElement>('[data-assistant-note]');
      if (on && note && data) note.textContent = data.t.previewAi;
    });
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

function link(url: string, label: string) {
  const a = document.createElement('a');
  a.href = url;
  a.textContent = label;
  return a;
}
function say(text: string, extra?: Node, user = false) {
  if (!log) return null;
  const p = document.createElement('div');
  p.className = user ? 'msg msg-user' : 'msg';
  p.append(text);
  if (extra) p.append(extra);
  log.append(p);
  log.scrollTop = log.scrollHeight;
  return p;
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

/** A button that opens a page of the site. */
function pageButton(url: string, label: string) {
  const row = document.createElement('div');
  row.className = 'brief-actions';
  const a = link(url, label);
  a.className = 'btn btn-primary btn-small';
  row.append(a);
  return row;
}

/** True when the last answer was to an emergency; such a message is not offered a project description. */
let emergency = false;
/** True when the last message asked for a page; that is not a project to describe either. */
let navigated = false;
/** What the visitor typed before in this chat, oldest first. The AI step gets the last three, to tell what "that" refers to. */
const asked: string[] = [];
function reply(entry: KEntry, related: KEntry[], question = '') {
  const t = data!.t;
  // "Take me to the contact page": what the page holds, and a button that opens it.
  if (entry.kind === 'page' && entry.url) {
    navigated = true;
    return void say(entry.a, pageButton(entry.url, entry.q));
  }
  const extra = document.createElement('div');
  emergency = Boolean(entry.urgent);
  // An emergency: the way to send an urgent request comes first, and what the
  // visitor typed goes along, so they do not write it twice.
  if (entry.urgent) {
    const row = document.createElement('div');
    row.className = 'brief-actions';
    const a = link(data!.urgent, t.urgent);
    a.className = 'btn btn-primary btn-small';
    a.addEventListener('click', () => {
      try {
        if (question) sessionStorage.setItem('urgent-message', question.slice(0, 2000));
      } catch {
        /* the form opens empty */
      }
    });
    row.append(a);
    extra.append(row);
  }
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

  const d = decide(kb, question);
  if (d.kind === 'small') {
    const text = { hello: t.hi, howareyou: t.howAreYou, thanks: t.thanks, bye: t.bye, ok: t.ok }[d.id];
    return say(text, d.id === 'thanks' || d.id === 'bye' ? bookLink() : undefined);
  }
  if (d.kind === 'offer' || d.kind === 'human') return answer(d.kind);
  if (d.kind === 'project') return void (await quote(question, d.entry));
  if (d.kind === 'entry') return reply(d.entry, d.related, question);
  if (d.kind === 'page') return reply(d.entry, []);
  // Not sure: a passage from the public documentation if one fits, then an answer an AI model words
  // from our own entries (when the server has that switched on), then the closest entries, then a person.
  if (d.docs && (await quote(question))) return;
  if (await askModel(question)) return;
  if (!d.entries.length) return say(t.unknown, bookLink());
  didYouMean(d.entries);
}

/* The AI step. The server decides whether a model is asked at all (src/pages/api/assistant.ts). */
let aiOn: Promise<boolean> | null = null;
const aiEnabled = () =>
  (aiOn ??= fetch('/api/assistant/')
    .then((r) => (r.ok ? r.json() : { enabled: false }))
    .then((j: { enabled?: boolean }) => Boolean(j.enabled))
    .catch(() => false));

/**
 * Shows an answer an AI model worded from our own knowledge base. Returns
 * false when there is none: the step is off, the question is one the model is
 * not asked, the visitor is over the limit, or the answer did not pass the
 * server's checks. The caller then goes on as it does without a model.
 */
async function askModel(question: string) {
  if (!data || !(await aiEnabled())) return false;
  const t = data.t;
  const lang = root.lang.startsWith('sr') ? 'sr' : 'en';
  // Earlier questions go along so a follow-up makes sense. One about a price never does.
  const history = asked
    .filter((q) => !asksPrice(q))
    .slice(-3)
    .map((q) => q.slice(0, 500));
  const send = (turnstile?: string) =>
    fetch('/api/assistant/', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ lang, question: question.slice(0, 500), history, turnstile }),
      signal: AbortSignal.timeout(15_000),
    });
  const waiting = say(t.thinking);
  waiting?.classList.add('msg-note');
  try {
    let res = await send();
    // The first AI answer of the day needs proof that a person is asking.
    if (res.status === 403) {
      const token = await humanToken('assistant');
      if (!token) return false;
      res = await send(token);
    }
    if (!res.ok) return false;
    const body: { answer?: string | null; link?: { url: string; label: string } } = await res.json();
    if (!body.answer) return false;
    waiting?.remove();
    const extra = document.createElement('div');
    // A page or service the model named: the address is ours, from the server's own list.
    if (body.link?.url.startsWith('/')) extra.append(pageButton(body.link.url, body.link.label));
    const note = document.createElement('p');
    note.className = 'msg-related';
    note.append(t.aiNote, bookLink());
    extra.append(note);
    say(body.answer, extra);
    return true;
  } catch {
    return false;
  } finally {
    waiting?.remove();
  }
}

/** "Did you mean…": the closest entries as buttons, and the way to a person. */
function didYouMean(options: KEntry[]) {
  const t = data!.t;
  const extra = document.createElement('div');
  const row = document.createElement('div');
  row.className = 'brief-actions';
  for (const entry of options) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.textContent = entry.q;
    b.addEventListener('click', () => {
      say(entry.q, undefined, true);
      reply(entry, []);
    });
    row.append(b);
  }
  const p = document.createElement('p');
  p.className = 'msg-related';
  p.append(t.orCall, bookLink());
  extra.append(row, p);
  say(t.didYouMean, extra);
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
  emergency = false;
  navigated = false;
  await answer('free', question);
  asked.push(question);
  if (asked.length > 3) asked.shift();
  if (brief?.listening) return brief.resume();
  if (emergency || navigated) return;
  // A question about one of our own projects is not a request for a new one.
  if (entries?.some((e) => names(e, question))) return;
  if (!brief?.active && question.split(/\s+/).length >= 5 && PROJECT.test(norm(question))) offerBrief(question);
});

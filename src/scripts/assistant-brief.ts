/**
 * The assistant's guided description: five short questions, optional
 * documents, then one editable text a developer can work from. No AI model is
 * used; the answers are put together as the visitor wrote them.
 */
import { saveFiles } from './handoff';
import { humanToken } from './turnstile';
import { roleFor, withRole } from './roles';

export interface BriefContext {
  t: Record<string, string>;
  bookUrl: string;
  log: HTMLElement;
  say: (text: string, extra?: Node, user?: boolean) => void;
  /** The closest service for a text, if any. */
  match: (text: string) => Promise<{ name: string; url?: string; price?: string } | null>;
  /** Area-specific wording, from src/data/intake.ts, in the page's language. */
  area: (slug: string) => AreaText | null;
}

/** The questions and headings for one service area. */
export interface AreaText {
  questions: [string, string, string, string];
  headings: [string, string, string, string];
  audienceChips: boolean;
}

/** Where a description started: an area, and the service page if any. */
export interface Topic {
  area?: string;
  areaName?: string;
  service?: string;
  url?: string;
}

interface FileInfo {
  name: string;
  ok: boolean;
  kind?: string;
  error?: string;
  pages?: number;
  sheets?: string[];
  words?: number;
  truncated?: boolean;
  preview?: string;
}

type Key = 'what' | 'who' | 'today' | 'goal';
interface State {
  step: number; // 0-3 questions, 4 files, 5 final
  answers: Partial<Record<Key, string>>;
  nudged: Key[];
  files: FileInfo[];
  topic?: Topic;
}

const KEYS: Key[] = ['what', 'who', 'today', 'goal'];
const STORE = 'assistant-brief';
const ACCEPT = '.pdf,.docx,.xlsx,.csv,.txt,.md,.png,.jpg,.jpeg,.webp';
const MAX_FILES = 5;
const MAX_FILE = 10 * 1024 * 1024;
const MAX_TOTAL = 25 * 1024 * 1024;

const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, k) => String(values[k] ?? ''));
const words = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
}

export function createBrief(ctx: BriefContext) {
  // Messages name who will read the description: the developer, designer,
  // video editor or photographer for the area, or the specialist.
  const t = new Proxy(ctx.t, {
    get: (strings, key: string) => withRole(strings[key] ?? '', roleFor(strings.roles ?? '', state?.topic?.area)),
  });
  let state: State | null = load();

  function load(): State | null {
    try {
      return JSON.parse(sessionStorage.getItem(STORE) ?? 'null');
    } catch {
      return null;
    }
  }
  /** The quick questions step aside while the visitor is describing an idea. */
  function showChips() {
    const chips = document.querySelector<HTMLElement>('.assistant-chips');
    if (chips) chips.hidden = !!state && state.step < 5;
  }
  function save() {
    showChips();
    try {
      if (state) sessionStorage.setItem(STORE, JSON.stringify(state));
      else sessionStorage.removeItem(STORE);
    } catch {
      /* storage may be unavailable; the conversation still works on this page */
    }
  }
  /** Old buttons stop working once the conversation has moved on. */
  function retireActions() {
    ctx.log.querySelectorAll('.brief-actions').forEach((n) => n.remove());
  }
  function actions(...buttons: [string, () => void, boolean?][]) {
    const row = el('div', 'brief-actions');
    for (const [label, run, primary] of buttons) {
      const b = el('button', primary ? 'btn btn-primary btn-small' : 'btn btn-ghost btn-small', label);
      b.type = 'button';
      b.addEventListener('click', run);
      row.append(b);
    }
    return row;
  }

  /** The wording for the current description: its area's, or the general one. */
  function area() {
    return state?.topic?.area ? ctx.area(state.topic.area) : null;
  }
  function question(step: number) {
    return area()?.questions[step] ?? t[`b${step + 1}`];
  }

  function ask() {
    if (!state) return;
    retireActions();
    if (state.step === 1 && (area()?.audienceChips ?? true)) {
      // The chips start the answer; the visitor adds what they do.
      const prefill = (text: string) => () => {
        const field = document.querySelector<HTMLInputElement>('#assistant-input');
        if (!field) return answer(text);
        field.value = `${text}: `;
        field.focus();
      };
      ctx.say(question(1), actions([t.bForBusiness, prefill(t.bForBusiness)], [t.bForMe, prefill(t.bForMe)]));
    } else if (state.step < 4) {
      ctx.say(question(state.step));
    } else if (state.step === 4) {
      askFiles();
    } else {
      void showFinal();
    }
  }

  function askFiles() {
    const picker = el('input');
    picker.type = 'file';
    picker.multiple = true;
    picker.accept = ACCEPT;
    picker.hidden = true;
    picker.addEventListener('change', () => void readFiles([...(picker.files ?? [])]));
    const row = actions([t.bAttach, () => picker.click(), true], [t.bSkip, next]);
    row.append(picker);
    const note = el('p', 'msg-related', t.bFilesNote);
    const wrap = el('div');
    wrap.append(row, note);
    ctx.say(t.b5, wrap);
  }

  async function readFiles(files: File[]) {
    if (!state || !files.length) return;
    if (files.length > MAX_FILES) return ctx.say(t.bErr_too_many);
    retireActions();
    ctx.say(files.map((f) => f.name).join(', '), undefined, true);
    ctx.say(t.bReading);

    // Check sizes here too, so a too-large file never leaves the browser.
    const total = files.reduce((sum, f) => sum + f.size, 0);
    let results: FileInfo[];
    if (total > MAX_TOTAL) {
      results = files.map((f) => ({ name: f.name, ok: false, error: 'too_big' }));
    } else {
      const body = new FormData();
      files.forEach((f) => body.append('files', f));
      try {
        const token = await humanToken('files');
        if (token) body.set('cf-turnstile-response', token);
        const res = await fetch('/api/files/', { method: 'POST', body });
        if (!res.ok) throw new Error(String(res.status));
        results = ((await res.json()) as { files: FileInfo[] }).files.map(({ name, ok, kind, error, pages, sheets, words: w, truncated, preview }) => ({
          name,
          ok,
          kind,
          error,
          pages,
          sheets,
          words: w,
          truncated,
          preview,
        }));
      } catch {
        ctx.say(t.bErr_offline);
        results = files.map((f) => ({ name: f.name, ok: true, kind: 'unread' }));
      }
    }
    // Only files that may be sent travel on to the booking form.
    const keep = files.filter((f, i) => f.size <= MAX_FILE && results[i] && results[i].error !== 'unsupported' && results[i].error !== 'macros' && results[i].error !== 'too_big');
    await saveFiles(keep);
    state.files = results;
    save();
    const wrap = el('div');
    wrap.append(fileList(results), actions([t.bDone, next, true], [t.bAttach, () => askFiles()]));
    ctx.say(t.bRead, wrap);
  }

  function describe(f: FileInfo) {
    if (f.error && f.error !== 'empty') return t[`bErr_${f.error}`] ?? f.error;
    if (f.error === 'empty') return t.bErr_empty;
    if (f.kind === 'image') return t.bImage;
    if (f.kind === 'unread') return '';
    const bits: string[] = [];
    if (f.pages) bits.push(fill(t.bPages, { n: f.pages }));
    if (f.sheets?.length) bits.push(fill(t.bSheets, { list: f.sheets.join(', ') }));
    if (f.words != null) bits.push(fill(t.bWords, { n: f.words.toLocaleString() }));
    return bits.join(', ');
  }

  function fileList(files: FileInfo[]) {
    const ul = el('ul', 'brief-files');
    for (const f of files) {
      const li = el('li', f.ok && !f.error ? 'is-ok' : f.error && f.error !== 'empty' ? 'is-bad' : '');
      li.append(el('strong', undefined, f.name));
      const info = describe(f);
      if (info) li.append(`: ${info}`);
      if (f.preview) {
        const det = el('details');
        det.append(el('summary', undefined, t.bWhat), el('pre', undefined, f.preview + (f.truncated ? `\n${t.bCut}` : '')));
        li.append(det);
      }
      ul.append(li);
    }
    return ul;
  }

  async function compose() {
    const a = state!.answers;
    const topic = state!.topic;
    const h = area()?.headings ?? [t.hWhat, t.hWho, t.hToday, t.hGoal];
    const parts = [t.hTitle, ''];
    const named = area() && topic?.areaName;
    if (named) parts.push(`${t.hArea}:`, named, '');
    parts.push(`${h[0]}:`, a.what ?? '', '', `${h[1]}:`, a.who ?? '', '', `${h[2]}:`, a.today ?? '', '', `${h[3]}:`, a.goal ?? '');
    // The page they started from names the service; otherwise the closest match.
    const service = topic?.service ? { name: topic.service, url: topic.url } : await ctx.match([a.what, a.today, a.goal].join(' '));
    if (service) parts.push('', `${topic?.service ? t.hPage : t.hService}:`, service.url ? `${service.name}, ${new URL(service.url, location.origin).href}` : service.name);
    const files = state!.files.filter((f) => !['unsupported', 'macros', 'too_big'].includes(f.error ?? ''));
    if (files.length) {
      parts.push('', `${t.hFiles}:`);
      for (const f of files) {
        const info = describe(f);
        parts.push(`- ${f.name}${info ? ` (${info})` : ''}`);
        if (f.preview) parts.push(`  ${t.hExcerpt}: „${f.preview.replace(/\s+/g, ' ').slice(0, 200)}${f.preview.length > 200 ? '…' : ''}“`);
      }
    }
    return parts.join('\n');
  }

  async function showFinal() {
    retireActions();
    const text = await compose();
    const box = el('div', 'brief-final');
    const id = `brief-final-${Date.now()}`;
    const label = el('label', 'visually-hidden', t.bFinalLabel);
    label.htmlFor = id;
    const area = el('textarea');
    area.id = id;
    area.rows = 12;
    area.value = text;
    const copy = (): void => {
      void navigator.clipboard?.writeText(area.value).then(() => {
        copyBtn.textContent = t.bCopied;
        setTimeout(() => (copyBtn.textContent = t.bCopy), 1500);
      });
    };
    const row = actions(
      [t.bSend, () => send(area.value), true],
      [t.bCopy, copy],
      [t.bRestart, restart],
    );
    const copyBtn = row.children[1] as HTMLButtonElement;
    // The final text stays editable after "Start over" is offered, so keep its buttons.
    row.classList.replace('brief-actions', 'brief-final-actions');
    box.append(label, area, row);
    ctx.say(t.bFinal, box);
  }

  function send(text: string) {
    try {
      sessionStorage.setItem('demo-brief', text);
      sessionStorage.setItem('brief-structured', '1');
      sessionStorage.setItem('brief-source', 'assistant');
    } catch {
      /* the booking form still opens */
    }
    // The area the description was written for is already chosen on the booking form.
    const areaSlug = state?.topic?.area;
    state = null;
    save();
    location.href = areaSlug ? `${ctx.bookUrl}?service=${encodeURIComponent(areaSlug)}` : ctx.bookUrl;
  }

  function next() {
    if (!state) return;
    state.step += 1;
    save();
    ask();
  }

  function answer(text: string) {
    if (!state || state.step > 3) return;
    const key = KEYS[state.step];
    ctx.say(text, undefined, true);
    // One gentle nudge on the two answers a developer needs most.
    if ((key === 'what' || key === 'today') && words(text) < 4 && !state.nudged.includes(key)) {
      state.nudged.push(key);
      state.answers[key] = text;
      save();
      return ctx.say(t.bMore);
    }
    state.answers[key] = state.answers[key] && state.nudged.includes(key) && words(state.answers[key]!) < 4 ? `${state.answers[key]} ${text}` : text;
    next();
  }

  function start(first?: string, topic?: Topic) {
    retireActions();
    state = { step: 0, answers: {}, nudged: [], files: [], topic };
    save();
    const named = area() && topic?.areaName;
    if (named) ctx.say(fill(t.bAreaIntro, { area: named }));
    if (first) {
      state.answers.what = first;
      next();
    } else ask();
  }

  function restart() {
    retireActions();
    ctx.log.querySelectorAll('.brief-final-actions').forEach((n) => n.remove());
    start(undefined, state?.topic);
  }

  return {
    /** True while the visitor is answering the questions in the chat box. */
    get listening() {
      return !!state && state.step <= 3;
    },
    get active() {
      return !!state;
    },
    start,
    answer,
    /** Picks up where the visitor left off on another page. */
    resume() {
      if (!state) return;
      showChips();
      ctx.say(t.bResume);
      ask();
    },
  };
}
